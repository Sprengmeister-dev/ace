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

    def test_modal_passive_uses_connected_infinitives_only(self):
        def arc(i, category, *chain):
            return '\t'.join([str(i), str(i+1), category, *chain, str(i), str(i+1)])

        def infinitive(i):
            return [arc(i, 'mod-prep-le'), arc(i, 'zu-dummy'),
                    arc(i+1, 'actor-nonresult-le', 'tensed-non-fin-lrule'),
                    arc(i+1, 'actor-nonresult-le', 'pers-passiv-lrule-1',
                        'vx-sup-bare_suffix_infl_rule')]

        lines = [*infinitive(0), arc(2, 'sgf-coord-conj-le'), *infinitive(3),
                 arc(5, 'sein-modal-le', 'tensed-non-fin-lrule'),
                 arc(5, 'sein-perfect-le', 'tensed-non-fin-lrule'),
                 '0\t2\tother\t0\t2']
        predictions = {f'w{i}': {'inf' if i in (1, 4, 5) else 'prep': 1}
                       for i in (0, 1, 3, 4, 5)}
        self.assertEqual(guided.mask(lines, predictions), b'010110101101')
        lines[4] = arc(2, 'count-noun-le')
        self.assertEqual(guided.mask(lines, predictions), b'101010101101')
        lines[9] = arc(5, 'sein-copula-le', 'tensed-non-fin-lrule')
        self.assertEqual(guided.mask(lines, predictions), b'101011010111')
        self.assertEqual(guided.mask(lines, {}), b'1' * len(lines))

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
    def test_cached_predictions_require_fresh_ace_tree_without_network(self):
        with patch.object(jev, 'request', side_effect=planned) as request:
            scores, _ = guided.predict(guided.questions(self.sentence))
            raw, stats = guided.replay(server.BUILD/'ace-jev', server.BUILD/'gg.dat', self.sentence,
                                       server.grammar_options(True, 'CH', True),
                                       {'LC_ALL': 'en_US.UTF-8'}, scores)
            self.assertEqual(request.call_count, 1)
            self.assertTrue(raw.startswith('[ LTOP:'))
            self.assertEqual(stats['networkMs'], 0)
            self.assertLess(stats['kept'], stats['total'])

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
