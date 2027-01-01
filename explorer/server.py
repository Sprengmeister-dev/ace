"""Loopback-only ACE Explorer. Run with Python 3.9+ from any directory."""
import argparse
from bisect import bisect_right
import gzip
from functools import lru_cache
import json
import os
from pathlib import Path
import re
import socket
import subprocess
import sys
import threading
import time
import urllib.request
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

if __package__:
    from . import ace_limits, ace_worker, diagnostics, jev, jev_preview, jev_search, passive, preferences, word_classes
    from .mrs_groups import group_readings
else:
    import ace_limits
    import ace_worker
    import diagnostics
    import jev
    import jev_preview
    import jev_search
    import passive
    import preferences
    import word_classes
    from mrs_groups import group_readings

HERE = Path(__file__).resolve().parent
BUILD = Path(os.environ.get('ACE_EXPLORER_BUILD', HERE.parent / 'build')).resolve()
LIMIT = 500
PORT = 8765
IDENTITY = b'ACE Explorer / 1'
LOCK = threading.Lock()
STATIC = {'/LICENSE.GG': ('../apple-silicon/LICENSE.GG', 'text/plain'),
          '/probes.js': ('probes.js', 'text/javascript'),
          '/school.js': ('school.js', 'text/javascript'),
          '/semantics.js': ('semantics.js', 'text/javascript'),
          '/glossary.js': ('glossary.js', 'text/javascript'),
          '/language.js': ('language.js', 'text/javascript'),
          '/': ('index.html', 'text/html'), '/app.js': ('app.js', 'text/javascript'),
          '/style.css': ('style.css', 'text/css'), '/logo.svg': ('logo.svg', 'image/svg+xml')}
TOKEN = re.compile(r'"(?:\\.|[^"\\])*"|[()]|[^()\s"]+')


def sexpr(text):
    stack = [[]]
    for token in TOKEN.findall(text):
        if token == '(':
            stack.append([])
        elif token == ')':
            node = stack.pop()
            stack[-1].append(node)
        elif token.startswith('"'):
            stack[-1].append(re.sub(r'\\(["\\])', r'\1', token[1:-1]))
        else:
            stack[-1].append(token)
    if len(stack) != 1 or len(stack[0]) != 1:
        raise ValueError("Invalid tree")
    return stack[0][0]


def split_compound_span(modifier, head):
    """ACE gives both arcs of a split word the original source span."""
    while len(head['children']) == 1:
        head = head['children'][0]
    span = re.fullmatch(r'<(\d+):(\d+)>', modifier.get('span', ''))
    if not span or head.get('span') != span[0] or head.get('word') != modifier.get('word'):
        return
    word = modifier['word']
    stem = modifier.get('form', '').removesuffix('-').casefold()
    # Swiss ss and ß can have different character lengths.
    for cut in range(1, len(word)):
        if word[:cut].casefold() == stem:
            boundary = int(span[1]) + cut
            modifier.update(word=word[:cut], span=f'<{span[1]}:{boundary}>')
            head.update(word=word[cut:], span=f'<{boundary}:{span[2]}>')
            return


def tree(d, labels, sentence):
    eid, rule, score, start, end, *children = d
    node = dict(id=int(eid), rule=rule, score=float(score), start=int(start),
                end=int(end), label=labels[0], children=[])
    if len(labels) != len(children) + 1:
        raise ValueError("Tree mismatch")
    if len(labels[1]) == 1:
        tokens = children[0]
        offsets = re.findall(r'\+FROM "(\d+)" \+TO "(\d+)"', ' '.join(tokens[2::2]))
        word = tokens[0]
        if offsets:
            a, b = int(offsets[0][0]), int(offsets[-1][1])
            if 0 <= a < b <= len(sentence):
                word = sentence[a:b]
                node['span'] = f'<{a}:{b}>'
        node.update(word=word, form=tokens[0], avm=tokens[2::2])
    else:
        node['children'] = [tree(c, l, sentence) for c, l in zip(children, labels[1:])]
        if rule.lower() == 'shared-compound' and len(children) == 4:
            split_compound_span(*node['children'][2:])
    return node


# Restrict only the root. Embedded relatives and ellipsis remain available.
SENTENCE_ROOTS = 'utterance-v-scnd utterance-turn-seq utterance-coord'


GLOSS_BLOCK = 128


def dictionary_id(source):
    stat = os.fstat(source.fileno())
    return stat.st_dev, stat.st_ino, stat.st_size, stat.st_mtime_ns


