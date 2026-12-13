"""Compare per-sentence sets of GG semantics across two compiled grammar images."""
import argparse
import os
from pathlib import Path
import subprocess
import sys

HERE = Path(__file__).resolve().parent
BUILD = HERE.parent / 'build'
sys.path.insert(0, str(HERE.parent / 'explorer'))
from mrs_groups import canonical, read_mrs


def parse(image, sentences):
    result = subprocess.run(
        [BUILD / 'ace', '-g', image, '-n', '501', '-T', '--timeout', '12',
         '--max-chart-megabytes', '900', '--max-unpack-megabytes', '900'],
        input='\n'.join(sentences) + '\n', encoding='utf8', capture_output=True,
        env=dict(os.environ, LC_ALL='en_US.UTF-8'), check=True)
    if any(s in result.stderr for s in ('hit RAM limit', 'taking too long', 'too much RAM')):
        raise RuntimeError(result.stderr)
    rows = []
    for line in result.stdout.splitlines():
        if line.startswith(('SENT:', 'SKIP:')):
            rows.append([])
        elif line.startswith('[ LTOP:'):
            rows[-1].append(canonical(*read_mrs(line)))
    if len(rows) != len(sentences) or any(len(r) >= 501 for r in rows):
        raise RuntimeError(f'Incomplete comparison for {image}')
    return rows


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('baseline', type=Path, help='GG 1311 image with the participles patch')
    cli.add_argument('candidate', type=Path, nargs='?', default=BUILD / 'gg.dat')
    args = cli.parse_args()
    sentences = (HERE / 'gg-adjunction.txt').read_text(encoding='utf8').splitlines()
    old = parse(args.baseline, sentences)
    new = parse(args.candidate, sentences)
    for sentence, a, b in zip(sentences, old, new):
        x, y = set(a), set(b)
        if x != y:
            raise SystemExit(f'{sentence}  Lost {len(x-y)} MRS groups, gained {len(y-x)}.')
    before, after = sum(map(len, old)), sum(map(len, new))
    if not after or after >= before:
        raise SystemExit(f'Expected fewer derivations, found {before} -> {after}.')
    print(f'{len(new)} sentences, {sum(map(bool, new))} parsed. '
          f'{before} -> {after} derivations. '
          f'{sum(len(set(r)) for r in new)} MRS groups retained.')
    print(f'{sentences[0]}  {len(old[0])} -> {len(new[0])} derivations, '
          f'{len(set(new[0]))} MRS groups.')


if __name__ == '__main__':
    main()
