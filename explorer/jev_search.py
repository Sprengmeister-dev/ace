"""Parallel exhaustive search over disjoint cuts of ACE's lexical lattice.

After sort_lattice(), every complete path crosses any given cut exactly
once. A prediction chooses *where* to split. It cannot remove a path.
Workers keep ACE's seed order and receive every edge outside the cut.
"""
from collections import Counter
from concurrent.futures import ThreadPoolExecutor, TimeoutError as FutureTimeout
import math
import re
import socket
import subprocess

if __package__:
    from . import jev
else:
    import jev

WORKERS = 4
# Only speculate on long clauses with a potential werden auxiliary.
# Inside this gate Jev identifies the participle, including in verb-final order.
WERDEN = frozenset('werde wirst wird werden werdet wurde wurdest wurden wurdet '
                   'worden würde würdest würden würdet werdest ward'.split())
STATS = re.compile(r'NOTE: (\d+) readings, added (\d+) / \d+ edges.*RAM:\s*(\d+)k')
SCORE = re.compile(r'\s+;\s+\(\d+ \S+ (\S+) ')
FAILURE = re.compile(r'limit|exhausted|too much RAM|out of memory|too long|timeout|conditional fallback root', re.I)


class Retry(Exception):
    """Discard the whole attempt and use ordinary ACE."""


def eligible(sentence):
    words = re.findall(r"[^\W\d_]+", sentence.lower())
    return len(words) >= 10 and not WERDEN.isdisjoint(words)


def pivot(lines, guidance):
    # Prefer a wide lexical fan-out at a likely passive participle. Splitting
    # on a frequent auxiliary can duplicate most of the chart in every worker.
    counts = Counter()
    for line in lines:
        left, right, category, *rules, lexeme, start, end = line.split('\t')
        if any(r.startswith('pers-passiv') for r in rules):
            counts[int(left), start] += 1
    if max(counts.values(), default=0) < WORKERS:
        raise Retry
    predictions, _ = guidance.result(timeout=.4)
    choices = []
    for (position, start), width in counts.items():
        score = predictions.get('w'+start, {}).get('passive', 0)
        if width >= WORKERS and score >= .5:
            choices.append((width*score, position))
    if not choices:
        raise Retry
    return max(choices)[1]


def partition(lines, cut, part):
    owners = {}
    mask = bytearray(b'1' * len(lines))
    for index, line in enumerate(lines):
        left, right, _ = line.split('\t', 2)
        if not 0 <= int(left) < int(right):
            raise Retry
        if int(left) <= cut < int(right):
            # Keep indistinguishable descriptions together, including all
            # lexical edges for alternate tokenizations spanning the cut.
            owner = owners.setdefault(line, len(owners) % WORKERS)
            if owner != part:
                mask[index] = ord('0')
    if len(owners) < WORKERS:
        raise Retry
    return mask


def worker(binary, image, sentence, options, env, part, cut, rank, limit):
    report = ['-R', '-n', str(rank), '--feature-rank', str(rank)] if rank else [
        '--report-both', '-n', str(limit+1)]
    cmd = [binary, '-g', image, *report, '--max-chart-megabytes', '384',
           '--max-unpack-megabytes', '384', '--timeout', '8', *options]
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
                    if not header.startswith(b'PART1 '):
                        raise Retry
                    count = int(header[6:])
                    if not 1 <= count <= 16000:
                        raise Retry
                    lines = tuple(stream.readline(4096).decode().rstrip('\n') for _ in range(count))
                if not isinstance(cut, int):
                    cut = pivot(lines, cut)
                parent.sendall(partition(lines, cut, part))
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
    return lines, cut, proc, n, edges, ram


def merge(parts, limit):
    lines, cut = parts[0][:2]
    merged, edges, ram = [], 0, 0
    if len(parts) != WORKERS:
        raise Retry
    for part, (other, position, proc, n, work, usage) in enumerate(parts):
        if other != lines or position != cut:
            raise Retry
        rows = [line for line in proc.stdout.splitlines() if line.startswith('[ LTOP:')]
        if len(rows) != n:
            raise Retry
        for local, line in enumerate(rows, 1):
            match = SCORE.search(line)
            if not match or not math.isfinite(score := float(match[1])):
                raise Retry
            merged.append((score, line, [cut, part, local]))
        edges += work
        ram += usage
    if not 0 < len(merged) <= limit:
        # Keep ACE's own diagnostics, fallback roots and top-N policy.
        raise Retry
    merged.sort(key=lambda item: -item[0])
    if any(a[0] == b[0] and a[2][1] != b[2][1] for a, b in zip(merged, merged[1:])):
        raise Retry  # Cross-worker tie needs ACE's original tie break.
    return [entry[1] for entry in merged], dict(workers=WORKERS, edges=edges, ram=ram,
                                               routes=[entry[2] for entry in merged])


def search(binary, image, sentence, options, env, guidance, limit):
    if guidance is None or not eligible(sentence) or not binary.is_file():
        return None
    try:
        with ThreadPoolExecutor(WORKERS) as pool:
            jobs = [pool.submit(worker, binary, image, sentence, options, env,
                                part, guidance, None, limit) for part in range(WORKERS)]
            return merge([job.result() for job in jobs], limit)
    except (Retry, jev.Unavailable, FutureTimeout, OSError, ValueError, subprocess.TimeoutExpired):
        return None


def valid_route(route, limit):
    return (isinstance(route, list) and len(route) == 3 and all(type(i) is int for i in route)
            and 0 <= route[0] <= 16000 and 0 <= route[1] < WORKERS and 1 <= route[2] <= limit)


def features(binary, image, sentence, options, env, route, limit):
    cut, part, local = route
    try:
        return worker(binary, image, sentence, options, env, part, cut, local, limit)[2]
    except (Retry, OSError, ValueError, subprocess.TimeoutExpired) as exc:
        raise RuntimeError('Teilbaum nicht mehr verfügbar. Bitte erneut analysieren.') from exc
