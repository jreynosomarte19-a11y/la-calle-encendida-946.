#!/usr/bin/env bash
set -euo pipefail
apt-get update
DEBIAN_FRONTEND=noninteractive apt-get install -y icecast2 ffmpeg nginx certbot python3-certbot-nginx
sed -i 's/^ENABLE=.*/ENABLE=true/' /etc/default/icecast2 || true
id radio &>/dev/null || useradd --system --home /srv/radio --shell /usr/sbin/nologin radio
mkdir -p /srv/radio/musica /opt/radio /etc/radio
chown -R radio:radio /srv/radio
SRC_PASS=$(openssl rand -hex 16); RELAY_PASS=$(openssl rand -hex 16); ADMIN_PASS=$(openssl rand -hex 16)
cp icecast.xml /etc/icecast2/icecast.xml
sed -i "s/CAMBIAR_SOURCE_PASSWORD/$SRC_PASS/; s/CAMBIAR_RELAY_PASSWORD/$RELAY_PASS/; s/CAMBIAR_ADMIN_PASSWORD/$ADMIN_PASS/" /etc/icecast2/icecast.xml
chown root:icecast /etc/icecast2/icecast.xml 2>/dev/null || true
cp stream.sh /opt/radio/stream.sh && chmod 755 /opt/radio/stream.sh
printf 'ICECAST_SOURCE_PASSWORD=%s\n' "$SRC_PASS" > /etc/radio/radio.env
chown root:radio /etc/radio/radio.env; chmod 640 /etc/radio/radio.env
cp subida.py /opt/radio/subida.py && chmod 755 /opt/radio/subida.py
cp radio-stream.service radio-upload.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now icecast2 radio-stream radio-upload
cp nginx-radio.conf /etc/nginx/sites-available/radio
ln -sf /etc/nginx/sites-available/radio /etc/nginx/sites-enabled/radio
nginx -t && systemctl reload nginx
echo "Icecast admin password: $ADMIN_PASS"
echo "Configura DNS y HTTPS: certbot --nginx -d radio.TU-DOMINIO.com"
