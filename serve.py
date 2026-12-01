#!/usr/bin/env python3
"""Servidor static com Cache-Control: no-store para o preview ao vivo.
Garante que o navegador/preview sempre sirva os arquivos mais recentes,
sem usar cópias em cache."""
import http.server
import socketserver
import os
import sys

PORT = 8000
DIR = os.path.dirname(os.path.abspath(__file__))

class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def log_message(self, fmt, *args):
        # log resumido
        print(self.address_string(), fmt % args)

class Server(socketserver.ThreadingTCPServer):
    # permite reiniciar o servidor sem "Address already in use" (TIME_WAIT da porta)
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    os.chdir(DIR)
    try:
        with Server(("0.0.0.0", PORT), NoCacheHandler) as httpd:
            print(f"Servindo {DIR} em http://0.0.0.0:{PORT} (no-store)")
            httpd.serve_forever()
    except OSError as e:
        print(f"Falha ao abrir a porta {PORT}: {e}", file=sys.stderr)
        sys.exit(1)
    except KeyboardInterrupt:
        print("\nServidor encerrado.")
