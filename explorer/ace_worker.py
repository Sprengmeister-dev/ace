"""A single warm ACE stdin loop. No parse results are cached."""
import atexit
import os
from pathlib import Path
import re
import selectors
import subprocess
import threading
import time


def revision(path):
    st = Path(path).stat()
    return (st.st_dev, st.st_ino, st.st_size, st.st_mtime_ns)


class ParserWorker:
    """Serialize requests and retire the process on errors, upgrades or inactivity."""

    def __init__(self, idle=30, max_requests=256):
        self.idle = idle
        self.max_requests = max_requests
        self.lock = threading.Lock()
        self.proc = self.key = self.timer = self.legacy = None
        self.requests = 0

    def _stop(self):
        if self.timer:
            self.timer.cancel()
            self.timer = None
        proc, self.proc = self.proc, None
        if proc is not None:
            if proc.poll() is None:
                proc.kill()
            proc.wait()
            for stream in (proc.stdin, proc.stdout, proc.stderr):
                stream.close()

    def close(self):
        with self.lock:
            self._stop()

    def _expire(self):
        with self.lock:
            if self.timer is threading.current_thread():
                self._stop()

    def _request(self, data, deadline, timeout):
        # Drain stdout AND stderr while writing input. Neither a large tree
        # nor verbose diagnostics can block a worker on the other pipe.
        proc = self.proc
        out, err = bytearray(), bytearray()
        with selectors.DefaultSelector() as events:
            events.register(proc.stdout, selectors.EVENT_READ, out)
            events.register(proc.stderr, selectors.EVENT_READ, err)
            events.register(proc.stdin, selectors.EVENT_WRITE)
            while events.get_map():
                remaining = deadline - time.monotonic()
                if remaining <= 0:
                    raise subprocess.TimeoutExpired(proc.args, timeout)
                for key, mask in events.select(remaining):
                    if mask & selectors.EVENT_WRITE:
                        try:
                            data = data[os.write(key.fd, data):]
                        except BlockingIOError:
                            continue
                        except BrokenPipeError:
                            data = b''
                        if not data:
                            events.unregister(key.fd)
                        continue
                    block = os.read(key.fd, 65536)
                    if not block:
                        events.unregister(key.fd)
                        continue
                    key.data.extend(block)
                    if b'\0' in block:
                        events.unregister(key.fd)
        if not (out.endswith(b'\0') and err.endswith(b'\0')):
            if b'usage:' in out and b'explorer-frames' in err:
                return None  # Older ACE binary.
            raise RuntimeError('ACE hat die Analyse vorzeitig beendet.')
        out.pop()
        err.pop()
        return subprocess.CompletedProcess(proc.args, 0, out.decode(), err.decode())

    def run(self, cmd, text, env, timeout):
        deadline = time.monotonic() + timeout
        data = (text + '\n').encode()
        if any(c in text for c in '\r\n\0') or len(data) >= 10240:
            raise ValueError('Expected a single ACE input line')
        with self.lock:
            binary = revision(cmd[0])
            key = (tuple(cmd), binary, revision(cmd[cmd.index('-g')+1]))
            if self.timer:
                self.timer.cancel()
                self.timer = None
            if self.proc and (self.key != key or self.proc.poll() is not None):
                self._stop()
            if self.legacy != binary:
                try:
                    if self.proc is None:
                        self.proc = subprocess.Popen(
                            [cmd[0], '--explorer-frames', *cmd[1:]], env=env,
                            stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                            stderr=subprocess.PIPE, bufsize=0)
                        os.set_blocking(self.proc.stdin.fileno(), False)
                        self.key, self.requests = key, 0
                    result = self._request(data, deadline, timeout)
                    self.requests += 1
                    if result is not None:
                        # Return large charts to the OS immediately, even
                        # if ACE finished normally and still has headroom.
                        usage = re.search(r'RAM:\s*(\d+)k', result.stderr)
                        if (self.requests >= self.max_requests or
                                (usage and int(usage[1]) >= 128*1024) or
                                not result.stdout.startswith('SENT: ') or
                                re.search('limit|too much RAM|exhausted|too long', result.stderr, re.I)):
                            self._stop()
                        else:
                            self.timer = threading.Timer(self.idle, self._expire)
                            self.timer.daemon = True
                            self.timer.start()
                        return result
                    self.legacy = binary
                except BaseException:
                    self._stop()
                    raise
                self._stop()
            return subprocess.run(cmd, input=text+'\n', capture_output=True, encoding='utf8',
                                  timeout=max(0.001, deadline-time.monotonic()), env=env)


worker = ParserWorker()
atexit.register(worker.close)
