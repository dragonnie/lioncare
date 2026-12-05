# 新增频道页 SOP（模板化内容机制 v2.5）

适用对象：需要在 LionCare 双语站新增一个内容型频道页的编辑 / 前端。
本 SOP 基于 Phase C-1 建立的模板基础设施：数据契约 `src/data/schema-channel.ts`、页面骨架 `src/components/ContentPage.astro`、区块渲染器 `src/components/ContentBlock.astro`、示范页 `src/data/showcase.ts` + `/zh/showcase/`、`/en/showcase/`。

> 原则：**页面只写数据与路由，不写样式**。文案进入数据文件，版式由渲染器按 `kind` / `tone` 白名单映射。现有 14 个业务页（solutions / pricing / network / team / 合规页）不在本 SOP 的重构范围内，迁移属 Phase C-2。

---

## 一、七步流程

| # | 步骤 | 动作 | 强制 |
|---|---|---|---|
| 1 | 写数据 | 新建 `src/data/<slug>.ts`，用 `defineChannelPage({ zh: {...}, en: {...} })` 定义双语页；按 `Head` / `Block` 契约填文案。★ 文案先过内容审核；★ 不编造医疗事实、不改 compliance 原文 | ★ |
| 2 | 类型注册 | 在 `src/data/index.ts` 追加 `export { default as <name> } from './<slug>';`（`defineChannelPage` / 类型已由 `export * from './schema-channel'` 全局导出） | ★ |
| 3 | 路由页 | 新建 `src/pages/zh/<slug>/index.astro` 与 `src/pages/en/<slug>/index.astro`，套用下方壳代码。★ 0 行 `<style>`、0 行 `<script>`、0 处内联 `style=` | ★ |
| 4 | 导航 | 如为对外页面，在 `src/data/nav.ts` 中英两侧**同时**加入一项（href 不含 locale 前缀）。示范页 / 内部页跳过此步 | 条件★ |
| 5 | 页脚 | 页脚导航复用 `nav.ts`，无需单独改 `BaseLayout`；如需出现在法律声明区，先与负责人确认，不要直接改共享布局 | — |
| 6 | 验证 | ★ `git diff --check`；★ 构建由 team-lead 统一执行 `npm run build`，本角色不自行跑构建；检查双语路由成对、所有站内链接可解析、h1 存在 | ★ |
| 7 | 截图 | 在 1440 / 960 / 640 / 360 四个宽度各截 zh / en 两版，重点看页头、卡片折行、表格滚动、表单与小屏标题降级 | ★ |

---

## 二、路由页模板（直接复制）

```astro
---
import BaseLayout from '../../../layouts/BaseLayout.astro';
import SiteNav from '../../../components/SiteNav.astro';
import ContentPage from '../../../components/ContentPage.astro';
import { showcase, site } from '../../../data';   // ← 换成你的数据导出名

const locale = 'zh' as const;                     // en 页改 'en'
const page = showcase[locale];
const brand = site[locale];
---

<BaseLayout locale={locale} title={`${brand.name} — ${page.seo.title}`} description={page.seo.description}>
  <SiteNav slot="nav" locale={locale} />
  <ContentPage locale={locale} {...page.header} blocks={page.blocks} bottomCta={page.bottomCta} />
</BaseLayout>
```

**硬性要求**：该文件内 0 行 `<style>`、0 行 `<script>`、0 处 `style="..."` / `class="..."` 手写版式。
`{...page.header}` 展开后即 `eyebrow / title / englishTitle / lede / cta / keepTitleOnMobile`，全部交给 `ChannelHeader`（由 `ContentPage` 内部调用，不要跳过模板自己拼页头）。
表单区块的脚本由 `ContentBlock.astro` 统一挂载，路由页无需引入 `inquiry.ts` 或 toast 样式。

---

## 三、8 种 block kind 速查表

| kind | 必填字段 | 可选字段 | 视觉结构 | 宽度 |
|---|---|---|---|---|
| `intro` | `head` | `paragraphs`, tone, cta, id, revealOrder | `.section` → `.container--narrow` → `.section__head` + 每段一个 `p.section__lede` | narrow |
| `cards` | `head`, `items` | `columns`(2/3/4/'auto'), tone, cta, id, revealOrder | `.section` → `.container--wide` → `.section__head` + `ul.cards-grid > li.card`；≤960 两列、≤640 一列 | wide |
| `table` | `head`, `headers`, `rows` | `caption`, `narrow`('scroll'\|'stack'), tone, cta, id, revealOrder | `.table-scroll > table.data-table`（caption / thead / tbody）；默认 scroll | wide |
| `principles` | `head`, `items` | `numbered`, tone, cta, id, revealOrder | `.section--tint.grain` → `ol.principles-list > li.principle-item`，金色两位序号 `01/02` | wide |
| `faq` | `head`, `items` | tone, cta, id, revealOrder | `.section` → `.container--narrow` → `dl.faq-list > div.faq-item > dt/dd`，hairline 分隔 | narrow |
| `form` | `head`, `form`('inquiry'\|'contact') | tone, cta, id, revealOrder | `.container--narrow` → 复用站内 inquiry 表单（前端校验 + toast + 失败内联降级） | narrow |
| `prose` | `docKey` | `sectionHead`, `suppressFirstHeading`, cta, id, revealOrder | 按 docKey 取 compliance 文档 → `<ComplianceBlocks>`；**无 tone**（`Omit<BlockShell,'tone'>`） | narrow |
| `callout` | `variant`('gold'\|'dark'), `body` | `head`, `items`, tone, cta, id, revealOrder | `blockquote.callout--gold`（金边浅底）或 `--dark`（藏青反白）+ 可选列表 | narrow |

