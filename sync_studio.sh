#!/usr/bin/env bash
# sync_studio.sh — build LionCare and sync dist/ to the studio host
# Usage: ./sync_studio.sh [--no-build]
# Note: only dist/ is deployed to the remote host (static site files);
# git metadata, node_modules, and other repo-internal files are never synced.
set -euo pipefail

REMOTE="<REDACTED_USER>@<REDACTED_HOST>"
SSH_PORT=<REDACTED_PORT>
SSH_KEY="$HOME/.ssh/id_ed25519"
REMOTE_DIR="~/lioncare/dist"
LOCAL_DIST="$(cd "$(dirname "$0")" && pwd)/dist"

SSH_OPTS=(-i "$SSH_KEY" -p "$SSH_PORT" -o ConnectTimeout=10 -o StrictHostKeyChecking=accept-new)
SSH_CMD=(ssh "${SSH_OPTS[@]}" "$REMOTE")
RSYNC_RSH="ssh -i $SSH_KEY -p $SSH_PORT -o ConnectTimeout=10"

if [[ "${1:-}" != "--no-build" ]]; then
  echo "==> Building site"
  (cd "$(dirname "$0")" && npm run build)
fi

if [[ ! -d "$LOCAL_DIST" ]]; then
  echo "error: dist/ not found — run without --no-build first" >&2
  exit 1
fi

echo "==> Ensuring remote dir"
"${SSH_CMD[@]}" "mkdir -p $REMOTE_DIR"

echo "==> Rsync dist/ -> $REMOTE:$REMOTE_DIR"
rsync -az --delete -e "$RSYNC_RSH" "$LOCAL_DIST"/ "$REMOTE:$REMOTE_DIR"/

echo "==> Verifying"
code=$("${SSH_CMD[@]}" "curl -s -o /dev/null -w '%{http_code}' -m 5 http://127.0.0.1:37161/zh/")
echo "local static server on remote: $code"
if [[ "$code" != "200" ]]; then
  echo "remote static server not responding — start it with:" >&2
  echo "  nohup setsid ~/lioncare/run-static.sh >/dev/null 2>&1 &" >&2
  exit 1
fi
code=$(curl -s -o /dev/null -w '%{http_code}' -m 20 https://<REDACTED_BACKEND>/zh/)
echo "https://<REDACTED_BACKEND>/zh/: $code"
[[ "$code" == "200" ]] && echo "OK" || { echo "public check failed" >&2; exit 1; }
