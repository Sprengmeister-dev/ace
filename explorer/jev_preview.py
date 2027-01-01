"""Speculative first reading and shared Jev predictions for parallel search."""
from collections import defaultdict
from concurrent.futures import Future, ThreadPoolExecutor, TimeoutError as FutureTimeout
import json
import re
import socket
import subprocess
import threading
import time

if __package__:
    from . import ace_limits, jev
else:
    import ace_limits
    import jev

FORMS = {
    'finite_main': 'finites Verb in Erst- oder Zweitstellung, auch Hilfsverb',
    'finite_end': 'finites Verb in Endstellung des Nebensatzes',
    'perfect': 'Partizip II im Perfekt oder Plusquamperfekt, auch worden',
    'passive': 'Partizip II eines passivierten Vollverbs, auch im zusammengesetzten Passiv',
    'inf': 'Infinitiv, auch Hilfsverb',
    'det': 'Artikel oder Begleiter eines Nomens',
    'noun': 'Nomen oder Eigenname',
    'rel': 'Relativpronomen',
    'pron': 'anderes Pronomen',
    'prep': 'Präposition',
    'other': 'sonstiges Wort, z.B. Adverb, Konjunktion, Adjektiv',
}
FUNCTIONS = {
    'perfect': 'Hilfsverb für Perfekt oder Plusquamperfekt',
    'passive': 'Hilfsverb des Passivs',
    'future': 'Hilfsverb für Futur oder Vermutung',
    'other': 'andere Funktion, z.B. Kopula, Vollverb oder Possessivwort',
}
AUX_WORDS = frozenset("""
    sein bin bist ist sind seid war warst wart waren sei seist seien seiet wäre wärst wären wäret gewesen
    werden werde wirst wird werdet wurde wurdest wurden wurdet würden würde würdest würdet worden geworden
    haben habe hast hat habt hatte hattest hatten hattet hätte hättest hätten hättet gehabt
""".split())
AUX_TYPES = {'werden-aux-le': 'future', 'werden-pas-le': 'passive',
             'sein-pas-le': 'passive', 'sein-perfect-le': 'perfect', 'haben-temp-le': 'perfect'}
_network = ThreadPoolExecutor(max_workers=1, thread_name_prefix='jev')
preview_slot = threading.Lock()


def questions(sentence):
    tasks = {}
    for match in re.finditer(r"[^\W\d_]+(?:[-'’][^\W\d_]+)*", sentence):
        start = match.start()
        lead = f'Im deutschen Satz ist das Wort „{match[0]}“ an Zeichenposition {start} (nullbasiert)'
        tasks[f'w{start}'] = dict(type='choice', instructions=lead+' welche grammatische Form?', criteria=FORMS)
        if match[0].lower() in AUX_WORDS:
            tasks[f'a{start}'] = dict(type='choice', instructions=lead+' welches Hilfsverb bzw. andere Funktion?',
                                     criteria=FUNCTIONS)
    return dict(model='jev-latest', state={'Satz': sentence}, questions=tasks)


def predict(question):
    before = time.monotonic()
    result = jev.request(json.dumps(question, ensure_ascii=False).encode())
    predictions = {key: jev.distribution(result, key, item['criteria'])
                   for key, item in question['questions'].items()}
    return predictions, round(1000*(time.monotonic()-before))


def form(category, chain):
    if 'perfective-non-fin-lrule' in chain:
        return 'perfect'
    if 'tensed-non-fin-lrule' in chain:
        return 'inf'
    if any('passiv' in rule for rule in chain):
        return 'passive'
    if any(rule.startswith('vx-') for rule in chain):
        if 'fin-lrule' in chain:
            return 'finite_end'
        if any(r.endswith('silr-lrule') and 'non-fin' not in r for r in chain):
            return 'finite_main'
        if any('sup-perf' in r or 'sup-bare' in r for r in chain):
            return 'unfinished'
        return 'other'
    if category.endswith('det-le'):
        return 'det'
    if 'relative-np' in category:
        return 'rel'
    if 'pron-' in category:
        return 'pron'
    if category.endswith('noun-le'):
        return 'noun'
    if 'prep-le' in category:
        return 'prep'
    return 'other'


