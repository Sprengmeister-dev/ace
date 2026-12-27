"""Integration tests with a locally built ACE and the German GG 1337 image."""
import re
import unittest
from server import HERE, parse

SAMPLES = (HERE.parent / 'apple-silicon/gg.txt').read_text().splitlines()


def nodes(tree):
    yield tree
    for child in tree['children']:
        yield from nodes(child)


class ExplorerTest(unittest.TestCase):
    def test_shared_word(self):
        text = 'Der Strom- und Wasserverbrauch ist hoch.'
        for spelling in ['DE', 'CH']:
            rows = parse(text, spelling=spelling, sentences_only=True)['analyses']
            self.assertTrue(rows)
            for row in rows:
                leaves = [n for n in nodes(row['tree']) if 'word' in n]
                self.assertEqual([n['word'] for n in leaves],
                                 ['Der', 'Strom-', 'und', 'Wasser', 'verbrauch', 'ist', 'hoch.'])
                self.assertEqual(leaves[3]['span'], '<15:21>')
                self.assertEqual(leaves[4]['span'], '<21:30>')

    def test_embedded_gapping(self):
        for spelling in ('DE', 'CH'):
            for conjunction in ('daß', 'dass'):
                text = f'Ich glaube, {conjunction} Karl den Kater füttert und Heinz den Hund.'
                rows = parse(text, spelling=spelling)['analyses']
                self.assertEqual(len(rows), 1)
                self.assertNotIn(' h-comp-extraposed ', rows[0]['udf'])
                for row in rows:
                    self.assertIn(' gapping-final ', row['udf'])
                    self.assertEqual(row['mrs'].count('_füttern_v_n-a-haben_rel'), 2)
                    self.assertEqual([n['word'] for n in nodes(row['tree']) if 'word' in n], text.split())

    def test_parallel_clause_ellipsis(self):
        for spelling, color in [('DE', 'weißen'), ('CH', 'weissen')]:
            text = f'Er hat roten und sie {color} getrunken.'
            for estimate in [False, True]:
                rows = parse(text, estimate=estimate, spelling=spelling)['analyses']
                # The optional tagger already hypothesized an adverb in GG 1316.
                # Only the lexical analyses may instantiate the new construction.
                parallel = [row for row in rows if ' coord-ellipsis ' in row['udf']]
                self.assertEqual(len(parallel), 2)
                if not estimate:
                    self.assertEqual(rows, parallel)
                for row in parallel:
                    self.assertNotIn('generic_', row['udf'])
                    self.assertEqual(row['mrs'].count('_trinken_v_n-a-haben_rel'), 2)
                    words = [n['word'] for n in nodes(row['tree']) if 'word' in n]
                    self.assertEqual(words, text.split())
                self.assertTrue(parse(text, spelling=spelling, estimate=estimate, rank=rows.index(parallel[0])+1)['avms'])
        self.assertFalse(parse('Er hat roten und sie weissen getrunken.', spelling='DE')['analyses'])

    def test_nominal_ellipsis_and_comparative(self):
        for spelling, end in [('DE', 'weißen'), ('CH', 'weissen')]:
            for estimate in [False, True]:
                options = dict(spelling=spelling, estimate=estimate)
                rows = parse('Peter lief schneller.', **options)['analyses']
                self.assertEqual(len(rows), 1)
                self.assertIn('comp_rel', rows[0]['mrs'])
                self.assertNotIn('abstr_nom_rel', rows[0]['mrs'])
                self.assertIn('laufen-vvfin', rows[0]['udf'])
                sentence = f'Er trinkt roten und sie trinkt {end}.'
                rows = parse(sentence, **options)['analyses']
                self.assertTrue(any(r['mrs'].count('abstr_nom_rel') == 2 for r in rows))

    def test_compound_structure_and_spelling(self):
        text = 'Die Spracherkennungssoftware funktioniert.'
        rows = parse(text)['analyses']
        self.assertTrue(rows)
        for row in rows:
            self.assertEqual(row['mrs'].count('compound_rel'), 2)
            tree = list(nodes(row['tree']))
            self.assertEqual([n['word'] for n in tree if 'word' in n], text.split())
            self.assertEqual([n['rule'] for n in tree if n.get('rule', '').startswith('nn-')],
                             ['nn-sprach_infl_rule', 'nn-erkennungs_infl_rule'])
        # A guessed name may survive. Only a morphological analysis licenses a join.
        for text, mode, expect in [
                ('Der Arbeitsbericht ist gut.', 'DE', True),
                ('Der Arbeitbericht ist gut.', 'DE', False),
                ('Der Arbeitssbericht ist gut.', 'DE', False),
                ('Das Strassenprojekt ist teuer.', 'DE', False),
                ('Das Strassenprojekt ist teuer.', 'CH', True),
                ('Das Straßenprojekt ist teuer.', 'DE', True)]:
            rows = parse(text, spelling=mode)['analyses']
            self.assertEqual(any('compound_rel' in r['mrs'] for r in rows), expect, (text, mode))
            if text.startswith('Der ') and not expect:
                self.assertFalse(rows, text)
        for estimate in (False, True):
            self.assertFalse(parse('Der Arbeitbericht ist gut.', estimate=estimate)['analyses'])

    def test_topic_and_nominal_question(self):
        for text, rule, pred in [
                ('Ich weiss nicht, wovon sie geredet haben.', 'reden-von-v-5565', '_von_p_sel_rel'),
                ('Ich weiß nicht, worüber sie geredet haben.', 'reden-ueber-v-5563', '_ueber_p_sel_rel'),
                ('Was hast du gesagt?', 'wh-np-h', '_sagen_v_n-a-haben_rel')]:
            with self.subTest(text=text):
                data = parse(text)
                self.assertEqual((len(data['analyses']), data['groups']), (1, 1))
                row = data['analyses'][0]
                self.assertIn(pred, row['mrs'])
                self.assertIn(rule, row['udf'])
                self.assertEqual(parse(text, 1)['udf'], row['udf'])
                self.assertEqual(' '.join(n['word'] for n in nodes(row['tree']) if 'word' in n), text)

    def test_swiss_offsets(self):
        for word in ('weiss', 'weiß'):
            sentence = f'Ich {word} nicht, worüber sie sich unterhalten haben.'
            rows = parse(sentence)['analyses']
            self.assertEqual(len(rows), 3)
            self.assertEqual(len({row['group'] for row in rows}), 2)
            self.assertTrue(all('haben-aux-gen' in row['udf'] for row in rows))
            rank, row = next((i, r) for i, r in enumerate(rows, 1)
                             if 'unterhalten_ueber-var' in r['udf'])
            leaves = [n for n in nodes(row['tree']) if 'word' in n]
            self.assertEqual(leaves[1]['word'], word)
            self.assertEqual(leaves[1]['span'], f'<4:{4 + len(word)}>')
            self.assertIn('worüber', [n['word'] for n in leaves])
            self.assertEqual(parse(sentence, rank)['udf'], row['udf'])

    def test_german_spelling(self):
        text = 'Ich weiss nicht, worüber sie sich unterhalten haben.'
        for strict in (True, False):
            self.assertFalse(parse(text, strict_case=strict, spelling='DE')['analyses'])
        data = parse(text.replace('ss', 'ß'), spelling='DE')
        self.assertEqual(data['spelling'], 'DE')
        self.assertEqual(len(data['analyses']), 3)
        self.assertEqual(parse(data['sentence'], 1, spelling='DE')['udf'], data['analyses'][0]['udf'])
        # German mode may guess a name, but must not infer the common noun.
        for mode in ('DE', 'CH'):
            readings = parse('Die Strasse ist lang.', spelling=mode)['analyses']
            self.assertEqual(any('_straße_n_rel' in r['mrs'] for r in readings), mode == 'CH')
        self.assertTrue(parse('Die Masse ist groß.', spelling='DE')['analyses'])
        self.assertFalse(parse('Die Masse sind groß.', spelling='DE')['analyses'])

    def test_capitalization(self):
        text = 'Lest das mal!'
        strict = parse(text)
        self.assertTrue(strict['strictCase'])
        self.assertEqual(len(strict['analyses']), 2)
        self.assertTrue(all('mal_padv-adv' in r['udf'] for r in strict['analyses']))
        relaxed = parse(text, strict_case=False)
        self.assertFalse(relaxed['strictCase'])
        self.assertEqual(len(relaxed['analyses']), 6)
        for mode, data in [(True, strict), (False, relaxed)]:
            self.assertEqual(parse(text, 1, strict_case=mode)['udf'], data['analyses'][0]['udf'])
        self.assertTrue(parse('der mann schläft.', strict_case=False)['analyses'])
        self.assertFalse(parse('der mann schläft.')['analyses'])
        self.assertFalse(parse('Ich glaube dass er kommt.', strict_case=False)['analyses'])

    def test_attachment(self):
        data = parse(SAMPLES[2])
        self.assertEqual([r['group'] for r in data['analyses']], [1, 2])
        row = data['analyses'][1]
        noun = row['tree']['children'][0]['children'][0]
        self.assertEqual((noun['label'], noun['start'], noun['end']), ('NP-nom-sg', 0, 2))
        features = parse(SAMPLES[2], 2)
        self.assertEqual(features['udf'], row['udf'])
        self.assertIn('SYNSEM: #D[', features['avms'][str(noun['id'])])
        generated = set(re.findall(r'#D\[(g\(\d+\))', ' '.join(features['avms'].values())))
        self.assertTrue(generated)
        for types in features['parents'].values():
            generated.update(t for t in types if t.startswith('g('))
        self.assertEqual(generated, set(features['parents']))

        for rank, analysis in enumerate(data['analyses'], 1):
            obj = next(n for n in nodes(analysis['tree'])
                       if n['start'] == 3 and n['end'] == (8 if rank == 2 else 5))
            self.assertEqual(obj['label'], 'NP-acc-sg')
        self.assertIn('#D[a-s-f ', features['avms'][str(obj['id'])])

    def test_case_depends_on_reading(self):
        def cases(text):
            return {tuple(n['label'] for n in nodes(row['tree']) if n['label'].startswith('NP-'))
                    for row in parse(text)['analyses']}
        nom, acc = 'NP-nom-sg', 'NP-acc-sg'
        self.assertEqual(cases('Die Frau sieht die Katze.'), {(nom, acc), (acc, nom)})
        self.assertEqual(cases('Die Frau sieht den Mann.'), {(nom, acc)})
        self.assertEqual(cases('Die Frau sieht der Mann.'), {(acc, nom)})
        self.assertEqual(cases('Der Mann hilft der Frau.'), {(nom, 'NP-dat')})

    def test_gap_labels(self):
        for sentence, gap in [(SAMPLES[2], 'NP-nom-sg'),
                              ('Die Kinder spielen.', 'NP-nom-pl'),
                              ('Den Hund sieht der Mann.', 'NP-acc-sg'),
                              ('Die Kinder sieht der Mann.', 'NP-acc-pl'),
                              ('Heute sieht der Mann den Hund.', 'ADV')]:
            with self.subTest(sentence=sentence):
                root = parse(sentence)['analyses'][0]['tree']
                while len(root['children']) == 1:
                    root = root['children'][0]
                self.assertEqual(root['children'][-1]['label'], 'S/' + gap)

    def test_long(self):
        data = parse(SAMPLES[-1])
        readings = data['analyses']
        self.assertEqual((len(readings), data['groups']), (22, 5))
        self.assertFalse(any('gefahr-n' in row['udf'] for row in readings))
        self.assertTrue(any(a['mrs'] == b['mrs'] and a['udf'] != b['udf']
                            for i, a in enumerate(readings) for b in readings[i+1:]))
        self.assertFalse(any('secondary-predication-lrule ' in r['udf'] for r in readings))
        self.assertIn(' sein-aux-gen ', readings[0]['udf'])
        self.assertIn('_fahren_v_n-sein_rel', readings[0]['mrs'])
        self.assertEqual(parse(SAMPLES[-1], len(readings))['udf'], readings[-1]['udf'])


if __name__ == '__main__':
    unittest.main()
