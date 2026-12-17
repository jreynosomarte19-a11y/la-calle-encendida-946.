# La Calle Encendida 94.6 — publicación y transmisión compartida

La página pública se aloja en GitHub Pages. Para que cada persona escuche LA MISMA señal en vivo, la música debe emitirse desde un VPS 24/7; GitHub Pages no transmite audio ni almacena canciones del Auto DJ.

## Archivos
- `index.html`: página pública, reproductor en vivo y panel de administración.
- `install.sh`, `icecast.xml`, `stream.sh`, servicios y `nginx-radio.conf`: servidor de radio.
- `subida.py`: recepción de archivos MP3.

## Instalar el servidor
Necesitas un VPS Ubuntu 22.04/24.04 y un dominio/subdominio apuntando a su IP (ej. radio.tudominio.com).
1. Copia esta carpeta al VPS.
2. Reemplaza `radio.TU-DOMINIO.com` por tu dominio en `nginx-radio.conf` e `index.html`.
3. Ejecuta `sudo bash install.sh`.
4. Activa HTTPS: `sudo certbot --nginx -d radio.tudominio.com`.
5. En GitHub Pages, la página usará el stream `https://radio.tudominio.com/calle.mp3` y la subida `https://radio.tudominio.com/subir`.

Sube MP3 desde el panel Admin. El Auto DJ los reproduce en orden y mantiene la transmisión mientras el VPS esté encendido. Cada visitante debe pulsar “Escuchar en vivo” una vez por las restricciones de reproducción automática del navegador.

## Publicar la página
En GitHub: Settings → Pages → Deploy from a branch → main → /(root).

## Acceso y seguridad
Usuario del panel web: `admin`.
Contraseña inicial: `CalleEncendida946!` (cámbiala después de instalar).
La instalación genera una clave aleatoria para subir MP3 y la muestra una sola vez al final; cópiala y pégala en el campo “Clave de subida” del panel. No la publiques. La subida exige esa clave y el stream usa HTTPS después de configurar Certbot.
