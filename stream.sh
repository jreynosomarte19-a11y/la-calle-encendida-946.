#!/usr/bin/env bash
set -euo pipefail
source /etc/radio/radio.env
while true; do
 mapfile -d '' tracks < <(find /srv/radio/musica -maxdepth 1 -type f -iname '*.mp3' -print0 | sort -z)
 if [ ${#tracks[@]} -eq 0 ]; then sleep 10; continue; fi
 for track in "${tracks[@]}"; do
  [ -f "$track" ] || continue
  ffmpeg -nostdin -hide_banner -loglevel warning -re -i "$track" -vn -codec:a libmp3lame -b:a 128k -content_type audio/mpeg -f mp3 "icecast://source:${ICECAST_SOURCE_PASSWORD}@127.0.0.1:8000/calle.mp3" || sleep 2
 done
done
