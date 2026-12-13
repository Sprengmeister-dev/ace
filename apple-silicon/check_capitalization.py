"""Reproduce the spelling comparison with two GG 1314 images."""
import argparse
import csv
from pathlib import Path

from check_adjunction import BUILD, parse


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('baseline', type=Path, help='image from GG commit 5d30a83')
    cli.add_argument('candidate', type=Path, nargs='?', default=BUILD / 'gg.dat')
    cli.add_argument('--tests', type=Path, default=BUILD / 'gg/tests')
    args = cli.parse_args()
    sentences = []
    for filename, n in [('imperative-comparison.tsv', 387), ('attachment.tsv', 88),
                        ('imperative-cases.tsv', 65)]:
        with (args.tests / filename).open(encoding='utf8') as stream:
            rows = list(csv.DictReader(stream, delimiter='\t'))
        if len(rows) != n:
            raise SystemExit(f'Expected {n} rows in {filename}.')
        sentences.extend(row['sentence'] for row in rows)
    with (args.tests / 'capitalization-changes.tsv').open(encoding='utf8') as stream:
        expected = {s: list(map(int, counts)) for s, *counts in list(csv.reader(stream, delimiter='\t'))[1:]}
    old, new = parse(args.baseline, sentences), parse(args.candidate, sentences)
    for sentence, a, b in zip(sentences, old, new):
        x, y = set(a), set(b)
        if len(a) == len(b) and x == y:
            continue
        result = [len(a), len(b), len(x), len(y), len(x-y), len(y-x)]
        if result != expected.pop(sentence, None) or bool(a) != bool(b):
            raise SystemExit(f'Unexpected change for {sentence} {result}')
    if expected:
        raise SystemExit(f'Missing changes for {list(expected)}')
    for image, rows in [(args.baseline, old), (args.candidate, new)]:
        print(f'{image}  {sum(map(bool, rows))}/{len(rows)} parsed, {sum(map(len, rows))} trees, '
              f'{sum(len(set(r)) for r in rows)} MRS groups')


if __name__ == '__main__':
    main()
