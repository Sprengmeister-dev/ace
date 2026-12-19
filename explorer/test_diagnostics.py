"""Regression tests for the Explorer's zero-reading path."""
import subprocess
import unittest
from unittest.mock import patch

import diagnostics
from server import parse


class DiagnosticsTest(unittest.TestCase):
    def test_verified_variants(self):
        for text, kind, variant in [
            ('Der hund schläft.', 'case', 'Der Hund schläft.'),
            ('der mann schläft.', 'case', 'Der Mann schläft.'),
            ('Peter schläft weil er müde ist.', 'comma', 'Peter schläft, weil er müde ist.'),
            ('er komme', 'caseEnd', 'Er komme.'),
            ('er komme.', 'case', 'Er komme.'),
            ('Er komme', 'end', 'Er komme.'),
            ('Der Hund schläft', 'end', 'Der Hund schläft.'),
            ('Der Arbeitbericht ist gut.', 'join', 'Der Arbeitsbericht ist gut.'),
            ('Der Arbeitssbericht ist gut.', 'join', 'Der Arbeitsbericht ist gut.'),
            ('Das Hund schläft.', 'article', 'Der Hund schläft.'),
            ('Die Kinder schläft.', 'verb', 'Die Kinder schlafen.'),
            ('Ich weiss nicht, worüber sie sich unterhalten haben.', 'spelling',
             'Ich weiß nicht, worüber sie sich unterhalten haben.'),
        ]:
            with self.subTest(text=text):
                mode = 'DE' if kind == 'spelling' else 'CH'
                result = parse(text, spelling=mode)
                self.assertEqual(result['sentence'], text)
                self.assertFalse(result['analyses'])
                self.assertEqual(result['diagnostic'], dict(kind=kind, suggestion=variant))
                self.assertTrue(parse(variant, spelling=mode)['analyses'])

    def test_relative_comma(self):
        for prefix, clause in [('Dem Kind gibt der Mann das Buch', 'das schlief.'),
                               ('Ich sehe den Mann', 'der schläft.'),
                               ('Ich sehe die Frau', 'die schläft.'),
                               ('Ich sehe den Mann', 'den sie kennt.')]:
            with self.subTest(clause=clause):
                result = parse(prefix + ' ' + clause)
                self.assertFalse(result['analyses'])
                self.assertEqual(result['diagnostic'],
                                 dict(kind='comma', suggestion=prefix + ', ' + clause))
                def rules(node):
                    yield node['rule']
                    for child in node['children']:
                        yield from rules(child)
                self.assertIn('rel-clause', rules(result['diagnosticReading']['tree']))

    def test_article_does_not_license_relative_comma(self):
        # A relative clause elsewhere cannot justify a comma before an article.
        text = 'Der Mann, der schläft, sieht das Kind.'
        wrong = text.replace('sieht das', 'sieht, das')
        reply = 'SENT: ' + wrong + '\n[ LTOP: h0 ] ; (1 rel-clause 0 2 4 (2 der-relp 0 2 3 ("der" 1 "token [ +FROM \\"10\\" ]")))\n'
        with patch.object(subprocess, 'run', return_value=subprocess.CompletedProcess([], 0, reply)):
            self.assertIsNone(diagnostics.check(text, {wrong: 'relative'}, [], {}, 1))

    def test_fallbacks(self):
        self.assertEqual(parse('Ich flurble.')['diagnostic'], dict(kind='lexicon', word='flurble'))
        self.assertEqual(parse('Ich er dem Buch.')['diagnostic'], dict(kind='structure'))
        self.assertEqual(parse('Peter kommt (morgen.')['diagnostic'], dict(kind='pair'))
        self.assertEqual(parse('Ich glaube dass er kommt.', strict_case=False)['diagnostic']['kind'], 'comma')

    def test_success_is_untouched(self):
        with patch.object(diagnostics, 'explain', side_effect=AssertionError):
            for text in ['Der Hund schläft.', 'Die Forschungswörster sind gross!']:
                data = parse(text)
                self.assertTrue(data['analyses'])
                self.assertIsNone(data['diagnostic'])
                self.assertIn('udf', parse(text, rank=1))

    def test_timeout_and_candidate_limit(self):
        with patch.object(subprocess, 'run', side_effect=subprocess.TimeoutExpired('ace', 1)) as probe:
            self.assertEqual(diagnostics.explain('die katze ' * 20, '', [], {}, True, 'CH', 40),
                             dict(kind='structure'))
            self.assertLessEqual(len(probe.call_args.kwargs['input'].splitlines()), 12)
            self.assertLessEqual(probe.call_args.kwargs['timeout'], 1.5)

    def test_name_is_not_a_spelling_fix(self):
        reply = 'SENT: Ich Flurble.\n[ LTOP: h0 [ named_rel<4:11> ] ]\n'
        with patch.object(subprocess, 'run', return_value=subprocess.CompletedProcess([], 0, reply)):
            self.assertIsNone(diagnostics.check('Ich flurble.', {'Ich Flurble.': 'case'}, [], {}, 1))
