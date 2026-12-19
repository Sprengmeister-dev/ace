"""Isolated GG retention fixtures. No installed grammar files are touched."""
import gzip
import json
import shutil
import sys
from pathlib import Path
import subprocess
import tempfile
import time
import unittest
from unittest.mock import patch

import build_cleanup as cleanup


def image(path, version):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(f'frozen grammar file: ace |0.9.34| grammar |ace/..;;GG ({version})|'.encode())
    return path


class Retention(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.build, self.gg = [Path(tmp.name).resolve() / repo / 'build'
                               for repo in ('ace-fork', 'gg-public')]
        for root in (self.build, self.gg):
            root.mkdir(parents=True)
            subprocess.run(['git', 'init', '-q'], cwd=root.parent, check=True)
            (root.parent / '.gitignore').write_text('/build/\n')
            (root / cleanup.OPT_IN).touch()
        self.active = image(self.build / 'gg.dat', 10)
        self.cache = self.build / '.gg-retention'
        # Only test images are small. Use real gzip, Git and file checks.
        mock = patch.object(cleanup, 'smoke', return_value=True)
        self.smoke = mock.start()
        self.addCleanup(mock.stop)

    def run_update(self, rev):
        time.sleep(.01)
        image(self.active, rev)
        cleanup.maintain(self.build, True)

    def saved(self):
        state = json.loads((self.cache / 'state.json').read_text())
        return [gzip.decompress((self.cache / name).read_bytes()) for name in state['images']]

    @patch.object(cleanup, 'GRACE', 0)
    def test_update_and_rollback(self):
        old = image(self.gg / 'experiments' / 'a.dat', 9)
        other = image(self.build / 'probe.dat', 9)
        self.run_update(10)
        first = self.active.read_bytes()
        self.assertTrue(old.exists())
        self.run_update(11)
        second = self.active.read_bytes()
        self.assertEqual(self.saved(), [second, first])
        self.assertFalse(old.exists())
        self.assertFalse(other.exists())
        self.run_update(12)
        self.assertEqual(self.saved(), [self.active.read_bytes(), second])
        self.assertEqual(len(list(self.cache.glob('*.gz'))), 2)

    def test_protection(self):
        self.run_update(10)
        protected = [image(self.gg / name, 9) for name in
                     ['gg.dat','keep.dat','folder/old.dat','open.dat','link-target.dat','tracked.dat']]
        (self.gg / 'keep.dat.keep').touch()
        (self.gg / 'folder/.keep').touch()
        (self.build / 'alias.dat').symlink_to(protected[4])
        subprocess.run(['git','add','-f','build/tracked.dat'],cwd=self.gg.parent,check=True)
        protected.append(image(self.gg / 'future.dat', 12))
        foreign = self.gg / 'other.dat'
        foreign.write_bytes(b'not an ACE image')
        recent = image(self.gg / 'recent.dat', 9)
        self.run_update(11)
        self.assertTrue(recent.exists())
        newer = image(self.gg / 'newer.dat', 11)
        with protected[3].open('rb'), patch.object(cleanup, 'GRACE', 0):
            cleanup.maintain(self.build, True)
        self.assertFalse(recent.exists())
        for p in protected + [newer,foreign,self.active]:
            self.assertTrue(p.exists(), p)

    @patch.object(cleanup, 'GRACE', 0)
    def test_failure_and_opt_out(self):
        self.run_update(10)
        old = image(self.gg / 'old.dat', 9)
        self.smoke.return_value = False
        with self.assertRaises(ValueError):
            self.run_update(11)
        self.assertTrue(old.exists())
        self.assertEqual(len(self.saved()), 1)
        self.smoke.return_value = True
        (self.gg / cleanup.OPT_IN).unlink()
        self.run_update(12)
        self.assertTrue(old.exists())
        (self.build / cleanup.OPT_IN).unlink()
        self.run_update(13)
        self.assertEqual(len(self.saved()), 2)

    def test_server_activates_cleanup(self):
        # Shorten the grace period only inside the disposable installation.
        app = self.build.parent / 'explorer'
        shutil.copytree(Path(__file__).parent, app, ignore=shutil.ignore_patterns('__pycache__'))
        worker = app / 'build_cleanup.py'
        worker.write_text(worker.read_text().replace('GRACE = 3600', 'GRACE = 0'))
        ace = self.build / 'ace'
        ace.write_text("#!/bin/sh\ncat >/dev/null\necho '[ LTOP: h0 ]'\n")
        ace.chmod(0o700)
        obsolete = image(self.gg / 'experiment.dat', 9)
        with subprocess.Popen([sys.executable, '-B', str(app / 'server.py'), '--port', '0'],
                              stdout=subprocess.DEVNULL) as proc:
            def wait_for(condition):
                deadline = time.monotonic() + 15
                while not condition():
                    self.assertIsNone(proc.poll())
                    self.assertLess(time.monotonic(), deadline)
                    time.sleep(.1)
            try:
                wait_for((self.cache / 'state.json').exists)
                self.assertTrue(obsolete.exists())
                image(self.active, 11)
                wait_for(lambda: not obsolete.exists())
                self.assertEqual(self.saved()[0], self.active.read_bytes())
            finally:
                proc.terminate()