@lru_cache(maxsize=1)
def gloss_index(path, identity):
    """Keep one UTF-8 key and file offset per block of sorted predicates."""
    keys, offsets = [], []
    previous = None
    offset = 0
    with path.open('rb') as source:
        if dictionary_id(source) != identity:
            return None  # Replaced between opening the reader and indexing.
        for n, line in enumerate(source):
            key = line.partition(b'\t')[0]
            if previous is not None and key <= previous:
                # Older dictionaries can be unsorted or have duplicate keys.
                return None
            if n % GLOSS_BLOCK == 0:
                keys.append(key)
                offsets.append(offset)
            previous = key
            offset += len(line)
    return keys, offsets + [offset]


def lookup_glosses(path, predicates):
    if not predicates:
        return {}
    wanted = {p.encode('utf8') for p in predicates}
    with path.open('rb') as source:
        index = gloss_index(path, dictionary_id(source))
        if index is None:
            ranges = [(0, os.fstat(source.fileno()).st_size)]
        else:
            keys, offsets = index
            blocks = {bisect_right(keys, key) - 1 for key in wanted}
            ranges = [(offsets[i], offsets[i+1]) for i in sorted(blocks) if i >= 0]

        result = {}
        for start, end in ranges:
            source.seek(start)
            for line in source:
                key, _, value = line.partition(b'\t')
                if key in wanted:
                    result[key.decode('utf8')] = value.rstrip(b'\r\n').decode('utf8').split('\t', 1)
                start += len(line)
                if start >= end:
                    break
        return result


def dictionary_entries(analyses):
    path = BUILD / "wiktionary-senses.tsv"
    if not path.is_file():
        path = BUILD / "gg" / path.name
    if not analyses or not path.is_file():
        return {}
    predicates = {pred for analysis in analyses for pred in
                  re.findall(r'\[\s*"?(_[^"\s<]+_rel)"?\s*<', analysis["mrs"])}
    return lookup_glosses(path, predicates)


def reading(line, source):
    rest, labels = line.rsplit('\t', 1)
    mrs, udf = re.split(r'\s+;\s+(?=\(\d+ )', rest, maxsplit=1)
    return dict(mrs=mrs, tree=tree(sexpr(udf), sexpr(labels), source), udf=udf)


def grammar_options(strict_case, spelling, sentences_only):
    options = []
    if sentences_only:
        options.extend(['-r', SENTENCE_ROOTS])
    if spelling == 'DE':
        options.append('--no-swiss-spelling')
    if not strict_case:
        options.append('--ignore-case')
    return options


def preview(sentence, strict_case, spelling, sentences_only, guidance=None):
    env = dict(os.environ, LC_ALL='en_US.UTF-8')
    env.pop('TYPESAFE_API_KEY', None)
    line, stats = jev_preview.preview(BUILD / 'ace-jev', BUILD / 'gg.dat', sentence,
                                      grammar_options(strict_case, spelling, sentences_only), env, guidance)
    row = reading(line, sentence)
    row['humanSpans'] = list(passive.human_spans(row['tree'], passive.human_entries(BUILD)))
    return dict(sentence=sentence, preview=stats, analysis=row)


