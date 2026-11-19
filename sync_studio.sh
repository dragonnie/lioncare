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
[[ "$code" == "200" ]] || { echo "public check failed" >&2; exit 1; }

# 表单冒烟检查:确保线上真的在跑最新构建 ——
# 1) 询价表单成功/重复提示的 toast 样式已在页内;2) 表单脚本提交到 /app/api/lead(而非 /api/lead)。
# 加随机 query 绕过 CF 对 HTML 的 5 分钟缓存,否则刚部署完会读到旧页面。
page=$(curl -s -m 20 "https://<REDACTED_BACKEND>/zh/pricing/?deploy=$(date +%s)")
grep -q 'inquiry-toast-layer' <<<"$page" || {
  echo "public check failed: toast 样式缺失(pricing 页未包含 inquiry-toast 样式)" >&2
  exit 1
}
entry=$(grep -o '/_astro/index\.astro_astro_type_script_index_0_lang\.[A-Za-z0-9_-]*\.js' <<<"$page" | head -1)
[[ -n "$entry" ]] || { echo "public check failed: 询价表单入口脚本缺失" >&2; exit 1; }
bundle=$(curl -s -m 20 "https://<REDACTED_BACKEND>$entry")
inq=$(grep -o '\./inquiry\.[A-Za-z0-9_-]*\.js' <<<"$bundle" | head -1 | sed 's|^\./|/_astro/|')
[[ -n "$inq" ]] || { echo "public check failed: 询价表单逻辑未被打包" >&2; exit 1; }
curl -s -m 20 "https://<REDACTED_BACKEND>$inq" | grep -q '"/app/api/lead"' || {
  echo "public check failed: 表单提交路径不是 /app/api/lead(线上构建过期?)" >&2
  exit 1
}
[[ "$(curl -s -o /dev/null -w '%{http_code}' -m 20 https://<REDACTED_BACKEND>/app/api/health)" == "200" ]] || {
  echo "public check failed: 业务系统 /app/api/health 不可用" >&2
  exit 1
}
echo "表单冒烟检查: toast 样式 + 提交路径 + API 均正常"
