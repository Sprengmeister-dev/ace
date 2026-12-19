"""Cloud Run entry point. Keep the desktop listener loopback-only."""
import os
from http.server import ThreadingHTTPServer
import server

server.INSTANCE = os.environ["K_REVISION"]
origins = frozenset(os.environ["ACE_ORIGINS"].split(","))


class Handler(server.Handler):
    timeout = 55

    def allowed(self):
        return self.command == "GET" or self.headers.get("Origin") in origins

    def end_headers(self):
        self.send_header("X-Robots-Tag", "noindex, nofollow")
        super().end_headers()


if __name__ == "__main__":
    ThreadingHTTPServer(("0.0.0.0", int(os.environ["PORT"])), Handler).serve_forever()
