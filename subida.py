#!/usr/bin/env python3
import os,re,http.server,urllib.parse
MUSICA_DIR=os.environ.get("MUSICA_DIR","/srv/radio/musica")
MAX_BYTES=80*1024*1024
UPLOAD_TOKEN=os.environ.get("RADIO_UPLOAD_TOKEN","")
NOMBRE_OK=re.compile(r"^[^\x00/\\]{1,150}\.mp3$",re.I)
class Handler(http.server.BaseHTTPRequestHandler):
 def cors(self):
  self.send_header("Access-Control-Allow-Origin","*");self.send_header("Access-Control-Allow-Methods","POST, OPTIONS");self.send_header("Access-Control-Allow-Headers","Content-Type, X-Filename, X-Upload-Token")
 def send(self,code,msg):
  b=msg.encode();self.send_response(code);self.cors();self.send_header("Content-Type","text/plain; charset=utf-8");self.send_header("Content-Length",str(len(b)));self.end_headers();self.wfile.write(b)
 def do_OPTIONS(self): self.send_response(204);self.cors();self.end_headers()
 def do_POST(self):
  if not UPLOAD_TOKEN or self.headers.get("X-Upload-Token","") != UPLOAD_TOKEN: return self.send(403,"Clave de subida incorrecta")
  name=os.path.basename(urllib.parse.unquote(self.headers.get("X-Filename","")))
  if not NOMBRE_OK.match(name) or name.startswith("."): return self.send(400,"Nombre MP3 no valido")
  total=int(self.headers.get("Content-Length","0") or 0)
  if total<=0 or total>MAX_BYTES:return self.send(413,"Archivo vacio o demasiado grande")
  os.makedirs(MUSICA_DIR,exist_ok=True);tmp=os.path.join(MUSICA_DIR,"."+name+".part");dest=os.path.join(MUSICA_DIR,name);left=total
  with open(tmp,"wb") as f:
   while left:
    chunk=self.rfile.read(min(65536,left))
    if not chunk:break
    f.write(chunk);left-=len(chunk)
  if left:
   os.remove(tmp);return self.send(400,"Subida incompleta")
  os.replace(tmp,dest);self.send(200,"Guardado: "+name)
 def log_message(self,*a):pass
os.makedirs(MUSICA_DIR,exist_ok=True)
http.server.ThreadingHTTPServer(("127.0.0.1",8081),Handler).serve_forever()
