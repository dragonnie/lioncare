#!/usr/bin/env bash
# deploy-production.sh — GitHub Actions 用的 CI 安全部署脚本（生产 SSH 主机）
#
# 设计原则：
#  1. 绝不重置数据库：apps/server/data、config.json 永不从 CI 覆盖。
#  2. 静态产物按 release 目录存放，dist / admin-dist 用符号链接原子切换，可回滚。
#  3. server 源码落在稳定目录（避免 import.meta.url 解析到 release 导致数据目录漂移）。
#  4. 部署后做远端本地健康检查；公网检查由 verify-live.mjs 另做。
#
# 环境变量：
#   SSH_HOST / SSH_USER / SSH_PORT / SSH_KEY（必填）
#   SSH_KNOWN_HOSTS（可选，优先使用；否则 ssh-keyscan）
#   DEPLOY_PATH（默认 ~/lioncare）  PUBLIC_URL（仅记录用）
#   SITE_DIST / ADMIN_DIST（默认 dist / apps/admin/dist）
#   RELEASE_ID（默认 $GITHUB_SHA-$GITHUB_RUN_NUMBER）
#   ROLLBACK_TO（设置时只回滚到指定 release，不上传新产物）
set -euo pipefail

log() { printf '\033[1;36m==> %s\033[0m\n' "$*" >&2; }
ok()  { printf '\033[1;32m    OK: %s\033[0m\n' "$*" >&2; }
die() { printf '\033[1;31m    FAIL: %s\033[0m\n' "$*" >&2; exit 1; }

[[ -n "${SSH_HOST:-}" ]] || die '缺少环境变量 SSH_HOST（在 GitHub Secrets 中配置）'
[[ -n "${SSH_USER:-}" ]] || die '缺少环境变量 SSH_USER（在 GitHub Secrets 中配置）'
[[ -n "${SSH_PORT:-}" ]] || die '缺少环境变量 SSH_PORT（在 GitHub Secrets 中配置）'
[[ -n "${SSH_KEY:-}" ]] || die '缺少环境变量 SSH_KEY（在 GitHub Secrets 中配置）'

SSH_PORT="$SSH_PORT"
DEPLOY_PATH="${DEPLOY_PATH:-~/lioncare}"
# 注意：~ 必须由远端按远端 HOME 展开；在 runner 本地展开会错误变成 /home/runner/lioncare
SITE_DIST="${SITE_DIST:-dist}"
ADMIN_DIST="${ADMIN_DIST:-apps/admin/dist}"
REMOTE="${SSH_USER}@${SSH_HOST}"
ROLLBACK_TO="${ROLLBACK_TO:-}"

[[ "$DEPLOY_PATH" =~ ^[A-Za-z0-9_~./-]+$ ]] || die "DEPLOY_PATH 含不允许的字符：$DEPLOY_PATH"
[[ "$SSH_PORT" =~ ^[0-9]+$ ]] || die "SSH_PORT 非法：$SSH_PORT"
if [[ -n "$ROLLBACK_TO" && ! "$ROLLBACK_TO" =~ ^[A-Za-z0-9._-]+$ ]]; then
  die "ROLLBACK_TO 非法：$ROLLBACK_TO"
fi

RAW_ID="${RELEASE_ID:-${GITHUB_SHA:-local}-${GITHUB_RUN_NUMBER:-0}}"
RELEASE_ID="$(printf '%s' "$RAW_ID" | tr -c 'A-Za-z0-9._-' '-' | cut -c1-64)"
[[ -n "$RELEASE_ID" && "$RELEASE_ID" != '.' && "$RELEASE_ID" != '..' ]] || die "RELEASE_ID 非法"

if [[ -z "$ROLLBACK_TO" ]]; then
  [[ -d "$SITE_DIST" ]] || die "找不到站点构建产物：$SITE_DIST"
  [[ -f "$SITE_DIST/index.html" ]] || die "$SITE_DIST 缺少 index.html"
  [[ -d "$ADMIN_DIST" ]] || die "找不到 admin 构建产物：$ADMIN_DIST"
  [[ -f "$ADMIN_DIST/index.html" ]] || die "$ADMIN_DIST 缺少 index.html"
fi

TMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/lioncare-ci.XXXXXX")"
trap 'rm -rf "$TMP_DIR"' EXIT
KEY_FILE="$TMP_DIR/id_ed25519"
KNOWN_HOSTS="$TMP_DIR/known_hosts"
umask 077
printf '%s\n' "$SSH_KEY" > "$KEY_FILE"
chmod 600 "$KEY_FILE"

