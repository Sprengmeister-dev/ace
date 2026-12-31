"""Compare parser work and arena use, including reuse after sentence boundaries."""
import argparse
import os
from pathlib import Path
import subprocess
from check_deferred import ACCEPT, CASES, ROOTS, STATS, parse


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
    parser.add_argument('--ace', default='build/ace')
    args = parser.parse_args()
    check_recovery(args.ace, args.image)
    for n in (1, 32):
        old = parse(args.reference, args.image, False, n)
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
