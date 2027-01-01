"""macOS ACE footprint sampler. Record once and replay against both checkouts."""
import argparse
from concurrent.futures import Future, ThreadPoolExecutor
import ctypes
import json
from pathlib import Path
import re
import subprocess
import sys
import threading
import time
from unittest.mock import patch

# Import the selected Explorer (even an older revision) from PYTHONPATH.
from benchmark_jev import SENTENCES, syntax
import jev
import jev_preview
import server


EXTRA = (
    'Der Mann hat gestern mit seiner Frau im Garten einen alten Freund gesehen.',
    'Der Mann hat gestern in der Stadt mit seiner Frau einen alten Freund getroffen.',
    'Die Frau hat den Mann mit dem Fernglas im Garten gesehen.',
    'Der Mann hatte gestern mit seiner Frau im Garten einen alten Freund gesehen.',
    'Ich glaube, dass der Mann gestern die Frau mit dem Fernglas gesehen hat.',
    'Der Mann wird morgen die Frau mit dem Fernglas im Garten sehen.',
    'Der Mann kann die Frau mit dem Fernglas im Garten sehen.',
    'Gestern sah der Mann die Frau mit dem Fernglas im Garten.',
    'Der Mann sieht die Frau mit dem Fernglas im Garten vor dem Haus.',
    'Peter sprach gestern mit seiner Frau in der Stadt über das neue Buch.',
    'Die Frau erzählte dem Mann gestern im Garten von ihrer Reise.',
    'Der Mann, der gestern die Frau mit dem Fernglas sah, schläft.',
    'Der Mann hat der Frau gestern im Garten einen langen Brief geschrieben.',
    'Der Mann, der gestern in die Stadt gefahren ist, hat die Frau mit dem Fernglas gesehen.',
)


class Footprint:
    """Sample only ACE children started in this measurement, including preview."""
    def __init__(self):
        self.children = set()
        self.stop = threading.Event()
        self.peak = 0
        self.usage = ctypes.CDLL('/usr/lib/libproc.dylib').proc_pid_rusage

    def sample(self):
        # Darwin sys/resource.h, rusage_info_v0. Two words of UUID followed
        # by eight counters through ri_phys_footprint, then two timestamps.
        buf = (ctypes.c_uint64 * 12)()
        while not self.stop.is_set():
            total = 0
            for child in self.children.copy():
                if child.returncode is None and self.usage(child.pid, 0, ctypes.byref(buf)) == 0:
                    total += buf[9]
            self.peak = max(self.peak, total)
            self.stop.wait(.005)

    def measure(self, sentence, answer):
        spawn = subprocess.Popen

        def track(*args, **kwargs):
            child = spawn(*args, **kwargs)
            self.children.add(child)
            return child

        def replay(payload):
            time.sleep(.18)
            return answer

        guide = Future()
        sampler = threading.Thread(target=self.sample)
        sampler.start()
        try:
            with patch.object(jev, 'request', replay), patch.object(subprocess, 'Popen', track):
                with ThreadPoolExecutor(1) as pool:
                    start = time.monotonic()
                    preview = pool.submit(server.preview, sentence, True, 'CH', True, guide)
                    result = server.parse(sentence, sentences_only=True, guidance=guide)
                    elapsed = round(1000*(time.monotonic()-start))
                    try:
                        preview.result()
                    except jev.Unavailable:
                        pass
        finally:
            self.stop.set()
            sampler.join()
        if not self.peak:
            raise RuntimeError('No memory samples available')
        return result, elapsed


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path)
    parser.add_argument('--live', action='store_true', help='Record missing Jev answers. API charges may apply.')
    parser.add_argument('--extended', action='store_true', help='Add 14 inputs to the eight original cases.')
    args = parser.parse_args()
    if sys.platform != 'darwin':
        parser.error('Requires macOS proc_pid_rusage')
    args.directory.mkdir(parents=True, exist_ok=True)
    for i, text in enumerate(SENTENCES + (EXTRA if args.extended else ()), 1):
        path = args.directory / f'pred{i}.json'
        if not path.exists():
            if not args.live:
                parser.error(f'Missing {path}. Use --live once to record answers.')
            payload = json.dumps(jev_preview.questions(text), ensure_ascii=False).encode()
            path.write_text(json.dumps({'answers': jev.request(payload)['answers']}))
        answer = json.loads(path.read_text())
        ref = server.parse(text, sentences_only=True)
        server.ace_worker.worker.close()
        meter = Footprint()
        result, ms = meter.measure(text, answer)
        if ref['truncated'] or result['truncated'] or (list(map(syntax, result['analyses'])) !=
                                                      list(map(syntax, ref['analyses']))):
            raise RuntimeError(f'Incomplete result or changed syntax/order on sentence {i}')
        print(json.dumps(dict(sentence=i, elapsed_ms=ms, readings=len(ref['analyses']),
                              peak_mib=round(meter.peak/2**20), arena_kib=result['ram'],
                              workers=(result.get('search') or {}).get('workers', 1))), flush=True)


if __name__ == '__main__':
    main()
