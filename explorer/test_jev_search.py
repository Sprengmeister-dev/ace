"""Offline checks of exhaustive partitions, global ordering and fallback."""
from concurrent.futures import Future, ThreadPoolExecutor
from types import SimpleNamespace
import unittest
from unittest.mock import patch

import jev
import jev_preview
import jev_search as search
import server
from test_jev_preview import planned, syntax


class CutTest(unittest.TestCase):
    def test_all_paths_exactly_once(self):
        # The direct arc jumps across the cut and over a whole word. Two
        # distinct edges with identical descriptions must also survive.
        lines = ['0\t1\ta', '1\t2\tb', '1\t2\tc', '1\t2\tc',
                 '2\t3\td', '0\t3\te', '1\t3\tf', '0\t2\tg']
        masks = [search.partition(lines, 1, i) for i in range(search.WORKERS)]
        for path in ((0, 1, 4), (0, 2, 4), (0, 3, 4), (5,), (0, 6), (7, 4)):
            with self.subTest(path=path):
                self.assertEqual(sum(all(m[i] == 49 for i in path) for m in masks), 1)
        with self.assertRaises(search.Retry):
            search.partition(lines+['2\t2\tbad'], 1, 0)

    def test_predictions_choose_cut_only(self):
        lines = [f'{i}\t{i+1}\ttype\tpers-passiv-lrule\tverb{j}\t{3*i}\t{3*i+2}'
                 for i in (1, 2) for j in range(5)]
        def decision(predictions):
            f = Future()
            f.set_result((predictions, 1))
            return search.pivot(lines, f)

        for pos in (1, 2):
            self.assertEqual(decision({f'w{3*pos}': {'passive': .75}}), pos)
        with self.assertRaises(search.Retry):
            decision({'w3': {'passive': .01}})

    def test_merge_rejects_incomplete_mismatched_or_tied_parts(self):
        def part(score, lines=('same',), count=1):
            text = f'[ LTOP: ... ] ;  (9 test {score} 0 1 ...)'
            return lines, 2, SimpleNamespace(stdout=text), count, 3, 4
        parts = [part(n) for n in range(4)]
        rows, summary = search.merge(parts, 4)
        self.assertEqual(summary['routes'], [[2, n, 1] for n in reversed(range(4))])
        self.assertEqual(len(rows), 4)
        for bad in (parts[:-1], parts[1:]+[part(1)], parts[1:]+[part(5, ('other',))],
                    parts[1:]+[part(5, count=2)], parts[1:]+[part('nan')]):
            with self.assertRaises(search.Retry):
                search.merge(bad, 4)
        with self.assertRaises(search.Retry):
            search.merge(parts, 3)

    def test_invalid_feature_requests(self):
        for route in ([], [1, 0, False], [3, -1, 1], [1, 4, 1], [1, 1, 501], '1 1 1'):
            self.assertFalse(search.valid_route(route, 500))

    def test_ordinary_search_never_contacts_jev(self):
        with patch.object(jev, 'request') as request, patch.object(search, 'worker') as worker:
            self.assertTrue(server.parse('Peter schläft.')['analyses'])
            request.assert_not_called()
            worker.assert_not_called()


@unittest.skipUnless((server.BUILD / 'ace-jev').is_file(), 'build --jev-preview first')
class ParallelTest(unittest.TestCase):
    sentence = 'Wird der Mann von der Frau mit dem Fernglas gesehen worden sein?'

    def test_shared_prediction_full_order_and_rank_replay(self):
        ref = server.parse(self.sentence, sentences_only=True)
        guide = jev_preview.guidance(self.id(), self.sentence)
        self.assertIs(guide, jev_preview.guidance(self.id(), self.sentence))
        with patch.object(jev, 'request', side_effect=planned) as request, ThreadPoolExecutor(1) as pool:
            early = pool.submit(server.preview, self.sentence, True, 'CH', True, guide)
            result = server.parse(self.sentence, sentences_only=True, guidance=guide)
            early.result()
            request.assert_called_once()
        self.assertEqual([syntax(r) for r in ref['analyses']], [syntax(r) for r in result['analyses']])
        self.assertEqual(result['search']['workers'], search.WORKERS)
        routes = result['search']['routes']
        self.assertGreater(len({route[1] for route in routes}), 1)
        for rank, route in enumerate(routes, 1):
            row = result['analyses'][rank-1]
            detail = server.parse(self.sentence, rank=rank, sentences_only=True, route=route)
            self.assertEqual(detail['udf'], row['udf'])
            self.assertIn(str(row['tree']['id']), detail['avms'])

    def test_service_failure_reverts_to_ordinary_search(self):
        failed = Future()
        failed.set_exception(jev.Unavailable('service'))
        ref = server.parse(self.sentence)
        result = server.parse(self.sentence, guidance=failed)
        self.assertIsNone(result['search'])
        self.assertEqual([syntax(r) for r in result['analyses']], [syntax(r) for r in ref['analyses']])

    def test_bad_agreement_stays_ungrammatical(self):
        sentence = self.sentence.replace('Wird ', 'Werden ')
        guide = Future()
        guide.set_result(({'w'+str(sentence.index('gesehen')): {'passive': .95}}, 0))
        result = server.parse(sentence, sentences_only=True, guidance=guide)
        self.assertFalse(result['analyses'])
        self.assertIsNone(result['search'])
