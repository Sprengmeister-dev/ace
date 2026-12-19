"""Exercise the real process handover in an isolated installation."""
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import time
import unittest
import urllib.request


class Restart(unittest.TestCase):
    def test_hot_update(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            app = root / 'explorer'
            shutil.copytree(Path(__file__).parent, app, ignore=shutil.ignore_patterns('__pycache__'))
            build = root / 'build'
            build.mkdir()
            for name in ('ace', 'gg.dat'):
                (build / name).touch()
            with subprocess.Popen([sys.executable, str(app / 'server.py'), '--port', '0'],
                                  stdout=subprocess.PIPE, text=True) as proc:
                try:
                    url = proc.stdout.readline().strip()
                    client = urllib.request.build_opener(urllib.request.ProxyHandler({}))

                    def instance():
                        with client.open(url + 'health', timeout=5) as response:
                            self.assertEqual(response.read(), b'ACE Explorer / 1')
                            return response.headers['X-Explorer-Instance']

                    previous = instance()
                    self.assertTrue(previous)
                    for path in (app / 'preferences.py', build / 'gg.dat', app / 'app.js'):
                        path.write_bytes(path.read_bytes() + b'\n')
                        until = time.monotonic() + 10
                        while instance() == previous:
                            self.assertLess(time.monotonic(), until, path)
                            time.sleep(.2)
                        previous = instance()
                        with client.open(url, timeout=5) as page:
                            self.assertIn(f'data-instance="{previous}"'.encode(), page.read())
                        self.assertIsNone(proc.poll())
                finally:
                    proc.terminate()


if __name__ == '__main__':
    unittest.main()