def parse(sentence, rank=None, estimate=False, strict_case=True, spelling='CH', sentences_only=False,
          guidance=None, route=None):
    base = [str(BUILD / 'ace'), '-g', str(BUILD / 'gg.dat')]
    budget = ace_limits.GUIDED_MIB if guidance is not None else ace_limits.ARENA_MIB
    options = ace_limits.options(budget)
    options.extend(grammar_options(strict_case, spelling, sentences_only))
    report = (['-R', '-n', str(rank), '--feature-rank', str(rank)] if rank else
              ['--report-both', '-n', str(LIMIT + 1)])
    cmd = base + report + options
    start = time.monotonic()
    hints = []
    text = sentence
    env = dict(os.environ, LC_ALL='en_US.UTF-8')
    env.pop('TYPESAFE_API_KEY', None)
    oneshot = rank or estimate or os.environ.get('ACE_EXPLORER_ONESHOT') == '1'
    if oneshot:
        ace_worker.worker.close()
    if estimate:
        # Use the same grammar tokenizer as the first attempt, including
        # punctuation and original character offsets. ACE -E exits 255 even
        # when successful because this mode produces no readings.
        tokens = subprocess.run(base + ['-E', '-v'], input=sentence+'\n',
                                capture_output=True, encoding='utf8', timeout=8, env=env)
        seq = word_classes.aligned(sentence, tokens.stdout)
        text, hints = word_classes.tagged_input(seq)
        if not text or tokens.returncode not in (0, 255):
            raise RuntimeError("Keine sichere Zuordnung der Wortarten möglich.")
        cmd.append('-y')
    parallel = None
    if guidance is not None and not rank and not estimate and jev_search.eligible(sentence):
        # Do not keep an idle chart resident beside the parallel workers.
        ace_worker.worker.close()
        parallel = jev_search.search(BUILD / 'ace-jev', BUILD / 'gg.dat', sentence,
                                     grammar_options(strict_case, spelling, sentences_only),
                                     env, guidance, LIMIT)
    timeout = max(1, 45 - (time.monotonic() - start))
    if parallel is not None:
        rows, search = parallel
        return assemble(sentence, rows, round((time.monotonic()-start)*1000), strict_case,
                        spelling, sentences_only, search['edges'], search['ram'], search=search)
    if route is not None:
        proc = jev_search.features(BUILD / 'ace-jev', BUILD / 'gg.dat', sentence,
                                   grammar_options(strict_case, spelling, sentences_only),
                                   env, route, LIMIT)
    elif oneshot:
        proc = subprocess.run(cmd, input=text+'\n', capture_output=True,
                              timeout=timeout, encoding='utf8', env=env)
    else:
        proc = ace_worker.worker.run(cmd, text, env, timeout)
    # A complete unpartitioned retry may need the space reserved for a
    # simultaneous preview. Only reclaim it once the preview worker exits.
    if guidance is not None and re.search('memory limit|RAM limit|too much RAM', proc.stderr, re.I):
        with jev_preview.preview_slot:
            options = ace_limits.options() + grammar_options(strict_case, spelling, sentences_only)
            proc = ace_worker.worker.run(base + report + options, text, env,
                                         max(1, 45 - (time.monotonic() - start)))
    elapsed = round((time.monotonic() - start) * 1000)
    skipped = proc.returncode == 255 and proc.stdout.startswith('SKIP: ')
    if ((proc.returncode and not skipped) or
            re.search('memory limit|out of memory|exhausted|RAM limit|too much RAM|taking too long', proc.stderr, re.I)):
        raise RuntimeError("ACE konnte den Satz nicht abschließen. Bitte kürze ihn.")
    if rank:
        lines = proc.stdout.splitlines()
        udf = next(line[4:].strip() for line in lines if line.startswith('UDF '))
        avms = {k: v for _, k, v in (line.split(' ', 2) for line in lines if line.startswith('AVM '))}
        parents = {}
        for line in lines:
            if line.startswith('TYPE '):
                _, name, *types = line.split()
                parents[name] = list(dict.fromkeys(types))
        return dict(udf=udf, avms=avms, parents=parents)
    rows = [s for s in proc.stdout.splitlines() if s.startswith('[ LTOP:')]
    stats = re.search(r'added (\d+) / \d+ edges.*RAM:\s*(\d+)k', proc.stderr)
    diagnostic = proof = None
    if not rows:
        evidence = []
        diagnostic = diagnostics.explain(sentence, proc.stderr, base + options, env,
                                         strict_case, spelling, 45 - (time.monotonic() - start), evidence)
        if evidence:
            proof = reading(evidence[0], diagnostic['suggestion'])
            del proof['udf']
            def compact(node):
                node.pop('avm', None)
                for child in node['children']:
                    compact(child)
            compact(proof['tree'])
    return assemble(sentence, rows, elapsed, strict_case, spelling, sentences_only,
                    int(stats[1]) if stats else None, int(stats[2]) if stats else None,
                    diagnostic, proof, hints, estimate)


def assemble(sentence, rows, elapsed, strict_case, spelling, sentences_only, edges, ram,
             diagnostic=None, proof=None, hints=None, estimate=False, search=None):
    analyses = [reading(line, sentence) for line in rows[:LIMIT]]
    humans = passive.human_entries(BUILD)
    for row in analyses:
        row['humanSpans'] = list(passive.human_spans(row['tree'], humans))
    groups = group_readings(analyses)
    order = passive.reading_order(analyses, BUILD)
    preference = preferences.preferences(analyses, BUILD, order) if len(rows) <= LIMIT else None
    return dict(dictionary=dictionary_entries(analyses), diagnostic=diagnostic, diagnosticReading=proof, sentencesOnly=sentences_only, sentence=sentence, strictCase=strict_case, spelling=spelling, analyses=analyses, groups=groups, ms=elapsed,
                readingOrder=preference['order'] if preference else order,
                preference=preference,
                estimates=hints or [], canEstimate=not analyses and not estimate and word_classes.MODEL.is_file(),
                truncated=len(rows) > LIMIT, edges=edges, ram=ram, search=search)


