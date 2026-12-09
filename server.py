"""API del panel de administración de La Calle Encendida 94.6.

Rutas:
  GET    /api/content        público: anuncios y promociones
  GET    /api/login          requiere login: valida usuario y contraseña
  GET    /api/songs          requiere login: lista las canciones
  POST   /api/songs          requiere login: sube un MP3 (cuerpo = archivo, cabecera X-Filename)
  DELETE /api/songs/<nombre> requiere login: borra un MP3
  PUT    /api/content        requiere login: guarda anuncios y promociones
"""
import base64
import hmac
import json
import os
import re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote

MUSIC_DIR = "/music"
CONTENT_FILE = "/data/content.json"
PANEL_USER = os.environ.get("PANEL_USER", "admin")
PANEL_PASSWORD = os.environ.get("PANEL_PASSWORD", "")
MAX_UPLOAD = 60 * 1024 * 1024  # 60 MB por archivo
DEFAULT_CONTENT = {"ads": [], "promos": []}


def read_content():
    try:
        with open(CONTENT_FILE, encoding="utf-8") as f:
            data = json.load(f)
        return {"ads": data.get("ads", []), "promos": data.get("promos", [])}
    except Exception:
        return DEFAULT_CONTENT


def write_json_atomic(path, data):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    os.replace(tmp, path)


def safe_mp3_name(raw):
    name = re.sub(r"[^\w\- .()]", "_", os.path.basename(raw)).strip()
    if not name.lower().endswith(".mp3") or name.startswith("."):
        return None
    return name


class Handler(BaseHTTPRequestHandler):
    server_version = "CalleAPI/1.0"

    def log_message(self, *args):
        pass

    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Authorization, Content-Type, X-Filename")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")

    def _send(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self._cors()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _auth(self):
        header = self.headers.get("Authorization", "")
        if not PANEL_PASSWORD:
            self._send(503, {"error": "El administrador aún no está configurado en el servidor (PANEL_PASSWORD)."})
            return False
        if not header.startswith("Basic "):
            self._send(401, {"error": "No autorizado"})
            return False
        try:
            user, pw = base64.b64decode(header[6:]).decode("utf-8").split(":", 1)
        except Exception:
            user, pw = "", ""
        if hmac.compare_digest(user, PANEL_USER) and hmac.compare_digest(pw, PANEL_PASSWORD):
            return True
        self._send(401, {"error": "Usuario o contraseña incorrectos"})
        return False

    def _read_body(self):
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length > MAX_UPLOAD:
            return None
        return self.rfile.read(length)

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/api/content":
            return self._send(200, read_content())
        if path == "/api/login":
            if self._auth():
                self._send(200, {"ok": True})
            return
        if path == "/api/songs":
            if not self._auth():
                return
            songs = []
            for name in sorted(os.listdir(MUSIC_DIR)):
                full = os.path.join(MUSIC_DIR, name)
                if name.lower().endswith(".mp3") and os.path.isfile(full):
                    songs.append({"name": name, "size": os.path.getsize(full)})
            return self._send(200, songs)
        self._send(404, {"error": "No encontrado"})

    def do_POST(self):
        path = self.path.split("?")[0]
        if path != "/api/songs":
            return self._send(404, {"error": "No encontrado"})
        if not self._auth():
            return
        name = safe_mp3_name(unquote(self.headers.get("X-Filename", "")))
        if not name:
            return self._send(400, {"error": "Solo se permiten archivos .mp3"})
        body = self._read_body()
        if body is None:
            return self._send(413, {"error": "El archivo es demasiado grande"})
        # Se escribe primero a un archivo temporal que no termina en .mp3,
        # así el auto DJ nunca lee un archivo a medio subir.
        target = os.path.join(MUSIC_DIR, name)
        tmp = os.path.join(MUSIC_DIR, "." + name + ".part")
        with open(tmp, "wb") as f:
            f.write(body)
        os.replace(tmp, target)
        self._send(201, {"name": name, "size": len(body)})

    def do_DELETE(self):
        path = self.path.split("?")[0]
        if not path.startswith("/api/songs/"):
            return self._send(404, {"error": "No encontrado"})
        if not self._auth():
            return
        name = safe_mp3_name(unquote(path[len("/api/songs/"):]))
        if not name:
            return self._send(400, {"error": "Nombre no válido"})
        full = os.path.join(MUSIC_DIR, name)
        if os.path.isfile(full):
            os.remove(full)
        self._send(200, {"ok": True})

    def do_PUT(self):
        path = self.path.split("?")[0]
        if path != "/api/content":
            return self._send(404, {"error": "No encontrado"})
        if not self._auth():
            return
        body = self._read_body()
        try:
            data = json.loads(body or b"{}")
            ads = data.get("ads")
            promos = data.get("promos")
            if not isinstance(ads, list) or not isinstance(promos, list):
                raise ValueError
        except Exception:
            return self._send(400, {"error": "Datos no válidos"})
        write_json_atomic(CONTENT_FILE, {"ads": ads[:100], "promos": promos[:100]})
        self._send(200, {"ok": True})


if __name__ == "__main__":
    if not os.path.exists(CONTENT_FILE):
        write_json_atomic(CONTENT_FILE, DEFAULT_CONTENT)
    print("API lista en :8080", flush=True)
    ThreadingHTTPServer(("0.0.0.0", 8080), Handler).serve_forever()
