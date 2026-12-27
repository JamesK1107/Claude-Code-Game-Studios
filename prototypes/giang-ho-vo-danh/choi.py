# PROTOTYPE - NOT FOR PRODUCTION
# Mở game trên máy này: python choi.py  (hoặc bấm đúp choi.bat)
import http.server, os, sys, threading, webbrowser

os.chdir(os.path.dirname(os.path.abspath(__file__)))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8130


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      '.js': 'text/javascript', '.wasm': 'application/wasm', '.webp': 'image/webp', '.svg': 'image/svg+xml'}

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def log_message(self, *args):
        pass


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128  # mặc định là 5, quá ít cho game nhiều hình
    allow_reuse_address = False


url = f'http://127.0.0.1:{PORT}/'
if '--im' not in sys.argv:
    threading.Timer(0.6, lambda: webbrowser.open(url)).start()
print('Game chay o', url, '- dong cua so nay de tat.')  # không dấu: cửa sổ lệnh Windows không in được
Server(('127.0.0.1', PORT), Handler).serve_forever()
