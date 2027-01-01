"""Order competing passive analyses without changing ACE ranks or MRS."""
from functools import lru_cache
import argparse
import json
import os
from pathlib import Path
import re

if __package__:
    from .mrs_groups import read_mrs
else:
    from mrs_groups import read_mrs


def index_humans(path):
    """Index GG lexical entry IDs, not spellings or inflected word forms."""
    entries = re.split(r'(?m)^(?=\S+\s*:=)', path.read_text(encoding='utf8'))
    ids = sorted(entry.split()[0] for entry in entries
                 if re.search(r'\bKEYSORT\s+(?:human|count-human|mass-human)\b(?=\s|,|\])', entry))
    if not ids:
        raise ValueError('No GG entries with human KEYSORT')
    dest = Path(os.environ.get('ACE_EXPLORER_BUILD', Path(__file__).resolve().parents[1] / 'build')) / 'gg-human.json'
    dest.parent.mkdir(exist_ok=True)
    dest.write_text(json.dumps(ids, ensure_ascii=False), encoding='utf8')


@lru_cache(maxsize=1)
def human_entries(build):
    try:
        return frozenset(json.loads((build / 'gg-human.json').read_text(encoding='utf8')))
    except (OSError, ValueError):
        return frozenset()


def human_spans(tree, entries):
    if tree['rule'] in entries and 'span' in tree:
        yield tree['span']
    for child in tree['children']:
        yield from human_spans(child, entries)


def evidence(row, entries):
    """Return decisions keyed by the von token and its passive verb."""
    if 'parg_d_rel' not in row['mrs'] or '_von_p_' not in row['mrs']:
        return {}
    variables, facts = read_mrs(row['mrs'], with_spans=True)
    rels = []
    for kind, name, args in facts:
        if kind == 'relation':
            predicate, span = name
            rels.append((predicate.strip('"'), span, dict(args)))
    persons = set(human_spans(row['tree'], entries))
    people = {a['ARG0:'] for name, span, a in rels if span in persons and 'ARG0:' in a}
    people.update(x for x, (sort, props) in variables.items()
                  if sort == 'x' and dict(props).get('PERS:') in ('1', '2'))
    passive = {a.get('ARG1:') for name, _, a in rels if name == 'parg_d_rel'}
    verbs = [(span, a) for name, span, a in rels if '_v_' in name and span
             and a.get('ARG0:') in passive
             and dict(variables[a['ARG0:']][1]).get('--PSV:') in ('apsv', 'ipsv', 'dpsv', 'ppsv')]
    viewpoints = {(a.get('ARG1:'), a.get('ARG2:')) for name, _, a in rels if name == '_von-aus_p_rel'}
    roles = {}
    for name, span, prep in rels:
        if name not in ('_von_p_rel', '_von_p_sel_rel') or not span:
            continue
        for vspan, verb in verbs:
            key = (span, vspan)
            event = verb['ARG0:']
            if (event, prep.get('ARG0:')) in viewpoints:
                roles[key] = 'viewpoint'
            elif prep.get('ARG2:') in people:
                if name == '_von_p_sel_rel' and prep['ARG2:'] == verb.get('ARG1:'):
                    roles[key] = 'agent'
                elif name == '_von_p_rel' and prep.get('ARG1:') == event:
                    roles[key] = 'adjunct'
    return roles


def question_roles(row):
    """Match a double-object passive and a secondary predicate by verb span."""
    if '_fragen_v_' not in row['mrs'] or 'parg_d_rel' not in row['mrs']:
        return {}
    variables, facts = read_mrs(row['mrs'], with_spans=True)
    rels = [(name[0].strip('"'), name[1], dict(args))
            for kind, name, args in facts if kind == 'relation']
    changes = {a['ARG0:'] for name, _, a in rels if name == '_werden_v_id_rel'}
    adjuncts = {a['ARG2:'] for name, _, a in rels
                if name == 'subord_rel' and a.get('ARG1:') in changes}
    patients = {(a.get('ARG1:'), a.get('ARG2:')) for name, _, a in rels if name == 'parg_d_rel'}
    roles = {}
    for name, span, a in rels:
        if not span or span == '<-1:-1>' or not name.startswith('_fragen_v_'):
            continue
        event, person = a['ARG0:'], a.get('ARG2:')
        if not person:
            continue
        if (event, person) not in patients:
            continue
        voice = dict(variables[event][1]).get('--PSV:')
        if (name == '_fragen_v_n-a-a-haben_rel' and voice == 'apsv'
                and person.startswith('x') and a.get('ARG3:', '').startswith('x')
                and a['ARG3:'] != person):
            roles[span] = 'passive'
        elif voice == 'psv+' and a['LBL:'] in adjuncts:
            roles[span] = 'depictive'
    return roles


def reading_order(rows, build):
    """Return one-based ACE ranks in display order, or None for no preference."""
    if len(rows) < 2 or not any('parg_d_rel' in r['mrs'] and ('_von_p_' in r['mrs'] or '_fragen_v_' in r['mrs'])
                                for r in rows):
        return None
    entries = human_entries(build)
    try:
        roles = [evidence(r, entries) for r in rows]
        questions = [question_roles(r) for r in rows]
    except (ValueError, IndexError, KeyError, RecursionError):
        # Unfamiliar MRS syntax cannot justify changing the ACE order.
        return None
    viewpoints = {k for r in roles for k, v in r.items() if v == 'viewpoint'}
    agents = {k for r in roles for k, v in r.items() if v == 'agent'} - viewpoints

    anchored = {k for q in questions for k, v in q.items() if v == 'passive'}

    def priority(r, q):
        # A full von ... aus circumposition takes precedence for this PP.
        # Other PPs, even with the same verb, keep independent preferences.
        return (sum(v == 'depictive' and k in anchored for k, v in q.items()),
                -sum(v == 'viewpoint' for v in r.values()),
                -sum(v == 'agent' and k in agents for k, v in r.items()),
                sum(v == 'adjunct' and k in agents for k, v in r.items()))

    keys = list(map(priority, roles, questions))
    if len(set(keys)) < 2:
        return None
    return sorted(range(1, len(rows)+1), key=lambda rank: keys[rank-1])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Build the passive ranking index from the GG lexicon.')
    parser.add_argument('lexicon', type=Path)
    index_humans(parser.parse_args().lexicon)
