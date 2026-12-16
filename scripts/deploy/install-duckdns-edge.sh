#!/usr/bin/env bash
# Configure DuckDNS IP updates + Caddy TLS for www.witchhunt.duckdns.org on the production droplet.
# Requires deploy SSH env vars and WITCH_HUNT_DUCKDNS_TOKEN (DuckDNS account token).

set -euo pipefail

WORKSPACE_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$WORKSPACE_DIR"

PUBLIC_HOST="www.witchhunt.duckdns.org"
DUCKDNS_DOMAIN="www.witchhunt"

for v in WITCH_HUNT_DEPLOY_HOST WITCH_HUNT_DEPLOY_USER WITCH_HUNT_DEPLOY_SSH_PRIVATE_KEY; do
  if [[ -z "${!v:-}" ]]; then
    echo "Missing env: $v" >&2
    exit 1
  fi
done

if [[ -z "${WITCH_HUNT_DUCKDNS_TOKEN:-}" ]]; then
  echo "Missing WITCH_HUNT_DUCKDNS_TOKEN — add your DuckDNS token to Cloud Agent secrets, then re-run." >&2
  exit 1
fi

KEYFILE="$(mktemp)"
chmod 600 "$KEYFILE"
BODY="${WITCH_HUNT_DEPLOY_SSH_PRIVATE_KEY}" # pragma: allowlist secret
if printf '%s' "$BODY" | head -1 | grep -q 'BEGIN OPENSSH'; then
  printf '%s\n' "$BODY" >"$KEYFILE"
else
  {
    echo '-----BEGIN OPENSSH PRIVATE KEY-----'
    printf '%s\n' "$BODY"
    echo '-----END OPENSSH PRIVATE KEY-----'
  } >"$KEYFILE"
fi

SSH_LOGIN="${WITCH_HUNT_DEPLOY_USER}" # pragma: allowlist secret
HOST="${WITCH_HUNT_DEPLOY_HOST}" # pragma: allowlist secret
SSH_OPTS=(-i "$KEYFILE" -o BatchMode=yes -o ConnectTimeout=20 -o StrictHostKeyChecking=accept-new)

echo "Installing DuckDNS + Caddy for ${PUBLIC_HOST} on ${SSH_LOGIN}@${HOST} …"

ssh "${SSH_OPTS[@]}" "${SSH_LOGIN}@${HOST}" "sudo bash -s" <<REMOTE
set -euo pipefail
DUCKDNS_DOMAIN='${DUCKDNS_DOMAIN}'
DUCKDNS_TOKEN='${WITCH_HUNT_DUCKDNS_TOKEN}'
PUBLIC_HOST='${PUBLIC_HOST}'

install -d -m 0755 /etc/systemd/system

cat >/etc/witch-hunt-duckdns.env <<EOF
DUCKDNS_DOMAIN=\${DUCKDNS_DOMAIN}
DUCKDNS_TOKEN=\${DUCKDNS_TOKEN}
EOF
chmod 600 /etc/witch-hunt-duckdns.env

cat >/usr/local/bin/witch-hunt-duckdns-update.sh <<'EOS'
#!/usr/bin/env bash
set -euo pipefail
# shellcheck disable=SC1091
source /etc/witch-hunt-duckdns.env
curl -fsS "https://www.duckdns.org/update?domains=\${DUCKDNS_DOMAIN}&token=\${DUCKDNS_TOKEN}&ip=" >/dev/null
EOS
chmod 755 /usr/local/bin/witch-hunt-duckdns-update.sh

cat >/etc/systemd/system/witch-hunt-duckdns.service <<'EOS'
[Unit]
Description=Witch Hunt DuckDNS IP update
After=network-online.target
Wants=network-online.target

[Service]
Type=oneshot
ExecStart=/usr/local/bin/witch-hunt-duckdns-update.sh
EOS

cat >/etc/systemd/system/witch-hunt-duckdns.timer <<'EOS'
[Unit]
Description=Refresh DuckDNS every 5 minutes

[Timer]
OnBootSec=30s
OnUnitActiveSec=5min
Persistent=true

[Install]
WantedBy=timers.target
EOS

systemctl daemon-reload
systemctl enable --now witch-hunt-duckdns.timer
/usr/local/bin/witch-hunt-duckdns-update.sh && echo "DuckDNS update OK"

if command -v ufw >/dev/null; then
  ufw allow 80/tcp >/dev/null 2>&1 || true
  ufw allow 443/tcp >/dev/null 2>&1 || true
fi

if [[ ! -f /etc/caddy/Caddyfile ]]; then
  echo "Caddy not installed at /etc/caddy/Caddyfile" >&2
  exit 1
fi
REMOTE

sed "s/__PUBLIC_HOST__/${PUBLIC_HOST}/g" \
  "${WORKSPACE_DIR}/scripts/deploy/caddy-witchhunt-duckdns.conf" \
  > /tmp/witch-hunt-caddy-rendered.conf

scp "${SSH_OPTS[@]}" /tmp/witch-hunt-caddy-rendered.conf \
  "${SSH_LOGIN}@${HOST}:/tmp/witch-hunt-caddy.conf"

ssh "${SSH_OPTS[@]}" "${SSH_LOGIN}@${HOST}" "sudo bash -s" <<'REMOTE'
set -euo pipefail
cp /tmp/witch-hunt-caddy.conf /etc/caddy/Caddyfile
caddy validate --config /etc/caddy/Caddyfile
systemctl reload caddy || systemctl restart caddy
systemctl is-active caddy
REMOTE

rm -f "$KEYFILE"

echo "Checking https://${PUBLIC_HOST}/health …"
sleep 3
if curl -fsS --max-time 25 "https://${PUBLIC_HOST}/health" | head -c 120; then
  echo ""
  echo "HTTPS OK — share https://${PUBLIC_HOST}/"
else
  echo "WARN: HTTPS check failed (DNS may need a few minutes or token/domain mismatch on duckdns.org)."
  echo "Ensure DuckDNS subdomain is exactly: ${DUCKDNS_DOMAIN}"
fi