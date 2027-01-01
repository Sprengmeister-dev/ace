"""Reversible normal forms and preferences for GG derivations.

Keys here are *comparison* keys only. They never replace an ACE MRS,
change its group number, or remove a reading from the underlying result.
"""
from collections import defaultdict
from typing import NamedTuple, Optional
import re

if __package__:
    from .mrs_groups import canonical, read_mrs, support_frames
    from .passive import human_entries, human_spans
else:
    from mrs_groups import canonical, read_mrs, support_frames
    from passive import human_entries, human_spans


# Sense classes, not lists of input words. Only the caused-motion frames
# compete with a directional adjunct. Not every selected PP is a goal.
GOALS = {
    'werfen': {'in', 'auf'}, 'stellen': {'in', 'auf', 'unter', 'vor'},
    'setzen': {'an', 'auf', 'unter'}, 'stecken': {'in'}, 'stürzen': {'in'},
}
# Propulsion specifies how an object moves, not a persistent property of
# the patient. Placement, repair, closure and other result states stay open.
PROPULSION = {'werfen', 'schleudern', 'schmeißen', 'kicken', 'schießen'}
# ARG1 is not uniformly agentive (e.g. interessieren). Limit the
# person preference to reviewed action, perception and motion senses.
ACTOR = PROPULSION | GOALS.keys() | {
    'bezahlen', 'essen', 'fahren', 'fangen', 'gewinnen', 'kaufen', 'lernen',
    'lesen', 'reparieren', 'schlagen', 'singen', 'spielen', 'sprechen', 'suchen',
    'trinken', 'überholen', 'verkaufen', 'verstehen', 'zahlen', 'sehen',
    'hören', 'erblicken', 'beobachten', 'schieben', 'tragen', 'legen',
}
TRANSITIVE = re.compile(r'_(.+?)_v_n-a(?:-([^-]+))?-haben_rel')
GAP = 'isect-slash-intro-vfin'
RAISE = 'eps-vcomp-0'


def extraction_key(node):
    """Commute only the two unary steps on one intersective head spine.

    Record left dependents in order and preserve every other rule boundary,
    in particular complements, coordination, scope and lexical choices.
    """
    def key(n):
        return n['rule'], n.get('span'), tuple(extraction_key(c) for c in n['children'])

    current, left, unary = node, [], []
    while True:
        children, rule = current['children'], current['rule']
        if rule in (GAP, RAISE) and len(children) == 1:
            unary.append(rule)
            current = children[0]
        elif rule == 'isect-h' and len(children) == 2:
            left.append(children[0])
            current = children[1]
        else:
            break
    if sorted(unary) == [RAISE, GAP]:
        return 'intersective-gap', tuple(map(extraction_key, left)), key(current)
    return key(node)


class Projection(NamedTuple):
    comparison: tuple
    penalties: tuple
    direction: int
    ranking: Optional[tuple]
    number: Optional[str]
    label: tuple


def projection(row, humans):
    """Return an anchored event comparison, or abstain on complex frames."""
    variables, facts = read_mrs(row['mrs'], with_spans=True)
    rels = [(i, p[0].strip('"'), p[1], dict(args))
            for i, (kind, p, args) in enumerate(facts) if kind == 'relation']
    verbs = [r for r in rels if '_v_' in r[1]]
    root = dict(facts[1][2])['INDEX:']
    main = [r for r in verbs if r[3]['ARG0:'] == root]
    if len(main) != 1 or len(verbs) > 2:
        return
    vi, pred, span, event = main[0]
    props = dict(variables[root][1])
    if props.get('--PSV:') != 'non-apsv':
        return
    patient = event.get('ARG2:', '')
    actor = event.get('ARG1:', '')
    if not (actor.startswith('x') and patient.startswith('x') and actor != patient):
        return
    excluded = {vi}
    state = len(verbs) == 2
    if state:
        if pred != '_haben_v_n-a-haben_rel' or 'PERF:' in props:
            return
        vi, pred, span, part = next(r for r in verbs if r[0] != vi)
        if (part.get('ARG2:') != patient or not part.get('ARG1:', '').startswith('i')
                or dict(variables[part['ARG0:']][1]).get('--PSV:') != 'psv+'):
            return
        # The passive participle must be the secondary predicate of this
        # very haben and must share its patient with the possessed object.
        bridges = [i for i, p, _, a in rels if p == 'subord_rel'
                   and a.get('ARG1:') == root and a.get('ARG2:') == part['LBL:']]
        marks = [i for i, p, _, a in rels if p == 'parg_d_rel'
                 and a.get('ARG1:') == part['ARG0:'] and a.get('ARG2:') == patient]
        if len(bridges) != 1 or len(marks) != 1:
            return
        excluded.update((vi, bridges[0], marks[0]))
        props['PERF:'] = '+'
        variables[root] = ('e', tuple(sorted(props.items())))
    else:
        part = event
    frame = TRANSITIVE.fullmatch(pred)
    if not frame or not span or span == '<-1:-1>':
        return
    lemma, form = frame.groups()
    if lemma not in ACTOR or (state and lemma not in PROPULSION):
        return
    if form and form not in GOALS.get(lemma, ()):
        return
    if set(part) != {'LBL:', 'ARG0:', 'ARG1:', 'ARG2:'} | ({'ARG3:'} if form else set()):
        return

    # Replace just the two encodings of the same goal with a ternary
    # event. Keep the PP's lexical form, token span and nominal referent.
    goal = None
    if form:
        matches = [r for r in rels if r[1] == f'_{form}_p_sel_rel'
                   and r[3].get('ARG2:') == part['ARG3:']]
        if len(matches) != 1:
            return
        goal = matches[0]
    else:
        matches = [r for r in rels if r[1].endswith('_p_dir_rel')
                   and r[3].get('ARG1:') == root and r[3]['LBL:'] == event['LBL:']]
        if len(matches) == 1 and matches[0][1][1:].removesuffix('_p_dir_rel') in GOALS.get(lemma, ()):
            goal = matches[0]
    roles = {'LBL:': event['LBL:'], 'ARG0:': root, 'ARG1:': actor, 'ARG2:': patient}
    label = lemma, span
    if goal:
        gi, gp, gs, ga = goal
        if not gs or gs == '<-1:-1>' or not ga.get('ARG2:', '').startswith('x'):
            return
        excluded.add(gi)
        roles['ARG3:'] = ga['ARG2:']
        label += (gp[1:].rsplit('_p_', 1)[0], gs)
    # A reduced candidate must have a genuine rival with an isomorphic
    # remainder, including all scopes, lexical predicates and token spans.
    rest = [f for i, f in enumerate(facts) if i not in excluded]
    used = {v for _, _, args in rest for _, v in args} | set(roles.values())
    variables = {k: v for k, v in variables.items() if k in used}

    def graph(args):
        return canonical(variables, rest + [('event', label, tuple(args.items()))])

    person_spans = set(human_spans(row['tree'], humans))
    people = {a['ARG0:'] for _, _, s, a in rels if s in person_spans}
    people.update(x for x, (sort, ps) in variables.items()
                  if sort == 'x' and dict(ps).get('PERS:') in ('1', '2'))
    direction = int(actor in people) - int(patient in people)
    comparison = graph(roles)
    # Subject agreement can supply NUM on a proper name where the object
    # reading leaves it open. Ignore that feature for ordering *only*.
    ranking = None
    if direction:
        for _, p, _, args in rels:
            x = args.get('ARG0:')
            if p == 'named_rel' and x in (actor, patient):
                sort, features = variables[x]
                variables[x] = sort, tuple(f for f in features if f[0] != 'NUM:')
        ranking = graph(roles if direction > 0 else {**roles, 'ARG1:': patient, 'ARG2:': actor})
    number = dict(variables[roles['ARG3:']][1]).get('NUM:') if goal else None
    return Projection(comparison, (state, bool(goal and not form)), direction, ranking, number, label)


