#!/usr/bin/env bash
# Sync repo with prebuilt dist/ from this machine; restart app without npm run build on droplet.
# Use after `npm run build` at the top of the git clone. Short outage (~seconds), not full server compile.

set -euo pipefail

WORKSPACE_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$WORKSPACE_DIR"

for v in WITCH_HUNT_DEPLOY_HOST WITCH_HUNT_DEPLOY_USER WITCH_HUNT_DEPLOY_SSH_PRIVATE_KEY; do
  if [[ -z "${!v:-}" ]]; then
    echo "Missing env: $v" >&2
    exit 1
  fi
done

for d in packages/shared/dist packages/server/dist packages/client/dist; do
  if [[ ! -d "$d" ]]; then
    echo "Missing $d — run: npm run build" >&2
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
SSH_OPTS=(-i "$KEYFILE" -o BatchMode=yes -o ConnectTimeout=30 -o StrictHostKeyChecking=accept-new)

echo "Syncing prebuilt tree to ${SSH_LOGIN}@${HOST}:/opt/witch-hunt …"
tar czf - \
  --exclude=node_modules \
  --exclude=.git \
  --exclude=packages/devvit-app/dist \
  --exclude=packages/devvit-app/dist-ui-lab \
  . | ssh "${SSH_OPTS[@]}" "${SSH_LOGIN}@${HOST}" 'tar xzf - -C /opt/witch-hunt'

echo "Restarting witch-hunt …"
ssh "${SSH_OPTS[@]}" "${SSH_LOGIN}@${HOST}" bash -s <<'REMOTE'
set -euo pipefail
cd /opt/witch-hunt
if ! id witch-hunt &>/dev/null; then
  useradd --system --home /opt/witch-hunt --shell /usr/sbin/nologin witch-hunt
fi
chown -R witch-hunt:witch-hunt /opt/witch-hunt
systemctl restart witch-hunt
sleep 2
curl -sf http://127.0.0.1:8787/health
REMOTE

PUBLIC="${WITCH_HUNT_PUBLIC_URL:-https://witchhuntonline.duckdns.org}"
echo "Public check …"
curl -fsS --max-time 25 "${PUBLIC}/health" | head -c 100
echo ""
rm -f "$KEYFILE"
echo "Prebuilt deploy OK (no on-droplet npm build)."