# Auto DJ 24 horas · La Calle Encendida 94.6

La música se transmite desde un servidor, así que sigue sonando 24 horas aunque cierres la página, y todos los oyentes escuchan lo mismo al mismo tiempo.

## Piezas

- **Icecast**: entrega el stream de audio a los oyentes.
- **Liquidsoap** (`radio.liq`): el auto DJ. Mezcla los MP3 de `music/` en orden aleatorio con fundido de 3 segundos. Si la carpeta está vacía transmite silencio, y se reinicia solo si falla.
- **API** (`api/server.py`): recibe las canciones del panel, guarda anuncios y promociones, y valida el login del panel.
- **Caddy**: pone HTTPS delante de todo. Hace falta porque GitHub Pages es https y los navegadores bloquean streams http.
- **index.html**: la página pública y el panel de administración (botón **Admin**, arriba a la derecha).

## Lo que necesitas

1. Un VPS con Ubuntu y al menos 1 GB de RAM.
2. Un dominio apuntando a la IP del servidor (registro DNS tipo A), por ejemplo `radio.tudominio.com`.
3. Docker y Docker Compose instalados.
4. Tus canciones en MP3.

## Puesta en marcha

```bash
cd auto-dj-radio

# 1. Crea tus contraseñas y cámbialas
cp .env.example .env
nano .env

# 2. Pon tu dominio en Caddyfile, docker-compose.yml (ICECAST_HOSTNAME) e index.html
nano Caddyfile

# 3. Arranca todo
docker compose up -d

# 4. Revisa el auto DJ
docker compose logs -f liquidsoap
```

Abre `https://radio.tudominio.com/stream` en el navegador: debe sonar. Si funciona, sube `index.html` a GitHub Pages después de cambiar las tres direcciones (`STREAM_URL`, `STATUS_URL`, `API_URL`) por tu dominio.

## Usar el panel

1. En la página, pulsa **Admin** e inicia sesión con `PANEL_USER` y `PANEL_PASSWORD` del `.env`.
2. **Canciones**: sube MP3. Se guardan en el servidor y el auto DJ los incorpora en unos segundos. También puedes borrarlas desde aquí.
3. **Publicidad** y **Promociones**: creas y quitas elementos. Todos los oyentes los ven al entrar.

La sesión del panel vive solo mientras la página esté abierta: si recargas, vuelve a iniciar sesión.

También puedes copiar MP3 directamente a la carpeta `music/` del servidor (por SFTP o SCP).

## Problemas comunes

- **El panel dice "No autorizado" o "Usuario o contraseña incorrectos":** revisa `PANEL_USER` y `PANEL_PASSWORD` en `.env`, y reinicia con `docker compose up -d`.
- **"Ahora suena" no cambia:** Icecast puede bloquear la lectura desde otro dominio (CORS). La radio funciona igual sin ese texto.
- **Error al arrancar Liquidsoap:** la sintaxis cambia entre versiones. El archivo está escrito para la 2.2; revisa la documentación de la versión de tu imagen si hace falta.
- **Subida fallida:** el límite por archivo es de 60 MB.

## Importante

- Transmitir música comercial en público puede requerir licencia de derechos de autor en República Dominicana. Confirma tu situación antes de salir al aire.
- Este código no se ha probado en ejecución real. Revisa los logs del primer arranque.
- Un VPS pequeño aguanta decenas de oyentes sin problema; el ancho de banda es lo primero que hay que ampliar si crece la audiencia.
