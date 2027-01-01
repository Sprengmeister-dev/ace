"""Check that each preference has a matching, accessible alternative."""
import copy
from collections import Counter
from functools import lru_cache
import unittest

from mrs_groups import read_mrs
import preferences
from server import BUILD, parse

TARGET = 'Warum hat Peter das Buch jetzt in die Ecke geworfen?'


@lru_cache(None)
def result(text):
    response = parse(text)
    assert response['analyses'] and not response['truncated'], text
    return response


def visible(response):
    preference = response['preference']
    if not preference:
        return response['analyses']
    return [response['analyses'][i-1] for i in preference['order']
            if i not in preference['alternatives']]


def arguments(row):
    return {name.strip('"'): dict(args) for k, name, args in read_mrs(row['mrs'])[1]
            if k == 'relation'}


class Preferences(unittest.TestCase):
    def test_support_preference_preserves_ordinals(self):
        for text in ('Der Mann nimmt keine Rücksicht auf Verluste.',
                     'Er nimmt große Rücksicht auf die Kinder.',
                     'Er nimmt Einfluss auf die Politik.'):
            with self.subTest(text=text):
                r = result(text)
                order = r['readingOrder']
                self.assertEqual(sorted(order), list(range(1, len(r['analyses'])+1)))
                self.assertRegex(r['analyses'][order[0]-1]['mrs'], '_nehmen_v_(rücksicht|einfluss)-auf_rel')
                self.assertIn('support', r['preference']['reasons'].values())
                self.assertEqual(len(visible(r)), len(r['analyses']))

    def test_why_motion_all_steps(self):
        r = result(TARGET)
        rows, p = r['analyses'], r['preference']
        # GG 1337's secondary predication restrictions leave six
        # state alternatives and retain all four distinct assignments.
        self.assertEqual((len(rows), r['groups'], len(visible(r))), (26, 14, 4))
        self.assertEqual(Counter(p['reasons'][i] for i in p['alternatives']),
                         {'extraction': 12, 'state': 6, 'goal': 4})
        self.assertEqual(sorted(p['order']), list(range(1, len(rows)+1)))
        self.assertFalse(set(p['alternatives']) & set(p['alternatives'].values()))
        readings = [arguments(row) for row in visible(r)]
        for rel in readings:
            self.assertNotIn('_haben_v_n-a-haben_rel', rel)
            self.assertEqual(rel['_werfen_v_n-a-in-haben_rel']['ARG3:'], rel['_in_p_sel_rel']['ARG2:'])
        assignments = [(rel['_werfen_v_n-a-in-haben_rel']['ARG1:'] == rel['named_rel']['ARG0:'],
                        '_ecke_n_rel' in rel) for rel in readings]
        self.assertEqual(assignments[:2], [(True, True), (True, False)])
        self.assertCountEqual(assignments[2:], [(False, False), (False, True)])
        for i, j in p['steps'].items():
            if p['reasons'][i] == 'extraction':
                self.assertEqual(rows[i-1]['group'], rows[j-1]['group'])
        # The feature request must still address the original rank.
        self.assertEqual(parse(TARGET, p['order'][0])['udf'], visible(r)[0]['udf'])

    def test_extraction_keeps_every_semantic_group(self):
        for s in [TARGET, 'Warum hast du es mir nicht gesagt?', 'Wann hat er das Buch gelesen?',
                  'Warum hat Peter das Buch in die Ecke geworfen?', 'Was hast du gesagt?',
                  'Warum warf Peter das Buch jetzt in die Ecke?']:
            with self.subTest(s=s):
                r = result(s)
                rows = r['analyses']
                before = copy.deepcopy(rows)
                p = preferences.preferences(rows, BUILD)
                self.assertEqual(rows, before)
                reduced = [r for i, r in enumerate(rows, 1)
                           if not p or p['reasons'].get(i) != 'extraction']
                self.assertEqual({r['group'] for r in reduced}, {r['group'] for r in rows})
                if p:
                    self.assertEqual(len(visible(r)) + len(p['alternatives']), len(rows))
                    self.assertEqual(sorted(p['order']), list(range(1, len(rows)+1)))
        neg = result('Warum hast du es mir nicht gesagt?')
        self.assertEqual(len({a['group'] for a in visible(neg)}), 2)

    def test_not_a_sentence_template(self):
        for s, reason in [
                ('Peter hat den Ball in den Garten geschleudert.', 'state'),
                ('Er hat den Stein geschmissen.', 'state'),
                ('Warum stellt Peter die Vase auf den Tisch?', 'goal'),
                ('Warum hat Maria den Ball auf den Tisch geworfen?', 'goal'),
                ('Peter hat den Ball jetzt in den Garten geworfen.', 'state'),
                ('Warum hat Peter das Buch jetzt in die Kiste geworfen?', 'agent')]:
            with self.subTest(s=s):
                r = result(s)
                self.assertIn(reason, r['preference']['reasons'].values())
                self.assertTrue(visible(r))
                self.assertTrue(all('_haben_v_n-a-haben_rel' not in row['mrs']
                                    for row in visible(r) if reason == 'state'))

    def test_keep_distinct_readings(self):
        for s in ['Er hat das Fenster geöffnet.', 'Ich will den Rechner repariert haben.',
                  'Sie trägt die Haare geflochten.', 'Er hat das Buch gelesen.',
                  'Die Mutter sieht die Tochter.', 'Der Mann sieht die Frau mit dem Fernglas.',
                  'Er fragte mich nach dem Weg.', 'Mit dem Fernglas gesehen hat er die Frau.',
                  'Er hat die Tür geöffnet.', 'Peter wirft den Ball.', 'Er ist müde.']:
            with self.subTest(s=s):
                r = result(s)
                self.assertEqual({a['group'] for a in visible(r)},
                                 {a['group'] for a in r['analyses']})

    def test_no_unmatched_suppression(self):
        r = result(TARGET)
        rows = r['analyses']
        candidates = [row for row in rows if '_ecke_n_rel' in row['mrs']]
        perfect = visible(r)[0]
        other = next(row for row in candidates if '_in_p_dir_rel' in row['mrs']
                     and '_haben_v_n-a-haben_rel' not in row['mrs']
                     and arguments(row)['_werfen_v_n-a-haben_rel']['ARG1:'] ==
                     arguments(row)['named_rel']['ARG0:'])
        self.assertIn('goal', preferences.preferences([perfect, other], BUILD)['reasons'].values())
        for old, new in [('<31:33>', '<31:34>'), ('_jetzt_a_rel', '_gestern_a_rel'),
                         ('_in_p_dir_rel', '_in_p_loc_rel'), ('_in_p_dir_rel', '_auf_p_dir_rel')]:
            rival = dict(other, mrs=other['mrs'].replace(old, new))
            self.assertIsNone(preferences.preferences([perfect, rival], BUILD))
        for row in rows:
            self.assertIsNone(preferences.preferences([row], BUILD))
        states = [row for row in rows if '_haben_v_n-a-haben_rel' in row['mrs']]
        p = preferences.preferences(states, BUILD)
        self.assertFalse(p and p['alternatives'])

    def test_ranking_independent_of_ace_order(self):
        rows = list(reversed(result(TARGET)['analyses']))
        p = preferences.preferences(rows, BUILD)
        best = arguments(rows[p['order'][0]-1])
        self.assertIn('_ecke_n_rel', best)
        self.assertEqual(best['_werfen_v_n-a-in-haben_rel']['ARG1:'], best['named_rel']['ARG0:'])


if __name__ == '__main__':
    unittest.main()
