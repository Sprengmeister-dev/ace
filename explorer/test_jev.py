"""Jev contract tests with real ACE readings and an isolated HTTP transport."""
import json
import os
from pathlib import Path
import unittest
from unittest.mock import patch

import jev
from server import parse


def response(**scores):
    return {'answers': {'reading': {'type': 'choice', 'choice': max(scores, key=scores.get),
                                    'confidence': .7, 'probabilities': scores}}}


class JevTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.example = parse('Der Mann sieht die Frau mit dem Fernglas.', sentences_only=True)
        cls.plan = jev.prepare(cls.example)

    def setUp(self):
        jev._pending.clear()

    def test_real_contrasts_only(self):
        text, members = self.plan
        content = json.loads(text)
        self.assertEqual(content['state'], {'Satz': self.example['sentence']})
        choices = content['questions']['reading']['criteria']
        self.assertEqual(choices.keys(), members.keys())
        self.assertEqual(len(choices), 2)
        self.assertEqual(sorted(r for rows in members.values() for r in rows), [1, 2])
        self.assertEqual({v[0].split(' → ')[1].split()[0] for v in choices.values()}, {'Frau', 'sieht'})
        self.assertNotIn(b'LTOP', text)
        self.assertNotIn(b'AVM', text)
        self.assertNotIn(b'udf', text)

    def test_senses_and_variable_properties(self):
        mrs = ('[ LTOP: h0 INDEX: e1 RELS: < [ "_ein+sehen-understand_v_n-a-haben_rel"<3:6> '
               'LBL: h3 ARG0: e1 [ e TENSE: past ] ARG1: x4 ] > HCONS: < > ]')
        items = jev.facts('Er sah es ein.', mrs, {})
        self.assertIn('sah [3:6] TENSE = past', items)
        self.assertIn('sah [3:6] → einsehen-understand', items)
        self.assertNotIn('n-a-haben', str(items))

    def test_negative_determiner_and_support_compete_with_pronoun(self):
        sentence = 'Er nimmt keine Rücksicht auf Verluste.'
        result = parse(sentence, sentences_only=True)
        payload, members = jev.prepare(result)
        criteria = json.loads(payload)['questions']['reading']['criteria']
        rows = result['analyses']
        rank = result['readingOrder'][0]
        self.assertIn('_nehmen_v_rücksicht-auf_rel', rows[rank-1]['mrs'])
        self.assertEqual(sorted(result['readingOrder']), list(range(1, len(rows)+1)))
        best = next(criteria[k] for k, indexes in members.items() if rank in indexes)
        self.assertIn('Funktionsverbgefüge „Rücksicht nehmen“ mit Ergänzung „auf“', best)
        self.assertTrue(any('bestimmt → Rücksicht' in item for item in best))
        self.assertTrue(any('eigenständiges verneinendes Pronomen' in item
                            for items in criteria.values() for item in items))
        self.assertFalse(any('eigenständiges' in item for item in best))

    def test_request_and_shared_scores(self):
        first, second = self.example['analyses']
        original = dict(self.example, analyses=[first, second, first])
        plan = jev.prepare(original)
        scores = {k: .8 if 2 in indexes else .2 for k, indexes in plan[1].items()}
        with patch.object(jev, 'api_key', return_value='test-key'), \
             patch('jev.http.client.HTTPSConnection') as connection:
            client = connection.return_value
            resp = client.getresponse.return_value
            resp.status = 200
            resp.read.return_value = json.dumps(response(**scores)).encode()
            decision = jev.evaluate(plan)
            self.assertEqual(decision['scores'], [.2, .8, .2])
            connection.assert_called_once_with('api.typesafe.ai', timeout=8)
            args, kwargs = client.request.call_args
            self.assertEqual(args, ('POST', '/v1/systemone'))
            self.assertEqual(kwargs['headers']['Authorization'], 'Bearer test-key')
            self.assertEqual(kwargs['body'], plan[0])
            self.assertNotIn('test-key', str(decision))
            client.close.assert_called_once()
        self.assertIs(original['analyses'][0], first)

    def test_nearby_queries_reuse_tls_but_never_retry_a_post(self):
        with patch.object(jev, 'api_key', return_value='test-key'), \
             patch.object(jev, '_idle', []), patch('jev.select.select', return_value=([], [], [])), \
             patch('jev.http.client.HTTPSConnection') as connect:
            client = connect.return_value
            resp = client.getresponse.return_value
            resp.status, resp.will_close, resp.read.return_value = 200, False, b'{}'
            self.assertEqual(jev.request(b'1'), {})
            client.request.side_effect = OSError()
            with self.assertRaisesRegex(jev.Unavailable, 'service'):
                jev.request(b'2')
            self.assertEqual(client.request.call_count, 2)
            self.assertEqual(connect.call_count, 1)
            self.assertFalse(jev._idle)
            client.close.assert_called_once()

    def test_no_partial_or_spurious_vote(self):
        self.assertIsNone(jev.register(dict(self.example, truncated=True)))
        self.assertIsNone(jev.register(dict(self.example, groups=1)))
        one = self.example['analyses'][0]
        self.assertIsNone(jev.register(dict(self.example, analyses=[one, dict(one, group=2)])))
        self.assertIsNone(jev.register(dict(self.example, analyses=[one, dict(one, group=2, mrs='bad')])))

    def test_bad_responses_are_not_rankings(self):
        for data in ({}, [], response(v1=1), response(v1=.6, v2=.6),
                     response(v1=True, v2=0), response(v1=float('nan'), v2=.1),
                     response(v1=.5, v2=.3, other=.2)):
            with self.subTest(data=data), patch.object(jev, 'request', return_value=data):
                with self.assertRaisesRegex(jev.Unavailable, 'invalid'):
                    jev.evaluate(self.plan)

    def test_secret_and_failures(self):
        with patch.dict(os.environ, {}, clear=True), patch.object(Path, 'read_text', return_value='test-key\n'):
            self.assertEqual(jev.api_key(), 'test-key')
        with patch.object(jev, 'api_key', return_value='test-key'), \
             patch('jev.http.client.HTTPSConnection') as connection:
            client = connection.return_value
            for status, code in [(301, 'service'), (403, 'auth'), (429, 'quota'), (500, 'service')]:
                client.getresponse.return_value.status = status
                with self.assertRaisesRegex(jev.Unavailable, '^'+code+'$'):
                    jev.evaluate(self.plan)
            client.getresponse.return_value.read.assert_not_called()
            client.request.side_effect = TimeoutError('test-key')
            with self.assertRaisesRegex(jev.Unavailable, '^service$'):
                jev.evaluate(self.plan)

    def test_one_use_expiry_and_no_automatic_request(self):
        with patch.object(jev, 'request', return_value=response(v1=.4, v2=.6)) as transport:
            token = jev.register(self.example)
            transport.assert_not_called()
            jev.rank(token)
            with self.assertRaisesRegex(jev.Unavailable, 'expired'):
                jev.rank(token)
            with patch.object(jev.time, 'monotonic', return_value=0):
                old = jev.register(self.example)
            with patch.object(jev.time, 'monotonic', return_value=601):
                with self.assertRaisesRegex(jev.Unavailable, 'expired'):
                    jev.rank(old)
            transport.assert_called_once()


if __name__ == '__main__':
    unittest.main()
