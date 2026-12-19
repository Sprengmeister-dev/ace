"""Emit real GG analyses as JSON lines for test_school_corpus.cjs."""
import csv
import json
import os
from pathlib import Path
import re
import subprocess
import sys

from server import BUILD, tree, sexpr


# Supplement the grammar suite with Explorer roots, speech and punctuation.
EXPLORER = [
    'Peter, so der Mann, schläft.', 'Peter (wie sie meinte) schlief.',
    'Peter, so meinte sie, schlief.', 'Peter – wie sie meinte – schlief.',
    'Peter – er ist müde – schläft.', 'Peter (er kommt?) schläft.',
    'Peter schläft (er sieht „Maria“!).', 'Peter schläft (er kommt?).',
    'Peter sagt: „Er kommt.“', 'Peter sagt: Er kommt.', 'Peter fragt: „Wo ist der Hund?“',
    'Er fragt: Kommst du?', '„Ich komme“, sagte Peter.', 'Peter schläft: Er ist müde.',
    'Kennst du den Roman „Wo warst du, Adam?“?', '„Du siehst“, sagte die Mutter, „recht gut aus.“',
    'Die ich meine.', 'Die im Garten spielen.', 'Was du willst.', 'Der Mann.', 'Im Garten.',
    'Den Mann, den sehe ich.', 'Der Mann, der schläft.', 'Den Mann sehe ich, der schläft.',
    'Peter hat das Buch gelesen, das ich ihm gegeben habe.', 'Heute wird getanzt.',
    'Habe ich vergessen.', 'Weiss ich nicht.', 'Er will, dass ich komme.',
    'Ich glaube, dass er das Buch hat lesen müssen.', 'Ich sehe ihn kommen.',
    'Gelesen hat er das Buch.', 'Peter kommt, obwohl es regnet.', 'Er lernt, damit er gewinnt.',
    'Ich bin grösser als du.', 'Er läuft sehr schnell.', 'Sie schläft seit zwei Stunden.',
    'Peter und Maria gehen in die Schule.', 'Er ist Arzt und Lehrer.', 'Das Buch des Mannes ist gut.',
    'Der Autor des Buches schläft.', 'Wir gedenken der Toten.', 'Das gefällt mir.',
    'Er kommt mit dem Fahrrad.', 'Er hat mir das Buch gegeben.', 'Er wird mir das Buch geben.',
    'Es gibt einen Hund.', 'Es ist schön, dass du kommst.', 'Er fährt mit dem Zug nach Berlin.',
    'Warum hat Peter das Buch jetzt in die Ecke geworfen?', 'Der Mann sieht die Frau mit dem Fernglas.',
]


def corpus(root):
    yield from EXPLORER
    sys.path.insert(0, str(root / 'tests'))
    import regression as suite
    yield from generated(suite)
    for module in vars(suite).values():
        yield from getattr(module, 'SENTENCES', ())
    yield from suite.EDGES
    for sentence, *_ in suite.CONTROLS:
        yield sentence
    for path, field in [('tests/attachment.tsv', 'sentence'), ('docs/warum/GG1314.tsv', 'Satz')]:
        with (root / path).open(encoding='utf8') as stream:
            for row in csv.DictReader(stream, delimiter='\t'):
                yield row[field]


def generated(suite):
    # Reuse the GG suite's own generators, including new compound stems.
    inputs = {}
    def collect(ace, image, sentences, **kwargs):
        inputs.update(dict.fromkeys(sentences))
        return [[] for _ in sentences]
    suite.compound_joins.check(collect, None, None)
    suite.compounds.productivity(collect, None, None)
    return inputs


def clean(node):
    node.pop('avm', None)
    for child in node['children']:
        clean(child)
    return node


def batch(sentences):
    cmd = [BUILD / 'ace', '-g', BUILD / 'gg.dat', '--report-both', '-n', '501',
           '--timeout', '45', '--max-chart-megabytes', '900', '--max-unpack-megabytes', '900']
    proc = subprocess.run(cmd, input='\n'.join(sentences)+'\n', encoding='utf8',
                          env=dict(os.environ, LC_ALL='en_US.UTF-8'), capture_output=True)
    if proc.returncode not in (0, 255) or re.search('RAM limit|exhausted|taking too long', proc.stderr):
        raise RuntimeError(proc.stderr)
    rows = []
    for line in proc.stdout.splitlines():
        if line.startswith(('SENT:', 'SKIP:')):
            rows.append([])
        elif line.startswith('[ LTOP:'):
            raw, labels = line.rsplit('\t', 1)
            mrs, udf = re.split(r'\s+;\s+(?=\(\d+ )', raw, maxsplit=1)
            node = tree(sexpr(udf), sexpr(labels), sentences[len(rows)-1])
            rows[-1].append(dict(mrs=mrs, tree=clean(node)))
    if len(rows) != len(sentences) or any(len(r) > 500 for r in rows):
        raise RuntimeError('Missing or truncated analysis batch')
    for s, analyses in zip(sentences, rows):
        print(json.dumps([s, analyses], ensure_ascii=False))


if __name__ == '__main__':
    inputs = list(dict.fromkeys(corpus(Path(sys.argv[1]).resolve())))
    for i in range(0, len(inputs), 100):
        batch(inputs[i:i+100])
        sys.stdout.flush()
