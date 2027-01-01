"""Optional local STTS estimates for GG's generic lexical entries.

Train with python3 explorer/word_classes.py de_gsd-ud-train.conllu.
The Explorer never downloads data or trains a model on submitted text.
"""
import collections
import functools
import json
import os
from pathlib import Path
import random
import re
import sys

MODEL = Path(os.environ.get('ACE_EXPLORER_BUILD', Path(__file__).resolve().parents[1] / 'build')) / 'stts.json'
NOUNS = MODEL.with_name('gg-nouns.json')
OPEN = {'NN', 'NE', 'ADJA', 'ADJD', 'ADV', 'VVFIN', 'VVINF', 'VVIZU', 'VVPP'}
WORD = re.compile(r'[^\W\d_]+(?:[-‐‑][^\W\d_]+)*')


def sentences(path):
    for block in path.read_text(encoding='utf8').strip().split('\n\n'):
        words, tags, end = [], [], 0
        for line in block.splitlines():
            if not line or not line[0].isdigit():
                continue
            index, word, _, _, tag, *_ = line.split('\t')
            if '-' in index:  # GSD contractions such as "im" are one surface token
                end = int(index.split('-')[1])
                tag = 'APPRART'
            elif '.' in index or int(index) <= end:
                continue
            words.append(word)
            tags.append(tag)
        if words:
            yield words, tags


def features(words, j, prev, older):
    word = words[j]
    left, w, right = (x.lower() for x in words[j-1:j+2])
    return ('1', 'w'+w, 'p'+left, 'n'+right, 'up'+str(word[0].isupper())+str(j == 1),
            'dig'+str(any(c.isdigit() for c in word)), 'v'+prev, 'b'+older+'/'+prev,
            'vw'+prev+w, 'vs'+prev+w[-2:], 'a'+w[-1:], 'b'+w[-2:], 'c'+w[-3:],
            'd'+w[-4:], 'e'+w[-5:], 'pre'+w[:3], 'ns'+right[-2:], 'ps'+left[-2:],
            'cap'+str(words[j+1][0].isupper()), 'hy'+str('-' in w))


def predict(words, fixed, weights, update=None):
    prev = older = '<'
    padded = ['<', *words, '>']
    for j, word in enumerate(words, 1):
        tag = fixed.get(word)
        if tag is None:
            keys = features(padded, j, prev, older)
            scores = collections.Counter()
            for key in keys:
                for candidate, value in weights.get(key, {}).items():
                    scores[candidate] += value
            tag = max(scores, key=scores.get) if scores else 'NN'
            if update:
                update(j-1, keys, tag)
        yield tag
        older, prev = prev, tag


def train(path):
    """Averaged perceptron. The final division is constant across classes."""
    samples = list(sentences(path))
    counts = collections.defaultdict(collections.Counter)
    for words, tags in samples:
        for word, tag in zip(words, tags):
            counts[word][tag] += 1
    fixed = {w: next(iter(c)) for w, c in counts.items() if len(c) == 1 and sum(c.values()) >= 8}
    weights = collections.defaultdict(dict)
    totals, last = collections.Counter(), collections.Counter()
    step = 0

    def accumulate(key, tag):
        totals[key, tag] += (step - last[key, tag]) * weights[key].get(tag, 0)
        last[key, tag] = step

    def update(i, keys, tag):
        nonlocal step
        step += 1
        if tag != gold[i]:
            for key in keys:
                for label, change in ((gold[i], 1), (tag, -1)):
                    accumulate(key, label)
                    weights[key][label] = weights[key].get(label, 0) + change

    rng = random.Random(125)
    for _ in range(3):
        rng.shuffle(samples)
        for words, gold in samples:
            list(predict(words, fixed, weights, update))
    for key, row in weights.items():
        for tag in row:
            accumulate(key, tag)
            row[tag] = totals[key, tag]
    return fixed, weights


@functools.lru_cache(maxsize=1)
def model():
    return json.loads(MODEL.read_text(encoding='utf8'))


def aligned(sentence, repp):
    """Accept one complete REPP sequence. Never fill a gap or drop punctuation."""
    sequence = []
    end = 0
    for match in re.finditer(r'(\S+)<(\d+):(\d+)>', repp):
        word, a, b = match.groups()
        a, b = int(a), int(b)
        if (not end <= a < b <= len(sentence) or sentence[end:a].strip()
                or '"' in word or '\\' in word):
            return []
        span = sentence[a:b]
        if span != word and (span, word) not in {('"', '＂'), ('’', "'")}:
            return []
        sequence.append((word, a, b))
        end = b
    return [] if sentence[end:].strip() else sequence


def index_nouns(path):
    """Use local GG stems only. No conjugation, stemming or corpus guessing."""
    nouns = set(re.findall(r'^\S+ := [\w-]*noun-le &\s+\[ MORPH.LIST.FIRST.STEM < "([A-ZÄÖÜ][a-zäöüß]+)" >',
                           path.read_text(encoding='utf8'), re.M))
    if not nouns:
        raise ValueError('No GG noun entries found')
    NOUNS.parent.mkdir(exist_ok=True)
    NOUNS.write_text(json.dumps(sorted(nouns), ensure_ascii=False), encoding='utf8')


@functools.lru_cache(maxsize=1)
def noun_stems():
    return set(json.loads(NOUNS.read_text(encoding='utf8')))


def shared_head(words, i, nouns):
    """Restore a suspended noun only with one attested head and two compounds."""
    left = words[i]
    if (not re.fullmatch(r'[A-ZÄÖÜ][a-zäöüß]{2,}-', left) or i+2 >= len(words)
            or words[i+1] not in ('und', 'oder', 'sowie')):
        return
    right = words[i+2]
    if right not in nouns:
        return
    candidates = {left[:-1] + right[j:] for j in range(3, len(right)-3)
                  if right[j:].capitalize() in nouns and left[:-1] + right[j:] in nouns}
    if len(candidates) == 1 and right not in candidates:
        return candidates.pop()


def tagged_input(sequence):
    if not sequence or not MODEL.is_file():
        return None, []
    words = [w for w, _, _ in sequence]
    tags = predict(words, *model())
    parts, hints = [], []
    for i, ((word, a, b), tag) in enumerate(zip(sequence, tags)):
        suffix = ''
        full = shared_head(words, i, noun_stems()) if word.endswith('-') and NOUNS.is_file() else None
        if full:
            hints.append(dict(word=word, start=a, end=b, expansion=full))
            word = full
        elif tag in OPEN and WORD.fullmatch(word):
            suffix = f',"{tag}" 1.0'
            hints.append(dict(word=word, start=a, end=b, tag=tag))
        form = json.dumps(word, ensure_ascii=False)
        parts.append(f'({i},{i},{i+1},<{a}:{b}>,1,{form},0,"null"{suffix})')
    line = ''.join(parts)
    if not hints or len(line.encode('utf8')) >= 10230:
        return None, []
    return line, hints


if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == '--lexicon':
        index_nouns(Path(sys.argv[2]))
        sys.exit(0)
    if len(sys.argv) != 2:
        sys.exit('Usage: python3 explorer/word_classes.py de_gsd-ud-train.conllu')
    MODEL.parent.mkdir(exist_ok=True)
    output = MODEL.with_suffix('.tmp')
    output.write_text(json.dumps(train(Path(sys.argv[1])), ensure_ascii=False), encoding='utf8')
    output.replace(MODEL)
    print(MODEL)
