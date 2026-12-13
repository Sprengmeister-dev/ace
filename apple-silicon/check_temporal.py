"""Reproduce the GG 1312 to 1313 comparison on the targeted input set."""
import argparse
import csv
from pathlib import Path

from check_adjunction import BUILD, parse


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('baseline', type=Path)
    parser.add_argument('candidate', type=Path, nargs='?', default=BUILD / 'gg.dat')
    parser.add_argument('--table', type=Path, default=BUILD / 'gg/tests/temporal-comparison.tsv')
    args = parser.parse_args()
    with args.table.open(encoding='utf8') as f:
        expected = list(csv.reader(f, delimiter='\t'))[1:]
    sentences = [row[0] for row in expected]
    if len(set(sentences)) != 387 or len(sentences) != 387:
        raise SystemExit('Expected the 387 distinct GG 1313 comparison inputs.')
    old, new = parse(args.baseline, sentences), parse(args.candidate, sentences)
    removed = added = 0
    for row, a, b in zip(expected, old, new):
        x, y = set(a), set(b)
        actual = [len(a), len(b), len(x), len(y), len(x-y), len(y-x)]
        if actual != list(map(int, row[1:])) or (x and not y):
            raise SystemExit(f'{row[0]}  Expected {row[1:]}, got {actual}.')
        removed += len(x-y)
        added += len(y-x)
    print(f'{len(sentences)} inputs. {sum(map(bool, old))} -> {sum(map(bool, new))} parsed. '
          f'{removed} MRS groups removed and {added} added.')


if __name__ == '__main__':
    main()
