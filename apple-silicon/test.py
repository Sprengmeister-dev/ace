"""Compare GG (1320) readings and optionally measure warm parsing latency."""
import argparse
import os
from pathlib import Path
import re
import statistics
import subprocess
import time

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--ace", default="build/ace")
parser.add_argument("--grammar", default="build/gg.dat")
parser.add_argument("--reference", help="MRS output from another build")
parser.add_argument("--benchmark", action="store_true")
args = parser.parse_args()
os.environ["LC_ALL"] = "en_US.UTF-8"
corpus = Path(__file__).with_name("gg.txt").read_bytes()
cmd = [args.ace, "-g", args.grammar, "-T"]
run = subprocess.run(cmd, input=corpus, capture_output=True, check=True)
print(run.stderr.decode(), end="")
counts = [int(n) for n in re.findall(rb"NOTE: (\d+) readings", run.stderr)]
if counts != [1, 4, 3, 2, 2, 248] or run.stdout.count(b"[ LTOP:") != sum(counts):
    raise SystemExit(f"Unexpected GG output: {counts}")
if args.reference and Path(args.reference).read_bytes() != run.stdout:
    raise SystemExit("MRS output differs from reference")
if args.benchmark:
    sentence = corpus.splitlines(keepends=True)[-1]
    for options, expected in [([], counts[-1]), (["-1"], 1)]:
        times = []
        with subprocess.Popen(cmd + options, stdin=subprocess.PIPE,
                              stdout=subprocess.DEVNULL, stderr=subprocess.PIPE) as proc:
            for _ in range(8):
                start = time.perf_counter()
                proc.stdin.write(sentence)
                proc.stdin.flush()
                line = proc.stderr.readline()
                times.append(1000 * (time.perf_counter() - start))
                if not line.startswith(f"NOTE: {expected} readings".encode()):
                    raise SystemExit(f"Unexpected ACE response: {line!r}")
            proc.stdin.close()
            proc.stderr.read()
        if proc.returncode:
            raise SystemExit(proc.returncode)
        print(f"{expected} readings, median {statistics.median(times[1:]):.1f} ms")
