# LionCare

LionCare 家庭医疗管家项目仓库:

1. **官网**(Astro 静态站,中英双语) — 线上地址见 Variable `PUBLIC_URL`
2. **业务系统**(`apps/`,用户注册 + 订单管理,业务员操作端)

---

## 官网(Astro 静态站)

基于 [Astro 5](https://astro.build/) 静态构建。

- 线上地址:见 GitHub Variable `PUBLIC_URL`(公开站点,具体主机信息不入库)
- 路由:`/`、`/zh/`、`/en/` 及各自下的 `solutions`、`pricing`、`membership`、`contact`

### 技术栈

- Astro(静态输出,无服务端运行时)
- 内容集中在 `src/data/*.ts`,双语文案按 `en` / `zh` 组织
- 样式为原生 CSS:`src/styles/`(tokens / global / chrome / sections)

### 本地开发

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # 产物输出到 dist/
npm run preview
```

### 部署(官网静态站)

```bash
SSH_HOST=... SSH_USER=... SSH_PORT=... SSH_KEY=... REMOTE_DIR=... \
PUBLIC_URL=... ./sync_studio.sh           # 构建并同步 dist/ 到远程目录
SSH_HOST=... SSH_USER=... SSH_PORT=... SSH_KEY=... REMOTE_DIR=... \
PUBLIC_URL=... ./sync_studio.sh --no-build # 仅同步(使用现有 dist/)
```

流程:本地 `npm run build` → rsync 仅同步 `dist/` 到操作者指定的远程目录 → 该目录由业务系统 Node 服务同域托管官网根路径。

- 所有连接信息(主机 / 账号 / 端口 / 密钥 / 远端目录 / 站点地址)必须由操作者从自己的安全存储中**本地提供**,脚本**没有任何默认值**,缺失即失败。
- 部署只传输静态网站文件(`dist/`),不包含 git 仓库及任何仓库内部文件。
- 仓库中刻意忽略 `dist/`、`node_modules/`、`.astro/`,构建产物不入库。

---

## 业务系统(apps/)

业务员操作端:登记用户、基于产品/服务子系统极简开单、管理订单与服务项、
上传/展示本人企业微信名片二维码。一期仅开放业务员端,企微登录为预留骨架。

### 组成

- **`apps/server`** — 后端:Node 22+,仅内置模块(`node:sqlite` / `node:http` / `node:crypto`),
  **零生产依赖**,零 npm 安装即可运行
- **`apps/admin`** — 前端 SPA:Vite + React 18 + TypeScript + 原生 CSS(响应式:桌面/平板/手机),构建产物以 `/app/` 为 base

### 本地开发

```bash
# 后端(需 Node 22+,监听 config.json 中配置的本地地址)
cd apps/server && node server.js

# 前端 dev server(挂载于 /app/,代理 /app/api → 后端端口)
cd apps/admin && npm install && npm run dev
# dev 访问:http://localhost:5173/app/
```

首次启动会自动建库 + 幂等 seed(2 名业务员、4 项服务)。
运行密钥需由操作者通过环境变量 `LIONCARE_AUTH_SECRET` 或本地 `config.json` 提供,
缺失时服务拒绝启动,绝不自动生成或回退到默认值。
数据库在 `apps/server/data/lioncare.db`(不入库,`.gitignore` 已忽略 `config.json` 与 `*.db*`)。
新建账号 / 清空密码的账号会在启动日志里打印一次随机初始密码;仓库与文档中不存在任何默认或可推导口令。

登录方式:输入「账号(姓名或绑定手机号)+ 密码」。口令以 PBKDF2-SHA256 散列存储,
同一账号连续失败 5 次锁定 15 分钟;不再提供公开的业务员列表接口。
`POST /app/api/auth/wecom/login` 为企微登录骨架,当前返回 403「尚未开通」。

### 构建与部署(业务系统)

线上部署统一走 GitHub Actions:`release` 分支推送即自动部署(见 `docs/ci-pipeline.md`)。
如需手动同步,部署脚本同样要求操作者从自己的安全存储中本地提供全部连接信息,
无任何默认主机 / 账号 / 端口;运行配置与数据库在部署时绝不覆盖。

- 同一 Node 服务同时托管:官网静态站(根路径)与业务系统(全部收敛在 `/app/` 前缀:`/app/` SPA、`/app/api/*` 接口)
- 官网根路径不注册任何业务接口:`/api/*`、`/uploads/*` 访问返回 404
- 远程配置 `config.json` 仅首次创建,`paths.siteDist` 由部署脚本合并写入(密钥不随部署覆盖)
- 部署只传输运行所需代码,不包含 git 仓库及任何仓库内部文件

### 目录结构

```
src/
  data/       # 官网内容(双语)
  components/ # 组件
  layouts/    # BaseLayout
  pages/      # 官网路由(en/zh)
  styles/     # CSS
public/       # 静态资源(favicon 等)
docs/         # 产品资料 + CI/安全文档
apps/
  server/     # 业务系统后端(Node 内置模块,零生产依赖)
  admin/      # 业务系统前端 SPA(Vite + React + TS)
sync_studio.sh # 官网构建 + 部署脚本(连接信息全部来自环境变量)
```

## 安全

本仓库为公开仓库,安全策略见 `docs/security-posture.md`。
