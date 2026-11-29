# GitHub Actions CI/CD 配置表（唯一目标：<REDACTED_HOST>）

本文件是 LionCare GitHub Actions 的完整配置索引。CI 只负责把 `release` 分支发布到生产 IP 主机 `<REDACTED_HOST>`，不处理 Cloudflare、其它 SSH 主机、143 开发机或任何 wrangler/Pages 部署。

## 1. 基本约束

| 配置项 | 值 | 说明 |
|---|---|---|
| 仓库 | `dragonnie/lioncare` | 不迁移账户 |
| 默认分支 | `main` | 只验证 |
| 自动部署分支 | `release` | 推送即部署 |
| 唯一部署目标 | `<REDACTED_HOST>:<REDACTED_PORT>` | SSH，用户 `<REDACTED_USER>` |
| 线上域名 | `https://www.bwell.com.sg` | 仅用于公网校验 |
| Canary 页面 | `https://www.bwell.com.sg/ci-test/` | 长期保留，展示构建 SHA |
| 远端部署根目录 | `~/lioncare` | 由远端 shell 展开为 `<REDACTED_PATH>/lioncare` |
| 主机保护 | `PROD_SSH_HOST=<REDACTED_HOST>` | 部署/回滚前断言 `SSH_HOST`，不匹配直接失败 |
| 明确不支持 | Cloudflare Worker / Pages / 其它 SSH 主机 / 143 开发机 / wrangler | CI 中无对应 job、input、Secret 或 Variable |

## 2. 分支与触发矩阵

| 触发 | 条件 | 执行的 job | 部署 | 创建 Release |
|---|---|---|---|---|
| `pull_request` | 任意分支 | `verify` | 否 | 否 |
| `push` | `main` | `verify` | 否 | 否 |
| `push` | `release` | `verify → deploy-production → smoke-production → release` | 是 | 是 |
| `workflow_dispatch` | `target=verify` | `verify` | 否 | 否 |
| `workflow_dispatch` | `target=production` | `verify → deploy-production → smoke-production → release` | 是 | 是 |
| `workflow_dispatch` | `target=rollback` | `rollback → 公网校验` | 是（回滚） | 否 |

并发组：`lioncare-ci-${{ github.ref }}`，`cancel-in-progress: false`，避免部署中途被取消。

## 3. `workflow_dispatch` 输入

| 输入 | 类型 | 选项 / 默认值 | 必填 | 说明 |
|---|---|---|---|---|
| `target` | choice | `verify`（默认）、`production`、`rollback` | 是 | 已移除 `cloudflare` 选项 |
| `release` | string | 空 | 仅 `target=rollback` 时必填 | 目标 release id，来自 `~/lioncare/.ci-current`、部署日志，或用 `npm run rollback:select` 搜索选择 |

`release` 不能做成动态可搜索下拉：GitHub 的 `workflow_dispatch` 只支持静态 `choice` 选项，而「Use workflow from」那种带搜索的分支/标签选择器是绑定 `GITHUB_REF` 的专用控件，数据源硬编码为仓库 refs，且选中后会改变 workflow 代码来源（可能跑回旧版回滚脚本）。因此改用本地选择器脚本读取远端真实快照。

最终决定：不再改造 `workflow_dispatch` 的可读性下拉；`release` 保持 `string` 输入，回滚候选统一通过 `npm run rollback:select` 在本地获取。脚本直接读取远端 `~/lioncare/releases/`，输出带 Release 标签、commit 说明、当前线上标记的完整 release id，不依赖 GitHub UI 的静态选项。

## 4. GitHub Secrets

设置位置：GitHub 仓库 → Settings → Secrets and variables → Actions → Secrets。

