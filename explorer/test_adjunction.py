"""GG 1322 normal form and display order, using the installed ACE image."""
import unittest

import passive
from server import BUILD, parse
from mrs_groups import read_mrs


QUESTION = 'Wird der Mann von der Frau mit dem Fernglas gesehen worden sein?'


def displayed(result):
    rows = result['analyses']
    order = result['readingOrder']
    assert sorted(order) == list(range(1, len(rows)+1))
    return [rows[i-1] for i in order]


def relations(row):
    return {pred.strip('"'): dict(args) for kind, pred, args in read_mrs(row['mrs'])[1]
            if kind == 'relation'}


class Adjunction(unittest.TestCase):
    def test_passive_question_preserves_frames_and_ranks(self):
        result = parse('Was wurde ich von ihm gefragt?')
        rows = displayed(result)
        self.assertIn('_von_p_sel_rel', rows[0]['mrs'])
        self.assertIn('_fragen_v_n-a-a-haben_rel', rows[0]['mrs'])
        first_free = next(i for i, r in enumerate(rows) if '_werden_v_id_rel' in r['mrs'])
        self.assertTrue(all('_werden_v_id_rel' in r['mrs'] for r in rows[first_free:]))
        self.assertIsNone(passive.reading_order(rows[first_free:], BUILD))
        # An unrelated question at a different span cannot demote a frame.
        shifted = dict(rows[0], mrs=rows[0]['mrs'].replace('<22:30>', '<23:31>'))
        self.assertIsNone(passive.reading_order([rows[first_free], shifted], BUILD))

    def test_passive_with_time_or_topic(self):
        rows = displayed(parse('Was wurde ich nach dem Essen gefragt?'))
        self.assertIn('_fragen_v_n-a-a-haben_rel', rows[0]['mrs'])
        self.assertIn('_nach_p_rel', rows[0]['mrs'])
        self.assertTrue(any('_nach_p_sel_rel' in r['mrs'] for r in rows[1:]))

    def test_seven_distinct_readings_with_person_first(self):
        result = parse(QUESTION)
        self.assertEqual((len(result['analyses']), result['groups']), (7, 7))
        self.assertFalse(result['truncated'])
        order = result['readingOrder']
        rows = displayed(result)
        attachments = []
        for row in rows:
            rel = relations(row)
            see = rel['_sehen_v_n-a-haben_rel']
            woman = rel['_frau_n_rel']['ARG0:']
            man = rel['_mann_n_rel']['ARG0:']
            event = see['ARG0:']
            self.assertEqual(see['ARG2:'], man)
            self.assertEqual(rel['parg_d_rel']['ARG1:'], event)
            von = 'agent' if see['ARG1:'] == woman else {man: 'noun', event: 'free'}[rel['_von_p_rel']['ARG1:']]
            mit = {woman: 'woman', man: 'man', event: 'see'}[rel['_mit_p_rel']['ARG1:']]
            attachments.append((von, mit))
        self.assertEqual([v for v, _ in attachments], ['agent']*2 + ['noun']*3 + ['free']*2)
        self.assertEqual(len(set(attachments)), 7)
        self.assertEqual(order[:2], sorted(order[:2]))
        self.assertEqual(order[2:5], sorted(order[2:5]))
        self.assertEqual(order[5:], sorted(order[5:]))
        self.assertEqual([r['group'] for r in result['analyses']], list(range(1, 8)))
        self.assertEqual(parse(QUESTION, order[0])['udf'], rows[0]['udf'])

    def test_locality_and_finite_verb(self):
        for text, expected in [
                ('Mit dem Fernglas gesehen hat er die Frau.', (1, 1)),
                ('Mit dem Fernglas gesehen wird der Mann.', (1, 1)),
                ('Der Mann, der von der Frau gesehen wurde, schläft.', (9, 8)),
                ('Wird der Mann von der Frau mit dem Fernglas im Garten gesehen worden sein?', (19, 19))]:
            with self.subTest(text=text):
                result = parse(text)
                self.assertEqual((len(result['analyses']), result['groups']), expected)

    def test_viewpoint_and_separate_agent(self):
        for text in ('Wird der Mann von der Brücke aus gesehen werden?',
                     'Wird der Mann von der Frau aus mit dem Fernglas gesehen worden sein?'):
            with self.subTest(text=text):
                result = parse(text)
                rows = displayed(result)
                full = ['_von-aus_p_rel' in r['mrs'] for r in rows]
                self.assertEqual(set(full), {False, True})
                self.assertEqual(full, sorted(full, reverse=True))

        result = parse('Der Mann wurde von der Frau von der Brücke aus gesehen.')
        first = displayed(result)[0]
        self.assertIn('_von-aus_p_rel', first['mrs'])
        rel = relations(first)
        self.assertEqual(rel['_sehen_v_n-a-haben_rel']['ARG1:'], rel['_frau_n_rel']['ARG0:'])

    def test_role_depends_on_lexical_sense_and_event(self):
        for text in ('Wird er von der Ärztin untersucht?', 'Das Kind wird von Peter gesehen.',
                     'Peter wird von mir gesehen.', 'Die Frau wird vom Mann gesehen.'):
            with self.subTest(text=text):
                result = parse(text)
                rows = displayed(result)
                self.assertIn('_von_p_sel_rel', rows[0]['mrs'])
                self.assertIn('_von_p_rel', rows[-1]['mrs'])

        for text in ('Der Mann sieht die Frau mit dem Fernglas.',
                     'Wird der Mann von der Brücke gesehen werden?', 'Der Brief von der Frau ist angekommen.'):
            with self.subTest(text=text):
                result = parse(text)
                self.assertTrue(result['analyses'])
                self.assertIsNone(result['readingOrder'])

    def test_no_preference_without_competing_agent(self):
        result = parse(QUESTION)
        other = [r for r in result['analyses'] if '_von_p_sel_rel' not in r['mrs']]
        self.assertIsNone(passive.reading_order(other, BUILD))
        self.assertIsNone(passive.reading_order([other[0], {'mrs': 'parg_d_rel _von_p_rel'}], BUILD))


if __name__ == '__main__':
    unittest.main()
