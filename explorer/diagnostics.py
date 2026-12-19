"""Explain a failed parse. All edits are hypotheses until ACE parses them."""
import re
import subprocess

GAP = re.compile(r"lexemes do not span position \d+ `(.+?)'!")
WORD = re.compile(r"[^\W\d_]+(?:[-‐‑][^\W\d_]+)*")
RELATIVE = re.compile(r'(?<=\w)\s+(?=(?:der|die|das|den|dem|deren|dessen|denen|welche[rsnm]?)\s+\w)', re.I)
CLAUSE = re.compile(r'(?<=\w)(\s+)(?=(?:dass|weil|ob|wenn|obwohl|damit|bevor|'
                    r'nachdem|während|falls|sobald|sondern|aber|oder(?=\s*\?)|nicht wahr)\b)', re.I)
# These clues propose a boundary only. The grammar decides which joins exist.
JOIN = re.compile(r'(?:arbeit|geburtstag|geburt|verkehr|frühling|abfahrt|hochzeit|liebe|'
                  r'leben|wissen|\w{2,}?(?:ung|heit|keit|schaft|ität|ion))(?=\w{3})', re.I)
ARTICLES = ('der', 'die', 'das', 'den', 'dem', 'des')
# These paradigms only propose forms. ACE must license the entire variant.
PARADIGMS = """
bin bist ist sind seid
habe hast hat haben habt
werde wirst wird werden werdet
war warst war waren wart
kann kannst kann können könnt
muss musst muss müssen müsst
darf darfst darf dürfen dürft
will willst will wollen wollt
soll sollst soll sollen sollt
mag magst mag mögen mögt
schlafe schläfst schläft schlafen schlaft
sehe siehst sieht sehen seht
lese liest liest lesen lest
fahre fährst fährt fahren fahrt
laufe läufst läuft laufen lauft
gebe gibst gibt geben gebt
helfe hilfst hilft helfen helft
nehme nimmst nimmt nehmen nehmt
esse isst isst essen esst
spreche sprichst spricht sprechen sprecht
komme kommst kommt kommen kommt
gehe gehst geht gehen geht
""".strip().splitlines()
FORMS = {w: row for row in map(str.split, PARADIGMS) for w in row}
PERSON = dict(ich=0, du=1, er=2, es=2, wir=3, ihr=4)
PRONOUNS = {'mich': 'mir', 'dich': 'dir', 'ihn': 'ihm', 'sie': 'ihr'}
PRONOUNS.update({v: k for k, v in PRONOUNS.items()})
SUBORD = {'dass', 'ob', 'weil', 'wenn', 'obwohl', 'sobald', 'damit', 'falls', 'bevor'}
PARTICIPLE = dict(lesen='gelesen', sehen='gesehen', essen='gegessen', schreiben='geschrieben',
                  trinken='getrunken', geben='gegeben', schlafen='geschlafen', machen='gemacht',
                  gehen='gegangen', kommen='gekommen', fahren='gefahren', spielen='gespielt')


def agreement(words, i):
    w = words[i][0].lower()
    forms = FORMS.get(w)
    if not forms:
        if not i or not words[i][0].islower() or len(w) < 4:
            return
        stem = re.sub('(en|st|t|e)$', '', w)
        if len(stem) < 2 or stem == w:
            return
        forms = [stem + ending for ending in ('e', 'st', 't', 'en', 't')]
    for j in (i-1, i+1):
        if 0 <= j < len(words):
            person = PERSON.get(words[j][0].lower())
            if person is not None:
                yield forms[person]
    yield forms[2] if w == forms[3] else forms[3]
    if w in FORMS:
        yield forms[2]


def placements(sentence, words):
    # Move one word within a clause, never across punctuation. Prefer
    # finite forms known to the proposer before trying regular endings.
    for i, start in enumerate(words):
        if i and start[0].lower() not in SUBORD:
            continue
        end = i
        while end+1 < len(words) and sentence[words[end].end():words[end+1].start()].isspace():
            end += 1
        if end-i < 2:
            continue
        final = start[0].lower() in SUBORD
        target = end if final else i + (2 if start[0].lower() in ARTICLES else 1)
        for j in sorted(range(i+1, end+1), key=lambda k: words[k][0].lower() not in FORMS):
            w = words[j][0]
            if j == target or w in ARTICLES or w in PERSON or not w.islower() or (w not in FORMS and not w.endswith(('t','en','e'))):
                continue
            seq = [m[0] for m in words[i:end+1]]
            seq.insert(target-i, seq.pop(j-i))
            yield 'final' if final else 'second', sentence[:start.start()] + ' '.join(seq) + sentence[words[end].end():]