def preferences(rows, build, prior=None):
    """Rank all rows and provide reversible alternatives by original ACE rank."""
    if len(rows) < 2:
        return None
    order = prior or list(range(1, len(rows)+1))
    humans = human_entries(build)
    projections, clusters, forms = {}, defaultdict(list), {}
    reasons, alternatives = {}, {}
    selected = defaultdict(set)
    for rank in order:
        row = rows[rank-1]
        try:
            if '-fvg ' in row['udf']:
                for span, verb, _, _ in support_frames(read_mrs(row['mrs'], with_spans=True)[1]):
                    selected[span, verb].add(rank)
            if GAP in row['udf'] and RAISE in row['udf']:
                key = (row['group'], extraction_key(row['tree']))
                if key in forms:
                    alternatives[rank] = forms[key]
                    reasons[rank] = 'extraction'
                else:
                    forms[key] = rank
            if '_v_n-a-' not in row['mrs']:
                continue
            info = projection(row, humans)
            if info:
                projections[rank] = info
                clusters[info.comparison].append(rank)
        except (ValueError, KeyError, IndexError, TypeError, RecursionError):
            continue
    # Compare one dimension at a time. No state is disfavored without a
    # corresponding active perfect. No free PP without a selected goal.
    for rivals in clusters.values():
        active = {}
        for i in rivals:
            state, adjunct = projections[i].penalties
            if not state and i not in alternatives:
                active.setdefault(adjunct, i)
        for i in rivals:
            if i in alternatives:
                continue
            state, adjunct = projections[i].penalties
            if state and adjunct in active:
                alternatives[i], reasons[i] = active[adjunct], 'state'
            elif not state and adjunct and False in active:
                alternatives[i], reasons[i] = active[False], 'goal'
    # Rank reversals only when a competing analysis actually swaps the
    # same two participants. Number is a weak tie-breaker on one PP span.
    singular = {v.label for v in projections.values() if v.number == 'sg'}
    human_first = {v.ranking for v in projections.values() if v.direction > 0}
    for i, (_, _, direction, swapped, number, label) in projections.items():
        if direction < 0 and swapped in human_first:
            reasons.setdefault(i, 'agent')
        elif number == 'pl' and label in singular:
            reasons.setdefault(i, 'number')
    # A lexicalized frame competes only with an ordinary use of
    # the same verb token. Never merge their distinct meanings.
    for (span, verb), licensed in selected.items():
        ordinary = re.compile(r'_' + re.escape(verb) + r'_v_n-[^"<> ]+_rel"?' + re.escape(span))
        for rank in order:
            if rank not in licensed and ordinary.search(rows[rank-1]['mrs']):
                reasons.setdefault(rank, 'support')
    if not reasons:
        return None
    # Explanations refer to each direct step. Navigation needs the final
    # visible representative, which can be two more preferences away.
    steps = alternatives.copy()
    for i in alternatives:
        while alternatives[i] in alternatives:
            alternatives[i] = alternatives[alternatives[i]]
    priority = {None: 0, 'number': 1, 'agent': 2, 'goal': 3, 'state': 4, 'extraction': 5, 'support': 3}
    ranked = sorted(order, key=lambda i: priority[reasons.get(i)])
    return dict(order=ranked, alternatives=alternatives, steps=steps, reasons=reasons)