if [[ -n "${SSH_KNOWN_HOSTS:-}" ]]; then
  printf '%s\n' "$SSH_KNOWN_HOSTS" > "$KNOWN_HOSTS"
else
  log "首次连接：ssh-keyscan 生成 known_hosts（建议在 Secrets 中配置 SSH_KNOWN_HOSTS）"
  ssh-keyscan -T 15 -p "$SSH_PORT" "$SSH_HOST" > "$KNOWN_HOSTS" 2>/dev/null || die "ssh-keyscan 失败"
fi
[[ -s "$KNOWN_HOSTS" ]] || die "known_hosts 为空"

SSH_OPTS=(
  -i "$KEY_FILE"
  -p "$SSH_PORT"
  -o BatchMode=yes
  -o IdentitiesOnly=yes
  -o ConnectTimeout=15
  -o StrictHostKeyChecking=yes
  -o UserKnownHostsFile="$KNOWN_HOSTS"
)
printf -v RSYNC_RSH 'ssh -i %q -p %s -o BatchMode=yes -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile=%q' \
  "$KEY_FILE" "$SSH_PORT" "$KNOWN_HOSTS"

log "连接 $REMOTE"
ssh "${SSH_OPTS[@]}" "$REMOTE" 'echo "SSH OK: $(whoami)@$(hostname)"' >&2

# 把 ~/path 交给远端 shell 按远端 HOME 展开，得到绝对部署路径。
printf -v BASE_ENV 'DEPLOY_PATH=%q' "$DEPLOY_PATH"
REMOTE_BASE="$(ssh "${SSH_OPTS[@]}" "$REMOTE" \
  "env $BASE_ENV bash -c 'printf \"%s\" \"\${DEPLOY_PATH/#\\~/\$HOME}\"'")"
