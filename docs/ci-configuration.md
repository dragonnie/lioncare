# GitHub Actions CI 配置表（脱敏版）

本文件是 LionCare GitHub Actions 的配置索引，只描述结构与规则：**不包含任何主机地址、账号、端口、部署路径或密钥值**。部署连接信息全部保存在 GitHub Secrets 中，任何文档、脚本、提交里都不得写出其取值。

## 1. 基本约束

| 配置项 | 值 | 说明 |
|---|---|---|
| 仓库 | 公开仓库（本仓库） | 代码、提交历史与 Actions 日志可被公开访问；GitHub Secrets 保持机密 |
| 默认分支 | `main` | 只验证，不部署 |
| 自动部署分支 | `release` | 推送即部署（唯一自动部署分支） |
| 线上地址 | Variable `PUBLIC_URL` | 仅用于公网校验与 Release notes |
| Canary 页面 | `${PUBLIC_URL}/ci-test/` | 长期保留，展示构建 SHA |
| 部署目标白名单 | Secret `PROD_SSH_HOST` | 部署/回滚前断言 `SSH_HOST` 必须等于该 Secret，不匹配直接失败 |
| 明确不支持 | Cloudflare Worker / Pages / 其它 SSH 主机 / wrangler | CI 中无对应 job、input、Secret 或 Variable |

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
| `target` | choice | `verify`（默认）、`production`、`rollback` | 是 | 无 `cloudflare` 选项 |
| `release` | string | 空 | 仅 `target=rollback` 时必填 | 远端快照 id，形如 `<40-char SHA>-<run>`，见第 12 节 |

`release` 保持 `string` 输入：GitHub 的 `workflow_dispatch` 只支持静态 `choice` 选项，无法动态列出远端快照；带搜索的 ref 选择器会改变 workflow 代码来源。回滚候选统一通过本地 `npm run rollback:select` 获取（见第 12 节）。

## 4. GitHub Secrets

设置位置：GitHub 仓库 → Settings → Secrets and variables → Actions → Secrets。
**以下 Secret 只记录名称与用途，取值一律不写入本文件、不写入任何脚本、不打印到日志、不进入 artifact。**

| Secret | 用途 | 必填 | 说明 |
|---|---|---|---|
| `SSH_HOST` | 部署/回滚连接主机 | 是 | 必须等于 `PROD_SSH_HOST`，否则 job 失败 |
| `SSH_USER` | SSH 连接账号 | 是 | 取值仅存 Secrets |
| `SSH_PORT` | SSH 端口 | 是 | 取值仅存 Secrets |
| `SSH_KEY` | 部署私钥全文 | 是 | 临时写入权限受限的临时文件，退出即清理；绝不入库 |
| `SSH_KNOWN_HOSTS` | 严格主机公钥校验 | 是 | 不配置会退化为 TOFU，应始终保持配置 |
| `PROD_SSH_HOST` | 允许的唯一部署主机白名单 | 是 | 部署与回滚步骤用它断言 `SSH_HOST` |

Secret 写入后不可读回，只能覆盖或删除。轮换方式见第 11 节。

## 5. GitHub Variables

设置位置：Settings → Secrets and variables → Actions → Variables（非敏感）。

| Variable | 值 | 使用位置 | 说明 |
|---|---|---|---|
| `PUBLIC_URL` | `https://www.bwell.com.sg` | 线上 HTTP / 浏览器校验、Release notes | 公开站点地址，非敏感 |

其余可选连接类 Variables 不设置；连接信息一律以 Secrets 为准。`CI_AUTODEPLOY` 不使用：`release` 推送即部署。

## 6. 工作流常量与构建注入

| 常量 / 环境变量 | 值 | 作用域 | 用途 |
|---|---|---|---|
| `NODE_VERSION` | `22` | workflow 全局 | Node 版本 |
| `PROD_SSH_HOST` | 来自 Secret | workflow 全局 | 部署目标白名单 |
| `PUBLIC_BUILD_ID` | `${{ github.sha }}` | verify 构建步骤 | 写入 `/ci-test/` 页面 |
| `PUBLIC_BUILD_RUN` | `${{ github.run_number }}` | verify 构建步骤 | 写入 `/ci-test/` 页面 |
| `PUBLIC_BUILD_REF` | `${{ github.ref_name }}` | verify 构建步骤 | 写入 `/ci-test/` 页面 |
| `PUBLIC_BUILD_TIME` | `${{ github.event.head_commit.timestamp }}` | verify 构建步骤 | 写入 `/ci-test/` 页面 |
| `EXPECT_BUILD_ID` | `${{ github.sha }}` | 线上校验 | 断言线上 SHA 与本次 commit 一致 |
| `EXPECT_APP` | `1` | 线上校验 | 校验 `/app/` 路径 |

