"""Exercise both directions of binary parsing and the ranked unpacker.

Uses the same image and explicit sentence roots in each run. A memory
abort is a failure, even if some readings have already been printed.
"""
import argparse
import os
import re
import subprocess
from pathlib import Path

ROOTS = "utterance-v-scnd utterance-turn-seq utterance-coord"
ACCEPT = [
    "Der Mann sieht die Frau mit dem Fernglas.",
    "Wer heute schläft und morgen arbeitet, kommt.",
    "Ich weiß, was ihn ärgert und sie freut.",
    "Die Kinder spielen im Garten.",
    "Er schläft, worüber ich mich freue.",
    "Der Mann, der mich fragte, sah mich.",
    "Wer hat wen gesehen?",
    "Er ist wo gewesen?",
    "Der Mann, der geschlafen hat und gehen will, kommt.",
    "Ich glaube, dass Peter Bier und Maria Wein trinkt.",
    "Er hat geschlafen und will gehen.",
    "Er sah es immer noch nicht ein.",
    "Der Mann, der gestern mit seiner Frau in die Stadt gefahren ist, "
    "hat mir erzählt, dass er dort einen alten Freund getroffen hat.",
]
REJECT = [
    "Er schläft wann.",
    "Er hat geschlafen und wollen gehen.",
    "Die Männer, die heute schlafen und morgen arbeitet, kommen.",
    "Er schläft, der mich freut.",
    "Mehr von ihnen kommt.",
    "Die Kinder spielt im Garten.",
    "Ich weiß, wer heute schläft und will morgen gehen.",
]
CASES = ACCEPT + REJECT
STATS = re.compile(r"NOTE: (\d+) readings, added (\d+) / (\d+) edges to chart "
                   r"\((\d+) fully instantiated, (\d+) actives used, (\d+) passives used\)"
                   r"\s+RAM: (\d+)k")


def parse(ace, image, eager, readings):
    command = [ace, "-g", image, "-r", ROOTS, "-n", str(readings),
               "--max-chart-megabytes", "900", "--max-unpack-megabytes", "900",
               "--timeout", "14"]
    if eager:
        command.append("--eager-active")
    # Repeat inputs in reverse order to exercise slab reuse at sentence boundaries.
    run = subprocess.run(command, input="".join(text + "\n" for text in CASES + CASES[::-1]),
                         text=True, capture_output=True, encoding="utf8", check=True,
                         env=dict(os.environ, LC_ALL="en_US.UTF-8"))
    rows = [tuple(map(int, match)) for match in STATS.findall(run.stderr)]
    if len(rows) != 2 * len(CASES) or re.search(
            r"limit|exhausted|too (?:much RAM|long)|ERROR", run.stderr, re.I):
        raise RuntimeError(run.stderr)
    if sum(r[0] for r in rows) != run.stdout.count("[ LTOP:"):
        raise RuntimeError("Incomplete ranked output")
    for text, row in zip(CASES + CASES[::-1], rows):
        if bool(row[0]) != (text in ACCEPT):
            raise AssertionError((text, row))
    return rows


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("image", type=Path)
    parser.add_argument("--ace", default="build/ace")
    args = parser.parse_args()
    for n in (1, 32):
        eager = parse(args.ace, args.image, True, n)
        deferred = parse(args.ace, args.image, False, n)
        for text, a, b in zip(CASES + CASES[::-1], eager, deferred):
            if a[:-1] != b[:-1]:
                raise AssertionError((text, a, b))
        old, new = (sum(row[-1] for row in rows) for rows in (eager, deferred))
        print(f"{len(eager)} inputs with n={n}, same reading and chart counts, "
              f"sum of per-input KiB {old} -> {new}")
        if new >= old:
            raise AssertionError("No memory reduction")


if __name__ == "__main__":
    main()