[[ "$REMOTE_BASE" == /* ]] || die "远端部署路径非法：$REMOTE_BASE"
log "远端部署目录：$REMOTE_BASE"

printf -v REMOTE_VARS 'BASE=%q RELEASE_ID=%q ROLLBACK_TO=%q' "$REMOTE_BASE" "$RELEASE_ID" "$ROLLBACK_TO"

if [[ -z "$ROLLBACK_TO" ]]; then
  log "准备 release 目录"
  ssh "${SSH_OPTS[@]}" "$REMOTE" \
    "mkdir -p '$REMOTE_BASE/releases/$RELEASE_ID/site' '$REMOTE_BASE/releases/$RELEASE_ID/admin' '$REMOTE_BASE/releases/$RELEASE_ID/server'"

  log "上传 release $RELEASE_ID（server 源码 / 官网 dist / admin dist）"
  rsync -az --delete -e "$RSYNC_RSH" \
    "$SITE_DIST/" "$REMOTE:$REMOTE_BASE/releases/$RELEASE_ID/site/"
  rsync -az --delete -e "$RSYNC_RSH" \
    "$ADMIN_DIST/" "$REMOTE:$REMOTE_BASE/releases/$RELEASE_ID/admin/"
  rsync -az --delete \
    --exclude 'node_modules/' --exclude 'data/' --exclude 'config.json' --exclude '*.db*' \
    -e "$RSYNC_RSH" \
    "apps/server/" "$REMOTE:$REMOTE_BASE/releases/$RELEASE_ID/server/"
fi

if [[ -n "$ROLLBACK_TO" ]]; then
  log "远端：回滚到 $ROLLBACK_TO 并重启服务"
else
  log "远端：切换到 $RELEASE_ID 并重启服务"
fi
ssh "${SSH_OPTS[@]}" "$REMOTE" "env $REMOTE_VARS bash -s" <<'REMOTE_SCRIPT'
set -euo pipefail
BASE="${BASE/#\~/$HOME}"
# 回滚时必须以 ROLLBACK_TO 为目标快照；RELEASE_ID 只是当前 run 的默认 id，
# 在回滚 run 里它指向尚未存在的目录，会导致检查/软链切到错误位置。
ID="${ROLLBACK_TO:-$RELEASE_ID}"
rel="$BASE/releases/$ID"
server="$BASE/apps/server"

case "$ID" in ''|.|..|*/*) echo "非法 release id: $ID" >&2; exit 1;; esac
if [[ -n "$ROLLBACK_TO" && ( ! -d "$rel/site" || ! -d "$rel/admin" ) ]]; then
  echo "回滚目标不完整或不存在: $rel" >&2; exit 1
fi
if [[ -z "$ROLLBACK_TO" && ( ! -d "$rel/site" || ! -d "$rel/admin" || ! -d "$rel/server" ) ]]; then
  echo "release 不完整: $rel" >&2; exit 1
fi

mkdir -p "$server" "$BASE/apps/data/uploads"

# 首次部署创建 config.json:auth.secret 在远端用 Node crypto 随机生成 64 位 hex,
# 文件权限 600,密钥从不回显、从不进入 shell 变量;已存在时原样保留(含 auth.secret)。
export SERVER_CONFIG="$server/config.json"
if [[ ! -f "$server/config.json" ]]; then
  node -e '
const fs = require("fs");
const crypto = require("crypto");
const cfg = {
  port: 3000,
  host: "0.0.0.0",
  auth: { secret: crypto.randomBytes(32).toString("hex"), tokenTtlDays: 7 },
  wecom: { enabled: false, mode: "dev", corpId: "", agentId: "", secret: "" },
  paths: { adminDist: "../admin-dist", dataDir: "data", siteDist: "../../dist" },
};
fs.writeFileSync(process.env.SERVER_CONFIG, JSON.stringify(cfg, null, 2) + "\n", { mode: 0o600 });
'
  chmod 600 "$server/config.json"
  echo "已创建 config.json（auth.secret 已随机生成，文件权限 600，不回显）"
fi

# 只规范路径，保留 auth.secret 与其他业务配置。
node -e '
const fs = require("fs");
const p = process.env.SERVER_CONFIG;
const c = JSON.parse(fs.readFileSync(p, "utf8"));
c.paths = { ...(c.paths || {}), siteDist: "../../dist", adminDist: "../admin-dist", dataDir: "data" };
fs.writeFileSync(p, JSON.stringify(c, null, 2) + "\n");
'

# 稳定目录中的 server 代码按 release 更新；data/config 原样保留。
rsync -az --delete \
  --exclude 'config.json' --exclude 'data/' --exclude '*.db*' \
  "$rel/server/" "$server/"

switch_link() {
  local target="$1" link="$2" tmp="${2}.ci-tmp.$$"
  if [[ -e "$link" && ! -L "$link" ]]; then
    mv "$link" "${link}.pre-ci.$(date +%Y%m%d%H%M%S)"
  fi
  ln -sfn "$target" "$tmp"
  mv -Tf "$tmp" "$link"
}
switch_link "$rel/site" "$BASE/dist"
switch_link "$rel/admin" "$BASE/apps/admin-dist"

printf '%s\n' "$ID" > "$BASE/.ci-current"
date -u '+%Y-%m-%dT%H:%M:%SZ' >> "$BASE/.ci-current"

PORT="$(node -e 'const c=JSON.parse(require("fs").readFileSync(process.env.SERVER_CONFIG,"utf8"));process.stdout.write(String(c.port||3000))')"

if pm2 describe lioncare-app >/dev/null 2>&1; then
  pm2 restart lioncare-app --update-env >/dev/null
  echo "pm2 lioncare-app 已重启"
else
  pm2 start "$server/server.js" --name lioncare-app >/dev/null
  echo "pm2 lioncare-app 已启动"
fi
pm2 save >/dev/null 2>&1 || true
sleep 1

for spec in "/app/api/health:200" "/api/health:404" "/en/:200" "/app/:200"; do
  path="${spec%:*}"
  want="${spec##*:}"
  got="$(curl -s -o /dev/null -w '%{http_code}' -m 8 "http://127.0.0.1:${PORT}${path}" || true)"
  echo "  ${path} -> ${got} (期望 ${want})"
  [[ "$got" == "$want" ]] || { echo "远端健康检查失败" >&2; exit 1; }
done

if [[ -z "$ROLLBACK_TO" ]]; then
  cd "$BASE/releases"
  keep=6
  for d in $(ls -1dt */ 2>/dev/null | tail -n +$((keep + 1))); do
    d="${d%/}"
    [[ "$d" == "$ID" ]] && continue
    [[ "$(readlink "$BASE/dist" || true)" == "$BASE/releases/$d/site" ]] && continue
    [[ "$(readlink "$BASE/apps/admin-dist" || true)" == "$BASE/releases/$d/admin" ]] && continue
    echo "清理旧 release: $d"
    rm -rf -- "$BASE/releases/$d"
  done
fi
echo "远端部署完成: $BASE/releases/$ID"
REMOTE_SCRIPT

if [[ -n "$ROLLBACK_TO" ]]; then
  ok "已回滚到 release $ROLLBACK_TO"
else
  ok "已部署 release $RELEASE_ID"
fi