| Secret | 当前值 / 内容 | 使用位置 | 必填 | 说明 |
|---|---|---|---|---|
| `SSH_HOST` | `<REDACTED_HOST>` | `deploy-production`、`rollback` 主机校验与连接 | 是 | 必须等于 `PROD_SSH_HOST`，否则 job 失败 |
| `SSH_USER` | `<REDACTED_USER>` | SSH 连接 | 是 | 生产主机部署用户 |
| `SSH_PORT` | `<REDACTED_PORT>` | SSH / rsync | 是 | 非标准 SSH 端口 |
| `SSH_KEY` | 专用 ed25519 私钥全文 | `deploy-production.sh` | 是 | 本地对应 `<REDACTED_KEYPATH>`；公钥已加入远端 `authorized_keys` |
| `SSH_KNOWN_HOSTS` | `ssh-keyscan -p <REDACTED_PORT> <REDACTED_HOST>` 输出 | 严格主机密钥校验 | 是 | 不填会退化为 TOFU，当前已配置 |
| `DEPLOY_PATH` | 未设置 | 远端部署目录 | 否 | 脚本默认 `~/lioncare`，远端展开为 `<REDACTED_PATH>/lioncare` |
| `CLOUDFLARE_API_TOKEN` | 不使用 | — | 否 | 已从 CI 移除，不再读取 |
| `CLOUDFLARE_ACCOUNT_ID` | 不使用 | — | 否 | 已从 CI 移除，不再读取 |

Secret 写入后不可读回，只能覆盖或删除。私钥不要打印到日志、不要写入 artifact、不要拼进 URL/文件名。

## 5. GitHub Variables

设置位置：Settings → Secrets and variables → Actions → Variables。

| Variable | 当前值 | 使用位置 | 说明 |
|---|---|---|---|
| `PUBLIC_URL` | `https://www.bwell.com.sg` | 线上 HTTP / 浏览器校验、Release notes | 非敏感 |
| `CF_SITE_URL` | 已删除 | — | CF lane 已移除 |
| `SSH_HOST` / `SSH_USER` / `SSH_PORT` / `DEPLOY_PATH` | 未设置 | 可选 fallback | 当前由 Secrets 提供；如设置非敏感连接信息，Secret 优先 |
| `CI_AUTODEPLOY` | 不使用 | — | `release` 推送即部署，不需要该开关 |

## 6. 工作流常量与构建注入

| 常量 / 环境变量 | 值 | 作用域 | 用途 |
|---|---|---|---|
| `NODE_VERSION` | `22` | workflow 全局 | Node 版本 |
| `PROD_SSH_HOST` | `<REDACTED_HOST>` | workflow 全局 | 部署目标白名单 |
| `PUBLIC_BUILD_ID` | `${{ github.sha }}` | verify 构建步骤 | 写入 `/ci-test/` 页面 |
| `PUBLIC_BUILD_RUN` | `${{ github.run_number }}` | verify 构建步骤 | 写入 `/ci-test/` 页面 |
| `PUBLIC_BUILD_REF` | `${{ github.ref_name }}` | verify 构建步骤 | 写入 `/ci-test/` 页面 |
| `PUBLIC_BUILD_TIME` | `${{ github.event.head_commit.timestamp }}` | verify 构建步骤 | 写入 `/ci-test/` 页面 |
| `EXPECT_BUILD_ID` | `${{ github.sha }}` | 线上校验 | 断言线上 SHA 与本次 commit 一致 |
| `EXPECT_APP` | `1` | 线上校验 | 校验 `/app/`；CF 的 `0` 分支不再由 CI 使用 |

## 7. Job / 脚本映射

| Job | `needs` | 超时 | 主要脚本 / action | 目标 |
|---|---|---|---|---|
| `verify` | — | 30 min | `npx astro check`、两个 `npm run build`、`verify-build.mjs`、`api-smoke.mjs`、`browser-smoke.mjs` | GitHub runner |
| `deploy-production` | `verify` | 20 min | `scripts/ci/deploy-production.sh` | `<REDACTED_HOST>` |
| `smoke-production` | `deploy-production` | 20 min | `verify-live.mjs`、`verify-live-browser.mjs` | `PUBLIC_URL` |
| `release` | `smoke-production` | 10 min | `gh release create` + tar 两个 dist | GitHub Releases |
| `rollback` | — | 20 min | `scripts/ci/deploy-production.sh`（`ROLLBACK_TO`） | `<REDACTED_HOST>` |
| ~~`deploy-cloudflare`~~ | 已移除 | — | ~~`cloudflare/wrangler-action@v3`~~ | 不再存在 |

## 8. 部署脚本入参

