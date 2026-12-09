# Auto DJ 24 horas · La Calle Encendida 94.6

Esta versión transmite la música desde un servidor, no desde el navegador. Así la radio sigue sonando 24 horas aunque cierres la página, y todos los oyentes escuchan lo mismo al mismo tiempo.

## Cómo funciona

- **Icecast**: el servidor que entrega el stream de audio a los oyentes.
- **Liquidsoap**: el auto DJ. Lee los MP3 de la carpeta `music/`, los mezcla en orden aleatorio con fundido de 3 segundos y se reinicia solo si falla.
- **Caddy**: pone HTTPS delante del stream. Es necesario porque la página de GitHub Pages es https y los navegadores bloquean streams http.
- **index.html**: la página de los oyentes. Solo tiene que reproducir el stream.

## Lo que necesitas

1. Un servidor (VPS) con Linux, por ejemplo Ubuntu, con al menos 1 GB de RAM. Un plan básico basta.
2. Un dominio apuntando a la IP del servidor, por ejemplo `radio.tudominio.com` (registro DNS tipo A).
3. Docker y Docker Compose instalados en el servidor.
4. Tus canciones en MP3.

## Puesta en marcha

```bash
# 1. Copia esta carpeta al servidor y entra en ella
cd auto-dj-radio

# 2. Crea tu archivo de contraseñas y cámbialas
cp .env.example .env
nano .env

# 3. Cambia el dominio en Caddyfile y en docker-compose.yml (ICECAST_HOSTNAME)
nano Caddyfile

# 4. Sube tus canciones a la carpeta music/ (por SFTP, SCP o similar)

# 5. Arranca todo
docker compose up -d

# 6. Revisa que esté sonando
docker compose logs -f liquidsoap
```

Luego abre `https://radio.tudominio.com/stream` en el navegador: debe empezar a sonar.

## Publicar la página

En `index.html` cambia las dos líneas de `STREAM_URL` y `STATUS_URL` por tu dominio. Después sube el archivo a tu repositorio de GitHub Pages, como antes.

## Agregar o quitar canciones

Copia o borra MP3 en `music/`. El auto DJ detecta los cambios solo, sin reiniciar nada.

## Problemas comunes

- **La canción de "Ahora suena" no aparece:** Icecast puede bloquear la lectura desde otro dominio. Agrega una cabecera CORS en la configuración de Icecast, o deja el reproductor funcionando aunque ese texto no cambie.
- **El log dice que no hay canciones:** la carpeta `music/` está vacía o los archivos no son MP3. Mientras tanto, el stream transmite silencio.
- **Error al arrancar Liquidsoap:** la sintaxis de Liquidsoap cambia entre versiones. El archivo está escrito para la 2.2. Si tu versión de la imagen Docker es distinta, revisa la documentación de esa versión.

## Importante

- Transmitir música comercial en público, aunque sea gratis para el oyente, puede requerir licencia de derechos de autor en República Dominicana (por ejemplo, con las entidades de gestión colectiva). Confirma tu situación antes de salir al aire.
- Esta versión no tiene panel de administración. Las canciones se gestionan copiando archivos a `music/`. Los anuncios y promociones están escritos directamente en `index.html`.
- Un VPS pequeño aguanta decenas de oyentes sin problemas. Si la radio crece mucho, el ancho de banda será lo primero que se necesite ampliar.
