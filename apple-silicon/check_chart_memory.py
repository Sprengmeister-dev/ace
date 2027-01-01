"""Compare parser work and arena use, including reuse after sentence boundaries."""
import argparse
import os
from pathlib import Path
import subprocess
import time
from check_deferred import ACCEPT, CASES, ROOTS, STATS, parse


def sample(ace, image, sentences):
    """One process for the whole file, including lines that reach a limit."""
    start = time.monotonic()
    proc = subprocess.run(
        [ace, '-g', image, '-r', ROOTS, '-n', '1', '--timeout', '14',
         '--max-chart-megabytes', '900', '--max-unpack-megabytes', '900'],
        input=''.join(s + '\n' for s in sentences), stdout=subprocess.DEVNULL,
        stderr=subprocess.PIPE, check=True, encoding='utf8',
        env=dict(os.environ, LC_ALL='en_US.UTF-8'))
    seconds = time.monotonic() - start
    rows = []
    limited = False
    for line in proc.stderr.splitlines():
        if any(word in line for word in ('too much RAM', 'limit', 'exhausted', 'too long')):
            limited = True
        match = STATS.search(line)
        if match or line.startswith('NOTE: ignoring '):
            counts = tuple(map(int, match.groups())) if match else ()
            rows.append((limited, counts))
            limited = False
    if limited or len(rows) != len(sentences):
        raise RuntimeError('Incomplete ACE statistics, cannot align sample')
    print(f'{ace}: {seconds:.2f} s, {len(rows)} inputs, '
          f'{sum(limit for limit, _ in rows)} limits, '
          f'{sum(not r for _, r in rows)} skipped', flush=True)
    return rows


def check_sample(args):
    sentences = args.sample.read_text(encoding='utf8').splitlines()
    if not sentences or any(not s.strip() for s in sentences):
        raise ValueError('Expected one sentence per line')
    old = sample(args.reference, args.reference_image or args.image, sentences)
    new = sample(args.ace, args.image, sentences)
    done = []
    for i, ((la, a), (lb, b)) in enumerate(zip(old, new), 1):
        if lb and not la:
            raise AssertionError(('new resource limit', i))
        if la or lb:
            continue
        if bool(a) != bool(b) or a[:-1] != b[:-1]:
            raise AssertionError(('different chart or reading counts', i, a, b))
        if a:
            done.append((a[-1], b[-1]))
    if not done:
        raise AssertionError('No complete pairs')
    print(f'{len(done)} complete pairs with matching counts, summed arena KiB '
          f'{sum(a for a, b in done)} -> {sum(b for a, b in done)}')


def check_recovery(ace, image):
    # Deliberately exhaust chart construction, then ranked enumeration.
    # The process must serve the next sentence even after a non-local exit.
    short = "Peter schläft."
    for chart, unpack, warning in [(12, 900, 'too much RAM'),
                                    (900, 12, 'hit RAM limit while unpacking')]:
        result = subprocess.run(
            [ace, '-g', image, '-r', ROOTS, '-R', '-n', '1', '--timeout', '14',
             '--max-chart-megabytes', str(chart), '--max-unpack-megabytes', str(unpack)],
            input=f'{short}\n{ACCEPT[-1]}\n{short}\n', capture_output=True, check=True,
            encoding='utf8', env=dict(os.environ, LC_ALL='en_US.UTF-8'))
        rows = STATS.findall(result.stderr)
        if (warning not in result.stderr or len(rows) not in (2, 3)
                or rows[0][0] != '1' or rows[0][:-1] != rows[-1][:-1]
                or (len(rows) == 3 and rows[1][0] != '0')):
            raise AssertionError(result.stderr)
        print(f'Recovered from {warning}', flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('image', type=Path)
    parser.add_argument('--reference', required=True)
    parser.add_argument('--reference-image', type=Path, help='Same grammar sources, legacy layout')
    parser.add_argument('--ace', default='build/ace')
    parser.add_argument('--sample', type=Path, help='Compare a file instead of the fixed controls')
    args = parser.parse_args()
    if args.sample:
        return check_sample(args)
    check_recovery(args.ace, args.image)
    for n in (1, 32):
        old = parse(args.reference, args.reference_image or args.image, False, n)
        new = parse(args.ace, args.image, False, n)
        for sentence, left, right in zip(CASES + CASES[::-1], old, new):
            if left[:-1] != right[:-1]:
                raise AssertionError((sentence, left, right))
        before, after = [sum(row[-1] for row in rows) for rows in (old, new)]
        if after >= before:
            raise AssertionError(('no aggregate improvement', before, after))
        print(f'{len(old)} inputs, n={n}, matching reading counts and chart counters, '
              f'sum of arena KiB {before} -> {after}', flush=True)


if __name__ == '__main__':
    main()
