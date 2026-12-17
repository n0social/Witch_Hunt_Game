#!/usr/bin/env bash
# Build Devvit UI lab static site and sync only dist-ui-lab to the droplet.
# Does not restart witch-hunt Node, rebuild the web client, or touch match traffic.
# Requires the same deploy SSH env vars as push-production.sh.

set -euo pipefail

WORKSPACE_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$WORKSPACE_DIR"

UI_LAB_BASE="${UI_LAB_BASE:-/devvit-ui-lab}"
PUBLIC_URL="${WITCH_HUNT_PUBLIC_URL:-https://witchhunt.duckdns.org}"

# pragma: allowlist secret
for v in WITCH_HUNT_DEPLOY_HOST WITCH_HUNT_DEPLOY_USER WITCH_HUNT_DEPLOY_SSH_PRIVATE_KEY; do
  if [[ -z "${!v:-}" ]]; then
    echo "Missing env: $v" >&2
    exit 1
  fi
done

echo "Building UI lab (base=${UI_LAB_BASE}) …"
(
  cd packages/devvit-app
  UI_LAB_BASE="$UI_LAB_BASE" npm run ui:build
)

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
REMOTE_DIR="/opt/witch-hunt/packages/devvit-app/dist-ui-lab"

echo "Uploading dist-ui-lab to ${SSH_LOGIN}@${HOST}:${REMOTE_DIR} …"
ssh "${SSH_OPTS[@]}" "${SSH_LOGIN}@${HOST}" "mkdir -p ${REMOTE_DIR}"
tar czf - -C "$WORKSPACE_DIR/packages/devvit-app" dist-ui-lab \
  | ssh "${SSH_OPTS[@]}" "${SSH_LOGIN}@${HOST}" "tar xzf - -C /opt/witch-hunt/packages/devvit-app"

echo "Ensuring Caddy serves ${UI_LAB_BASE} …"
ssh "${SSH_OPTS[@]}" "${SSH_LOGIN}@${HOST}" sudo bash -s <<'REMOTE'
set -euo pipefail
CADDY_FILE=""
for f in /etc/caddy/Caddyfile /etc/Caddy/Caddyfile; do
  if [[ -f "$f" ]]; then CADDY_FILE="$f"; break; fi
done
if [[ -z "$CADDY_FILE" ]]; then
  echo "No Caddyfile — UI lab files are on disk; add a file_server route manually." >&2
  exit 0
fi
MARK="handle /devvit-ui-lab"
if grep -q "$MARK" "$CADDY_FILE"; then
  echo "Caddy already has $MARK"
else
  python3 - "$CADDY_FILE" <<'PY'
import sys
path = sys.argv[1]
block = (
    "\thandle /devvit-ui-lab* {\n"
    "\t\troot * /opt/witch-hunt/packages/devvit-app/dist-ui-lab # pragma: allowlist secret\n"
    "\t\ttry_files {path} /ui-lab.html\n"
    "\t\tfile_server\n"
    "\t}\n\n"
)
text = open(path, encoding="utf-8").read()
needle = "\thandle /api* {"
if needle not in text:
    print("Could not find handle /api* — add devvit-ui-lab route by hand", file=sys.stderr)
    sys.exit(1)
text = text.replace(needle, block + needle, 1)
open(path, "w", encoding="utf-8").write(text)
print(f"Patched {path}")
PY
fi
if command -v caddy >/dev/null; then
  caddy validate --config "$CADDY_FILE"
fi
if systemctl is-active --quiet caddy 2>/dev/null; then
  systemctl reload caddy
fi
REMOTE

rm -f "$KEYFILE"

LAB_PATH="${UI_LAB_BASE%/}/ui-lab.html"
echo "Checking ${PUBLIC_URL}${LAB_PATH} …"
sleep 2
if curl -fsS --max-time 25 "${PUBLIC_URL}${LAB_PATH}" | head -c 80; then
  echo ""
  echo "UI lab OK — open ${PUBLIC_URL}${LAB_PATH}"
else
  echo "WARN: HTTPS check failed; files are on the droplet under ${REMOTE_DIR}"
fi
echo "Done (witch-hunt.service was not restarted)."