#!/usr/bin/env liquidsoap
# Auto DJ de La Calle Encendida 94.6
# Reproduce sin parar las canciones de /music en orden aleatorio, con fundido entre pistas.

settings.log.stdout.set(true)

# Lista de reproducción: lee la carpeta /music y se actualiza sola cuando agregas o quitas MP3
music = playlist(id="musica", mode="randomize", reload_mode="watch", "/music")

# Si la carpeta está vacía o falla un archivo, transmite silencio en vez de cortarse
radio = mksafe(music)

# Fundido de 3 segundos entre canciones
radio = crossfade(duration=3., radio)

output.icecast(
  %mp3(bitrate=128, samplerate=44100, stereo=true),
  host="icecast",
  port=8000,
  password=environment.get(variable="ICECAST_SOURCE_PASSWORD", default="cambia-esta-clave"),
  mount="/stream",
  name="La Calle Encendida 94.6",
  description="Auto DJ 24 horas",
  genre="Urbano",
  radio
)
