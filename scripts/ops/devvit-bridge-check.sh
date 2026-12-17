#!/usr/bin/env bash
# Read-only Devvit → website bridge check for cron/monitoring.
# Do NOT post to /api/chat/universal — player global chat is public.
set -euo pipefail

ORIGIN="${WITCH_HUNT_WEB_ORIGIN:-https://witchhunt.duckdns.org}"
ORIGIN="${ORIGIN%/}"

curl -sfS --max-time 15 "${ORIGIN}/health" >/dev/null
curl -sfS --max-time 15 "${ORIGIN}/api/chat/universal" | head -c 4096 >/dev/null
echo "devvit-bridge-check: OK (${ORIGIN})"