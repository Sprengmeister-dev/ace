"""Compare ACE rule filter tables in two native arm64 images of the same grammar.

Read only. The offsets refer to struct grammar in freeze.c and struct
rule_filters in rule.c. This is a development check for the GG compiler.
"""
import argparse
import mmap
from pathlib import Path
import struct

BASE = 0x8000000000
LABELS = ('nopack', 'nopacks', 'pack', 'packs', 'gpack', 'gpacks',
          'rftc', 'rltc', None, None, None, None,
          'nopack_nosplexrftc', 'pack_nosplexrftc')


def read_tables(data):
    if not data[:128].startswith(b'frozen grammar file: ace |'):
        raise ValueError('Not a frozen ACE image')
    count, = struct.unpack_from('<I', data, 132)
    address, = struct.unpack_from('<Q', data, 240)
    if not (0 < count <= len(data)**0.5 and BASE <= address < BASE+len(data)):
        raise ValueError('Unexpected header layout')
    for label, pointer in zip(LABELS, struct.unpack_from('<14Q', data, address-BASE)):
        if not label:
            continue
        offset = pointer-BASE
        if label in ('rftc', 'rltc'):
            if not 0 <= offset <= len(data)-8*count:
                raise ValueError(label)
            rows = struct.unpack_from(f'<{count}Q', data, offset)
            if any(row != rows[0]+i*count for i, row in enumerate(rows)):
                raise ValueError('Unexpected row layout for '+label)
            offset = rows[0]-BASE
        if not 0 <= offset <= len(data)-count*count:
            raise ValueError('Invalid table bounds for '+label)
        yield label, count, data[offset:offset+count*count]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('baseline', type=Path)
    parser.add_argument('candidate', type=Path)
    args = parser.parse_args()
    with args.baseline.open('rb') as a, args.candidate.open('rb') as b, \
            mmap.mmap(a.fileno(), 0, access=mmap.ACCESS_READ) as old, \
            mmap.mmap(b.fileno(), 0, access=mmap.ACCESS_READ) as new:
        checked = 0
        for x, y in zip(read_tables(old), read_tables(new)):
            label, n, table = x
            if x[:2] != y[:2]:
                parser.error('Different rule counts or table layout')
            if table != y[2]:
                k = next(i for i, (a, b) in enumerate(zip(table, y[2])) if a != b)
                parser.error(f'{label} differs at row {k//n}, column {k%n}')
            checked += len(table)
        print(f'All {checked:,} cells match across 10 rule filter tables.')


if __name__ == '__main__':
    main()
