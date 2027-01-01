"""Compare the ranking and complete derivation trees, ignoring the MRS field."""
import argparse
import os
from pathlib import Path
import re
import statistics
import subprocess
import time

from check_deferred import CASES, ACCEPT, ROOTS, STATS

LONG = [
    ACCEPT[-1],
    "Der Mann, der die Frau mit dem Fernglas gesehen hat, schläft.",
    "Ich glaube, dass Karl für die große und Maria glaubt, dass Heinz für die kleine Lösung eintritt.",
    "Wird der Mann von der Frau mit dem Fernglas gesehen worden sein?",
    "Der Mann, der gestern mit seiner Frau in die Stadt gefahren ist, haben mir erzählt, dass er dort einen alten Freund getroffen hat.",
]


def run(binary, image, sentences, limit):
    start = time.monotonic()
    proc = subprocess.run(
        [binary, '-g', image, '-r', ROOTS, '-n', str(limit), '--timeout', '25',
         '--max-chart-megabytes', '900', '--max-unpack-megabytes', '900'],
        input=''.join(s + '\n' for s in sentences), capture_output=True,
        encoding='utf8', env=dict(os.environ, LC_ALL='en_US.UTF-8'), check=True)
    elapsed = time.monotonic() - start
    if re.search(r'limit|exhausted|too (?:much RAM|long)|ERROR', proc.stderr, re.I):
        raise RuntimeError(proc.stderr)
    stats = [tuple(map(int, r)) for r in STATS.findall(proc.stderr)]
    trees = []
    for line in proc.stdout.splitlines():
        if line.startswith(('SENT:', 'SKIP:')):
            trees.append([])
        elif line.startswith('[ LTOP:'):
            _, sep, derivation = line.partition(' ; ')
            if not sep or not derivation.lstrip().startswith('('):
                raise ValueError('Missing ACE derivation')
            trees[-1].append(derivation)
    if len(stats) != len(sentences) or len(trees) != len(sentences):
        raise RuntimeError('Cannot align all sentences')
    for sentence, row, results in zip(sentences, stats, trees):
        if row[0] != len(results) or row[0] >= limit:
            raise RuntimeError(('incomplete enumeration', sentence, row))
        if sentence in CASES and bool(results) != (sentence in ACCEPT):
            raise AssertionError(('grammar control', sentence))
    return elapsed, stats, trees


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('image', type=Path)
    parser.add_argument('--reference', required=True)
    parser.add_argument('--ace', default='build/ace')
    parser.add_argument('--repeat', type=int, default=1)
    args = parser.parse_args()
    if args.repeat < 1:
        parser.error('--repeat must be positive')
    for sentences in (CASES + CASES[::-1], LONG):
        times = [[], []]
        for i in range(args.repeat):
            order = [args.reference, args.ace]
            if i % 2:
                order.reverse()
            results = [run(b, args.image, sentences, 501) for b in order]
            if i % 2:
                results.reverse()
            (_, old, before), (_, new, after) = results
            for j, text in enumerate(sentences):
                if old[j][:-1] != new[j][:-1] or before[j] != after[j]:
                    raise AssertionError((text, old[j], new[j], 'chart or tree mismatch'))
            for bucket, result in zip(times, results):
                bucket.append(result[0])
        a, b = map(statistics.median, times)
        print(f'{len(sentences)} inputs, {sum(map(len, before))} matching ranked trees, '
              f'{args.repeat} pairs, median {a:.3f} -> {b:.3f} seconds ({a/b:.2f}x)', flush=True)


if __name__ == '__main__':
    main()