脚本：`scripts/ci/deploy-production.sh`。

| 环境变量 | 来源 | 说明 |
|---|---|---|
| `SSH_HOST` / `SSH_USER` / `SSH_PORT` | workflow Secrets | 连接生产 IP 主机 |
| `SSH_KEY` | Secret | 临时写入 `mktemp` 文件，权限 600，退出时清理 |
| `SSH_KNOWN_HOSTS` | Secret | 严格主机密钥校验 |
| `DEPLOY_PATH` | Secret/Variable，可空 | 默认远端 `~/lioncare` |
| `SITE_DIST` / `ADMIN_DIST` | 脚本默认 | `dist`、`apps/admin/dist` |
| `RELEASE_ID` | 默认 `${GITHUB_SHA}-${GITHUB_RUN_NUMBER}` | 远端 release 目录名，截断到 64 字符 |
| `ROLLBACK_TO` | `inputs.release` | 非空时只回滚，不上传新产物 |
| `PUBLIC_URL` | Variable | 仅记录在运行环境，部署脚本不依赖它做远端变更 |

## 9. 生产主机目录契约

| 远端路径 | 角色 | CI 行为 |
|---|---|---|
| `~/lioncare/dist` | 官网静态站软链 | 原子切到 `releases/<id>/site` |
| `~/lioncare/apps/admin-dist` | admin SPA 软链 | 原子切到 `releases/<id>/admin` |
| `~/lioncare/apps/server/` | server 稳定源码目录 | rsync 更新源码，保留 `config.json` / `data/` / `*.db*` |
| `~/lioncare/apps/server/data/` | SQLite 数据库 | 永不覆盖 |
| `~/lioncare/apps/server/config.json` | 运行配置，含 `auth.secret` | 首次不存在才创建；之后只规范 paths |
| `~/lioncare/releases/<id>/{site,admin,server}` | 每次发布快照 | 保留最近 6 个 |
| `~/lioncare/.ci-current` | 当前 release id + UTC 时间 | 回滚 id 来源 |

部署后远端本机检查：`/app/api/health` 200、`/api/health` 404、`/en/` 200、`/app/` 200。

## 10. Release 配置

| 项 | 值 |
|---|---|
| 触发 | `release` 推送成功部署 + 冒烟，或 `target=production` 手动成功 |
| Tag | `vYYYY.MM.DD.<run_number>`，冲突时追加 `-<run_attempt>` |
| 标题 | `LionCare <tag> (<short-sha>)` |
| 资产 | `lioncare-site-<sha>.tar.gz`、`lioncare-admin-<sha>.tar.gz` |
| 权限 | job 级 `contents: write`，其余 job `contents: read` |
| 门禁 | 构建、静态契约、API 冒烟、浏览器冒烟、SSH 部署、HTTP + 真实浏览器公网校验全部通过 |

## 11. 验证配置

| 检查 | 配置 |
|---|---|
| 静态路由 | zh/en 共 13 条 + `/ci-test/` = 14 条 |
| 视口 | 320 / 390 / 768 / 1440 |
| API | health、lead 201/409/400、鉴权 401、企微 403、seed 登录 |
| 线上页面 | 全部路由、`/app/`、API、询价 bundle、`/ci-test/` SHA、CI SVG |
| 线上浏览器 | 真实 Chromium，`/ci-test/` 390/1440 + `/zh/`、`/en/`、`/zh/pricing/`、`/app/` |
| 截图 artifact | `.ci-artifacts/screenshots/`、`.ci-artifacts/live/` |
| 缓存绕过 | 线上 URL 追加 `?ci=<timestamp>` |

## 12. 常用维护命令

