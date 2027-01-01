"""Measure cold launches and distinct lines of a live Explorer worker.

The programs and grammar files should come from matching source revisions.
Run with the same GG sources and root selection on both sides.
"""
import argparse
import os
from pathlib import Path
import statistics
import subprocess
import sys
import time

from check_deferred import ACCEPT, ROOTS, STATS
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'explorer'))
from ace_worker import ParserWorker

SHORT = ['Peter schläft.', 'Der Mann liest ein Buch.', 'Heute kommt er.',
         'Sie kennt ihn.', 'Die Kinder spielen im Garten.', 'Er ist müde.',
         'Wer hat wen gesehen?', 'Ich sehe den Mann.', 'Die Frau lacht.',
         'Wir arbeiten heute.', 'Der Junge schläft.', 'Morgen kommt Peter.']


def command(binary, image):
    return [binary, '-g', image, '-r', ROOTS, '--report-both', '-n', '501',
            '--max-chart-megabytes', '900', '--max-unpack-megabytes', '900']


def measure(command, text, worker=None):
    env = dict(os.environ, LC_ALL='en_US.UTF-8')
    t = time.monotonic()
    if worker:
        r = worker.run(command, text, env, 45)
    else:
        r = subprocess.run(command, input=text+'\n', capture_output=True, check=True,
                           timeout=45, encoding='utf8', env=env)
    elapsed = (time.monotonic()-t)*1000
    rows = STATS.findall(r.stderr)
    if (len(rows)!=1 or not int(rows[0][0]) or int(rows[0][0])!=r.stdout.count('[ LTOP:')
            or 'limit' in r.stderr or 'too much RAM' in r.stderr):
        raise RuntimeError((text, r.stderr[-1024:]))
    return elapsed, rows[0]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for key in ['reference', 'old_image', 'candidate', 'image']:
        parser.add_argument(key)
    args = parser.parse_args()
    subprocess.run([args.candidate, '-g', args.image, '--check-chart-plan'],
                   env=dict(os.environ, LC_ALL='en_US.UTF-8'), check=True)
    old = command(args.reference, args.old_image)
    new = command(args.candidate, args.image)
    times = [[], [], []]
    worker = ParserWorker()
    try:
        for i, text in enumerate(SHORT):
            # Alternate order, with a fresh process on each side.
            ordered = [old, new] if i%2==0 else [new, old]
            trials = [measure(c, text) for c in ordered]
            if i%2:
                trials.reverse()
            trials.append(measure(new, text, worker))
            if len({row[:-1] for _, row in trials}) != 1 or worker.requests != i+1:
                raise AssertionError((text, trials))
            for bucket, (ms, _) in zip(times, trials):
                bucket.append(ms)
    finally:
        worker.close()
    for label, values in zip(['reference', 'candidate', 'worker'], times):
        print(label, 'first %.1f ms, median of remaining %.1f ms, total %.1f ms' %
              (values[0], statistics.median(values[1:]), sum(values)))
    print('For peak memory, use /usr/bin/time -l and a single input, e.g.', ACCEPT[-1])


if __name__ == '__main__':
    main()
