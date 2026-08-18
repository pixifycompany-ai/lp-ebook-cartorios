import os, functools, http.server, socketserver
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()

Handler = functools.partial(H, directory=ROOT)
class S(socketserver.TCPServer):
    allow_reuse_address = True
with S(("127.0.0.1", 4321), Handler) as httpd:
    print("serving", ROOT, "on 4321", flush=True)
    httpd.serve_forever()