# The health body is also used by existing macOS launchers.
INSTANCE = os.urandom(16).hex()


def installation():
    """Watch runtime files only. Never read the large grammar into memory."""
    files = {p for p in HERE.glob('*.py') if not p.name.startswith('test_')}
    files.update(HERE / name for name, _ in STATIC.values())
    files.update(BUILD / name for name in (
        'ace', 'ace-jev', 'gg.dat', 'gg-human.json', 'stts.json',
        'wiktionary-senses.tsv', 'gg/wiktionary-senses.tsv'))
    stamps = {}
    for path in files:
        try:
            info = path.stat()
        except OSError:
            continue
        stamps[path] = (info.st_ino, info.st_size, info.st_mtime_ns)
    return stamps


class ExplorerServer(ThreadingHTTPServer):
    # server_close joins active handlers before replacing the interpreter.
    daemon_threads = False

    def get_request(self):
        client, addr = super().get_request()
        client.settimeout(5)  # Bound idle browser preconnections during a restart.
        return client, addr


def start_maintenance():
    # Separate process so compression cannot delay requests or inherit the
    # listener during a hot restart. The worker serializes concurrent runs.
    if (BUILD / '.gg-auto-clean').is_file():
        try:
            return subprocess.Popen([sys.executable, str(HERE / 'build_cleanup.py'), '--apply'],
                                    stdin=subprocess.DEVNULL, close_fds=True)
        except OSError as exc:
            print('GG cleanup skipped:', exc, file=sys.stderr)


