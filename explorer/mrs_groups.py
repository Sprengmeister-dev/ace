"""Group ACE SimpleMRS output by structure, retaining each original reading."""
from collections import defaultdict
import re


TOKEN = re.compile(r'"(?:\\.|[^"\\])*"|<-?\d+:-?\d+>|[\[\]<>]|[^\s"\[\]<>]+')
VARIABLE = re.compile(r'([a-zA-Z][a-zA-Z_-]*)\d+')
SPAN = re.compile(r'<-?\d+:-?\d+>')


def read_mrs(text, *, with_spans=False):
    """Read the subset emitted by snprint_mrs, including optional ICONS."""
    tokens = TOKEN.findall(text)
    if TOKEN.sub('', text).strip():
        raise ValueError('Unrecognized MRS text')
    pos = 0
    variables, facts = {}, []

    def take(expected=None):
        nonlocal pos
        token = tokens[pos]
        pos += 1
        if expected is not None and token != expected:
            raise ValueError(token)
        return token

    def value():
        token = take()
        match = VARIABLE.fullmatch(token)
        if not match:
            return token
        sort = match[1]
        variables.setdefault(token, (sort, ()))
        if tokens[pos] == '[':
            take('[')
            take(sort)
            properties = []
            while tokens[pos] != ']':
                properties.append((take(), take()))
            take(']')
            variables[token] = (sort, tuple(sorted(properties)))
        return token

    take('[')
    for role in ('LTOP:', 'INDEX:'):
        take(role)
        facts.append(('root', role, ((role, value()),)))
    take('RELS:')
    take('<')
    while tokens[pos] != '>':
        take('[')
        predicate = take()
        span = take() if SPAN.fullmatch(tokens[pos]) else None
        # The ranker aligns a relation with a lexical sense. Offsets must
        # never participate in semantic equivalence for the group filter.
        if with_spans:
            predicate = (predicate, span)
        args = []
        while tokens[pos] != ']':
            role = take()
            if not role.endswith(':'):
                raise ValueError(role)
            # CARG is a literal even if an unquoted name looks like x42.
            args.append((role, ('literal', take()) if role == 'CARG:' else value()))
        take(']')
        facts.append(('relation', predicate, tuple(args)))
    take('>')
    for section in ('HCONS:', 'ICONS:'):
        if tokens[pos] != section:
            continue
        take(section)
        take('<')
        while tokens[pos] != '>':
            left, name, right = value(), take(), value()
            facts.append((section, name, (('left', left), ('right', right))))
        take('>')
    take(']')
    if pos != len(tokens):
        raise ValueError('Trailing MRS data')
    return variables, facts


def canonical(variables, facts):
    """Find a variable numbering independent of the input and relation order.

    Refine classes by the roles and neighbours of each variable. Ties need
    an exact check: try each possible first member of a tied class and take
    the least serialization. Never use the initial partition as proof.
    """
    def partition(keys):
        classes = {key: i for i, key in enumerate(sorted(set(keys.values())))}
        return {v: classes[key] for v, key in keys.items()}

    def encode(colors):
        def reference(v):
            if v in colors:
                return (0, colors[v])
            if isinstance(v, str):
                return (1, v)
            return (2, v[1])  # literal CARG

        for kind, name, args in facts:
            yield kind, name, tuple(sorted((role, reference(v)) for role, v in args))

    remaining = 256

    def solve(colors):
        nonlocal remaining
        remaining -= 1
        if remaining < 0:
            raise ValueError('Symmetry limit')
        while len(set(colors.values())) < len(colors):
            neighbours = defaultdict(list)
            for (_, _, args), encoded in zip(facts, encode(colors)):
                for role, v in args:
                    if v in colors:
                        neighbours[v].append((role, encoded))
            refined = partition({v: (color, tuple(sorted(neighbours[v])))
                                 for v, color in colors.items()})
            if refined == colors:
                tied = defaultdict(list)
                for v, color in colors.items():
                    tied[color].append(v)
                _, color = min((len(vs), k) for k, vs in tied.items() if len(vs) > 1)
                return min(solve({**colors, v: len(colors)}) for v in tied[color])
            colors = refined
        return (tuple(variables[v] for v in sorted(colors, key=colors.get)),
                tuple(sorted(encode(colors))))

    return solve(partition(variables))


def group_readings(readings):
    """Assign stable group numbers in ACE rank order, without changing ranks."""
    exact, groups = {}, {}
    for reading in readings:
        text = reading['mrs']
        if text not in exact:
            try:
                key = canonical(*read_mrs(text))
            except (ValueError, IndexError, RecursionError):
                # Unsupported notation or excessive symmetry: keep distinct
                # strings separate rather than accidentally hiding a reading.
                key = text
            exact[text] = groups.setdefault(key, len(groups) + 1)
        reading['group'] = exact[text]
    return len(groups)


def support_frames(triples):
    """GG encodes selected support frames as _VERB_v_NOUN-PREP_rel.

    Verify both dependencies by variable identity. In particular the
    preposition must be selected and its object must fill ARG3.
    """
    relations = [(key[0].strip('"'), key[1], dict(args))
                 for kind, key, args in triples if kind == 'relation']
    for predicate, span, args in relations:
        form = re.fullmatch(r'_(\w+)_v_([^_-]+)-([^_-]+)_rel', predicate)
        if not form or not span or not args.get('ARG2:') or not args.get('ARG3:'):
            continue
        verb, noun, prep = form.groups()
        if (any(p == f'_{noun}_n_rel' and a.get('ARG0:') == args['ARG2:'] for p, _, a in relations)
                and any(p == f'_{prep}_p_sel_rel' and a.get('ARG2:') == args['ARG3:']
                        for p, _, a in relations)):
            yield span, verb, noun, prep
