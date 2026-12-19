"""Explain a failed parse. All edits are hypotheses until ACE parses them."""
import re
import subprocess

GAP = re.compile(r"lexemes do not span position \d+ `(.+?)'!")
WORD = re.compile(r"[^\W\d_]+(?:[-‐‑][^\W\d_]+)*")
CLAUSE = re.compile(r'(?<=\w)(\s+)(?=(?:dass|weil|ob|wenn|obwohl|damit|bevor|'
                    r'nachdem|während|falls|sobald|sondern|aber|oder(?=\s*\?)|nicht wahr)\b)', re.I)
# These clues propose a boundary only. The grammar decides which joins exist.
JOIN = re.compile(r'(?:arbeit|geburtstag|geburt|verkehr|frühling|abfahrt|hochzeit|liebe|'
                  r'leben|wissen|\w{2,}?(?:ung|heit|keit|schaft|ität|ion))(?=\w{3})', re.I)
ARTICLES = ('der', 'die', 'das', 'den', 'dem', 'des')
PAIRS = [('ist', 'sind'), ('hat', 'haben'), ('wird', 'werden'), ('war', 'waren'),
         ('kann', 'können'), ('muss', 'müssen'), ('darf', 'dürfen'), ('will', 'wollen'),
         ('schläft', 'schlafen'), ('sieht', 'sehen'), ('liest', 'lesen'),
         ('fährt', 'fahren'), ('läuft', 'laufen'), ('gibt', 'geben')]
VERBS = {x: y for a, b in PAIRS for x, y in ((a, b), (b, a))}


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
    for m in CLAUSE.finditer(sentence):
        yield 'comma', replace(m, ', ')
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
    for i, m in enumerate(words):
        w = m[0].lower()
        if w in VERBS:
            new = VERBS[w]
        elif i and m[0].islower() and len(w) >= 5 and w.endswith(('en', 't')):
            new = w[:-2] + 't' if w.endswith('en') else w[:-1] + 'en'
        else:
            continue
        yield 'verb', replace(m, new.capitalize() if m[0][0].isupper() else new)
    for m, following in zip(words, words[1:]):
        if m[0].lower() in ARTICLES and following[0][0].isupper():
            for article in ARTICLES:
                if article != m[0].lower():
                    yield 'article', replace(m, article.capitalize() if m[0][0].isupper() else article)
    if strict_case:
        for m in words[1:]:
            yield 'case', replace(m, m[0][0].swapcase() + m[0][1:])


def check(sentence, candidates, command, env, timeout):
    """One short ACE batch, without recursion, guessed tags or report-both."""
    if not candidates or timeout < .1:
        return None
    try:
        proc = subprocess.run(command + ['-T', '-n', '1', '--timeout', '1'],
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
            names = re.findall(r'named_rel<(\d+):(\d+)>', line)
            if all(current[int(a):int(b)] in sentence for a, b in names):
                return dict(kind=candidates[current], suggestion=current)
    return None


def explain(sentence, stderr, command, env, strict_case, spelling, timeout):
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
    verified = check(sentence, candidates, command, env, min(1.5, timeout))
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
