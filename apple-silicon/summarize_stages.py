"""Render ACE's stage timings and optional separate operation counts as Markdown."""
import argparse
from collections import Counter
from pathlib import Path
import re

from check_deferred import STATS


def read_counts(lines):
    totals = Counter()
    for line in lines:
        if line.startswith(('slab_calls=', 'index_fills=')):
            for key, value in re.findall(r'(\w+)=(\d+)', line):
                totals[key] += int(value)
    return totals


def read_log(path):
    text = path.read_text(encoding='utf8')
    rows = [r[:-1] for r in STATS.findall(text)]
    if not rows or re.search(r'limit|exhausted|too (?:much RAM|long)|ERROR|ignoring ', text):
        raise ValueError(f'No complete measurement in {path}')
    return rows, text.splitlines()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('log', type=Path)
    parser.add_argument('--counts', type=Path)
    parser.add_argument('--baseline-counts', type=Path)
    args = parser.parse_args()
    rows, lines = read_log(args.log)
    phases, stages, rules = Counter(), {}, {}
    for line in lines:
        if line.startswith('ACE_STAGE\t'):
            _, phase, name, calls, ns = line.split('\t')
            phases[phase] += int(ns)
            stages[phase, name] = int(ns), int(calls)
        if line.startswith('ACE_RULE\t'):
            _, rule, calls, ns = line.split('\t')
            rules[rule] = int(ns), int(calls)
    total = sum(phases.values())
    if not total or not rules or stages['input', 'parse_line'][1] != len(rows):
        raise ValueError('Expected the stderr log from one complete --profile-stages run')
    print('# ACE search profile\n')
    label = 'input' if len(rows) == 1 else 'inputs'
    print(f'{len(rows)} {label}, {sum(int(row[0]) for row in rows)} readings, '
          f'{total/1e6:.1f} ms of instrumented wall time.\n')
    print('## Execution phases\n')
    print('| Phase | ms | Share |\n|---|---:|---:|')
    for phase, ns in phases.most_common():
        print(f'| {phase} | {ns/1e6:.2f} | {ns/total:.1%} |')
    print('\n## Exclusive time by operation\n')
    print('Calls are charged to their innermost timed function. Startup includes housekeeping '
          'between input lines. Use a file as stdin to avoid measuring interactive waits.\n')
    print('| Phase | Function | Calls | ms |\n|---|---|---:|---:|')
    for (phase, name), (ns, calls) in sorted(stages.items(), key=lambda x: -x[1][0]):
        print(f'| {phase} | `{name}` | {calls:,} | {ns/1e6:.2f} |')
    print('\n## Most expensive syntax rules\n')
    print('Inclusive time for rule applications, already included above. '
          'Attempts include unsuccessful unifications.\n')
    print('| Rule | Attempts | ms |\n|---|---:|---:|')
    for name, (ns, calls) in sorted(rules.items(), key=lambda x: -x[1][0])[:20]:
        print(f'| `{name}` | {calls:,} | {ns/1e6:.2f} |')
    if args.counts:
        def counters(path):
            stats, log = read_log(path)
            counts = read_counts(log)
            if stats != rows or not counts:
                raise ValueError(f'Missing or unmatched operation counts in {path}')
            return counts
        current = counters(args.counts)
        baseline = counters(args.baseline_counts) if args.baseline_counts else {}
        print('\n## Separate operation counters\n')
        print('Slab bytes sum allocation requests including rolled-back storage. '
              'They do not measure peak resident memory. A dash means no counter.\n')
        print('| Event | Reference | Current |\n|---|---:|---:|')
        for key, value in current.items():
            old = f'{baseline[key]:,}' if key in baseline else '–'
            print(f'| `{key}` | {old} | {value:,} |')


if __name__ == '__main__':
    main()
