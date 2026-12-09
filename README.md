# La Calle Encendida 94.6 — web + Auto DJ

Este repositorio contiene la página pública y los servicios del servidor de radio. **GitHub Pages solo publica el sitio estático**; no ejecuta la API, no almacena MP3 y no mantiene el Auto DJ encendido. Para que el panel admin funcione de verdad, hay que desplegar los servicios Docker en un VPS con un dominio y HTTPS.

## Componentes

- `index.html`: página pública, reproductor y panel de administración.
- `server.py`: API del panel (login, subida/borrado de MP3, anuncios y promociones).
- `docker-compose.yml`: Icecast, Liquidsoap (Auto DJ), API y Caddy.
- `radio.liq`: lista de reproducción automática desde `music/`.
- `Caddyfile`: HTTPS, proxy de la API y del stream.
- `data/content.json`: anuncios y promociones guardados.

## Requisitos para activar el panel y la radio 24/7

1. VPS Ubuntu con Docker Engine y Docker Compose.
2. Un dominio o subdominio, por ejemplo `radio.tudominio.com`, con DNS tipo A apuntando a la IP del VPS.
3. Abrir los puertos TCP 80 y 443 en el VPS.

## Configuración del servidor

En el VPS clona este repositorio y entra en su carpeta:

```bash
git clone https://github.com/jreynosomarte19-a11y/la-calle-encendida-946.git
cd la-calle-encendida-946
cp env.example .env
nano .env
```

Configura valores secretos nuevos y propios en `.env` (no subas nunca ese archivo a GitHub):

- `RADIO_DOMAIN`: el dominio real que apunta al VPS.
- `SOURCE_PASSWORD`, `ICECAST_ADMIN_PASSWORD`, `RELAY_PASSWORD`: claves distintas y largas.
- `PANEL_USER` y `PANEL_PASSWORD`: credenciales del panel.

Luego cambia el dominio de la primera línea de `Caddyfile` por el mismo dominio y actualiza en `index.html` las tres constantes `STREAM_URL`, `STATUS_URL` y `API_URL` para que apunten a ese dominio. Después inicia:

```bash
docker compose up -d
docker compose ps
docker compose logs -f api liquidsoap caddy
```

Comprueba:
- `https://TU_DOMINIO/stream` — stream de audio.
- `https://TU_DOMINIO/status-json.xsl` — estado de Icecast.
- `https://TU_DOMINIO/api/content` — contenido público (JSON).
- En la web, botón **Admin** — login, gestión de MP3, anuncios y promociones.

## GitHub Pages

Activa Pages en **Settings → Pages → Deploy from a branch → main → /(root)** para publicar `index.html`. Pages no aloja la API ni el stream: ambos deben estar activos en el VPS. No uses una URL de ejemplo como destino de API/stream en producción.

## Seguridad

- No guardes contraseñas reales en archivos versionados ni en el código del navegador.
- `.env` está ignorado por Git; comparte solo `env.example` sin secretos.
- Cambia cualquier contraseña que se haya publicado o compartido en un ZIP.
- Usa HTTPS y claves únicas para el panel y los servicios de Icecast.

## Importante

El código del repositorio prepara los servicios, pero no puede confirmar que estén en ejecución hasta desplegarlos en un VPS real y configurar el dominio, DNS y secretos. La música comercial puede requerir licencias de derechos de autor en República Dominicana.