```bash
# 查看当前配置
gh secret list -R dragonnie/lioncare
gh variable list -R dragonnie/lioncare
gh run list -R dragonnie/lioncare -b release -L 5

# 轮换部署密钥
ssh-keygen -t ed25519 -C lioncare-gha -f <REDACTED_KEYPATH> -N ''
gh secret set SSH_KEY -R dragonnie/lioncare < <REDACTED_KEYPATH>

# 更新主机指纹
ssh-keyscan -p <REDACTED_PORT> <REDACTED_HOST> > /tmp/lioncare-known-hosts
gh secret set SSH_KNOWN_HOSTS -R dragonnie/lioncare < /tmp/lioncare-known-hosts

# 手动触发验证 / 生产 / 回滚
gh workflow run ci.yml -R dragonnie/lioncare -f target=verify
gh workflow run ci.yml -R dragonnie/lioncare -f target=production
gh workflow run ci.yml -R dragonnie/lioncare -f target=rollback -f release=<release-id>

# 交互式回滚选择器（实时读取远端有效快照，带搜索）
npm run rollback:select                 # 选择 + 确认 + 触发 + 跟踪
npm run rollback:select -- --list       # 只列出候选，不触发
npm run rollback:select -- --dry-run    # 验证选择逻辑，不触发
```

`scripts/ci/rollback-select.sh` 读取 `~/lioncare/releases/` 中 `site/` 与 `admin/` 齐全的快照，关联 GitHub Release 标签和 commit 说明，标出当前线上版本。有 `fzf` 时用 `fzf` 模糊搜索；没有时用内置关键词过滤菜单（输入关键词过滤、序号选择，或直接粘贴完整 release id）。默认使用本地 `<REDACTED_KEYPATH>`，可用 `SSH_KEY_PATH` / `SSH_HOST` / `SSH_USER` / `SSH_PORT` / `DEPLOY_PATH` 覆盖。

## 13. 已移除 / 明确不在 CI 内

| 项目 | 状态 |
|---|---|
| `workflow_dispatch` 的 `cloudflare` 选项 | 已移除 |
| `deploy-cloudflare` job | 已移除 |
| `cloudflare/wrangler-action@v3` | 已移除 |
| `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` | 不再读取；未配置 |
| `CF_SITE_URL` Variable | 已从 GitHub 删除 |
| `EXPECT_APP=0` 的 CF 校验分支 | 脚本参数仍保留供本地/特殊用途使用，CI 不再使用 |
| 其它 SSH 主机 / 143 开发机 | 无 job、无 Secret 入口；`PROD_SSH_HOST` 断言阻止 |

## 14. 发布与回滚历史（当前线上状态）

| 项 | 值 |
|---|---|
| 当前 Commit | `34d5afc9787899c737262dc27fe82c7819585cfa` |
| 当前远端 release | `34d5afc9787899c737262dc27fe82c7819585cfa-12` |
| 当前 GitHub Release | `v2026.11.29.12` |
| 当前生效来源 | 发布 workflow `https://github.com/dragonnie/lioncare/actions/runs/46249731347` |
| 可回滚快照 1 | `68411b4fd8cb67e2dd5847c3e814a1e2c045e08c-7`（GitHub Release `v2026.11.29.7`） |
| 可回滚快照 2 | `3e4b1e2fba81f0ee9a01cf6c6e955ed58d3f45cc-4`（GitHub Release `v2026.11.29.4`） |
| 线上验证 | 公网 HTTP + 真实 Chromium 均通过，`/ci-test/` SHA 与当前 commit 一致 |
| 数据保护 | `apps/server/data/lioncare.db` 与 `config.json`（含 `auth.secret`）未变，`pm2 lioncare-app` online |

`rollback` 使用的 `release` 参数是这里的「远端 release」目录名，不是 GitHub Release tag。

回滚脚本修复记录：早期版本在回滚 run 中误用当前 run 的默认 `RELEASE_ID` 作为目标，导致报错「回滚目标不完整或不存在: …/<当前 run id>」。现已在 `scripts/ci/deploy-production.sh` 的远端脚本中改为 `ID="${ROLLBACK_TO:-$RELEASE_ID}"`，并修正了重复打印 release id 的日志。首次回滚失败 run：`https://github.com/dragonnie/lioncare/actions/runs/46221886056`（未改动线上任何文件）。

## 15. 分支保护与 PR 规则

