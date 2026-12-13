"""Structural grouping checks independent of the local grammar image."""
import unittest

if __package__:
    from .mrs_groups import group_readings
else:
    from mrs_groups import group_readings


A = '''[ LTOP: h0 INDEX: e2 [ e TENSE: pres SF: prop ]
RELS: < [ "_sehen_v_rel"<0:5> LBL: h1 ARG0: e2 ARG1: x4 [ x NUM: sg ] ARG2: x5 ]
        [ "_frau_n_rel"<6:10> LBL: h8 ARG0: x5 ]
        [ "_mann_n_rel"<12:16> LBL: h7 ARG0: x4 ] >
HCONS: < h0 qeq h1 h6 qeq h8 > ICONS: < e2 focus x4 > ]'''
B = '''[ LTOP: h8 INDEX: e9 [ e SF: prop TENSE: pres ]
RELS: < [ "_mann_n_rel"<12:16> ARG0: x5 [ x NUM: sg ] LBL: h3 ]
        [ "_frau_n_rel"<6:10> LBL: h0 ARG0: x4 ]
        [ "_sehen_v_rel"<0:5> ARG2: x4 ARG1: x5 LBL: h1 ARG0: e9 ] >
HCONS: < h6 qeq h0 h8 qeq h1 > ICONS: < e9 focus x5 > ]'''


def grouped(*strings):
    rows = [dict(mrs=text) for text in strings]
    group_readings(rows)
    return [r['group'] for r in rows]


class GroupTest(unittest.TestCase):
    def test_order_and_renaming(self):
        self.assertEqual(grouped(A, B, A, B.replace('<0:5>', '<-1:-1>')), [1, 1, 1, 1])

    def test_preserve_links_roles_scope_sorts_properties_and_multiplicity(self):
        for old, new in [('ARG1: x5', 'ARG1: x4'), ('ARG2: x4 ARG1: x5', 'ARG1: x4 ARG2: x5'),
                         ('x4', 'i4'), ('h6 qeq h0', 'h6 qeq h1'), ('h8 qeq h1', 'h1 qeq h8'),
                         ('INDEX: e9', 'INDEX: e7'), ('e9 focus x5', 'e9 focus x4'),
                         ('TENSE: pres', 'TENSE: past'), ('_mann_n_rel', '_kind_n_rel'),
                         ('h6 qeq h0', 'h6 qeq h0 h6 qeq h0')]:
            with self.subTest(change=new):
                self.assertEqual(grouped(A, B.replace(old, new), B), [1, 2, 1])

    def test_constants_and_fallback(self):
        left = A.replace('LBL: h7', 'LBL: h7 CARG: "x4 [Name]"')
        right = B.replace('LBL: h3', 'LBL: h3 CARG: "x4 [Name]"')
        self.assertEqual(grouped(left, right, right.replace('"x4', '"x5')), [1, 1, 2])
        self.assertEqual(grouped(A.replace('LBL: h7', 'LBL: h7 CARG: x4'),
                                 B.replace('LBL: h3', 'LBL: h3 CARG: x5')), [1, 2])
        self.assertEqual(grouped('unsupported', A, 'unsupported', 'other'), [1, 2, 1, 3])

    def test_symmetric_graphs(self):
        # A four-cycle and two disjoint two-cycles have the same local roles.
        def graph(edges):
            rels = ' '.join(f'[ link LBL: h1 ARG1: x{i} ARG2: x{j} ]' for i, j in edges)
            return f'[ LTOP: h0 INDEX: e2 RELS: < {rels} > HCONS: < h0 qeq h1 > ]'
        a = graph([(1, 2), (2, 3), (3, 4), (4, 1)])
        b = graph([(9, 6), (7, 8), (8, 9), (6, 7)])
        c = graph([(1, 2), (2, 1), (3, 4), (4, 3)])
        self.assertEqual(grouped(a, b, c), [1, 1, 2])


if __name__ == '__main__':
    unittest.main()
