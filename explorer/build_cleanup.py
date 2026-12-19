"""Local, opt-in retention for frozen GG images. Python 3.9+, macOS."""
import argparse
import logging
import fcntl
import gzip
import hashlib
import json
import os
from pathlib import Path
import re
import stat
import subprocess
import tempfile
import time

BUILD = Path(__file__).resolve().parents[1] / 'build'
OPT_IN = '.gg-auto-clean'
GRACE = 3600
HEADER = re.compile(rb'frozen grammar file: ace \|[^|]+\| grammar \|[^|]*;;GG \((\d+)\)\|')


def enabled(root):
    marker = root / OPT_IN
    return (root.resolve() == root and marker.is_file() and not marker.is_symlink()
            and marker.stat().st_uid == os.getuid())


def stamp(path):
    s = path.lstat()
    if not stat.S_ISREG(s.st_mode):
        raise ValueError(f'Not a regular file: {path}')
    return [s.st_dev, s.st_ino, s.st_size, s.st_mtime_ns, s.st_ctime_ns]


def version(path):
    with path.open('rb') as stream:
        match = HEADER.match(stream.read(512))
    return int(match[1]) if match else None


def smoke(build):
    proc = subprocess.run([str(build / 'ace'), '-g', str(build / 'gg.dat'), '-T', '-n', '1'],
                          input='Der Hund schläft.\n', text=True, capture_output=True,
                          timeout=30, env=dict(os.environ, LC_ALL='en_US.UTF-8'))
    return proc.returncode == 0 and any(line.startswith('[ LTOP:') for line in proc.stdout.splitlines())


def unused(path):
    # lsof returns 1 with no output for a file with no open handles.
    result = subprocess.run(['/usr/sbin/lsof', '-nP', '-t', str(path)],
                            capture_output=True, timeout=10)
    return result.returncode == 1 and not result.stdout and not result.stderr


def ignored(path):
    return subprocess.run(['git', 'check-ignore', '-q', '--', path.name],
                          cwd=path.parent, capture_output=True, timeout=10).returncode == 0


def protected(path, root):
    if (path.name == 'gg.dat' or path.with_suffix('.dat.keep').exists()
            or path.lstat().st_nlink != 1 or path.lstat().st_uid != os.getuid()):
        return True
    directory = path.parent
    while True:
        if (directory / '.keep').exists() or (directory / '.git').exists():
            return True
        if directory == root:
            return False
        directory = directory.parent


def candidates(build, installed, cutoff):
    roots = [build, build.parent.parent / 'gg-public' / 'build']
    links = set()
    files = []
    # Collect references before removing anything, including pointers from
    # old sandbox installations to a file in the other repository.
    for root in roots:
        if not root.is_dir() or root.resolve() != root:
            continue
        managed = enabled(root)
        for path in root.rglob('*'):
            if path.is_symlink():
                links.add(path.resolve())
            elif managed and path.suffix == '.dat' and path.is_file():
                files.append((root, path))
    for root, path in files:
        if path in links or any(parent in links for parent in path.parents):
            continue
        if path.resolve() != path or protected(path, root):
            continue
        key = stamp(path)
        if max(key[3:]) >= cutoff:
            continue
        rev = version(path)
        if rev and rev <= installed and ignored(path):
            yield root, path, key


def snapshot(image, cache, identity, old):
    """Keep two verified images. Never use a hard link to a file ACE may overwrite."""
    with tempfile.TemporaryDirectory(dir=cache) as tmp:
        temp = Path(tmp) / 'image.gz'
        digest = hashlib.sha256()
        with image.open('rb') as src, gzip.open(temp, 'wb', compresslevel=1) as dest:
            for chunk in iter(lambda: src.read(1024*1024), b''):
                digest.update(chunk)
                dest.write(chunk)
        verify = hashlib.sha256()
        with gzip.open(temp, 'rb') as check:
            for chunk in iter(lambda: check.read(1024*1024), b''):
                verify.update(chunk)
        if digest.digest() != verify.digest() or stamp(image) != identity:
            raise ValueError('GG changed during snapshot')
        name = digest.hexdigest() + '.dat.gz'
        keep = [name] + [p for p in old if p != name][:1]
        manifest = Path(tmp) / 'state.json'
        manifest.write_text(json.dumps(dict(identity=identity, images=keep)))
        temp.replace(cache / name)
        manifest.replace(cache / 'state.json')
        for previous in set(old) - set(keep):
            if re.fullmatch('[0-9a-f]{64}\\.dat\\.gz', previous):
                (cache / previous).unlink(missing_ok=True)


def maintain(build, apply=False):
    if not enabled(build):
        return
    image = build / 'gg.dat'
    cache = build / '.gg-retention'
    if cache.is_symlink():
        return
    cache.mkdir(mode=0o700, exist_ok=True)
    with (cache / 'lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        identity = stamp(image)
        installed = version(image)
        if not installed:
            return
        manifest = cache / 'state.json'
        state = json.loads(manifest.read_text()) if manifest.exists() else {}
        changed = state.get('identity') != identity
        if apply and changed:
            if not smoke(build) or stamp(image) != identity:
                raise ValueError('GG smoke test failed or image changed')
            snapshot(image, cache, identity, state.get('images', []))
            logging.info('Verified GG %d and saved recovery image', installed)
            # First run establishes a baseline, never purge pre-existing files.
            if not state:
                return
        if apply:
            state = json.loads(manifest.read_text())
            if len(state['images']) != 2 or not all((cache / name).is_file() for name in state['images']):
                return
        cutoff = min(identity[3], time.time_ns() - GRACE*10**9)
        pending = list(candidates(build, installed, cutoff))
        if apply and pending and not changed and not smoke(build):
            raise ValueError('GG smoke test failed')
        for root, path, key in pending:
            if not path.exists() or not unused(path):
                continue
            if not apply:
                print('Candidate:', path)
                continue
            if (stamp(image) != identity or not enabled(build) or not enabled(root)
                    or path.resolve() != path or protected(path, root) or not ignored(path)
                    or stamp(path) != key):
                continue
            path.unlink()
            logging.info('Removed %d bytes: %s', key[2], path)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--apply', action='store_true')
    args = parser.parse_args()
    if args.apply and enabled(BUILD):
        from logging.handlers import RotatingFileHandler
        logging.basicConfig(level=logging.INFO, format='%(asctime)s %(message)s',
                            handlers=[RotatingFileHandler(BUILD / '.gg-cleanup.log',
                                                          maxBytes=128*1024, backupCount=1)])
    try:
        maintain(BUILD, args.apply)
    except BlockingIOError:
        pass  # Another Explorer instance is already maintaining this build.
    except (OSError, ValueError, subprocess.SubprocessError):
        logging.exception('GG maintenance stopped')
        raise
