"""Measure live Jev previews without comparing or storing semantic output."""
import argparse
from concurrent.futures import Future, ThreadPoolExecutor
import json
import os
import re
import time

import ace_worker
import jev
import server

SENTENCES = (
    'Der Mann, der gestern mit seiner Frau in die Stadt gefahren ist, hat mir erzählt, '
    'dass er dort einen alten Freund getroffen hat.',
    'Der Mann, der die Frau mit dem Fernglas gesehen hat, schläft.',
    'Ich glaube, dass Karl für die große und Maria glaubt, dass Heinz für die kleine Lösung eintritt.',
    'Wird der Mann von der Frau mit dem Fernglas gesehen worden sein?',
    'Wird der Mann von der Frau mit dem Fernglas gestern im Garten gesehen worden sein?',
    'Der Mann, der gestern von der Frau mit dem Fernglas gesehen worden ist, hat mir erzählt, '
    'dass er dort einen alten Freund getroffen hat.',
    'Wird der Mann, der gestern in die Stadt gefahren ist, von der Frau mit dem Fernglas gesehen worden sein?',
    'Der Mann, der gestern mit seiner Frau in die Stadt gefahren ist, wird von der Frau mit dem '
    'Fernglas gesehen worden sein.',
)


def syntax(row):
    # Edge allocation numbers are local to one chart.
    return re.sub(r'\(\d+ ', '(', row['udf'])


def timed(function, *args, **kwargs):
    start = time.monotonic()
    value = function(*args, **kwargs)
    return round((time.monotonic()-start)*1000), value


def first(worker, sentence):
    cmd = [str(server.BUILD / 'ace'), '-g', str(server.BUILD / 'gg.dat'),
           '--report-both', '-n', '1', '-r', server.SENTENCE_ROOTS,
           '--max-chart-megabytes', '900', '--max-unpack-megabytes', '900']
    env = dict(os.environ, LC_ALL='en_US.UTF-8')
    env.pop('TYPESAFE_API_KEY', None)
    proc = worker.run(cmd, sentence, env, 45)
    if proc.returncode or not any(line.startswith('[ LTOP:') for line in proc.stdout.splitlines()):
        raise RuntimeError('No local first reading')


def measure(pool, worker, index, parallel):
    sentence = SENTENCES[index]
    first_ms, _ = timed(first, worker, sentence)
    full_ms, reference = timed(server.parse, sentence, sentences_only=True)
    if reference['truncated'] or not reference['analyses']:
        raise RuntimeError('Expected a complete reference set')
    start = time.monotonic()
    guide = Future() if parallel else None
    future = pool.submit(timed, server.preview, sentence, True, 'CH', True, guide)
    result = server.parse(sentence, sentences_only=True, guidance=guide)
    concurrent_ms = round(1000*(time.monotonic()-start))
    expected = [syntax(r) for r in reference['analyses']]
    if result['truncated'] or expected != [syntax(r) for r in result['analyses']]:
        raise RuntimeError('Full syntax or rank order changed')
    stats = dict(sentence=index+1, readings=len(expected), first_ms=first_ms,
                 full_ms=full_ms, concurrent_ms=concurrent_ms, full_ace_kib=result['ram'],
                 reference_ace_kib=reference['ram'], workers=(result.get('search') or {}).get('workers', 1))
    try:
        preview_ms, data = future.result()
    except jev.Unavailable as exc:
        stats['miss'] = str(exc)
    else:
        if syntax(data['analysis']) not in expected:
            raise RuntimeError('Unexpected preview tree')
        stats.update(preview_ms=preview_ms, network_ms=data['preview']['networkMs'],
                     preview_ace_kib=data['preview']['aceRamKiB'], kept=data['preview']['kept'], total=data['preview']['total'])
    stats['earliest_ms'] = min(stats.get('preview_ms', concurrent_ms), concurrent_ms)
    return stats


def main():
    parser = argparse.ArgumentParser(description='Send eight fixed German sentences to TypeSafe per run. API charges may apply.')
    parser.add_argument('--live', action='store_true', required=True)
    parser.add_argument('--parallel', action='store_true', help='Share Jev guidance with full search')
    parser.add_argument('--runs', type=int, default=1, choices=range(1, 6))
    args = parser.parse_args()
    worker = ace_worker.ParserWorker()
    try:
        first(worker, 'Peter schläft.')
        server.parse('Peter schläft.', sentences_only=True)
        with ThreadPoolExecutor(1) as pool:
            for run in range(args.runs):
                indices = range(len(SENTENCES))
                for i in reversed(indices) if run % 2 else indices:
                    print(json.dumps(dict(run=run+1, **measure(pool, worker, i, args.parallel))), flush=True)
    finally:
        worker.close()
        ace_worker.worker.close()


if __name__ == '__main__':
    main()
