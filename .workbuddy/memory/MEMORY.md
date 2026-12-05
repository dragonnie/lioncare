# lioncare 项目长期记忆（curated）

## Cookie 同意通栏的架构约定（2026-12-05 定稿，勿回退）
- 结构：`div.cookie-consent__layer`（外层，承担 `position: fixed` + `transform: translateY(calc(-1 * var(--cookie-lift,0px)))`）包裹 `div#cookie-consent`（本体，`transform` 专供淡入淡出动画）。
  - **两层的 transform 不可互换**：本体 transform 已被入场/离场动画占用，复用会打架。
- 让位算法（`src/components/CookieConsent.astro` 的 `syncFooterAvoid()`）：
  - 触发：`fTop < vh && fBottom > barTop`（页脚已进入视口且与通栏区域相交）。
  - 上移量：`need = vh - (fTop - gap)` —— 按**通栏底边**对齐**页脚顶边**，gap 取 `--cookie-safe-gap`（桌面 12px / ≤640px 8px）。
  - 上限：简略模式 `vh - minVisible`（`--cookie-min-visible: 56px`，允许裁切通栏顶部以优先保证页脚零遮挡，操作按钮始终可见可点）；完整政策模式 `vh - H`（大覆盖层不裁切）。
  - 触发源：`scroll` / `resize` / `ResizeObserver` → rAF 节流。
- **禁止**再用 `body { padding-bottom: 通栏高 }` 做底部预留：页脚是 body 最后一个元素，预留会把页脚整体上抬一个通栏高，窄屏下"页脚+通栏"根本放不下（360×640 实测页脚顶被抬到 111px），且造成 ±235px 整页跳动。
- 通用教训：**fixed 底栏与滚动页脚不可共存**。sticky / 占位 / 负 margin / 动态 bottom 变体都只是把遮挡从页脚挪到别处；唯一解是浮层主动上移让位。

## 页面底部结构约定
- `.site-footer` 是 `<body>` 最后一个元素，其盒底 == 文档底；`.site-footer__inner` 才是真正的内容区（让位判定应以内容区为准，页脚盒含 padding 时会误判）。

## 门禁脚本（`.verify/`，全部需在本机 dev server 4321 上跑）
| 脚本 | 覆盖 |
|---|---|
| `live-check.mjs` | 18 路由 × 2 视口，36 项；含「全文档 h1 = 1」「标题层级无跳级」硬断言 |
| `phase-d-accept.mjs` | 18 路由 × 2 视口 = 36 组整页截图 + 6 项断言（A1 无横向溢出 / A2 无单侧大留白 / A3 标题左缘对齐 / A4 区块边距一致 / A5 h1+导航 / A6 无 console error） |
| `unified-style-check.mjs` | 896 项 / 18 路由 / 7 档视口 |
| `band-regress.mjs` | 180 组合（18 路由 × 10 档宽度），版面带回归 |
| `cookie-verify-final.mjs` | 6 视口 × 4 路由 × 12 滚动位置 = 288 组页脚遮挡扫描 |
| `cookie-cls-check.mjs` | 通栏弹出/接受的整页跳动 + 通栏×页脚/legal 矩形相交 + 视口内完整性 |
| `cookie-fixed-check.mjs` | 5 视口 × 11 滚动位置，滚动全程遮挡扫描 |
| `cookie-shot-final.mjs` | 最终视觉截图 + 页脚内容相交判定 |
