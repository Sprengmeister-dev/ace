"""Regression tests on the GG image used by the Explorer."""
import os
import re
import subprocess
import unittest

import word_classes as wc
from server import BUILD, parse


class Punctuation(unittest.TestCase):
    def test_pairs_and_boundaries(self):
        good = ['Peter liest '+left+'das Buch'+right+'.'
                for left, right in ('„“', '«»', '»«', '“”', '""')]
        good += ['Peter, so der Mann, schläft.', 'Peter (wie sie meinte) schlief.',
                 'Peter, so meinte sie, schlief.', 'Peter – wie sie meinte – schlief.',
                 'Peter - mein Bruder - schläft.', 'Peter – er ist müde – schläft.',
                 'Peter (er kommt?) schläft.', 'Peter schläft (er sieht „Maria“!).',
                 'Peter schläft  heute.', 'Peter schläft,weil er müde ist.',
                 'Peter schläft …', 'Peter schläft...', 'Peter schläft ...',
                 'Peter sagt: "Ich komme."', 'Peter sagt:«Ich komme.»',
                 'Peter fragt: „Wo ist der Hund?“', 'Er fragt: Kommst du?',
                 '„Ich komme“, sagte Peter.', 'Peter schläft: Er ist müde.']
        bad = ['Peter liest „das Buch».', 'Peter liest „das Buch.', 'Peter liest das Buch“.',
               '„Peter schläft.', 'Peter schläft.“', '„Peter schläft.»', '„“',
               'Peter schläft weil er müde ist.', 'Peter, wie sagte er, schläft.',
               'Peter, so er sagte, schläft.', 'Peter, so schlief sie, kam.',
               'Peter so meinte sie schlief.', 'Peter, so den Mann, schläft.',
               'Peter, so der Mann schläft.', 'Peter so der Mann, schläft.',
               'Peter schläft (er kommt.', 'Peter schläft er kommt).',
               'Peter schläft (er kommt!.', 'Peter schläft er kommt!).',
               'Peter schläft: „Ich komme.“', 'Peter sagt: „Ich kommen.“',
               'Peter sagt: „Ich komme“', 'Peter sagt: „Ich komme.“.',
               'Peter sagt: „Ich komme.“ heute.', ':„Ich komme.“', ':„Wo ist er?“',
               '„Du siehst“ sagte die Mutter, „recht gut aus.“',
               '„Du siehst“, sagte die Mutter, »recht gut aus.«']
        run = subprocess.run([BUILD/'ace', '-g', BUILD/'gg.dat', '-1', '-T'],
                             input='\n'.join(good+bad)+'\n', env=dict(os.environ, LC_ALL='en_US.UTF-8'),
                             capture_output=True, encoding='utf8', timeout=45, check=True)
        self.assertEqual(re.findall('^SENT: (.*)$', run.stdout, re.M), good)
        self.assertEqual(re.findall('^SKIP: (.*)$', run.stdout, re.M), bad)

    def test_scope(self):
        for text, rule, verb, force in [
                ('Peter sagt: „Er kommt.“', 'direct-speech', 'sagen', 'prop'),
                ('Peter sagt: Er kommt.', 'colon-statement', 'sagen', 'prop'),
                ('Er fragt: „Kommst du?“', 'direct-question', 'fragen', 'ques')]:
            row = parse(text)['analyses'][0]
            self.assertIn(rule, row['udf'])
            self.assertRegex(row['mrs'], r'INDEX: e\d+ \[ [^\]]*SF: prop ')
            handle = re.search(r'"_'+verb+r'_v_[^"]+"<[^>]+> [^\]]*ARG2: (h\d+)', row['mrs'])[1]
            self.assertRegex(row['mrs'], r'"_kommen_v_[^"]+"<[^>]+> LBL: '+handle+r' [^<]*?ARG0: e\d+ \[ [^\]]*SF: '+force+' ')
        row = parse('Peter schläft (er kommt?).')['analyses'][0]
        mrs = row['mrs']
        matrix = re.search(r'INDEX: (e\d+) \[ [^\]]*SF: prop ', mrs)[1]
        aside = re.search(r'"_kommen_v_[^"]+"<[^>]+> [^\]]*ARG0: (e\d+) \[ [^\]]*SF: ques ', mrs)[1]
        self.assertNotEqual(matrix, aside)
        self.assertRegex(mrs, r'"parenthesis_rel".*?ARG1: '+matrix+r' .*?ARG2: '+aside+' ')

    def test_title_and_interruption(self):
        title = parse('Kennst du den Roman „Wo warst du, Adam?“?')['analyses'][0]
        self.assertIn('title-apposition', title['udf'])
        self.assertIn('"title_rel"', title['mrs'])
        self.assertEqual(title['tree']['rule'], 'yes-no-question')
        self.assertIn('wh-h', title['udf'])
        self.assertEqual(title['mrs'].count('SF: ques '), 2)
        inner = re.search(r'"title_rel".*?ARG2: (e\d+) ', title['mrs'])[1]
        self.assertRegex(title['mrs'], r'ARG0: '+inner+r' \[ [^\]]*SF: ques ')
        sentence = '„Du siehst“, sagte die Mutter, „recht gut aus.“'
        first = parse(sentence)['analyses'][0]
        self.assertIn('interrupted-report', first['udf'])
        self.assertEqual(first['mrs'].count('"v1-parenthesis_rel"'), 1)
        self.assertIn('"_sagen_v_', first['mrs'])
        self.assertEqual(parse(sentence, 1)['udf'], first['udf'])

    def test_retry_guards(self):
        self.assertEqual(wc.aligned('„Peter', 'Peter<1:6>'), [])
        self.assertEqual(wc.aligned('Peter!', 'Peter<0:5>'), [])
        self.assertEqual(wc.aligned('Peter', 'Peter<0:5> Peter<0:5>'), [])
        nouns = {'Zeit', 'Arbeitszeit', 'Freizeit'}
        self.assertEqual(wc.shared_head(['Arbeits-', 'und', 'Freizeit'], 0, nouns), 'Arbeitszeit')
        self.assertIsNone(wc.shared_head(['Arbeits-', 'und', 'Hund'], 0, nouns))
        self.assertIsNone(wc.shared_head(['Arbeits-', 'ist', 'Freizeit'], 0, nouns))
        self.assertIsNone(wc.shared_head(['Arbeits-', 'und', 'Freizeit'], 0, nouns-{'Zeit'}))

    @unittest.skipUnless(wc.MODEL.is_file(), 'optional local STTS model')
    def test_opt_in(self):
        text = 'Wir streamen den Film.'
        regular = parse(text)
        self.assertFalse(regular['analyses'])
        self.assertTrue(regular['canEstimate'])
        retry = parse(text, estimate=True)
        row = retry['analyses'][0]
        self.assertIn('streamen/VVFIN', row['mrs'])
        self.assertEqual(row['udf'], parse(text, 1, True)['udf'])
        for bad in ['Wir streamt den Film.', '„Peter schläft.', 'Peter liest „das Buch».']:
            self.assertFalse(parse(bad, estimate=True)['analyses'])
        if wc.NOUNS.is_file():
            retry = parse('Die Arbeits- und Freizeit sind wichtig.', estimate=True)
            self.assertTrue(retry['analyses'])
            self.assertIn('Arbeitszeit', [hint.get('expansion') for hint in retry['estimates']])


if __name__ == '__main__':
    unittest.main()
