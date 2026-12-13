"""GG 1313 question tags, using real ACE trees, MRS and token offsets."""
import os
import re
import subprocess
import unittest

from server import BUILD, parse


class QuestionTags(unittest.TestCase):
    def test_attachment_and_scope(self):
        for tag in ['nicht wahr?', 'oder?', "stimmt's?", 'stimmt’s?', 'oder nicht?']:
            with self.subTest(tag=tag):
                text = 'Der Mann sieht die Frau mit dem Fernglas, ' + tag
                data = parse(text)
                self.assertEqual((len(data['analyses']), data['groups']), (3, 2))
                for row in data['analyses']:
                    root, mrs = row['tree'], row['mrs']
                    self.assertEqual((root['label'], root['rule']), ('TURN', 'q-tag-rule'))
                    host, question = root['children']
                    self.assertEqual((host['label'], question['label']), ('S', 'Q-TAG'))
                    self.assertEqual(question['children'][0]['word'], tag)
                    self.assertNotIn('oder-nd', row['udf'])
                    self.assertNotIn('appos_rel', mrs)
                    self.assertEqual(mrs.count('"q-tag"'), 1)
                    index = re.search(r'INDEX: (e\d+) \[ [^\]]*SF: ques ', mrs)[1]
                    scope = re.search(r'"q-tag"<[^>]+> [^\]]*ARG1: (h\d+) ARG0: ' + index + r' ', mrs)[1]
                    verb = re.search(r'"_sehen_[^"]+"<[^>]+> LBL: (h\d+) [^\]]*SF: prop ', mrs)[1]
                    self.assertIn(f'{scope} qeq {verb} ', mrs)
                first = data['analyses'][0]
                features = parse(text, 1)
                self.assertEqual(features['udf'], first['udf'])
                self.assertIn(str(first['tree']['id']), features['avms'])

    def test_host_types(self):
        for text, rule in [('Der Hund schläft, oder?', 'q-tag-rule'),
                           ('Kommt er, oder nicht?', 'q-tag-rule-v-fst'),
                           ('Schön, oder?', 'q-tag-rule-non-v'),
                           ('Der Hund schläft und die Katze schläft, oder?', 'q-tag-rule-coord')]:
            with self.subTest(text=text):
                rows = parse(text)['analyses']
                self.assertEqual({r['tree']['rule'] for r in rows}, {rule})

    def test_other_lexical_readings(self):
        for text, marker in [('Die Oder fließt.', 'oder-nd'),
                             ('Tee oder Kaffee?', '_oder_coord_rel'),
                             ('Das ist nicht wahr.', '_wahr_a_rel'),
                             ('Der Hund schläft, stimmt es?', 'yes-no-question')]:
            with self.subTest(text=text):
                rows = parse(text)['analyses']
                self.assertTrue(any(marker in r['udf'] + r['mrs'] for r in rows))
                self.assertFalse(any('q-tag-rule' in r['udf'] for r in rows))

    def test_boundaries(self):
        # Keep one positive control in the batch. ACE reports SKIP for a
        # rejected input and exits unsuccessfully if no input was parsed.
        bad = ['Er kommt' + tail for tail in [
            ' oder?', '; oder?', ': oder?', ', oder.', ', oder!', ', oder', ', oder??',
            ', nicht wahr.', ', nicht wahr!', ', stimmt’s.', ', oder, oder?',
            ', nicht wahr, oder?', ', oder, nicht wahr?', ', oder? Heute.', ', oder so?']]
        bad += ['Der Hund, oder?', 'Dass er kommt, oder?', 'Wer kommt, oder?',
                'Kommt er, nicht wahr?', 'Der Mann sieht die Frau mit dem Fernglas, oder.']
        control = 'Er kommt, oder?'
        run = subprocess.run([BUILD / 'ace', '-g', BUILD / 'gg.dat', '-T'],
                             input='\n'.join(bad + [control]) + '\n', capture_output=True,
                             encoding='utf8', env=dict(os.environ, LC_ALL='en_US.UTF-8'),
                             check=True, timeout=45)
        self.assertEqual(re.findall(r'^SKIP: (.*)$', run.stdout, re.M), bad)
        self.assertEqual(re.findall(r'^SENT: (.*)$', run.stdout, re.M), [control])
        self.assertEqual(run.stdout.count('"q-tag"'), 1)


if __name__ == '__main__':
    unittest.main()