def modal_zu(arcs, predictions):
    """Prefer the modal passive when ACE can build a whole zu ... sein chain.

    Jev labels the infinitive, but the GG derives it via a passive rule.
    Only override the preview for adjacent arcs with all three lexical
    witnesses. Separate tokenizations keep their own candidates.
    """
    if not any(e[3] == 'zu-dummy' for entries in arcs.values() for e in entries):
        return {}
    markers, verbs, modals, links = (defaultdict(list) for _ in range(4))
    for arc, entries in arcs.items():
        left, right, start, _ = arc
        scores = predictions.get('w'+start, {})
        infinitive = scores.get('inf', 0) >= .5
        for entry in entries:
            _, kind, _, cat, rules = entry
            if cat == 'zu-dummy':
                markers[right].append((arc, entry))
            elif cat.endswith('coord-conj-le'):
                links[right].append(left)
            elif infinitive and cat == 'sein-modal-le' and kind == 'inf':
                modals[left].append((arc, entry))
            elif (infinitive and cat == 'actor-nonresult-le'
                  and 'pers-passiv-lrule-1' in rules
                  and any('sup-bare' in r for r in rules)):
                verbs[right].append((arc, entry))
    preferred = defaultdict(list)
    for end, heads in modals.items():
        pending, visited = [end], set()
        while pending:
            position = pending.pop()
            if position in visited:
                continue
            visited.add(position)
            for verb, v in verbs.get(position, ()):
                for marker, z in markers.get(verb[0], ()):
                    preferred[marker].append(z)
                    preferred[verb].append(v)
                    for head, h in heads:
                        preferred[head].append(h)
                    pending.extend(links.get(marker[0], ()))
    return preferred


def mask(lines, predictions):
    # Keep each lattice arc separately, including alternate tokenizations.
    # A missing or weak prediction leaves all its candidates eligible.
    arcs = defaultdict(list)
    for index, line in enumerate(lines):
        left, right, category, *rules, start, end = line.split('\t')
        rules = tuple(r.lower() for r in rules)
        arcs[left, right, start, end].append((index, form(category, rules),
                                             AUX_TYPES.get(category, 'other'), category, rules))
    selected = bytearray(b'0'*len(lines))
    modal = modal_zu(arcs, predictions)
    for arc, entries in arcs.items():
        if arc in modal:
            for e in modal[arc]:
                selected[e[0]] = ord('1')
            continue
        start = arc[2]
        for prefix, column in [('w', 1), ('a', 2)]:
            distribution = predictions.get(prefix+start, {})
            scores = [distribution.get(e[column], 0) for e in entries]
            peak = max(scores)
            # An auxiliary assessment can refer to the entire verb cluster.
            # Do not force its runner-up onto a verb lacking the winning type.
            if prefix == 'a' and peak < max(distribution.values(), default=0):
                continue
            if peak >= .15:
                entries = [e for e, score in zip(entries, scores) if score >= .25*peak]
        words = predictions.get('w'+start, {})
        best = max(words, key=words.get) if words else None
        auxiliary = predictions.get('a'+start)
        if best == 'prep':
            # Prefer ordinary NP complements over specialized bare noun,
            # interval and extraction constructions in the first attempt.
            ordinary = ('mod-prep-le', 'comp-prep-le', 'wechsel-prep-le', 'destination-wechsel-prep-le')
            entries = [e for e in entries if e[3] in ordinary and
                       not any('slash' in r for r in e[4])] or entries
            # Try verbal attachment before attachment inside an NP.
            entries = [e for e in entries if 'full-prep-noun-to-verb-mod-lrule' in e[4]] or entries
        elif best == 'passive':
            entries = [e for e in entries if any(r.startswith('pers-passiv') for r in e[4])] or entries
            # Prefer a simple transitive frame to a secondary predicate or AcI.
            entries = [e for e in entries if e[3] == 'actor-nonresult-le'] or entries
        elif best == 'inf' and auxiliary and max(auxiliary, key=auxiliary.get) != 'other':
            entries = [e for e in entries if e[3] in AUX_TYPES and 'tensed-non-fin-lrule' in e[4]] or entries
        elif best == 'finite_main' and auxiliary:
            function = max(auxiliary, key=auxiliary.get)
            entries = [e for e in entries if e[2] == function] or entries
        for e in entries:
            selected[e[0]] = ord('1')
    return selected


