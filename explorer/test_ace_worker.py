"""Protocol boundaries, cache invalidation and worker lifetime."""
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

if __package__:
    from .ace_worker import ParserWorker
else:
    from ace_worker import ParserWorker


class WorkerTests(unittest.TestCase):
    def setUp(self):
        root = tempfile.TemporaryDirectory()
        self.addCleanup(root.cleanup)
        self.image = Path(root.name) / 'test.dat'
        self.image.write_bytes(b'grammar')
        self.program = self.image.with_name('fake')
        self.program.write_text(f'#!{sys.executable}\n' + r'''
import sys, time
for raw in sys.stdin:
    line = raw.strip()
    if line == 'crash':
        break
    if line == 'slow':
        time.sleep(8)
    if line == 'large':
        sys.stderr.write('RAM: 131072k\n')
    sys.stderr.write('e'*150000 + line + '\x00')
    sys.stderr.flush()
    tag = 'SKIP: ' if line == 'bad' else 'SENT: '
    sys.stdout.write(tag + line + '\n' + 'x'*160000 + '\x00')
    sys.stdout.flush()
''')
        self.program.chmod(0o700)
        self.cmd = [str(self.program), '-g', str(self.image)]
        self.worker = ParserWorker()
        self.addCleanup(self.worker.close)

    def request(self, text, timeout=4):
        return self.worker.run(self.cmd, text, None, timeout)

    def test_large_frames(self):
        self.request('eins')
        proc = self.worker.proc
        result = self.request('zwei')
        self.assertIs(self.worker.proc, proc)
        self.assertEqual(result.stderr, 'e'*150000+'zwei')
        self.assertEqual(result.stdout, 'SENT: zwei\n'+'x'*160000)
        self.assertTrue(self.request('bad').stdout.startswith('SKIP: '))
        self.assertIsNone(self.worker.proc)

    def test_changes_and_recycling(self):
        self.worker.max_requests = 2
        self.request('eins')
        proc = self.worker.proc
        self.cmd.append('--ignore-case')
        self.request('zwei')
        self.assertIsNotNone(proc.poll())
        proc = self.worker.proc
        self.image.write_bytes(b'new grammar')
        self.request('drei')
        self.assertIsNotNone(proc.poll())
        self.request('vier')
        self.assertIsNone(self.worker.proc)

    def test_timeout_exit_and_input(self):
        with self.assertRaises(subprocess.TimeoutExpired):
            self.request('slow', 0.1)
        self.assertIsNone(self.worker.proc)
        with self.assertRaises(RuntimeError):
            self.request('crash')
        with self.assertRaises(ValueError):
            self.request('x\ny')
        self.assertTrue(self.request('again').stdout.startswith('SENT: again'))

    def test_idle(self):
        self.worker.idle = 0.15
        self.request('eins')
        self.worker.timer.join(3)
        self.assertIsNone(self.worker.proc)

    def test_large_chart_released_after_success(self):
        self.assertTrue(self.request('large').stdout.startswith('SENT: large'))
        self.assertIsNone(self.worker.proc)


if __name__ == '__main__':
    unittest.main()
