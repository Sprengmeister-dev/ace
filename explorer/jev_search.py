"""Parallel exhaustive search over disjoint cuts of ACE's lexical lattice.

After sort_lattice(), every complete path crosses any given cut exactly
once. Predictions can choose the cut, but cannot remove a path.
Workers keep ACE's seed order and receive every edge outside the cut.
"""
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor, TimeoutError as FutureTimeout
import math
import re
import socket
import subprocess
from typing import NamedTuple

if __package__:
    from . import ace_limits, jev, jev_preview
else:
    import ace_limits
    import jev
    import jev_preview

# The surface gate only avoids starting a probe on short or simple clauses.
# Confirm actual nonfinite forms on the ACE lattice before spawning peers.
MODALS = re.compile(r'(?:kann|darf|will|mag)(?:st)?|muss(?:t)?|'
                    r'(?:könn|müss|dürf|soll|woll|mög)(?:e|en|t|est|et|st)?|'
                    r'(?:konn|könn|muss|müss|durf|dürf|soll|woll|moch|möch)t(?:e|en|est|et)')
MIN_WIDTH = 4
MAX_WORKERS = 3
STATS = re.compile(r'NOTE: (\d+) readings, added (\d+) / \d+ edges.*RAM:\s*(\d+)k')
SCORE = re.compile(r'\s+;\s+\(\d+ \S+ (\S+) ')
FAILURE = re.compile(r'limit|exhausted|too much RAM|out of memory|too long|timeout|conditional fallback root', re.I)


class Retry(Exception):
    """Discard the whole attempt and use ordinary ACE."""


class Plan(NamedTuple):
    cut: int
    workers: int
    by_lexeme: bool


SERIAL = Plan(-1, 1, False)


def eligible(sentence):
    words = re.findall(r"[^\W\d_]+", sentence.lower())
    return len(words) >= 10 and any(w in jev_preview.AUX_WORDS or MODALS.fullmatch(w)
                                    for w in words)


def plan_search(lines, sentence, guidance):
    counts = defaultdict(Counter)
    # A possible form of werden may also support a passive in a verb cluster.
    werden = False
    preps = set()
    for line in lines:
        left, right, category, *rules, lexeme, start, end = line.split('\t')
        if 'prep-le' in category:
            preps.add(int(left))
        if category == 'werden-pas-le':
            werden = True
        if category in jev_preview.AUX_TYPES or start == '-1':
            continue
        kind = jev_preview.form(category, tuple(r.lower() for r in rules))
        if kind == 'passive' and not any(r.startswith('pers-passiv') for r in rules):
            continue
        if kind in ('passive', 'perfect', 'inf'):
            counts[int(left), start][kind] += 1

    candidates = {}
    for key, forms in counts.items():
        _, start = key
        # Do not split on an ambiguous auxiliary, e.g. infinitival "sein".
        word = re.match(r"[^\W\d_]+", sentence[int(start):])
        if not word or word[0].lower() in jev_preview.AUX_WORDS:
            continue
        forms = {k: n for k, n in forms.items() if n >= MIN_WIDTH}
        if not forms or not preps:
            continue
        candidates[key] = forms
    if not candidates:
        return SERIAL

    # With one nonfinite position there is no ranking decision to wait for.
    # Competing positions use the shared Jev predictions and ACE fan-out.
    if len(candidates) == 1:
        if guidance.done():
            guidance.result()  # Respect an already known service failure.
        (cut, _), forms = next(iter(candidates.items()))
    else:
        if all(set(forms) == {'perfect'} for forms in candidates.values()):
            return SERIAL
        predictions, _ = guidance.result(timeout=.4)
        choices = []
        for key, forms in candidates.items():
            scores = predictions.get('w'+key[1], {})
            for kind, width in forms.items():
                score = scores.get(kind, 0)
                if score < .5:
                    continue
                # Separate perfect clusters usually duplicate most of the
                # chart. Split a competing cluster only for a well-supported
                # passive or infinitive, where attachment work dominates.
                if kind == 'perfect':
                    continue
                choices.append((score*width, key))
        if not choices:
            return SERIAL
        _, (cut, start) = max(choices)
        forms = candidates[cut, start]
    # Starting a second process rarely pays off for a short active
    # perfect with an intervening object. Prefer a nearby PP (preposition
    # plus up to three tokens of complement) or a heavier passive cluster.
    if not werden and 'inf' not in forms and not any(0 < cut-p <= 4 for p in preps):
        return SERIAL
    # Multiple possible PP attachments make wide participial charts costly.
    # A third worker can keep these below the per-process memory limit.
    workers = 3 if werden and len(preps) >= 3 and 'passive' in forms and 'inf' not in forms else 2
    return Plan(cut, workers, 'inf' in forms or workers == 3)


def partition(lines, plan, part):
    mask = bytearray(b'1' * len(lines))
    if plan == SERIAL:
        # Reuse the probe with its entire lattice when no split pays off.
        return mask
    owners = {}
    for index, line in enumerate(lines):
        fields = line.split('\t')
        left, right = map(int, fields[:2])
        if not 0 <= left < right:
            raise Retry
        if left <= plan.cut < right:
            # Group inflectional variants of the same entry to avoid sending
            # all expensive bare infinitives to the same worker by coincidence.
            key = fields[-3] if plan.by_lexeme else line
            owner = owners.setdefault(key, len(owners) % plan.workers)
            if owner != part:
                mask[index] = ord('0')
    if len(owners) < plan.workers:
        raise Retry
    return mask


