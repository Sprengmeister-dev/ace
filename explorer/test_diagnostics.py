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
