#!/usr/bin/env bash
# Render Caddy for canonical + optional legacy DuckDNS hostnames and reload TLS.
# Does not restart witch-hunt Node.

set -euo pipefail

WORKSPACE_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$WORKSPACE_DIR"

CANONICAL_HOST="${WITCH_HUNT_PUBLIC_HOST:-witchhuntonline.duckdns.org}"
LEGACY_HOST="${WITCH_HUNT_LEGACY_HOST:-witchhunt.duckdns.org}"
DUCKDNS_DOMAINS="${WITCH_HUNT_DUCKDNS_DOMAINS:-witchhuntonline,witchhunt}"

# pragma: allowlist secret
for v in WITCH_HUNT_DEPLOY_HOST WITCH_HUNT_DEPLOY_USER WITCH_HUNT_DEPLOY_SSH_PRIVATE_KEY; do
  if [[ -z "${!v:-}" ]]; then
    echo "Missing env: $v" >&2
    exit 1
  fi
done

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

HOST="${WITCH_HUNT_DEPLOY_HOST}" # pragma: allowlist secret
SSH_LOGIN="${WITCH_HUNT_DEPLOY_USER}" # pragma: allowlist secret
SSH_OPTS=(-i "$KEYFILE" -o BatchMode=yes -o ConnectTimeout=20 -o StrictHostKeyChecking=accept-new)

echo "Caddy: canonical=${CANONICAL_HOST} legacy_redirect=${LEGACY_HOST}"

if [[ -n "${WITCH_HUNT_DUCKDNS_TOKEN:-}" ]]; then
  echo "Updating DuckDNS cron for domains: ${DUCKDNS_DOMAINS}"
  ssh "${SSH_OPTS[@]}" "${SSH_LOGIN}@${HOST}" bash -s <<REMOTE
set -euo pipefail
DUCKDNS_DOMAINS='${DUCKDNS_DOMAINS}'
DUCKDNS_TOKEN='${WITCH_HUNT_DUCKDNS_TOKEN}'
mkdir -p "\${HOME}/duckdns"
cat >"\${HOME}/duckdns/duck.sh" <<EOS
#!/bin/bash
echo url="https://www.duckdns.org/update?domains=\${DUCKDNS_DOMAINS}&token=\${DUCKDNS_TOKEN}&ip=" | curl -k -o ~/duckdns/duck.log -K -
EOS
chmod 700 "\${HOME}/duckdns/duck.sh"
CRON_LINE='*/5 * * * * ~/duckdns/duck.sh >/dev/null 2>&1'
( crontab -l 2>/dev/null | grep -v 'duckdns/duck.sh' || true; echo "\${CRON_LINE}" ) | crontab -
"\${HOME}/duckdns/duck.sh"
grep -q OK "\${HOME}/duckdns/duck.log" && echo "DuckDNS OK" || (cat "\${HOME}/duckdns/duck.log"; exit 1)
REMOTE
else
  echo "WARN: no WITCH_HUNT_DUCKDNS_TOKEN — skip DuckDNS cron update"
fi

sed -e "s/__CANONICAL_HOST__/${CANONICAL_HOST}/g" -e "s/__LEGACY_HOST__/${LEGACY_HOST}/g" \
  "${WORKSPACE_DIR}/scripts/deploy/caddy-witchhunt-duckdns.conf" \
  > /tmp/witch-hunt-caddy-rendered.conf

scp "${SSH_OPTS[@]}" /tmp/witch-hunt-caddy-rendered.conf \
  "${SSH_LOGIN}@${HOST}:/tmp/witch-hunt-caddy.conf"

ssh "${SSH_OPTS[@]}" "${SSH_LOGIN}@${HOST}" sudo bash -s <<'REMOTE'
set -euo pipefail
cp /tmp/witch-hunt-caddy.conf /etc/caddy/Caddyfile
caddy validate --config /etc/caddy/Caddyfile
systemctl reload caddy || systemctl restart caddy
systemctl is-active caddy
REMOTE

if ssh "${SSH_OPTS[@]}" "${SSH_LOGIN}@${HOST}" "test -f /etc/witch-hunt.env"; then
  ssh "${SSH_OPTS[@]}" "${SSH_LOGIN}@${HOST}" sudo bash -s <<REMOTE
set -euo pipefail
ENV=/etc/witch-hunt.env
if grep -q '^WITCH_HUNT_WEB_ORIGIN=' "\$ENV"; then
  sed -i 's|^WITCH_HUNT_WEB_ORIGIN=.*|WITCH_HUNT_WEB_ORIGIN=https://${CANONICAL_HOST}|' "\$ENV"
else
  echo "WITCH_HUNT_WEB_ORIGIN=https://${CANONICAL_HOST}" >>"\$ENV"
fi
systemctl restart witch-hunt
REMOTE
  echo "Updated WITCH_HUNT_WEB_ORIGIN and restarted witch-hunt"
else
  echo "No /etc/witch-hunt.env — skip WITCH_HUNT_WEB_ORIGIN"
fi

rm -f "$KEYFILE"

sleep 4
echo "HTTPS checks …"
curl -fsS --max-time 25 "https://${CANONICAL_HOST}/health" | head -c 80 && echo ""
curl -fsSI --max-time 25 "https://${LEGACY_HOST}/" | head -5 || true
echo "Canonical: https://${CANONICAL_HOST}/"