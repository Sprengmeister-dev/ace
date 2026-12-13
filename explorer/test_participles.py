"""Check GG's perfect, object-state and frame readings before display filtering."""
import unittest

from mrs_groups import read_mrs
from server import parse


HAVE = '_haben_v_n-a-haben_rel'
SEE = '_sehen_v_n-a-haben_rel'


def relations(row):
    """The predicates inspected in these short examples each occur once."""
    _, facts = read_mrs(row['mrs'])
    return {pred.strip('"'): dict(args) for kind, pred, args in facts if kind == 'relation'}


class Participles(unittest.TestCase):
    def readings(self, text):
        result = parse(text)
        self.assertFalse(result['truncated'], text)
        self.assertTrue(result['analyses'], text)
        return result['analyses']

    def test_reflexive_entertainment(self):
        for text in ('Sie haben sich unterhalten.', 'Sie haben sich nicht unterhalten.',
                     'Sie hatten sich unterhalten.', 'Sie werden sich unterhalten haben.',
                     'Sie haben sich über das Buch unterhalten.'):
            with self.subTest(text=text):
                rows = self.readings(text)
                self.assertTrue(all(HAVE not in relations(row) for row in rows))
                self.assertTrue(any('unterhalten-v-6898' in row['udf'] for row in rows))
                if 'über' in text:
                    self.assertTrue(any('unterhalten_ueber-var' in row['udf'] for row in rows))

        # Preserve the perfect with a modifier and ordinary passive inflection.
        self.assertTrue(any('haben-aux-gen' in row['udf']
                            for row in self.readings('Sie haben sich gut unterhalten.')))
        self.assertTrue(any('unterhalten-v-6898' in row['udf']
                            for row in self.readings('Die Kinder wurden unterhalten.')))

    def test_independent_patient_is_sense_specific(self):
        for text in ('Er hat die Frau unterhalten.', 'Sie haben die Kinder gut unterhalten.',
                     'Sie hat sich gewaschen.', 'Sie hat sich geschminkt.'):
            with self.subTest(text=text):
                rows = self.readings(text)
                self.assertEqual({HAVE in relations(row) for row in rows}, {False, True})

    def test_future_perfect_keeps_both_pp_attachments(self):
        data = parse('Wird der Mann die Frau mit dem Fernglas gesehen haben?')
        self.assertEqual((len(data['analyses']), data['groups']), (2, 2))
        by_attachment = {}
        for row in data['analyses']:
            rel = relations(row)
            self.assertNotIn(HAVE, rel)
            self.assertNotIn('parg_d_rel', rel)
            self.assertIn('haben-aux-gen', row['udf'])
            self.assertNotIn('--STATE', row['mrs'])
            event = rel[SEE]['ARG0:']
            woman = rel['_frau_n_rel']['ARG0:']
            self.assertEqual(rel[SEE]['ARG1:'], rel['_mann_n_rel']['ARG0:'])
            self.assertEqual(rel[SEE]['ARG2:'], woman)
            variables, _ = read_mrs(row['mrs'])
            props = dict(variables[event][1])
            self.assertEqual((props['TENSE:'], props['PERF:'], props['SF:']), ('fut', '+', 'ques'))
            pp = rel['_mit_p_rel']
            self.assertEqual(pp['ARG2:'], rel['_fernglas_n_rel']['ARG0:'])
            target = {woman: 'noun', event: 'verb'}[pp['ARG1:']]
            by_attachment.setdefault(target, set()).add(row['group'])
        self.assertEqual(set(by_attachment), {'noun', 'verb'})
        self.assertEqual([len(groups) for groups in by_attachment.values()], [1, 1])

    def test_perfect_across_senses_and_constructions(self):
        examples = ['Er hat die Frau ' + form + '.' for form in
                    ('gesehen', 'gehört', 'erblickt', 'beobachtet', 'gekannt', 'geliebt')]
        examples += ['Wird der Mann die Frau gesehen haben?', 'Er hatte die Frau gesehen.',
                     'Gesehen hat er die Frau.', 'Ich habe es nicht gesehen.',
                     'Er hat die Frau gesehen und gehört.', 'Er will die Frau gesehen haben.',
                     'Die Frau, die er gesehen hat, schläft.', 'Ich glaube, dass er die Frau gesehen hat.']
        for text in examples:
            with self.subTest(text=text):
                for row in self.readings(text):
                    self.assertIn('haben-aux-gen', row['udf'])
                    self.assertNotIn(HAVE, relations(row))

    def test_object_states_share_the_patient_with_have(self):
        for text, noun, verb in [('Er hat das Fenster geöffnet.', 'fenster', 'öffnen'),
                                 ('Ich will den Rechner repariert haben.', 'rechner', 'reparieren'),
                                 ('Sie hat die Haare geflochten.', 'haar', 'flechten')]:
            with self.subTest(text=text):
                readings = [relations(row) for row in self.readings(text)]
                self.assertEqual({HAVE in rel for rel in readings}, {False, True})
                for rel in readings:
                    obj = rel[f'_{noun}_n_rel']['ARG0:']
                    self.assertEqual(rel[f'_{verb}_v_n-a-haben_rel']['ARG2:'], obj)
                    if HAVE in rel:
                        self.assertEqual(rel[HAVE]['ARG2:'], obj)
                        self.assertEqual(rel['parg_d_rel']['ARG2:'], obj)

    def test_frame_adjunct_can_still_modify_possessive_have(self):
        for text in ('So gesehen hat er ein Problem.', 'Er hat so gesehen ein Problem.'):
            with self.subTest(text=text):
                frames = [relations(row) for row in self.readings(text)
                          if 'participle-secondary-predication-lrule' in row['udf']]
                self.assertTrue(any(HAVE in r and r[SEE]['ARG2:'] != r[HAVE]['ARG2:']
                                    for r in frames))

    def test_colon_list_is_separate_from_a_completed_perfect(self):
        for row in self.readings('Ich habe das Zimmer gesehen: hell und sauber.'):
            rel = relations(row)
            self.assertIn('colon-adjective-list', row['udf'])
            self.assertNotIn(HAVE, rel)
            self.assertEqual(rel['parenthesis_rel']['ARG1:'], rel[SEE]['ARG0:'])
            self.assertEqual(rel['parenthesis_rel']['ARG2:'], rel['_und_coord_rel']['ARG0:'])
            self.assertEqual(rel['_hell_a_rel']['ARG1:'], rel['_sauber_a_rel']['ARG1:'])

        # Shortened from UD German GSD train-s1224. The coordination
        # after the colon belongs outside the perfect of hören.
        rows = self.readings('Ich habe nie Beschwerden gehört: sauber, ordentlich, gut und freundlich.')
        self.assertTrue(any('hoeren_trans-vvfin' in row['udf'] and 'haben-aux-gen' in row['udf']
                            and 'parenthesis_rel' in row['mrs'] for row in rows))
        for text in ('Ich habe das Zimmer gesehen, hell und sauber.',
                     'Ich habe das Zimmer gesehen hell und sauber.',
                     'Ich habe das Zimmer gesehen: hell und.',
                     'Ich habe das Zimmer gesehen: hell und sauber?'):
            with self.subTest(text=text):
                self.assertFalse(any('colon-adjective-list' in row['udf']
                                     for row in parse(text)['analyses']))

    def test_other_uses(self):
        for text, evidence in [('Der Mann hat eine Wohnung.', 'haben-t'),
                               ('Die Frau wird gesehen.', 'sehen-trans-var'),
                               ('Die von Peter gesehene Frau schläft.', 'sehen-trans-var'),
                               ('Er ist ein gern gesehener Gast.', 'sehen-trans-var'),
                               ('Er hat die Augen geschlossen.', 'geschlossen-isect-prd'),
                               ('Sie trägt die Haare geflochten.', 'participle-secondary-predication-lrule'),
                               ('Peter hat Maria verletzt gesehen.', 'haben-aux-gen'),
                               ('Er kam verletzt nach Hause.', 'participle-secondary-predication-lrule')]:
            with self.subTest(text=text):
                self.assertTrue(any(evidence in row['udf'] for row in self.readings(text)))


if __name__ == '__main__':
    unittest.main()