def worker(binary, image, sentence, options, env, part, plan, rank, limit):
    report = ['-R', '-n', str(rank), '--feature-rank', str(rank)] if rank else [
        '--report-both', '-n', str(limit+1)]
    cmd = [binary, '-g', image, *report, *ace_limits.options(ace_limits.GUIDED_MIB),
           '--timeout', '8', *options]
    parent, child = socket.socketpair()
    with parent, child:
        parent.settimeout(3)
        fd = child.fileno()
        with subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                              stderr=subprocess.PIPE, pass_fds=(fd,),
                              env=dict(env, ACE_PREVIEW_FD=str(fd), ACE_JEV_PARTITION='1')) as proc:
            child.close()
            try:
                proc.stdin.write((sentence+'\n').encode())
                proc.stdin.flush()
                with parent.makefile('rb') as stream:
                    header = stream.readline(32)
                    if not header.startswith(b'PART2 '):
                        raise Retry
                    count = int(header[6:])
                    if not 1 <= count <= 16000:
                        raise Retry
                    lines = tuple(stream.readline(4096).decode().rstrip('\n') for _ in range(count))
                if callable(plan):
                    plan = plan(lines)
                parent.sendall(bytes([plan.workers]) + partition(lines, plan, part))
                out, err = proc.communicate(timeout=10)
            finally:
                if proc.poll() is None:
                    proc.kill()
    proc = subprocess.CompletedProcess(cmd, proc.returncode, out.decode(), err.decode())
    match = STATS.search(proc.stderr)
    if not match or FAILURE.search(proc.stderr):
        raise Retry
    n, edges, ram = map(int, match.groups())
    if proc.returncode != (0 if n else 255) or n > limit:
        raise Retry
    return lines, plan, proc, n, edges, ram


def merge(parts, limit):
    if not parts:
        raise Retry
    lines, plan = parts[0][:2]
    merged, edges, ram = [], 0, 0
    if len(parts) != plan.workers:
        raise Retry
    for part, (other, position, proc, n, work, usage) in enumerate(parts):
        if other != lines or position != plan:
            raise Retry
        rows = [line for line in proc.stdout.splitlines() if line.startswith('[ LTOP:')]
        if len(rows) != n:
            raise Retry
        for local, line in enumerate(rows, 1):
            match = SCORE.search(line)
            if not match or not math.isfinite(score := float(match[1])):
                raise Retry
            merged.append((score, line, [plan.cut, part, local, plan.workers, plan.by_lexeme]))
        edges += work
        ram += usage
    if not 0 < len(merged) <= limit:
        # Keep ACE's own diagnostics, fallback roots and top-N policy.
        raise Retry
    merged.sort(key=lambda item: -item[0])
    if any(a[0] == b[0] and a[2][1] != b[2][1] for a, b in zip(merged, merged[1:])):
        raise Retry  # Cross-worker tie needs ACE's original tie break.
    return [entry[1] for entry in merged], dict(workers=plan.workers, edges=edges, ram=ram,
                                               routes=[entry[2] for entry in merged])


def search(binary, image, sentence, options, env, guidance, limit):
    if guidance is None or not eligible(sentence) or not binary.is_file():
        return None
    try:
        # The first worker is also the probe. Only it chooses the plan, so
        # network timing cannot change task assignment between processes.
        with ThreadPoolExecutor(MAX_WORKERS-1) as pool:
            jobs = []

            def launch(lines):
                plan = plan_search(lines, sentence, guidance)
                for part in range(1, plan.workers):
                    jobs.append(pool.submit(worker, binary, image, sentence, options,
                                            env, part, plan, None, limit))
                return plan

            first = worker(binary, image, sentence, options, env, 0, launch, None, limit)
            return merge([first] + [job.result() for job in jobs], limit)
    except (Retry, jev.Unavailable, FutureTimeout, OSError, ValueError, subprocess.TimeoutExpired):
        return None


def valid_route(route, limit):
    if not (isinstance(route, list) and len(route) == 5
            and all(type(i) is int for i in route[:4]) and type(route[4]) is bool):
        return False
    cut, part, local, workers, by_lexeme = route
    if not 1 <= local <= limit or not 0 <= part < workers:
        return False
    return Plan(cut, workers, by_lexeme) == SERIAL or (
        0 <= cut <= 16000 and 2 <= workers <= MAX_WORKERS)


def features(binary, image, sentence, options, env, route, limit):
    cut, part, local, workers, by_lexeme = route
    plan = Plan(cut, workers, by_lexeme)
    try:
        return worker(binary, image, sentence, options, env, part, plan, local, limit)[2]
    except (Retry, OSError, ValueError, subprocess.TimeoutExpired) as exc:
        raise RuntimeError('Teilbaum nicht mehr verfügbar. Bitte erneut analysieren.') from exc