## 7. Job / 脚本映射

| Job | `needs` | 超时 | 主要脚本 / action | 目标 |
|---|---|---|---|---|
| `verify` | — | 30 min | `npx astro check`、两个 `npm run build`、`verify-build.mjs`、`api-smoke.mjs`、`browser-smoke.mjs` | GitHub runner |
| `deploy-production` | `verify` | 20 min | `scripts/ci/deploy-production.sh` | `SSH_HOST` 指向的生产主机 |
| `smoke-production` | `deploy-production` | 20 min | `verify-live.mjs`、`verify-live-browser.mjs` | `PUBLIC_URL` |
| `release` | `smoke-production` | 10 min | `gh release create` + tar 两个 dist | GitHub Releases |
| `rollback` | — | 20 min | `scripts/ci/deploy-production.sh`（`ROLLBACK_TO`） | `SSH_HOST` 指向的生产主机 |

## 8. 部署脚本入参

脚本：`scripts/ci/deploy-production.sh`。全部连接信息来自 Secrets，脚本内无任何默认主机/账号/端口。

| 环境变量 | 来源 | 说明 |
|---|---|---|
| `SSH_HOST` / `SSH_USER` / `SSH_PORT` | Secrets | 连接生产主机；`SSH_HOST` 须等于 `PROD_SSH_HOST` |
| `SSH_KEY` | Secret | 写入临时文件，权限受限，退出时清理 |
| `SSH_KNOWN_HOSTS` | Secret | 严格主机密钥校验 |
| `SITE_DIST` / `ADMIN_DIST` | 脚本默认 | 本仓库的构建产物目录名 |
| `RELEASE_ID` | 默认 `${GITHUB_SHA}-${GITHUB_RUN_NUMBER}` | 远端快照 id，截断到 64 字符 |
| `ROLLBACK_TO` | `inputs.release` | 非空时只回滚，不上传新产物 |
| `PUBLIC_URL` | Variable | 仅记录在运行环境，部署脚本不依赖它做远端变更 |

## 9. 远端发布契约（不含路径）

- 每次发布在远端生成一个快照目录，含 `site` / `admin` / `server` 三件套，只保留最近 6 个。
- 静态站与 admin SPA 通过符号链接原子切换到最新快照；server 源码放在稳定目录，避免运行时把数据目录指到快照内部。
- **运行配置（含 `auth.secret`）与数据库（`*.db` / `*.db-wal` / `*.db-shm`）永不覆盖**：配置仅首次创建，之后只规范路径字段。
- 当前生效的快照 id + UTC 时间记录在远端状态文件中，是回滚 id 的权威来源。
- 部署后远端本机健康检查：`/app/api/health` 200、`/api/health` 404、`/en/` 200、`/app/` 200，任一不满足即阻断。

## 10. Release 配置

| 项 | 值 |
|---|---|
| 触发 | `release` 推送成功部署 + 冒烟，或 `target=production` 手动成功 |
| Tag | `vYYYY.MM.DD.<run_number>`，冲突时追加 `-<run_attempt>` |
| 标题 | `LionCare <tag> (<short-sha>)` |
| 资产 | `lioncare-site-<sha>.tar.gz`、`lioncare-admin-<sha>.tar.gz` |
| 权限 | job 级 `contents: write`，其余 job `contents: read` |
| 门禁 | 构建、静态契约、API 冒烟、浏览器冒烟、SSH 部署、HTTP + 真实浏览器公网校验全部通过 |

## 11. 常用维护命令

```bash
# 查看当前配置（在仓库目录内执行）
gh secret list
gh variable list
gh run list -b release -L 5

# 轮换部署密钥：在本地生成新的专用密钥对（私钥路径由操作者自行保管，不入库），
# 再通过 Secret 更新；私钥绝不打印、绝不提交
gh secret set SSH_KEY < <本地私密路径>

# 主机公钥（SSH_KNOWN_HOSTS）通过带外可信渠道获取后更新
gh secret set SSH_KNOWN_HOSTS < <可信来源>

# 手动触发验证 / 生产 / 回滚
gh workflow run ci.yml -f target=verify
gh workflow run ci.yml -f target=production
gh workflow run ci.yml -f target=rollback -f release=<release-id>

# 交互式回滚选择器（实时读取远端有效快照，带搜索）
npm run rollback:select                 # 选择 + 确认 + 触发 + 跟踪
npm run rollback:select -- --list       # 只列出候选，不触发
npm run rollback:select -- --dry-run    # 验证选择逻辑，不触发
```