def serve(server):
    server.timeout = 1
    server.last = time.monotonic()
    current = pending = installation()
    worker = start_maintenance()
    revisit = time.monotonic() + 3600
    check = time.monotonic() + 1
    while time.monotonic() - server.last < 1800:
        server.handle_request()
        now = time.monotonic()
        if now < check:
            continue
        check = now + 1
        if worker is not None and worker.poll() is not None:
            worker = None
        if worker is None and now >= revisit:
            worker = start_maintenance()
            revisit = now + 3600
        snapshot = installation()
        if snapshot != pending:
            pending = snapshot
            continue
        if snapshot == current or LOCK.locked():
            continue
        # Skip incomplete builds and catch broken imports before giving up
        # the working server. A further file change triggers another check.
        command = [sys.executable, str(HERE / 'server.py')]
        if subprocess.run(command + ['--check']).returncode:
            current = snapshot
            continue
        if installation() != snapshot:
            continue
        # Keep the port bound across exec, including while handlers drain.
        listener = os.dup(server.fileno())
        server.server_close()
        os.set_inheritable(listener, True)
        os.execv(sys.executable, command + ['--listener', str(listener)])


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def reply(self, data, kind='application/json', status=200):
        self.send_response(status)
        if isinstance(data, dict):
            data = json.dumps(data, ensure_ascii=False).encode()
        if len(data) > 2000 and 'gzip' in self.headers.get('Accept-Encoding', ''):
            data = gzip.compress(data, compresslevel=2)
            self.send_header('Content-Encoding', 'gzip')
        self.send_header('Content-Type', kind+'; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('X-Explorer-Instance', INSTANCE)
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.end_headers()
        self.wfile.write(data)

    def allowed(self):
        host = f'127.0.0.1:{self.server.server_address[1]}'
        return self.headers.get('Host') == host and self.headers.get('Origin', 'http://'+host) == 'http://'+host

    def do_GET(self):
        if not self.allowed():
            return self.send_error(403)
        self.server.last = time.monotonic()
        if self.path == '/health':
            return self.reply(IDENTITY, 'text/plain')
        if self.path not in STATIC:
            return self.send_error(404)
        name, kind = STATIC[self.path]
        data = (HERE / name).read_bytes()
        if self.path == '/':
            data = data.replace(b'__EXPLORER_INSTANCE__', INSTANCE.encode(), 1)
        self.reply(data, kind)

    def do_POST(self):
        if not self.allowed() or self.path not in ('/parse', '/jev', '/preview') or self.headers.get_content_type() != 'application/json':
            return self.send_error(403)
        self.server.last = time.monotonic()
        try:
            size = int(self.headers.get('Content-Length', '0'))
            if not 0 < size <= 4096:
                raise ValueError
            body = json.loads(self.rfile.read(size))
            if self.path == '/jev':
                if not self.headers.get('Origin') or not isinstance(body, dict):
                    return self.send_error(403)
                token = body.get('token')
                if not isinstance(token, str) or not re.fullmatch('[a-f0-9]{48}', token):
                    return self.reply(dict(error='expired'), status=400)
                try:
                    return self.reply(jev.rank(token))
                except jev.Unavailable as exc:
                    return self.reply(dict(error=str(exc)), status=422)
            sentence = body['sentence']
            rank = body.get('rank')
            route = body.get('route')
            key = body.get('jevId')
            estimate = body.get('estimate', False)
            spelling = body.get('spelling', 'CH')
            if spelling not in ('CH', 'DE'):
                raise ValueError
            strict_case = body.get('strictCase', True)
            sentences_only = body.get('sentencesOnly', False)
            if not all(type(flag) is bool for flag in (estimate, strict_case, sentences_only)):
                raise ValueError
            if rank is not None and (type(rank) != int or not 1 <= rank <= LIMIT):
                raise ValueError
            if route is not None and (rank is None or estimate or not jev_search.valid_route(route, LIMIT)):
                raise ValueError
            if key is not None and (not isinstance(key, str) or not re.fullmatch('[a-f0-9]{32}', key)
                                    or not self.headers.get('Origin') or body.get('useJev') is not True
                                    or rank is not None or estimate):
                raise ValueError
            if not isinstance(sentence, str) or not 0 < len(sentence.strip()) <= 320 or any(ord(c)<32 for c in sentence):
                raise ValueError
        except (ValueError, TypeError, KeyError):
            return self.reply(dict(error='Bitte einen Satz mit höchstens 320 Zeichen eingeben.'), status=400)
        guide = jev_preview.guidance(key, sentence.strip()) if key else None
        if self.path == '/preview':
            if not self.headers.get('Origin') or rank is not None or estimate or body.get('useJev') is not True:
                return self.send_error(403)
            try:
                result = preview(sentence.strip(), strict_case, spelling, sentences_only, guide)
            except jev.Unavailable as exc:
                return self.reply(dict(error=str(exc)), status=422)
            except (ValueError, IndexError, TypeError, OSError, subprocess.TimeoutExpired, RecursionError):
                return self.reply(dict(error='skip'), status=422)
            return self.reply(result)
        if not LOCK.acquire(False):
            return self.reply(dict(error='ACE bearbeitet gerade einen anderen Satz.'), status=409)
        try:
            result = parse(sentence.strip(), rank, estimate, strict_case, spelling, sentences_only, guide, route)
        except subprocess.TimeoutExpired:
            return self.reply(dict(error='Zeitlimit von 45 Sekunden erreicht. Bitte kürze den Satz.'), status=422)
        except RuntimeError as e:
            return self.reply(dict(error=str(e)), status=422)
        except (OSError, ValueError, TypeError, IndexError, StopIteration, RecursionError):
            return self.reply(dict(error='Parserausgabe nicht lesbar. Bitte ACE mit --report-both neu bauen.'), status=500)
        finally:
            LOCK.release()
        if rank is None:
            ticket = jev.register(result)
            if ticket:
                result['jevTicket'] = ticket
        self.reply(result)


def main():
    options = argparse.ArgumentParser()
    options.add_argument('--open', action='store_true')
    options.add_argument('--port', type=int, default=PORT)
    options.add_argument('--check', action='store_true', help=argparse.SUPPRESS)
    options.add_argument('--listener', type=int, help=argparse.SUPPRESS)
    args = options.parse_args()
    if not all((BUILD / name).is_file() for name in ('ace', 'gg.dat')):
        raise SystemExit('Missing build/ace or build/gg.dat')
    if args.check:
        return
    if args.listener is not None:
        with socket.socket(fileno=args.listener) as listener:
            listener.set_inheritable(False)
            with ExplorerServer(listener.getsockname(), Handler, bind_and_activate=False) as server:
                server.socket.close()
                server.socket = listener
                serve(server)
        return
    url = f'http://127.0.0.1:{args.port}/'
    try:
        server = ExplorerServer(('127.0.0.1', args.port), Handler)
    except OSError:
        if args.open and urllib.request.urlopen(url+'health', timeout=3).read(100) == IDENTITY:
            webbrowser.open(url)
            return
        raise
    print(f"http://127.0.0.1:{server.server_port}/", flush=True)
    if args.open:
        threading.Thread(target=webbrowser.open, args=(url,), daemon=True).start()
    with server:
        serve(server)


if __name__ == '__main__':
    main()
