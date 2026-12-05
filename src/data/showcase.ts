// 模板示范频道页：证明「数据契约 → 模板组件 → 路由页」机制可复用。
// 文案为中性流程说明，不编造医疗事实、不触碰 compliance 原文；不加入导航。
import { defineChannelPage } from './schema-channel';

export const showcase = defineChannelPage({
  zh: {
    slug: 'showcase',
    header: {
      eyebrow: '内容模板示范',
      title: '内容模板示范页',
      englishTitle: 'Content Template Showcase',
      lede: '本页用于演示模板化内容机制：所有区块由数据描述，版式由渲染器按契约映射。',
    },
    seo: {
      title: '内容模板示范',
      description: 'LionCare 内容模板示范页：展示数据驱动的频道页区块与双语对等机制。',
    },
    blocks: [
      {
        kind: 'intro',
        head: {
          eyebrow: '01 · 页面结构',
          title: '从数据到页面的固定路径',
          englishTitle: 'From data to page',
          lede: '页面只负责传入 locale、页头文案与区块数组；区块的版式、动效顺序与语言差异均由共享模板处理。',
        },
        paragraphs: [
          '示范页刻意覆盖多种内容形态：说明段落、卡片、数据表、原则清单、常见问题、引文与在线登记。新增频道页时无需再写页面级样式。',
          '所有文案都来自数据文件，中英文各自独立维护；模板只决定怎么呈现，不决定呈现什么。',
        ],
      },
      {
        kind: 'cards',
        head: {
          eyebrow: '02 · 内容单元',
          title: '卡片：把复杂信息拆成可扫读的单元',
          englishTitle: 'Cards',
          lede: '列数由数据声明，渲染器负责在窄屏降级为两列、再到一列。',
        },
        columns: 3,
        items: [
          {
            index: '01',
            title: '服务范围',
            description: '用简短条目说明每个服务环节覆盖什么、不覆盖什么。',
            meta: '结构化说明',
            href: '/zh/solutions/',
          },
          {
            index: '02',
            title: '费用口径',
            description: '把费用层级与第三方费用分开表述，避免读者误解。',
            meta: '分层表述',
            href: '/zh/pricing/',
          },
          {
            index: '03',
            title: '服务网络',
            description: '以机构与协作关系为主，说明资源如何被组织与衔接。',
            meta: '资源说明',
            href: '/zh/network/',
          },
        ],
      },
      {
        kind: 'table',
        tone: 'tint',
        head: {
          eyebrow: '03 · 对照表',
          title: '表格：字段对齐、窄屏可滚动',
          englishTitle: 'Tables',
          lede: '表头与正文按列对齐；窄屏默认保留横向滚动，也可切换为堆叠卡片式。',
        },
        caption: '模板区块的标准处理流程',
        headers: ['环节', '数据侧', '渲染侧'],
        rows: [
          ['撰写', '按 Head / Block 契约填写文案', '不参与内容创作'],
          ['校验', 'defineChannelPage 检查双语对等', '白名单校验 tone / columns / variant'],
          ['呈现', '不携带任何类名或内联样式', '按 kind 映射到共享类'],
        ],
        narrow: 'scroll',
      },
      {
        kind: 'principles',
        tone: 'tint',
        head: {
          eyebrow: '04 · 原则清单',
          title: '让约束写进机制，而不是写进提醒',
          englishTitle: 'Principles',
        },
        numbered: true,
        items: [
          { title: '结构先行', text: '先确定区块类型与字段，再写文案，避免版式随内容漂移。' },
          { title: '双语同构', text: '中英两侧区块数量、顺序与条目长度必须一致，差异在构建期暴露。' },
          { title: '样式收口', text: '数据层不出现类名与内联样式，视觉调整只改共享渲染层。' },
        ],
      },
      {
        kind: 'faq',
        head: {
          eyebrow: '05 · 常见问题',
          title: '关于模板机制的几个问题',
          englishTitle: 'FAQ',
          lede: '以下问题只涉及内容维护方式，不涉及任何医疗建议。',
        },
        items: [
          {
            question: '新增一个频道页需要写 CSS 吗？',
            answer: '不需要。路由页只传文案与区块数据，样式由共享组件按 kind 与 tone 映射。',
          },
          {
            question: '双语数据不一致会怎样？',
            answer: 'defineChannelPage 会在构建期直接抛错，指出具体区块与字段，避免上线后出现错版。',
          },
          {
            question: '可以自定义区块顺序吗？',
            answer: '可以。blocks 数组即页面顺序；中英两侧必须保持相同顺序与数量。',
          },
        ],
      },
      {
        kind: 'callout',
        variant: 'gold',
        head: {
          eyebrow: '06 · 提示区',
          title: '这是一段引文式提示',
        },
        body: '示范页仅用于验证模板机制，不作为对外服务承诺或医疗信息口径。',
        items: ['中性文案：不含诊断、疗效或资源保证。', '如需正式发布，请由内容负责人补充经审核的文案。'],
      },
      {
        kind: 'form',
        id: 'inquiry',
        head: {
          eyebrow: '07 · 在线登记',
          title: '留下联系方式',
          englishTitle: 'Request a call back',
          lede: '表单复用全站既有提交流程：前端校验、成功提示与重复提交提示保持一致。',
        },
        form: 'inquiry',
      },
    ],
    bottomCta: {
      label: '了解服务范围',
      href: '/zh/solutions/',
      variant: 'onDark',
    },
  },
  en: {
    slug: 'showcase',
    header: {
      eyebrow: 'Template showcase',
      title: 'Content Template Showcase',
      lede: 'This page demonstrates the templated content mechanism: copy lives in data, while layout is mapped by contract.',
    },
    seo: {
      title: 'Content Template Showcase',
      description: 'LionCare content template showcase: data-driven channel blocks with bilingual parity.',
    },
    blocks: [
      {
        kind: 'intro',
        head: {
          eyebrow: '01 · Page anatomy',
          title: 'One fixed path from data to page',
          lede: 'A route passes only the locale, header copy and a block array; the shared template handles layout, reveal order and language differences.',
        },
        paragraphs: [
          'This showcase deliberately covers several content shapes: paragraphs, cards, a data table, principles, FAQs, a callout and an online form. No page-level CSS is needed.',
          'All copy comes from data files, with Chinese and English maintained independently. The template decides how to present it, never what to say.',
        ],
      },
      {
        kind: 'cards',
        head: {
          eyebrow: '02 · Content units',
          title: 'Cards: break dense information into scannable units',
          lede: 'Column count is declared in data; the renderer drops to two columns and then one on narrow screens.',
        },
        columns: 3,
        items: [
          {
            index: '01',
            title: 'Service scope',
            description: 'Short entries explain what each service stage covers and what it does not.',
            meta: 'Structured overview',
            href: '/en/solutions/',
          },
          {
            index: '02',
            title: 'Fee logic',
            description: 'Membership tiers and third-party costs are described separately to avoid confusion.',
            meta: 'Layered wording',
            href: '/en/pricing/',
          },
          {
            index: '03',
            title: 'Service network',
            description: 'Institutions and working relationships explain how resources are organised.',
            meta: 'Resource overview',
            href: '/en/network/',
          },
        ],
      },
      {
        kind: 'table',
        tone: 'tint',
        head: {
          eyebrow: '03 · Comparison table',
          title: 'Tables: aligned fields, scrollable on small screens',
          lede: 'Headers and body cells align by column; narrow screens keep horizontal scrolling by default, or switch to a stacked layout.',
        },
        caption: 'Standard handling of a template block',
        headers: ['Stage', 'Data side', 'Render side'],
        rows: [
          ['Write', 'Fill copy into the Head / Block contract', 'No content authoring'],
          ['Validate', 'defineChannelPage checks bilingual parity', 'Whitelist for tone / columns / variant'],
          ['Render', 'No class names or inline styles', 'Map kind to shared classes'],
        ],
        narrow: 'scroll',
      },
      {
        kind: 'principles',
        tone: 'tint',
        head: {
          eyebrow: '04 · Principles',
          title: 'Put constraints in the mechanism, not in reminders',
        },
        numbered: true,
        items: [
          { title: 'Structure first', text: 'Agree the block type and fields before writing copy, so layout never drifts with content.' },
          { title: 'Bilingual parity', text: 'Block count, order and item lengths must match; differences fail at build time.' },
          { title: 'Styles in one place', text: 'No class names or inline styles in data; visual changes happen only in the shared renderer.' },
        ],
      },
      {
        kind: 'faq',
        head: {
          eyebrow: '05 · FAQ',
          title: 'Common questions about the template mechanism',
          lede: 'These questions concern content maintenance only and contain no medical advice.',
        },
        items: [
          {
            question: 'Do I need to write CSS for a new channel page?',
            answer: 'No. The route passes only copy and block data; shared components map kind and tone to styles.',
          },
          {
            question: 'What happens if the bilingual data diverges?',
            answer: 'defineChannelPage throws at build time with the exact block and field, so mismatches never reach production.',
          },
          {
            question: 'Can block order be customised?',
            answer: 'Yes. The blocks array is the page order; both locales must keep the same order and count.',
          },
        ],
      },
      {
        kind: 'callout',
        variant: 'gold',
        head: {
          eyebrow: '06 · Callout',
          title: 'This is a quotation-style note',
        },
        body: 'This showcase exists only to verify the template mechanism. It is not a service commitment or a source of medical information.',
        items: ['Neutral copy: no diagnosis, efficacy or resource guarantees.', 'For publication, replace it with reviewed copy from the content owner.'],
      },
      {
        kind: 'form',
        id: 'inquiry',
        head: {
          eyebrow: '07 · Online form',
          title: 'Request a call back',
          lede: 'The form reuses the site-wide submission flow: validation, success toast and duplicate handling stay consistent.',
        },
        form: 'inquiry',
      },
    ],
    bottomCta: {
      label: 'Explore our services',
      href: '/en/solutions/',
      variant: 'onDark',
    },
  },
});

export default showcase;
