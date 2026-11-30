#!/usr/bin/env bash
# rollback-select.sh — 交互式选择可回滚 release 并触发 rollback workflow
#
# 从生产主机实时读取 ~/lioncare/releases/ 中有效的快照（site/ + admin/ 均存在），
# 关联 GitHub Release 标签与 commit 说明，生成可读列表：
#   - 已安装 fzf 时用 fzf 做模糊搜索选择
#   - 未安装 fzf 时用内置关键词过滤菜单（输入关键词过滤 / 序号选择 / 可直接粘贴 release id）
# 选中后调用 gh workflow run 触发 rollback，并默认跟踪运行到结束。
#
# 可用环境变量：
#   SSH_HOST / SSH_USER / SSH_PORT（必填，不提供任何默认值，避免仓库出现生产主机信息）
#   REPO / WORKFLOW / REF / SSH_KEY_PATH / DEPLOY_PATH / REPO_DIR（有默认值）
#
# 用法：
#   SSH_HOST=<host> SSH_USER=<user> SSH_PORT=<port> bash scripts/ci/rollback-select.sh
#   SSH_HOST=<host> SSH_USER=<user> SSH_PORT=<port> bash scripts/ci/rollback-select.sh --list
#   SSH_HOST=<host> SSH_USER=<user> SSH_PORT=<port> bash scripts/ci/rollback-select.sh --yes
#   SSH_HOST=<host> SSH_USER=<user> SSH_PORT=<port> bash scripts/ci/rollback-select.sh --no-watch
set -euo pipefail

REPO="${REPO:-dragonnie/lioncare}"
WORKFLOW="${WORKFLOW:-ci.yml}"
REF="${REF:-release}"
SSH_HOST="${SSH_HOST:-}"
SSH_USER="${SSH_USER:-}"
SSH_PORT="${SSH_PORT:-}"
SSH_KEY_PATH="${SSH_KEY_PATH:-$HOME/.ssh/lioncare_ci}"
DEPLOY_PATH="${DEPLOY_PATH:-~/lioncare}"
REPO_DIR="${REPO_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)}"

LIST_ONLY=0
YES=0
WATCH=1
DRY_RUN=0

usage() {
  cat <<'USAGE'
用法: rollback-select.sh [--list] [--yes] [--no-watch] [--help]

  --list       只列出当前可回滚 release，不触发 workflow
  --yes        跳过交互确认（仍需要先选择目标）
  --no-watch   触发后不自动 gh run watch
  --dry-run    只做选择与校验，不触发 workflow
  --help       显示本帮助

搜索方式：有 fzf 时用 fzf；否则输入关键词过滤，输入序号选择，
也可直接粘贴完整 release id。输入 q 退出。
USAGE
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --list) LIST_ONLY=1; shift ;;
    --yes|-y) YES=1; shift ;;
    --no-watch) WATCH=0; shift ;;
    --dry-run) DRY_RUN=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) printf '未知参数: %s（用 --help 查看用法）\n' "$1" >&2; exit 2 ;;
  esac
done

die() { printf '\033[1;31mFAIL: %s\033[0m\n' "$*" >&2; exit 1; }
info() { printf '\033[1;36m==> %s\033[0m\n' "$*" >&2; }

command -v gh >/dev/null 2>&1 || die '需要 gh CLI'
command -v ssh >/dev/null 2>&1 || die '需要 ssh'
[[ -n "$SSH_HOST" ]] || die '缺少环境变量 SSH_HOST（生产主机地址由使用方注入，仓库不保存默认值）'
[[ -n "$SSH_USER" ]] || die '缺少环境变量 SSH_USER（SSH 用户名由使用方注入，仓库不保存默认值）'
if [[ -z "$SSH_PORT" ]]; then
  die '缺少环境变量 SSH_PORT（例如标准 SSH 端口可显式设置 SSH_PORT=22；仓库不保存默认值）'
