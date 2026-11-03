# LionCare 官网

LionCare 家庭医疗管家中英双语官网,基于 [Astro 5](https://astro.build/) 静态构建。

- 线上地址:https://<REDACTED_BACKEND>
- 路由:`/`、`/zh/`、`/en/` 及各自下的 `solutions`、`pricing`、`membership`、`contact`

## 技术栈

- Astro(静态输出,无服务端运行时)
- 内容集中在 `src/data/*.ts`,双语文案按 `en` / `zh` 组织
- 样式为原生 CSS:`src/styles/`(tokens / global / chrome / sections)

## 本地开发

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # 产物输出到 dist/
npm run preview
```

## 部署到 <REDACTED_HOST> 工作室主机

```bash
./sync_studio.sh           # 构建并同步 dist/ 到远程 ~/lioncare/dist
./sync_studio.sh --no-build # 仅同步(使用现有 dist/)
```

流程:本地 `npm run build` → rsync 仅同步 `dist/` 到 `<REDACTED_USER>@<REDACTED_HOST>:~/lioncare/dist`
→ 远程 `run-static.sh` 守护 `serve.sh`(`python3 -m http.server 37161`)提供服务
→ 经隧道发布为 `<REDACTED_BACKEND>`。

> 部署只传输静态网站文件(`dist/`),不包含 git 仓库及任何仓库内部文件。
> 仓库中刻意忽略 `dist/`、`node_modules/`、`.astro/`,构建产物不入库。

## 目录结构

```
src/
  data/       # 站点内容(双语)
  components/ # 组件
  layouts/    # BaseLayout
  pages/      # 路由(en/zh)
  styles/     # CSS
public/       # 静态资源(favicon 等)
docs/         # 产品资料
sync_studio.sh # 构建 + 部署脚本
```
