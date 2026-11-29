# GitHub Actions CI：验证、部署与自动 Release

管线文件：[`.github/workflows/ci.yml`](../.github/workflows/ci.yml)。
脚本目录：[`scripts/ci/`](../scripts/ci)。
完整配置表：[`docs/ci-configuration.md`](./ci-configuration.md)。

唯一部署目标：`<REDACTED_HOST>:<REDACTED_PORT>`。CI 不处理 Cloudflare 或其它主机的发布、安装、部署。

## 1. 覆盖范围

| 部分 | 验证方式 | 部署目标 |
|---|---|---|
| 官网 Astro 静态站（zh/en + `/ci-test/` 共 14 条路由） | 构建产物静态契约 + Playwright 全路由 × 4 视口 | 生产 SSH 主机（Nginx → Node <REDACTED_PORT>） |
| 业务系统 API（`apps/server`） | 真实 server + 临时 SQLite，验证 health / lead / 鉴权 / 登录契约 | 生产 SSH 主机（pm2 `lioncare-app`） |
| 业务系统 admin SPA（`apps/admin`） | `tsc` + Vite 构建、`/app/` base、登录页响应式 | 生产 SSH 主机（`apps/admin-dist`） |

## 2. 触发矩阵

| 触发 | 动作 |
|---|---|
| Pull Request（任意分支） | 只验证：类型检查、构建、静态契约、API 冒烟、浏览器冒烟 |
| push 到 `main` | 只验证，不部署 |
| **push 到 `release`** | 验证 → SSH 部署生产 → HTTP + 真实 Chromium 线上冒烟 → 自动创建 GitHub Release |
| `workflow_dispatch` → `verify` | 只验证 |
| `workflow_dispatch` → `production` | 同 release 推送：部署 + 线上冒烟 + Release |
| `workflow_dispatch` → `rollback` | 回滚静态产物与 server 代码到指定 release，再做 HTTP 冒烟 |

`release` 是唯一自动部署分支。并发组保证同一 ref 只有一个管线在跑，且部署不会被新触发取消。工作流内置 `PROD_SSH_HOST=<REDACTED_HOST>` 校验：`SSH_HOST` 不是这个 IP 时，部署与回滚步骤直接失败。

## 3. 验证细节

1. `npx astro check`：官网类型检查；admin 由自身 `tsc` 检查。
2. 构建时注入 `PUBLIC_BUILD_ID` / `PUBLIC_BUILD_RUN` / `PUBLIC_BUILD_REF` / `PUBLIC_BUILD_TIME`，写入 `/ci-test/`。
3. `verify-build.mjs`：
   - zh/en 路由一一对应，每条路由有 `index.html`；
   - HTML `lang` / `title` / `h1`（根路径为重定向页，跳过 h1）；
   - 所有站内 `href` / `src` 能在 `dist/` 中解析；
   - 打包后的 JS 必须包含 `/app/api/lead`，不能残留根路径 `/api/lead`；
   - admin 必须以 `/app/` 为 base；
   - `/ci-test/` 展示 Build SHA 且引用 `pipeline-check.svg`；
   - 产物中没有 `.env` / `config.json` / `*.key` / `auth.secret`。
4. `api-smoke.mjs`：临时目录启动真实 server + 全新 SQLite，验证 health、lead 201/409/400、未登录 401、企微 403、seed 登录。
5. `browser-smoke.mjs`：本地临时 HTTP 服务 + Playwright，14 条路由 × 320/390/768/1440，移动导航、询价表单、admin 响应式，并上传截图。
6. `verify-live.mjs`：部署后只读 GET，检查全部路由、admin、API、线上询价 bundle 与 `/ci-test/` 的构建 SHA。
7. `verify-live-browser.mjs`：部署后用真实 Chromium 打开线上 `/ci-test/`，断言页面 Build SHA 等于本次 `github.sha`，检查静态 SVG、官网关键页与 admin 渲染，并上传线上截图。

## 4. 生产部署设计

部署脚本：`scripts/ci/deploy-production.sh`。

```
~/lioncare/
  dist                 -> releases/<id>/site        # 符号链接，原子切换
  apps/admin-dist      -> releases/<id>/admin       # 符号链接，原子切换
  apps/server/                                      # 稳定目录（代码 rsync，config/data 保留）
    config.json                                     # 仅首次创建；只规范 paths，不动 auth.secret
    data/                                           # 线上数据库，CI 绝不覆盖
  releases/<id>/{site,admin,server}                 # 每次部署快照，保留最近 6 个
  .ci-current                                       # 当前 release id + UTC 时间
```