def edits(sentence, strict_case, spelling):
    """Yield small, reversible changes in priority order, never user edits."""
    words = list(WORD.finditer(sentence))
    if not words:
        return
    def replace(m, word):
        return sentence[:m.start()] + word + sentence[m.end():]

    if spelling == 'DE':
        for m in re.finditer('ss', sentence):
            yield 'spelling', replace(m, 'ß')
    for m in words:
        if m[0].lower() == 'das' and sentence[:m.start()].rstrip().endswith(','):
            yield 'conjunction', replace(m, 'dass')
    for m in CLAUSE.finditer(sentence):
        yield 'comma', replace(m, ', ')
    # An article can look like a relative pronoun. Prefer later boundaries
    # and require a relative clause at the exact insertion site in check().
    for m in reversed(list(RELATIVE.finditer(sentence))):
        yield 'relative', replace(m, ', ')
    for m in re.finditer(r'(?<=\w),\s+(?=\w)', sentence):
        if not CLAUSE.match(sentence[:m.start()] + ' ' + sentence[m.end():], m.start()):
            yield 'comma', replace(m, ' ')
    if sentence[-1].isalnum():
        for mark in '.?!':
            yield 'end', sentence + mark
    if strict_case and sentence[0].islower():
        capitalized = sentence[0].upper() + sentence[1:]
        yield 'case', capitalized
        if sentence[-1].isalnum():
            for mark in '.?!':
                yield 'caseEnd', capitalized + mark
    for m in words:
        w = m[0]
        match = JOIN.match(w) if w[0].isupper() else None
        if match:
            a = match.end()
            yield 'join', replace(m, w[:a] + 's' + w[a:])
            if w[a:].startswith('ss'):
                yield 'join', replace(m, w[:a] + w[a+1:])
    # A lower-case noun following an article is a stronger clue than an
    # arbitrary capitalisation change. Also handle a lower-case first word.
    if strict_case:
        for prev, m in zip(words, words[1:]):
            if prev[0].lower() in ARTICLES and m[0].islower():
                s = replace(m, m[0].capitalize())
                yield 'case', s[0].upper() + s[1:]
    for prev, m in zip(words, words[1:]):
        # Give a locally governed determiner priority over an unrelated
        # sentence-initial article in a long input.
        if m[0] in ARTICLES:
            case = prev[0].lower()
            forms = ('dem', 'der', 'den') if case in {'mit','bei','zu','von','nach','aus','seit'} else (
                ('den', 'die', 'das') if case in {'durch','für','ohne','gegen','um'} else ())
            for form in forms:
                yield 'article', replace(m, form)
        if m[0] in PRONOUNS:
            yield 'pronoun', replace(m, PRONOUNS[m[0]])
    if words[-1][0] in PARTICIPLE and any(m[0].lower() in FORMS['hat'] + FORMS['ist'] for m in words[:-1]):
        yield 'participle', replace(words[-1], PARTICIPLE[words[-1][0]])
    for known in (True, False):
        for i, m in enumerate(words):
            if (m[0].lower() in FORMS) != known:
                continue
            for new in agreement(words, i):
                yield 'verb', replace(m, new.capitalize() if m[0][0].isupper() else new)
        if known:
            yield from placements(sentence, words)
    for m, following in reversed(list(zip(words, words[1:]))):
        if m[0].lower() in ARTICLES and following[0][0].isupper():
            for article in ARTICLES:
                if article != m[0].lower():
                    yield 'article', replace(m, article.capitalize() if m[0][0].isupper() else article)
    if strict_case:
        for m in words[1:]:
            yield 'case', replace(m, m[0][0].swapcase() + m[0][1:])


def check(sentence, candidates, command, env, timeout, evidence=None):
    """One short ACE batch, without recursion or guessed tags."""
    if not candidates or timeout < .1:
        return None
    try:
        # A main-clause coordination can outrank the relative reading.
        limit = '4' if 'relative' in candidates.values() else '1'
        proc = subprocess.run(command + ['--report-both', '-n', limit, '--timeout', '1'],
                              input=''.join(x+'\n' for x in candidates), env=env,
                              encoding='utf8', capture_output=True, timeout=timeout)
        output = proc.stdout
    except subprocess.TimeoutExpired as exc:
        # Only complete records that preceded a slow probe are usable.
        output = (exc.stdout or b'').decode('utf8', errors='ignore').rpartition('\n')[0]
    except (OSError, UnicodeError):
        return None
    # Bind each result to the exact echoed sentence. A guessed name alone
    # could make almost any capitalised spelling appear to be a correction.
    current = None
    for line in output.splitlines():
        if line.startswith(('SKIP: ', 'SENT: ')):
            current = line[6:] if line.startswith('SENT: ') else None
        elif current in candidates and line.startswith('[ LTOP:'):
            if '_unknown_rel<' in line:
                continue
            kind = candidates[current]
            if kind == 'relative':
                comma = next(i for i, (a, b) in enumerate(zip(sentence, current)) if a != b)
                # Match the first token of the rel-clause subtree in ACE's UDF.
                starts = re.findall(r'\(\d+ rel-clause [^"]*"[^"]*" \d+ "token \[ [^]]*?\+FROM \\"(\d+)', line)
                if str(comma + 2) not in starts:
                    continue
                kind = 'comma'
            names = re.findall(r'named_rel<(\d+):(\d+)>', line)
            # A moved name may have acquired the sentence's punctuation.
            if all(current[int(a):int(b)].strip('.,!?;:„“”«»()') in sentence for a, b in names):
                if evidence is not None:
                    evidence.append(line)
                return dict(kind=kind, suggestion=current)
    return None


def explain(sentence, stderr, command, env, strict_case, spelling, timeout, evidence=None):
    gap = GAP.search(stderr)
    word = gap[1].strip('.,!?;:„“”«»()') if gap else ''
    if word:
        # ACE sometimes reports normalized case and attached punctuation.
        word = next((m[0] for m in WORD.finditer(sentence)
                     if m[0].casefold() == word.casefold()), '')
    candidates = {}
    for kind, text in edits(sentence, strict_case, spelling):
        if 0 < len(text) <= 320 and text != sentence:
            candidates.setdefault(text, kind)
        if len(candidates) == 12:
            break
    verified = check(sentence, candidates, command, env, min(1.5, timeout), evidence)
    if verified:
        return verified
    if word:
        return dict(kind='lexicon', word=word)
    if gap or 'post reduction gap' in stderr or 'failed to build lexical chart' in stderr:
        return dict(kind='coverage')
    if (sentence.count('(') != sentence.count(')') or sentence.count('«') != sentence.count('»')
            or sentence.count('"') % 2 or sentence.count('„') > sentence.count('“')):
        return dict(kind='pair')
    return dict(kind='structure')
