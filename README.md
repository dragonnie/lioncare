# LionCare

LionCare 家庭医疗管家项目仓库:

1. **官网**(Astro 静态站,中英双语) — 线上 https://<REDACTED_BACKEND>
2. **业务系统**(`apps/`,用户注册 + 订单管理,业务员操作端)

---

## 官网(Astro 静态站)

基于 [Astro 5](https://astro.build/) 静态构建。

- 线上地址:https://<REDACTED_BACKEND>(工作室主机托管)
- CF 版固定域名:https://lioncare-cf.ndltech.top(Cloudflare Workers,见 `wrangler.jsonc` 的 custom domain)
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

### 部署到 <REDACTED_HOST> 工作室主机

```bash
./sync_studio.sh           # 构建并同步 dist/ 到远程 ~/lioncare/dist
./sync_studio.sh --no-build # 仅同步(使用现有 dist/)
```

流程:本地 `npm run build` → rsync 仅同步 `dist/` 到 `<REDACTED_USER>@<REDACTED_HOST>:~/lioncare/dist`
→ 该 `dist/` 目录现由业务系统 Node 服务(<REDACTED_PORT>)同域托管官网根路径;
Python 静态服务(37161,`run-static.sh` 守护)仍随部署保留,仅作为局域网回退。

> 部署只传输静态网站文件(`dist/`),不包含 git 仓库及任何仓库内部文件。
> 仓库中刻意忽略 `dist/`、`node_modules/`、`.astro/`,构建产物不入库。

---

## 业务系统(apps/)

业务员操作端:登记用户、基于产品/服务子系统极简开单、管理订单与服务项、
上传/展示本人企业微信名片二维码。一期仅开放业务员端,企微登录为预留骨架。

架构契约见 `docs/apps-architecture.md`(接口、数据模型、部署均以该文档为准)。

### 组成

- **`apps/server`** — 后端:Node 22+,仅内置模块(`node:sqlite` / `node:http` / `node:crypto`),
  **零生产依赖**,零 npm 安装即可运行
- **`apps/admin`** — 前端 SPA:Vite + React 18 + TypeScript + 原生 CSS(响应式:桌面/平板/手机),构建产物以 `/app/` 为 base

### 本地开发

```bash
# 后端(需 Node 22+,监听 127.0.0.1:<REDACTED_PORT>)
cd apps/server && node server.js

# 前端 dev server(挂载于 /app/,代理 /app/api → <REDACTED_PORT>)
cd apps/admin && npm install && npm run dev
# dev 访问:http://localhost:5173/app/
```

首次启动会自动建库 + 幂等 seed(2 名业务员、4 项服务),
并生成 `auth.secret` 写回 `config.json`(各环境密钥独立)。
数据库在 `apps/server/data/lioncare.db`(不入库)。
新建账号 / 清空密码的账号会在启动日志里打印一次随机初始密码。

登录方式:输入「账号(姓名或绑定手机号)+ 密码」。口令以 PBKDF2-SHA256 散列存储,
同一账号连续失败 5 次锁定 15 分钟;不再提供公开的业务员列表接口。
`POST /app/api/auth/wecom/login` 为企微登录骨架,当前返回 403「尚未开通」。

### 构建与部署到 <REDACTED_HOST>

```bash
./deploy_apps.sh
```

流程:构建 admin(base 为 `/app/`)→ rsync 仅同步 `apps/server` 源码 + `admin/dist` 构建产物到
`<REDACTED_USER>@<REDACTED_HOST>:~/lioncare/apps/{server,admin-dist}`(排除 `data/` 与 `node_modules/`,
不同步远端数据库)→ 远端 config 合并 `paths.siteDist`(保留已生成的 `auth.secret`)
→ pm2 启动/重启服务 `lioncare-app`(端口 <REDACTED_PORT>)→ 健康检查。

- 同一 Node 服务同时托管:官网 `dist/`(根路径,目录映射 index.html)
  与业务系统(全部收敛在 `/app/` 前缀:`/app/` SPA、`/app/api/*` 接口)
- 官网根路径不注册任何业务接口:`/api/*`、`/uploads/*` 访问返回 404
- 局域网访问:`http://<REDACTED_HOST>:<REDACTED_PORT>/`(官网)与 `http://<REDACTED_HOST>:<REDACTED_PORT>/app/`(业务系统)
- 线上访问:Cloudflare ingress 将 `<REDACTED_BACKEND>` 指向 <REDACTED_PORT> ——
  官网 `https://<REDACTED_BACKEND>/en/`、业务系统 `https://<REDACTED_BACKEND>/app/`
  (不再为业务系统单列二级域名)
- 旧 Python 静态服务(37161)保留为局域网回退,不再承载公网流量
- 远程配置 `~/lioncare/apps/server/config.json` 仅首次创建,`paths.siteDist` 由部署脚本合并写入(密钥不随部署覆盖)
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
docs/         # 产品资料 + 业务系统架构契约
apps/
  server/     # 业务系统后端(Node 内置模块,零生产依赖)
  admin/      # 业务系统前端 SPA(Vite + React + TS)
sync_studio.sh # 官网构建 + 部署脚本
deploy_apps.sh # 业务系统构建 + 部署脚本
```