- 不使用仓库里被忽略的 `deploy_bwell.sh`，因为它会**备份并清空数据库**。
- `ln -sfn` + `mv -Tf` 原子切换静态目录；部署失败时健康检查阻断。
- server 源码放在稳定目录而不是 release 软链，避免 `import.meta.url` 把 `dataDir` 指到 release 内部。
- 远端健康检查：`/app/api/health` 200、`/api/health` 404、`/en/` 200、`/app/` 200。
- 公网校验通过后才创建 Release；Release 资产为 `lioncare-site-<sha>.tar.gz` 与 `lioncare-admin-<sha>.tar.gz`。

## 5. GitHub Release

- 触发：`release` 分支推送成功部署并通过线上冒烟，或手动 `production`。
- Tag：`vYYYY.MM.DD.<run_number>`；若已存在则追加 `-<run_attempt>`。
- 标题：`LionCare <tag> (<short-sha>)`。
- Notes 包含分支、commit、workflow run、站点与 `/ci-test/` 链接。
- 只有构建、部署、HTTP 冒烟、真实浏览器冒烟全部通过才会创建，避免“发布成功但线上没更新”。

## 6. GitHub Secrets / Variables

Secrets（Settings → Secrets and variables → Actions → Secrets）：

| 名称 | 用途 |
|---|---|
| `SSH_HOST` | `<REDACTED_HOST>` |
| `SSH_USER` | `<REDACTED_USER>` |
| `SSH_PORT` | `<REDACTED_PORT>` |
| `SSH_KEY` | 专用部署私钥全文 |
| `SSH_KNOWN_HOSTS` | `ssh-keyscan -p <REDACTED_PORT> <REDACTED_HOST>` 输出 |
| `DEPLOY_PATH` | 可选，默认 `~/lioncare`；当前未设置 |

Variables（非敏感）：

| 名称 | 用途 |
|---|---|
| `PUBLIC_URL` | `https://www.bwell.com.sg`；线上校验与 Release notes 使用 |

不需要 `CI_AUTODEPLOY`：`release` 分支推送即部署。建议给生产仓库加 environment 审批门禁时，把 `deploy-production` / `smoke-production` / `release` 绑定 `production` environment，并把 SSH Secrets 放到该 environment。

## 7. 回滚

1. 本地执行 `npm run rollback:select -- --list`，获取带 Release 标签、commit 说明、当前线上标记的完整 release id；也可查看 Actions 日志中的 `已部署 release <id>`，或 SSH 查看 `~/lioncare/.ci-current`。
2. `workflow_dispatch → rollback`，填写上一步得到的完整 release id。
3. 脚本校验快照存在，恢复该 release 的 server 源码（不动 config/data）、切换静态软链、重启 pm2，再做 HTTP 公网校验。

不改造 `workflow_dispatch` 的 `release` 输入为下拉列表：GitHub 只支持静态 `choice` 选项，无法读取远端快照；带搜索的分支选择器绑定 `GITHUB_REF` 且会改变 workflow 代码来源。回滚目标以本地 npm 脚本输出为准。

## 8. 本地复现

```bash
npm ci
npm ci --prefix apps/admin
npx astro check
PUBLIC_BUILD_ID=local-test npm run build
npm run build --prefix apps/admin
npm run verify:ci
SITE_URL=https://www.bwell.com.sg EXPECT_APP=1 node scripts/ci/verify-live.mjs
SITE_URL=https://www.bwell.com.sg EXPECT_APP=1 EXPECT_BUILD_ID=<sha> \
  node scripts/ci/verify-live-browser.mjs
```

首次本地跑浏览器校验若缺浏览器：`npx playwright install --with-deps chromium`。

## 9. 已知边界

- CI 不包含 Cloudflare Worker / 其它主机部署：`deploy-cloudflare` job 与 `cloudflare` dispatch 选项已移除，`CF_SITE_URL` 变量已删除；`CLOUDFLARE_*` 不再读取。
- 生产主机需要 `rsync`、`pm2`、Node 22+；CI 不重装环境，避免改动数据库。
- 生产主机为单机 pm2，无蓝绿双实例；回滚是静态资源 + server 源码回退。
- 143 开发主机在局域网内，不是自动部署目标。