fi
[[ -f "$SSH_KEY_PATH" ]] || die "找不到 SSH 私钥: $SSH_KEY_PATH"
[[ "$SSH_PORT" =~ ^[0-9]+$ ]] || die "SSH_PORT 非法: $SSH_PORT"

SSH_OPTS=(
  -i "$SSH_KEY_PATH"
  -p "$SSH_PORT"
  -o BatchMode=yes
  -o IdentitiesOnly=yes
  -o ConnectTimeout=12
  -o StrictHostKeyChecking=yes
)
REMOTE="${SSH_USER}@${SSH_HOST}"

info "读取远端可回滚快照（${REMOTE}:${DEPLOY_PATH}）"
printf -v BASE_ENV 'BASE=%q' "$DEPLOY_PATH"
RAW="$(ssh "${SSH_OPTS[@]}" "$REMOTE" "env $BASE_ENV bash -s" <<'REMOTE_SCRIPT' 2>/dev/null
set -euo pipefail
BASE="${BASE/#\~/$HOME}"
[[ -d "$BASE/releases" ]] || { echo "远端不存在: $BASE/releases" >&2; exit 1; }
CURRENT="$(head -n1 "$BASE/.ci-current" 2>/dev/null || true)"
for d in "$BASE"/releases/*/; do
  [[ -d "${d}site" && -d "${d}admin" ]] || continue
  id="$(basename "${d%/}")"
  ts="$(stat -c %Y "${d%/}" 2>/dev/null || stat -f %m "${d%/}" 2>/dev/null || printf 0)"
  flag=0
  [[ "$id" == "$CURRENT" ]] && flag=1
  printf '%s\t%s\t%s\n' "$id" "$ts" "$flag"
done | sort -t $'\t' -k2,2nr
REMOTE_SCRIPT
)" || die '读取远端快照失败（检查 SSH 密钥 / 网络 / DEPLOY_PATH）'

IDS=()
TS=()
CUR=()
while IFS=$'\t' read -r id ts flag; do
  [[ -n "$id" ]] || continue
  IDS+=("$id")
  TS+=("$ts")
  CUR+=("$flag")
done <<< "$RAW"
(( ${#IDS[@]} > 0 )) || die '远端没有有效的可回滚快照'

# GitHub Release 标签 -> commit 的映射（用于把裸 SHA 显示成可读标签）
TAG_LINES="$(gh api "repos/$REPO/releases?per_page=100" \
  --jq '.[] | [.tag_name, (.target_commitish // "")] | @tsv' 2>/dev/null || true)"

LABELS=()
for i in "${!IDS[@]}"; do
  id="${IDS[$i]}"
  sha="${id%-*}"
  tag="$(awk -F '\t' -v s="$sha" '$2 == s { print $1; exit }' <<< "$TAG_LINES")"
  subject="$(git -C "$REPO_DIR" show -s --format='%h %s' "$sha" 2>/dev/null || printf '%s' "${sha:0:7}")"
  shown_date="$(date -r "${TS[$i]}" '+%m-%d %H:%M' 2>/dev/null || date -d "@${TS[$i]}" '+%m-%d %H:%M' 2>/dev/null || printf '?')"
  mark=''
  [[ "${CUR[$i]}" == '1' ]] && mark=' [当前线上]'
  LABELS+=("$(printf '%-18s │ %-7s │ %-11s │ %s%s' "${tag:-<无 Release>}" "${sha:0:7}" "$shown_date" "$subject" "$mark")")
done

if (( LIST_ONLY )); then
  printf '\n当前可回滚 release（列表中的 id 可直接填入 rollback 的 release 参数）：\n'
  for i in "${!IDS[@]}"; do
    printf '%2d) %s\n  -> %s\n' "$((i + 1))" "${LABELS[$i]}" "${IDS[$i]}"
  done
  exit 0
fi

SELECTED=''
if command -v fzf >/dev/null 2>&1; then
  PAIRS=()
  for i in "${!IDS[@]}"; do
    PAIRS+=("${IDS[$i]}"$'\t'"${LABELS[$i]}")
  done
  line="$(printf '%s\n' "${PAIRS[@]}" | fzf \
    --prompt='回滚目标 > ' --height=40% --reverse \
    --delimiter=$'\t' --with-nth=2..)" || exit 0
  SELECTED="${line%%$'\t'*}"
else
  filter=''
  while true; do
    printf '\n=== 可回滚 release（关键词过滤 / 序号选择 / 粘贴完整 id / q 退出）===\n'
    n=0
    VISIBLE=()
    for i in "${!IDS[@]}"; do
      if [[ -n "$filter" ]]; then
        if ! printf '%s\n' "${LABELS[$i]}" "${IDS[$i]}" | grep -qiF -- "$filter"; then
          continue
        fi
      fi
      n=$((n + 1))
      VISIBLE[$n]="${IDS[$i]}"
      printf '%2d) %s\n' "$n" "${LABELS[$i]}"
    done
    (( n > 0 )) || { printf '没有匹配项，换个关键词。\n'; read -r -p '> ' filter; continue; }

    read -r -p "过滤/序号/id (当前过滤: ${filter:-无}) > " ans
    [[ "$ans" == 'q' || "$ans" == 'Q' ]] && exit 0
    if [[ "$ans" =~ ^[0-9]+$ ]] && (( ans >= 1 && ans <= n )); then
      SELECTED="${VISIBLE[$ans]}"
      break
    fi
    found=0
    for id in "${IDS[@]}"; do
      [[ "$id" == "$ans" ]] && { SELECTED="$id"; found=1; break; }
    done
    (( found )) && break
    filter="$ans"
  done
fi

[[ -n "$SELECTED" ]] || die '未选择目标'
for i in "${!IDS[@]}"; do
  [[ "${IDS[$i]}" == "$SELECTED" ]] && { CHOSEN_LABEL="${LABELS[$i]}"; CHOSEN_IS_CURRENT="${CUR[$i]}"; break; }
done
printf '\n选中: %s\n  id: %s\n' "$CHOSEN_LABEL" "$SELECTED"
[[ "$CHOSEN_IS_CURRENT" == '1' ]] && printf '注意: 这是当前线上版本，回滚到它没有实际效果。\n'

if (( DRY_RUN )); then
  printf '[dry-run] 已选中 %s，未触发任何 workflow。\n' "$SELECTED"
  exit 0
fi

if (( ! YES )); then
  read -r -p '确认触发 rollback? [y/N] ' confirm
  [[ "$confirm" == 'y' || "$confirm" == 'Y' ]] || { printf '已取消。\n'; exit 0; }
fi

info "触发 rollback workflow"
BEFORE="$(gh run list -R "$REPO" -b "$REF" -L 1 --json databaseId --jq '.[0].databaseId' 2>/dev/null || true)"
gh workflow run "$WORKFLOW" -R "$REPO" --ref "$REF" \
  -f target=rollback -f release="$SELECTED"

if (( WATCH )); then
  AFTER="$BEFORE"
  for _ in 1 2 3 4 5 6 7 8 9 10; do
    AFTER="$(gh run list -R "$REPO" -b "$REF" -L 1 --json databaseId --jq '.[0].databaseId' 2>/dev/null || true)"
    [[ "$AFTER" != "$BEFORE" ]] && break
    sleep 2
  done
  [[ -n "$AFTER" ]] || die '未能获取 workflow run id'
  printf '运行地址: https://github.com/%s/actions/runs/%s\n' "$REPO" "$AFTER"
  gh run watch "$AFTER" -R "$REPO" --exit-status --interval 15
else
  printf '已触发；可用 gh run list -R %s -b %s -L 1 查看。\n' "$REPO" "$REF"
fi
