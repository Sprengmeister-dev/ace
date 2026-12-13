"""Integration tests with a locally built ACE and the German GG 1311 image."""
import re
import unittest
from server import HERE, parse

SAMPLES = (HERE.parent / 'apple-silicon/gg.txt').read_text().splitlines()


class ExplorerTest(unittest.TestCase):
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

    def test_long(self):
        data = parse(SAMPLES[-1])
        readings = data['analyses']
        self.assertEqual((len(readings), data['groups']), (264, 128))
        self.assertEqual(readings[28]['mrs'], readings[31]['mrs'])
        self.assertNotEqual(readings[28]['udf'], readings[31]['udf'])
        self.assertEqual(parse(SAMPLES[-1], 264)['udf'], readings[-1]['udf'])


if __name__ == '__main__':
    unittest.main()
