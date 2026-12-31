"""The dictionary is an optional TSV, including in older installations."""
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import server


class Glosses(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.path = Path(tmp.name) / 'wiktionary-senses.tsv'

    def test_every_block_boundary(self):
        entries = {f'_bäum{i:03}_n_rel': ['Bäumchen', f'kleiner Baum {i}']
                   for i in range(2 * server.GLOSS_BLOCK + 1)}
        self.path.write_text('\r\n'.join('\t'.join([k] + v) for k, v in entries.items()),
                             encoding='utf8')
        keys = list(entries)
        for i in [0, 1, server.GLOSS_BLOCK-1, server.GLOSS_BLOCK, -1]:
            key = keys[i]
            self.assertEqual(server.lookup_glosses(self.path, [key, '_a', '_z']),
                             {key: entries[key]})
        self.assertEqual(server.lookup_glosses(self.path, keys), entries)

    def test_optional_dictionary_and_replacement(self):
        rows = [{'mrs': '[ "_weiß_a_rel"<0:4> [ _rot_a_rel<0:3>'}]
        with patch.object(server, 'BUILD', self.path.parent):
            self.assertEqual(server.dictionary_entries(rows), {})
            self.path.touch()
            self.assertEqual(server.dictionary_entries(rows), {})
            self.path.write_text('_rot_a_rel\trot\tFarbe\n', encoding='utf8')
            self.assertEqual(server.dictionary_entries(rows), {'_rot_a_rel': ['rot', 'Farbe']})
            updated = self.path.with_suffix('.new')
            updated.write_text('_weiß_a_rel\tweiß\thell\n_rot_a_rel\trot\talt\n'
                               '_rot_a_rel\trot\tneu\tmit Tab\n', encoding='utf8')
            updated.replace(self.path)
            self.assertEqual(server.dictionary_entries(rows),
                             {'_weiß_a_rel': ['weiß', 'hell'], '_rot_a_rel': ['rot', 'neu\tmit Tab']})
