"""Offline tests of guided and independent search with the actual ACE binaries."""
from concurrent.futures import ThreadPoolExecutor
import json
import re
import unittest
from unittest.mock import patch

import jev
import jev_preview as guided
import server


def planned(payload):
    question = json.loads(payload)
    # Simulate a cluster-level mistake. The final infinitive has no future
    # entry, so the lexical perfect auxiliary must remain available.
    choices = dict(w0='finite_main', a0='future', w5='det', w9='noun',
                   w14='prep', w18='det', w22='noun', w27='prep', w31='det',
                   w35='noun', w44='passive', w52='perfect', a52='passive',
                   w59='inf', a59='future')
    return {'answers': {key: dict(type='choice', choice=choices[key],
                                  probabilities={c: int(c == choices[key]) for c in item['criteria']})
                        for key, item in question['questions'].items()}}


def syntax(row):
    return re.sub(r'\(\d+ ', '(', row['udf'])


class PreviewTest(unittest.TestCase):
    sentence = 'Wird der Mann von der Frau mit dem Fernglas gesehen worden sein?'

    def test_questions_unicode_and_boundaries(self):
        payload = guided.questions('Über wen spricht sie?')
        self.assertEqual(list(payload['questions']), ['w0', 'w5', 'w9', 'w17'])
        self.assertEqual(payload['state'], {'Satz': 'Über wen spricht sie?'})
        self.assertNotIn('aux-le', json.dumps(payload))

    def test_each_arc_survives(self):
        lines = ['0\t1\tcount-noun-le\t0\t4', '0\t1\tstrong-det-le\t0\t4',
                 '0\t2\tstrong-det-le\t0\t9', '1\t2\tother\t5\t9']
        self.assertEqual(guided.mask(lines, {}), b'1111')
        self.assertEqual(guided.mask(lines, {'w0': {'noun': .99, 'det': .01}}), b'1011')

    def test_no_network_for_unavailable_preview(self):
        with patch.object(jev, 'request') as request:
            with self.assertRaises(jev.Unavailable):
                guided.preview(server.BUILD / 'no-binary', None, self.sentence, [], {})
            with self.assertRaises(jev.Unavailable):
                guided.preview(server.BUILD / 'ace', None, 'ist '*60, [], {})
            request.assert_not_called()

    @unittest.skipUnless((server.BUILD / 'ace-jev').is_file(), 'build --jev-preview first')
    def test_simultaneous_search_and_failure_isolation(self):
        with patch.object(jev, 'request', side_effect=planned) as request:
            ref = server.parse(self.sentence, sentences_only=True)
            request.assert_not_called()
            with ThreadPoolExecutor(1) as executor:
                future = executor.submit(server.preview, self.sentence, True, 'CH', True)
                result = server.parse(self.sentence, sentences_only=True)
                early = future.result()
            request.assert_called_once()
        self.assertLess(early['preview']['kept'], early['preview']['total'])
        trees = [syntax(row) for row in ref['analyses']]
        self.assertIn(syntax(early['analysis']), trees)
        self.assertEqual([syntax(row) for row in result['analyses']], trees)
        with patch.object(jev, 'request', side_effect=jev.Unavailable('service')):
            with self.assertRaisesRegex(jev.Unavailable, 'service'):
                server.preview(self.sentence, True, 'CH', True)
            self.assertTrue(server.parse('Peter schläft.', sentences_only=True)['analyses'])


if __name__ == '__main__':
    unittest.main()