`npm run rollback:select` 需要操作者从自己的安全存储中**本地提供** `SSH_HOST`、`SSH_USER`、`SSH_PORT` 环境变量（以及本地密钥），**没有任何默认主机 / 账号 / 端口**，缺失即失败。脚本只读取远端快照列表并关联 GitHub Release 标签与 commit 说明，标出当前线上版本；有 `fzf` 时模糊搜索，否则用内置关键词过滤菜单。

## 12. 回滚

1. 本地执行 `npm run rollback:select -- --list`，获取完整快照 id（形如 `<40-char SHA>-<run>`）。
2. `workflow_dispatch → rollback`，填写上一步得到的快照 id。
3. 脚本校验快照存在，恢复该快照的 server 源码（不动运行配置/数据）、切换静态链接、重启服务，再做公网校验。

回滚目标是远端快照 id，不是 GitHub Release tag。

## 13. 已移除 / 明确不在 CI 内

| 项目 | 状态 |
|---|---|
| `workflow_dispatch` 的 `cloudflare` 选项 | 已移除 |
| `deploy-cloudflare` job / `cloudflare/wrangler-action` | 已移除 |
| `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` / `CF_SITE_URL` | 不读取、不配置 |
| 其它 SSH 主机 | 无 job、无 Secret 入口；`PROD_SSH_HOST` 断言阻止 |

## 14. 当前线上发布状态（仅 tag / SHA）

| 项 | 值 |
|---|---|
| 当前 Commit | `9b707e8fa0887c82e405b4ab70d9259b6d1dfce8` |
| 当前远端快照 | `9b707e8fa0887c82e405b4ab70d9259b6d1dfce8-20` |
| 当前 GitHub Release | `v2026.11.29.20` |
| 可回滚快照 1 | `34d5afc9787899c737262dc27fe82c7819585cfa-12`（Release `v2026.11.29.12`） |
| 可回滚快照 2 | `68411b4fd8cb67e2dd5847c3e814a1e2c045e08c-7`（Release `v2026.11.29.7`） |
| 线上验证 | 公网 HTTP + 真实 Chromium 均通过，`/ci-test/` SHA 与当前 commit 一致 |
| 数据保护 | 运行配置与数据库未变 |

## 15. 分支保护与 PR 规则

| 规则 | 实现方式 | 当前状态 |
|---|---|---|
| 不可直接提交到 `main` / `release` | 分支保护：Require a pull request before merging + 至少 1 个 approval | 已启用（`main` + `release`） |
| 审批人必须非提交者 | GitHub 原生禁止作者审批自己的 PR；再启用 `require_last_push_approval` | 已启用 |
| 冲突提示与阻断 | GitHub PR 页面原生检测冲突，冲突时 Merge 按钮不可用 | 原生支持 |
| 管理员可跳过检查 | `enforce_admins: false`，管理员可用 “Merge without waiting for requirements to be met”；冲突仍被阻断 | 已启用 |
| `main` 只接受来自 `release` 的 PR | `.github/workflows/pr-source-guard.yml` 作为 `main` 的必需 status check，校验 head ref 必须是 `release` 且来源仓库必须是本仓库 | 已启用 |
| PR 合并触发全流程 | `ci.yml` 的 `pull_request` 只跑验证；合并进 `release` 产生 `push`，自动执行部署 → 公网冒烟 → Release；合并进 `main` 只跑验证 | 已支持 |
| 回滚不受 PR 影响 | `rollback` job 仅在 `workflow_dispatch` 且 `target=rollback` 时运行 | 已支持 |
| 禁止 force push / 删除分支 | `allow_force_pushes=false`、`allow_deletions=false` | 已启用 |

已配置的 required status checks：

- `main`：`完整验证（构建 / 静态契约 / API / 浏览器）`、`校验 main 的 PR 来源`
- `release`：`完整验证（构建 / 静态契约 / API / 浏览器）`（部署与 Release 在合并后的 `push` 中运行，不放在 PR 检查里）

关于 skip ci：GitHub 只识别提交信息中的 `[skip ci]` / `[ci skip]`，同时作用于 `push` 和 `pull_request`。**不要让 PR 内的功能提交带 `[skip ci]`**，否则必需 status check 会被跳过、受保护分支无法合并；只在最终合并提交的标题或正文里加入即可。不存在「合并时勾选跳过 CI」的原生开关。
