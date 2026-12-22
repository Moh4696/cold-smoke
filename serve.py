"""Local server for Cold Smoke.  python3 serve.py [port]  (default 9241)"""
import functools, http.server, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".woff2": "font/woff2"}
    def end_headers(self):
        self.send_header("Cache-Control", "no-store"); super().end_headers()
    def log_message(self, *a): pass
if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 9241
    with http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(H, directory=str(ROOT))) as s:
        print(f"Cold Smoke on http://localhost:{port}/"); s.serve_forever()
