"""Integration tests with a locally built ACE and the German GG 1314 image."""
import re
import unittest
from server import HERE, parse

SAMPLES = (HERE.parent / 'apple-silicon/gg.txt').read_text().splitlines()


def nodes(tree):
    yield tree
    for child in tree['children']:
        yield from nodes(child)


class ExplorerTest(unittest.TestCase):
    def test_capitalization(self):
        text = 'Lest das mal!'
        strict = parse(text)
        self.assertTrue(strict['strictCase'])
        self.assertEqual(len(strict['analyses']), 2)
        self.assertTrue(all('mal_padv-adv' in r['udf'] for r in strict['analyses']))
        relaxed = parse(text, strict_case=False)
        self.assertFalse(relaxed['strictCase'])
        self.assertEqual(len(relaxed['analyses']), 7)
        for mode, data in [(True, strict), (False, relaxed)]:
            self.assertEqual(parse(text, 1, strict_case=mode)['udf'], data['analyses'][0]['udf'])
        self.assertTrue(parse('der mann schläft.', strict_case=False)['analyses'])
        self.assertFalse(parse('der mann schläft.')['analyses'])
        self.assertFalse(parse('Ich glaube dass er kommt.', strict_case=False)['analyses'])

    def test_attachment(self):
        data = parse(SAMPLES[2])
        self.assertEqual([r['group'] for r in data['analyses']], [1, 1, 2])
        row = data['analyses'][2]
        noun = row['tree']['children'][0]['children'][0]
        self.assertEqual((noun['label'], noun['start'], noun['end']), ('NP-nom-sg', 0, 2))
        features = parse(SAMPLES[2], 3)
        self.assertEqual(features['udf'], row['udf'])
        self.assertIn('SYNSEM: #D[', features['avms'][str(noun['id'])])
        generated = set(re.findall(r'#D\[(g\(\d+\))', ' '.join(features['avms'].values())))
        self.assertTrue(generated)
        for types in features['parents'].values():
            generated.update(t for t in types if t.startswith('g('))
        self.assertEqual(generated, set(features['parents']))

        for rank, analysis in enumerate(data['analyses'], 1):
            obj = next(n for n in nodes(analysis['tree'])
                       if n['start'] == 3 and n['end'] == (8 if rank == 3 else 5))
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
        self.assertEqual((len(readings), data['groups']), (248, 112))
        self.assertFalse(any('gefahr-n' in row['udf'] for row in readings))
        self.assertEqual(readings[28]['mrs'], readings[31]['mrs'])
        self.assertNotEqual(readings[28]['udf'], readings[31]['udf'])
        self.assertEqual(parse(SAMPLES[-1], len(readings))['udf'], readings[-1]['udf'])


if __name__ == '__main__':
    unittest.main()
