"""Root selection with and without independent fragment answers."""
import os
import subprocess
import unittest

from server import BUILD, parse


class Fragments(unittest.TestCase):
    def test_restrict_roots_and_retrieve_same_features(self):
        for text in ('Die Kinder spielen im Garten.', 'Wer kommt?', 'Spiel!',
                     'Der Mann, der mich fragte, sah mich.', 'Ich nehme, was ich brauche.',
                     'Peter trinkt Bier und Maria Wein.', 'Der Mann sieht die Frau mit dem Fernglas, oder?'):
            with self.subTest(text=text):
                result = parse(text, sentences_only=True)
                self.assertTrue(result['sentencesOnly'])
                self.assertTrue(result['analyses'])
                first = result['analyses'][0]
                self.assertEqual(parse(text, 1, sentences_only=True)['udf'], first['udf'])

    def test_short_answers(self):
        for text in ('Die ich meine.', 'Die im Garten spielen.', 'Was du willst.',
                     'Der Mann.', 'Im Garten.'):
            with self.subTest(text=text):
                normal = parse(text)
                self.assertFalse(normal['sentencesOnly'])
                self.assertTrue(normal['analyses'])
                self.assertEqual(parse(text, 1)['udf'], normal['analyses'][0]['udf'])
                self.assertFalse(parse(text, sentences_only=True)['analyses'])

    def test_fallback_after_unpacking(self):
        # Neither a previous successful sentence nor an explicit root
        # restriction may affect the next input in a batch.
        cmd = [str(BUILD / 'ace'), '-g', str(BUILD / 'gg.dat')]
        sentence = 'Die Kinder spielen im Garten.'
        answer = 'Die ich meine.'
        for options, expected in [([], [False, True, False]),
                                  (['-n', '1'], [False, True, False]),
                                  (['-r', 'fragment-d-relative'], [True] * 5)]:
            run = subprocess.run(cmd + options, input=f'{sentence}\n{answer}\n{sentence}\n',
                                 env=dict(os.environ, LC_ALL='en_US.UTF-8'),
                                 text=True, capture_output=True, check=True)
            rows = [l for l in run.stdout.splitlines() if l.startswith('[ LTOP:')]
            self.assertEqual([' rel-clause-proj ' in r for r in rows], expected)
            if options[:1] == ['-r']:
                self.assertTrue(all(' spielen-tr ' in r for r in rows[:2]))


if __name__ == '__main__':
    unittest.main()