| 规则 | 实现方式 | 当前状态 |
|---|---|---|
| 不可直接提交到 `main` / `release` | 分支保护：Require a pull request before merging + 至少 1 个 approval；普通协作者无法直推 | **待启用**：当前私有仓库在免费方案下 API 返回 403，需升级 GitHub Pro 或将仓库公开 |
| 审批人必须非提交者 | GitHub 原生禁止作者审批自己的 PR；再启用 `require_last_push_approval`，要求最后一次提交由他人批准 | 待分支保护启用后配置 |
| 冲突提示与阻断 | GitHub PR 页面原生检测并展示冲突，冲突时 Merge 按钮不可用；head/base 变化后自动重新计算 | 原生支持，无需额外 workflow |
| 仓库所有者/管理者可强制跳过 | 分支保护 `enforce_admins: false`，管理员可使用 “Merge without waiting for requirements to be met”；冲突仍由 GitHub 阻断 | 待分支保护启用后配置 |
| `main` 只接受来自 `release` 的 PR | `.github/workflows/pr-source-guard.yml` 作为 `main` 的必需 status check，校验 head ref 必须是 `release` 且来源仓库必须是本仓库 | workflow 已提供；启用分支保护并加入 required checks 后才会强制 |
| PR 合并触发全流程 | `ci.yml` 的 `pull_request` 只跑验证；合并进 `release` 产生 `push`，自动执行部署 → 公网冒烟 → GitHub Release；合并进 `main` 只跑验证 | 已支持 |
| 回滚不受 PR 影响 | `rollback` job 仅在 `workflow_dispatch` 且 `target=rollback` 时运行 | 已支持 |
| PR 合并时 skip ci 开关 | GitHub 没有原生按钮/选项；只能在合并提交信息中写入 `[skip ci]` | 无法做成选项，见下文说明 |

启用分支保护后，建议的 required status checks：

- `main`：`完整验证（构建 / 静态契约 / API / 浏览器）`、`校验 main 的 PR 来源`
- `release`：`完整验证（构建 / 静态契约 / API / 浏览器）`（部署与 Release 在合并后的 `push` 中运行，不放在 PR 检查里）

PR 事件实测：`pull_request` 到 `release` 时只运行 verify job（示例 run `https://github.com/dragonnie/lioncare/actions/runs/46255618851`），部署、线上冒烟、Release 与回滚 job 均跳过；合并进 `release` 后由 `push` 事件触发完整链路。

分支保护前置条件：GitHub 免费方案的私有仓库不支持分支保护 / rulesets。保持私有需升级 GitHub Pro；若改为公开仓库也可启用。启用后可在仓库 Settings → Branches 添加规则，或用 REST API `PUT /repos/{owner}/{repo}/branches/{branch}/protection`。启用前请确认没有自动化再向这两个分支直接推送；当前本地回滚选择器只读取远端快照，不写仓库。

针对 `main` 与 `release` 建议的分支保护参数（API 字段）：

```text
required_pull_request_reviews.required_approving_review_count = 1
required_pull_request_reviews.require_last_push_approval      = true
required_pull_request_reviews.dismiss_stale_reviews           = true
enforce_admins                                                = false   # 管理员可强制跳过
required_status_checks.strict                                  = true
required_status_checks.contexts                                = 见上方分分支列表
allow_force_pushes                                             = false
allow_deletions                                                = false
```

`enforce_admins: false` 的效果是：普通协作者必须满足 PR + 非本人审批 + 必需检查才能合并；仓库所有者/管理员仍可用 “Merge without waiting for requirements to be met” 绕过检查直接合并。GitHub 仍会阻止有冲突的 PR 合并，不管是否管理员。

关于 skip ci：GitHub 只识别提交信息中的 `[skip ci]` / `[ci skip]`。它同时作用于 `push` 和 `pull_request` 事件，因此**不要让 PR 内的功能提交带 `[skip ci]`**，否则必需 status check 会被跳过，受保护分支将无法合并。只在最终合并提交的标题或正文里加入即可；PR 合并时可以手工在合并框的提交信息里加入，或用 CLI：

```bash
gh pr merge <PR> -R dragonnie/lioncare --squash --subject 'chore: sync release to main [skip ci]'
```

不存在「合并时勾选跳过 CI」的原生开关，也没有可用的 PR input/选项 API；用 label 触发自动改写合并信息在 GitHub 合并发生前无法生效，因此不能做成可靠开关。
