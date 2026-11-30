#!/usr/bin/env bash
# sync_studio.sh — build LionCare and sync dist/ to the studio host
# Usage:
#   SSH_HOST=... SSH_USER=... SSH_PORT=... SSH_KEY=... REMOTE_DIR=... \
#   PUBLIC_URL=... ./sync_studio.sh [--no-build]
# Note: only dist/ is deployed to the remote host (static site files);
# git metadata, node_modules, and other repo-internal files are never synced.
#
# SECURITY: there are NO built-in defaults for host, user, port, key or
# remote directory. Every value must be supplied locally by the operator
# from their own secure store. Nothing here is ever committed.
set -euo pipefail

: "${SSH_HOST:?SSH_HOST is required (set locally from your secure store; no default)}"
: "${SSH_USER:?SSH_USER is required (set locally from your secure store; no default)}"
: "${SSH_PORT:?SSH_PORT is required (set locally from your secure store; no default)}"
: "${SSH_KEY:?SSH_KEY is required (path to your local private key; no default)}"
: "${REMOTE_DIR:?REMOTE_DIR is required (remote directory for dist/; no default)}"
: "${PUBLIC_URL:?PUBLIC_URL is required (public site origin, e.g. https://<your-site>)}"

REMOTE="$SSH_USER@$SSH_HOST"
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

echo "==> Rsync dist/ -> remote:$REMOTE_DIR"
rsync -az --delete -e "$RSYNC_RSH" "$LOCAL_DIST"/ "$REMOTE:$REMOTE_DIR"/

echo "==> Verifying"
code=$("${SSH_CMD[@]}" "curl -s -o /dev/null -w '%{http_code}' -m 5 http://127.0.0.1:37161/zh/")
echo "local static server on remote: $code"
if [[ "$code" != "200" ]]; then
  echo "remote static server not responding — start it on the remote host" >&2
  exit 1
fi
code=$(curl -s -o /dev/null -w '%{http_code}' -m 20 "$PUBLIC_URL/zh/")
echo "$PUBLIC_URL/zh/: $code"
[[ "$code" == "200" ]] || { echo "public check failed" >&2; exit 1; }

# 表单冒烟检查:确保线上真的在跑最新构建 ——
# 1) 询价表单成功/重复提示的 toast 样式已在页内;2) 表单脚本提交到 /app/api/lead(而非 /api/lead)。
# 加随机 query 绕过 CDN 对 HTML 的缓存,否则刚部署完会读到旧页面。
page=$(curl -s -m 20 "$PUBLIC_URL/zh/pricing/?deploy=$(date +%s)")
grep -q 'inquiry-toast-layer' <<<"$page" || {
  echo "public check failed: toast 样式缺失(pricing 页未包含 inquiry-toast 样式)" >&2
  exit 1
}
entry=$(grep -o '/_astro/index\.astro_astro_type_script_index_0_lang\.[A-Za-z0-9_-]*\.js' <<<"$page" | head -1)
[[ -n "$entry" ]] || { echo "public check failed: 询价表单入口脚本缺失" >&2; exit 1; }
bundle=$(curl -s -m 20 "$PUBLIC_URL$entry")
inq=$(grep -o '\./inquiry\.[A-Za-z0-9_-]*\.js' <<<"$bundle" | head -1 | sed 's|^\./|/_astro/|')
[[ -n "$inq" ]] || { echo "public check failed: 询价表单逻辑未被打包" >&2; exit 1; }
curl -s -m 20 "$PUBLIC_URL$inq" | grep -q '"/app/api/lead"' || {
  echo "public check failed: 表单提交路径不是 /app/api/lead(线上构建过期?)" >&2
  exit 1
}
[[ "$(curl -s -o /dev/null -w '%{http_code}' -m 20 "$PUBLIC_URL/app/api/health")" == "200" ]] || {
  echo "public check failed: 业务系统 /app/api/health 不可用" >&2
  exit 1
}
echo "表单冒烟检查: toast 样式 + 提交路径 + API 均正常"
