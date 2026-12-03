"""Local server for the site, with saving for Edit mode.

Run:  python3 serve.py        (then open http://localhost:4317)

It serves the folder like any static server, and additionally lets the page
save your edits into content.json. It only listens on this computer
(127.0.0.1), and it only ever writes that one file.
"""
import http.server
import json
import os
import sys
import tempfile

ROOT = os.path.dirname(os.path.abspath(__file__))
CONTENT = os.path.join(ROOT, "content.json")
MAX_BYTES = 2_000_000


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        # The page asks for this to know it may show the Edit button.
        if self.path.split("?")[0] == "/__edit":
            body = b'{"edit": true}'
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def do_PUT(self):
        if self.path.split("?")[0] != "/content.json":
            self.send_error(404)
            return
        length = int(self.headers.get("Content-Length") or 0)
        if length <= 0 or length > MAX_BYTES:
            self.send_error(413)
            return
        data = self.rfile.read(length)
        try:
            json.loads(data)
        except ValueError:
            self.send_error(400, "Not valid JSON")
            return
        fd, tmp = tempfile.mkstemp(dir=ROOT, suffix=".tmp")
        with os.fdopen(fd, "wb") as f:
            f.write(data)
        os.replace(tmp, CONTENT)
        self.send_response(204)
        self.end_headers()

    def log_message(self, fmt, *args):
        if self.command == "PUT":
            sys.stderr.write("saved content.json\n")
        else:
            super().log_message(fmt, *args)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4317
    print(f"Serving on http://localhost:{port}  (Ctrl+C to stop)")
    http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