# Two same-origin HTTP requests correspond to one click. Only the explicit
# preview request can start a paid prediction. The other request subscribes
# to it and can always fall back to ordinary ACE.
_pending = {}
_pending_lock = threading.Lock()


def guidance(key, sentence):
    with _pending_lock:
        now = time.monotonic()
        for k in list(_pending):
            if _pending[k][0] <= now:
                del _pending[k]
        identity = key, sentence
        if identity not in _pending:
            if len(_pending) >= 16:
                del _pending[next(iter(_pending))]
            _pending[identity] = now+30, Future()
        return _pending[identity][1]


def preview(binary, image, sentence, options, env, shared=None):
    if not binary.is_file():
        raise jev.Unavailable('build')
    question = questions(sentence)
    if not 1 <= len(question['questions']) <= 80 or not preview_slot.acquire(False):
        raise jev.Unavailable('skip')
    try:
        if shared is not None and (shared.done() or shared.running()):
            raise jev.Unavailable('skip')
        return _preview(binary, image, sentence, options, env, question, shared)
    finally:
        preview_slot.release()


def replay(binary, image, sentence, options, env, predictions):
    """Parse again with local Jev hints, without submitting a network task."""
    future = Future()
    future.set_result((predictions, 0))
    return _preview(binary, image, sentence, options, env, None, None, cached=future)


def _preview(binary, image, sentence, options, env, question, shared, *, cached=None):
    # Only our private socket carries lexical data. Jev receives the sentence
    # and ordinary grammatical questions while ACE prepares the lattice.
    start = time.monotonic()
    cmd = [binary, '-g', image, '--report-both', '-n', '1', '--timeout', '5',
           *ace_limits.options(ace_limits.PREVIEW_MIB), *options]
    parent, child = socket.socketpair()
    with parent, child:
        parent.settimeout(5)
        fd = child.fileno()
        with subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                              stderr=subprocess.PIPE, pass_fds=(fd,),
                              env=dict(env, ACE_PREVIEW_FD=str(fd))) as proc:
            child.close()

            def publish():
                if shared is not None and not shared.set_running_or_notify_cancel():
                    raise jev.Unavailable('skip')
                try:
                    result = predict(question)
                except jev.Unavailable as exc:
                    if shared is not None:
                        shared.set_exception(jev.Unavailable(str(exc)))
                    raise
                if shared is not None:
                    shared.set_result(result)
                return result

            future = cached if cached is not None else _network.submit(publish)
            try:
                proc.stdin.write((sentence+'\n').encode())
                proc.stdin.flush()
                with parent.makefile('rb') as stream:
                    count = int(stream.readline(16))
                    if not 1 <= count <= 16000:
                        raise jev.Unavailable('skip')
                    lines = [stream.readline(4096).decode().rstrip('\n') for _ in range(count)]
                predictions, network_ms = future.result(timeout=5)
                selected = mask(lines, predictions)
                if b'0' not in selected:
                    raise jev.Unavailable('skip')
                parent.sendall(selected)
                out, err = proc.communicate(timeout=6)
            except FutureTimeout as exc:
                raise jev.Unavailable('service') from exc
            finally:
                future.cancel()
                if proc.poll() is None:
                    proc.kill()
    rows = [line for line in out.decode().splitlines() if line.startswith('[ LTOP:')]
    if proc.returncode or len(rows) != 1 or re.search(b'limit|too much RAM|exhausted|too long', err):
        raise jev.Unavailable('skip')
    ram = re.search(rb'RAM:\s*(\d+)k', err)
    return rows[0], dict(aceRamKiB=int(ram[1]) if ram else None,
                         ms=round(1000*(time.monotonic()-start)), networkMs=network_ms,
                         total=count, kept=selected.count(b'1'))
