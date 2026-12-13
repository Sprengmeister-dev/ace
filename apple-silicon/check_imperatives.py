"""Compare GG 1313 and GG 1314 with the canonicalization used by ACE Explorer."""
import argparse
import csv
from pathlib import Path

from check_adjunction import BUILD, parse


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('baseline', type=Path)
    cli.add_argument('candidate', type=Path, nargs='?', default=BUILD / 'gg.dat')
    cli.add_argument('--tests', type=Path, default=BUILD / 'gg/tests')
    args = cli.parse_args()
    for table, size in [('imperative-comparison.tsv', 387), ('imperative-cases.tsv', 65)]:
        with (args.tests / table).open(encoding='utf8') as f:
            rows = list(csv.reader(f, delimiter='\t'))[1:]
        inputs = [row[0] for row in rows]
        if len(inputs) != size or len(set(inputs)) != size:
            raise SystemExit(f'{table} requires {size} distinct sentences.')
        old, new = parse(args.baseline, inputs), parse(args.candidate, inputs)
        for row, a, b in zip(rows, old, new):
            x, y = set(a), set(b)
            actual = [len(a), len(b), len(x), len(y), len(x-y), len(y-x)]
            if actual != list(map(int, row[1:])):
                raise SystemExit(f'{row[0]}  Expected {row[1:]}, got {actual}.')
        print(f'{table}  {size} inputs, {sum(map(bool, old))} -> {sum(map(bool, new))} parsed.')


if __name__ == '__main__':
    main()