补充说明：

- `tone`：`default` → `.section`；`tint` → `.section.section--tint.grain`；`dark` → `.section.section--dark.grain`。枚举外值抛错。
- `revealOrder`：未填时取区块在 `blocks` 中的下标 `Math.min(index, 3)`，最大延迟 210ms（70ms × 3）。
- `width` **不在数据里**，由上表固定；`columns` 只属于 `cards`。
- `cta.variant` 只有 `primary` / `onDark`；**没有 `text`**，`.btn--text` 已作废。深色区块未指定 variant 时自动取 `onDark`。箭头由 `.btn::after` 生成，不要手写 `→`。
- `prose` 的 `sectionHead` 默认 `false` 并透传给 `ComplianceBlocks`；`suppressFirstHeading` 默认 `true`（页头已有 h1）。
- `form: 'contact'` 当前与 `'inquiry'` 共用同一表单（站点尚无独立 contact 表单），文案与校验都读 `inquiry[locale].form`。

---

## 四、双语对等规则

`defineChannelPage` 在模块加载时 fail-fast，**任一项不符直接抛错，构建期暴露**：

1. `slug` 中英一致；`blocks` 数量一致。
2. 逐位 `kind` 顺序一致（不允许一侧多一个 FAQ、另一侧用 callout 顶替）。
3. `items` / `headers` / `rows` / `paragraphs` 长度一致；`rows` 每行的单元格数量也一致。
4. `id` / `tone` / `columns` / `numbered` 等表现开关中英一致。
5. 英文侧 `head.englishTitle` 类型层面禁止出现（仅中文页可写，用于页头英文副标题）。
6. 数据层禁止 `style` / `class` / `className` 等表现层键名，命中即抛错。

写文案时：中英两侧字段逐个对照，不要一侧补了说明另一侧没补；图片/链接地址按 locale 分别写（如 `/zh/solutions/` 与 `/en/solutions/`）。

---

## 五、禁区清单

- ❌ 数据文件里写 CSS 类名、`style` 字符串、`class` / `className` 字段。
- ❌ 路由页写 `<style>`、`<script>`、内联 `style=` 或手写版式 class。
- ❌ 新增断点：集合固定 `960 / 760 / 720 / 640 / 380 / 360`。
- ❌ 修改 `BaseLayout.astro`、`ChannelHeader.astro`、`ComplianceBlocks.astro`、`CompliancePage.astro`、`CookieConsent.astro`（后者两处复用 ComplianceBlocks，无条件注入 eyebrow/head 会污染弹层）。
- ❌ 修改 `tokens.css`、`chrome.css`、`global.css`；`sections.css` 仅追加必要共享类，不改既有规则。
- ❌ `prose` 自行改写 / 摘抄合规文案：`docKey` 只能引用 `about` / `disclaimer` / `privacyNotice`，内容逐字来自 `src/data/compliance.ts`。
- ❌ 使用 `cta.variant: 'text'`（枚举已删除）；手写 `→` 作为按钮箭头。
- ❌ 把示范页 `/showcase/` 加入导航（内部示范页，避免影响 8 项导航验收）。

---

## 六、验收清单

- [ ] `defineChannelPage` 校验通过，双语数据无构建期错误。
- [ ] zh / en 路由成对存在，`<html lang>`、`title`、`h1` 齐全。
- [ ] 页面所有站内链接在 `dist` 中可解析（含卡片 href 与 bottomCta）。
- [ ] 路由页 0 行 style / script / 内联样式；`git diff --check` 通过。
- [ ] 四档宽度（1440 / 960 / 640 / 360）中英截图无横向溢出、无标题/表格错位。
- [ ] 表单可提交：成功 toast、重复提交提示、校验失败内联提示、网络失败降级均正常。
- [ ] `prose` 区块的 docKey 可解析；Cookie 弹层展开的隐私声明未被注入额外页头。
- [ ] 品牌文案、合规口径与手册一致；无新增医疗事实或承诺。
