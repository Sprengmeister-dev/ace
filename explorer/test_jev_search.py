"""Offline checks of exhaustive partitions, global ordering and fallback."""
from concurrent.futures import Future, ThreadPoolExecutor
from types import SimpleNamespace
import unittest
from unittest.mock import patch

import ace_limits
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
        for width in (2, 3):
            for group in (False, True):
                plan = search.Plan(1, width, group)
                full = [line+'\t0\t1' for line in lines]
                masks = [search.partition(full, plan, i) for i in range(width)]
                for path in ((0, 1, 4), (0, 2, 4), (0, 3, 4), (5,), (0, 6), (7, 4)):
                    with self.subTest(path=path, plan=plan):
                        self.assertEqual(sum(all(m[i] == 49 for i in path) for m in masks), 1)
                with self.assertRaises(search.Retry):
                    search.partition(full+['2\t2\tbad'], plan, 0)

    def test_predictions_choose_cut_only(self):
        lines = [f'{i}\t{i+1}\ttype\tpers-passiv-lrule\tverb{j}\t{3*i}\t{3*i+2}'
                 for i in (1, 2) for j in range(5)]
        lines.append('0\t1\tmod-prep-le\tin\t0\t2')

        def decision(predictions):
            f = Future()
            f.set_result((predictions, 1))
            return search.plan_search(lines, 'in ab cd', f).cut

        for pos in (1, 2):
            self.assertEqual(decision({f'w{3*pos}': {'passive': .75}}), pos)
        self.assertEqual(decision({'w3': {'passive': .01}}), search.SERIAL.cut)

    def test_single_position_starts_without_network_wait(self):
        lines = [f'3\t4\ttype\ttensed-non-fin-lrule\tverb{j}\t9\t14' for j in range(5)]
        lines.append('0\t1\tmod-prep-le\tim\t0\t2')
        guide = Future()
        self.assertEqual(search.plan_search(lines, 'im Süden sehen', guide), search.Plan(3, 2, True))
        self.assertFalse(guide.done())
        plan = search.plan_search(lines[:-1], 'im Süden sehen', guide)
        self.assertEqual(plan, search.SERIAL)
        self.assertEqual(search.partition(lines, plan, 0), b'1'*len(lines))

    def test_lexeme_families_stay_together(self):
        lines = [f'1\t2\tverb-le\t{r}\t{word}\t3\t8'
                 for word in ('v1', 'v2', 'v3') for r in ('present', 'infinitive')]
        self.assertEqual(search.partition(lines, search.Plan(1, 2, True), 0), b'110011')

    def test_merge_rejects_incomplete_mismatched_or_tied_parts(self):
        def part(score, lines=('same',), count=1):
            text = f'[ LTOP: ... ] ;  (9 test {score} 0 1 ...)'
            return lines, search.Plan(2, 3, False), SimpleNamespace(stdout=text), count, 3, 4
        parts = [part(n) for n in range(3)]
        rows, summary = search.merge(parts, 4)
        self.assertEqual(summary['routes'], [[2, n, 1, 3, False] for n in reversed(range(3))])
        self.assertEqual(len(rows), 3)
        for bad in (parts[:-1], parts[1:]+[part(1)], parts[1:]+[part(5, ('other',))],
                    parts[1:]+[part(5, count=2)], parts[1:]+[part('nan')]):
            with self.assertRaises(search.Retry):
                search.merge(bad, 4)
        with self.assertRaises(search.Retry):
            search.merge(parts, 2)

    def test_shared_arena_limit_and_retry(self):
        self.assertEqual(ace_limits.ARENA_MIB, 1536)
        for width in (1, 2, 3):
            total = ace_limits.GUIDED_MIB // width * width + ace_limits.PREVIEW_MIB
            self.assertLessEqual(total, 1536)
            self.assertGreater(total, 1536 - width)
        stopped = SimpleNamespace(stderr='NOTE: terminating search, too much RAM', returncode=255, stdout='')
        with patch.object(server.ace_worker.worker, 'run', return_value=stopped) as run:
            with self.assertRaises(RuntimeError):
                server.parse('Peter schläft.', guidance=Future())
            limits = [call.args[0] for call in run.call_args_list]
            for flag in ('--max-chart-megabytes', '--max-unpack-megabytes'):
                self.assertEqual([cmd[cmd.index(flag)+1] for cmd in limits], ['1280', '1536'])

    def test_invalid_feature_requests(self):
        self.assertTrue(search.valid_route([1, 1, 4, 2, False], 500))
        for route in ([], [1, 0, False], [3, -1, 1, 2, False], [1, 2, 1, 2, False],
                      [1, 1, 501, 2, False], [1, 0, 1, 4, True], [1, 0, 1, 2, 0], '1 1 1'):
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
        self.assertEqual(result['search']['workers'], 2)
        routes = result['search']['routes']
        self.assertGreater(len({route[1] for route in routes}), 1)
        for rank, route in enumerate(routes, 1):
            row = result['analyses'][rank-1]
            detail = server.parse(self.sentence, rank=rank, sentences_only=True, route=route)
            self.assertEqual(detail['udf'], row['udf'])
            self.assertIn(str(row['tree']['id']), detail['avms'])

    def test_verb_clusters_and_feature_routes(self):
        for text, width in (
            ('Der Mann wird morgen die Frau mit dem Fernglas im Garten sehen.', 2),
            ('Der Mann kann die Frau mit dem Fernglas im Garten sehen.', 2),
            ('Die Frau hat den Mann mit dem Fernglas im Garten gesehen.', 2),
            ('Die Frau hatte den Mann mit dem Fernglas im Garten gesehen.', 2),
            ('Ich glaube, dass der Mann gestern die Frau mit dem Fernglas gesehen hat.', 2),
            ('Wird der Mann von der Frau mit dem Fernglas gestern im Garten gesehen worden sein?', 3),
        ):
            with self.subTest(sentence=text):
                ref = server.parse(text, sentences_only=True)
                result = server.parse(text, sentences_only=True, guidance=Future())
                self.assertTrue(ref['analyses'])
                self.assertEqual([syntax(row) for row in ref['analyses']],
                                 [syntax(row) for row in result['analyses']])
                self.assertEqual(result['search']['workers'], width)
                route = result['search']['routes'][-1]
                self.assertTrue(search.valid_route(route, server.LIMIT))
                detail = server.parse(text, rank=len(ref['analyses']), sentences_only=True, route=route)
                self.assertEqual(detail['udf'], result['analyses'][-1]['udf'])

    def test_serial_probe_keeps_every_edge_and_feature_access(self):
        text = 'Der Mann hat gestern in der Stadt mit seiner Frau einen alten Freund getroffen.'
        ref = server.parse(text, sentences_only=True)
        result = server.parse(text, sentences_only=True, guidance=Future())
        self.assertEqual(result['search']['workers'], 1)
        self.assertEqual([syntax(r) for r in ref['analyses']], [syntax(r) for r in result['analyses']])
        route = result['search']['routes'][0]
        self.assertTrue(search.valid_route(route, server.LIMIT))
        detail = server.parse(text, rank=1, sentences_only=True, route=route)
        self.assertEqual(detail['udf'], result['analyses'][0]['udf'])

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
