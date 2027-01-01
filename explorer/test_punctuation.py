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
        good += ['„Peter schläft.', 'Peter schläft.“', 'Peter sagt: „Ich komme.',
                 'Ich komme“, sagte Peter.', 'Peter, so der Mann, schläft.', 'Peter (wie sie meinte) schlief.',
                 'Peter, so meinte sie, schlief.', 'Peter – wie sie meinte – schlief.',
                 'Peter - mein Bruder - schläft.', 'Peter – er ist müde – schläft.',
                 'Peter (er kommt?) schläft.', 'Peter schläft (er sieht „Maria“!).',
                 'Peter schläft  heute.', 'Peter schläft,weil er müde ist.',
                 'Peter schläft …', 'Peter schläft...', 'Peter schläft ...',
                 'Peter sagt: "Ich komme."', 'Peter sagt:«Ich komme.»',
                 'Peter fragt: „Wo ist der Hund?“', 'Er fragt: Kommst du?',
                 '„Ich komme“, sagte Peter.', 'Peter schläft: Er ist müde.']
        bad = ['Peter liest „das Buch».', 'Peter liest „das Buch.', 'Peter liest das Buch“.',
               '”Peter schläft.', 'Peter schläft.„', '„Peter schläft.»', '„“',
               'Peter schläft weil er müde ist.', 'Peter, wie sagte er, schläft.',
               'Peter, so er sagte, schläft.', 'Peter, so schlief sie, kam.',
               'Peter so meinte sie schlief.', 'Peter, so den Mann, schläft.',
               'Peter, so der Mann schläft.', 'Peter so der Mann, schläft.',
               'Peter schläft (er kommt.', 'Peter schläft er kommt).',
               'Peter schläft (er kommt!.', 'Peter schläft er kommt!).',
               'Peter schläft: „Ich kommen.“', 'Peter sagt: „Ich kommen.“',
               'Peter sagt: „Ich komme“', 'Peter sagt: „Ich komme.“.',
               'Peter sagt: „Ich komme.“ heute.', ':„Ich komme.“', ':„Wo ist er?“',
               '„Du siehst“ sagte die Mutter, „recht gut aus.“',
               '„Du siehst“, sagte die Mutter, »recht gut aus.«']
        run = subprocess.run([BUILD/'ace', '-g', BUILD/'gg.dat', '-1', '-T'],
                             input='\n'.join(good+bad)+'\n', env=dict(os.environ, LC_ALL='en_US.UTF-8'),
                             capture_output=True, encoding='utf8', timeout=45, check=True)
        self.assertEqual(re.findall('^SENT: (.*)$', run.stdout, re.M), good)
        self.assertEqual(re.findall('^SKIP: (.*)$', run.stdout, re.M), bad)

    def test_colon_announcement_is_not_a_selected_message(self):
        # The independent colon construction also licenses a quote after
        # an intransitive verb. It must not change the verb's valence.
        for text in ('Peter schläft: „Ich komme.“', 'Peter schläft: „Ich komme.'):
            rows = parse(text, sentences_only=True)['analyses']
            self.assertTrue(rows)
            for row in rows:
                self.assertIn('clause-announcement', row['udf'])
                self.assertIn('announcement_rel', row['mrs'])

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

    def test_finite_coordination(self):
        for join in ('-', '–', '—', 'und'):
            text = f'Peter schläft {join} er ist müde.'
            with self.subTest(text=text):
                result = parse(text)
                self.assertEqual(len(result['analyses']), 1)
                row = result['analyses'][0]
                self.assertEqual(row['tree']['rule'], 'coord-get-rpunct-msgpred')
                self.assertIn('coord-comp-fin', row['udf'])
                self.assertNotIn('empty-noun-modifier-rule', row['udf'])
                self.assertRegex(row['mrs'], r'INDEX: e\d+ \[ [^\]]*SF: prop ')
                pron = re.search(r'"_pron_n_ppro_rel"<[^>]+> LBL: h\d+ ARG0: (x\d+)', row['mrs'])[1]
                self.assertRegex(row['mrs'], r'"_müde_a_rel"<[^>]+> LBL: h\d+ ARG1: '+pron+r'\b')
                if join == '-':
                    self.assertIn('_endash_coord_rel', row['mrs'])
                    self.assertEqual(row['udf'], parse(text, 1)['udf'])

        for text in ('Er ist müde.', 'Peter schlief – er war müde.',
                     'Peter schläft, er ist müde.', 'Peter schläft – er kommt.',
                     'Er ist müde und schläft.', 'Sie arbeitet und er ist müde.'):
            self.assertEqual(len(parse(text)['analyses']), 1, text)

    def test_coordination_controls(self):
        for text in ('Trink!', 'Trinkt und esst!', 'Kommen Sie!'):
            self.assertTrue(any('imp-get-rpunct-msgpred' in row['udf'] and 'SF: comm' in row['mrs']
                                for row in parse(text)['analyses']), text)
        for text, rule in [('Er ist müde und hungrig.', 'coord-comp-prd'),
                           ('Er ist Lehrer.', 'sein-kopula-np'),
                           ('Er ist der Alte.', 'empty-noun-modifier-rule'),
                           ('Sie sind Müde.', 'empty-det-pl')]:
            self.assertTrue(any(rule in row['udf'] for row in parse(text)['analyses']), text)
        # Sentence-initial capitalization must not force both adjectives to match.
        rows = parse('Alte und junge Männer schlafen.')['analyses']
        self.assertTrue(any('empty-noun-modifier-rule' not in row['udf'] and
                            'coord-comp-non-v' in row['udf'] for row in rows))
        self.assertGreaterEqual(parse('Der Mann sieht die Frau mit dem Fernglas.')['groups'], 2)

    def test_degree_attachment(self):
        for text in ('Er ist sehr müde.', 'Peter schläft – er ist sehr müde.',
                     'Peter schläft - er ist sehr müde.', 'Ist er sehr müde?',
                     'Er ist heute sehr müde.', 'Er ist sehr müde'):
            with self.subTest(text=text):
                rows = parse(text)['analyses']
                self.assertEqual(len(rows), 1)
                self.assertNotIn('empty-noun-modifier-rule', rows[0]['udf'])
                self.assertNotIn('sehr-ne', rows[0]['udf'])
                mrs = rows[0]['mrs']
                event = re.search(r'"_müde_a_rel"<[^>]+> [^\]]*?ARG0: (e\d+)', mrs)[1]
                self.assertRegex(mrs, r'"_sehr_a_rel"<[^>]+> [^\]]*?ARG1: '+event+r'\b')
        self.assertEqual(parse('Er ist sehr müde und hungrig.')['groups'], 2)
        self.assertTrue(parse('Er liebt Maria sehr.')['analyses'])
        self.assertTrue(parse('Er hat sehr gelitten.')['analyses'])

    def test_case_and_names(self):
        for adjective in ('klein', 'ernst', 'jung', 'braun', 'schwarz'):
            rows = parse(f'Er ist {adjective}.')['analyses']
            self.assertEqual(len(rows), 1, adjective)
            self.assertNotIn('named_rel', rows[0]['mrs'])
        for text, name in [('Herr Sehr schläft.', 'Sehr'), ('Er ist Ernst.', 'Ernst'),
                           ('Peter sieht Herrn Klein.', 'Klein'), ('Er ist bei eBay.', 'eBay')]:
            rows = parse(text)['analyses']
            self.assertTrue(any(f'CARG: "{name}"' in row['mrs'] for row in rows), text)

    def test_predicates_and_separators(self):
        for text in ('Er ist heute müde.', 'Er ist ganz müde.', 'Er ist recht müde.',
                     'Er ist jetzt müde.', 'Er ist heute krank.'):
            rows = parse(text)['analyses']
            self.assertEqual(len(rows), 1, text)
            self.assertNotIn('recursive-ev-coord', rows[0]['udf'])
            self.assertNotIn('secondary-predication-lrule', rows[0]['udf'])
        listing = parse('Er ist müde, hungrig und krank.')['analyses']
        self.assertTrue(any('recursive-ev-coord' in row['udf'] for row in listing))
        rows = parse('Sie isst das Fleisch roh.')['analyses']
        self.assertTrue(any('secondary-predication-lrule' in row['udf'] for row in rows))

    def test_force_and_approximation(self):
        for text in ('Peter kommt und geht.', 'Peter liest und schreibt.',
                     'Der Hund schläft und bellt.', 'Er ist müde und geht.'):
            rows = parse(text)['analyses']
            self.assertEqual(len(rows), 1, text)
            self.assertNotIn('MOOD: imp ', rows[0]['mrs'])
            self.assertRegex(rows[0]['mrs'], r'INDEX: e\d+ \[ [^\]]*SF: prop ')
        rows = parse('Er sieht die rund 100 Menschen.')['analyses']
        self.assertEqual(len(rows), 1)
        self.assertIn('rund_card', rows[0]['udf'])
        self.assertIn('_rund_ungef_a_rel', rows[0]['mrs'])
        others = parse('Er sieht die rund schönen Menschen.')['analyses']
        self.assertFalse(any('rund_card' in row['udf'] for row in others))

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
    def test_estimates_respect_capitalization(self):
        for text in ('Der mann schläft.', 'Ich sehe die frau.', 'Die katze schläft.',
                     'Ich mag peter.', 'Der Mann Schläft.', 'Lest Das mal!'):
            with self.subTest(text=text):
                self.assertFalse(parse(text, estimate=True)['analyses'])
        text = 'Lest das mal!'
        for mode, count in [(True, 2), (False, 6)]:
            rows = parse(text, estimate=True, strict_case=mode)['analyses']
            self.assertEqual(len(rows), count)
            self.assertEqual(parse(text, 1, True, strict_case=mode)['udf'], rows[0]['udf'])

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
