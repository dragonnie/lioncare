/**
 * 模板化频道页数据契约（v2.5 · 冻结）
 *
 * 设计边界：
 *  - 本文件只描述「数据长什么样」+ 运行时 fail-fast 校验，不含任何 CSS 类名、内联样式或视图细节。
 *  - 枚举值在此收口；渲染层按 kind / tone 白名单映射到共享类，数据层不得绕过。
 *  - Width 不进数据（由渲染器按 kind 固定）；CtaVariant 没有 'text'（.btn--text 已作废）。
 */

import type { Locale } from '../utils/i18n';

/* ============ 1. 基础枚举与原子类型 ============ */

export type Bilingual<T> = Record<Locale, T>;

/** 区块底色：default → .section / tint → .section--tint.grain / dark → .section--dark.grain */
export type Tone = 'default' | 'tint' | 'dark';

/** 内容宽度：仅由渲染器按 kind 决定，禁止写入数据 */
export type Width = 'narrow' | 'default' | 'wide';

/** 卡片列数：≤960 降 2 列、≤640 降 1 列 */
export type Columns = 2 | 3 | 4 | 'auto';

/** 按钮变体：没有 text */
export type CtaVariant = 'primary' | 'onDark';

export interface Cta {
  label: string;
  href: string;
  variant?: CtaVariant;
}

/** 中文页可带 englishTitle；英文页禁止携带（类型层面拦截） */
export type Head<L extends Locale> = {
  eyebrow?: string;
  title?: string;
  lede?: string;
} & (L extends 'zh' ? { englishTitle?: string } : { englishTitle?: never });

export interface BlockShell {
  id?: string;
  tone?: Tone;
  cta?: Cta;
  revealOrder?: 0 | 1 | 2 | 3;
}

export type ComplianceDocKey = 'about' | 'disclaimer' | 'privacyNotice';

export interface CardItem {
  title: string;
  description?: string;
  meta?: string;
  index?: string;
  href?: string;
}

/* ============ 2. 区块联合类型 ============ */

export type Block<L extends Locale> =
  | (BlockShell & { kind: 'intro'; head: Head<L>; paragraphs?: string[] })
  | (BlockShell & { kind: 'cards'; head: Head<L>; columns?: Columns; items: CardItem[] })
  | (BlockShell & {
      kind: 'table';
      head: Head<L>;
      caption?: string;
      headers: string[];
      rows: string[][];
      narrow?: 'scroll' | 'stack';
    })
  | (BlockShell & {
      kind: 'principles';
      head: Head<L>;
      numbered?: boolean;
      items: Array<string | { title: string; text: string }>;
    })
  | (BlockShell & {
      kind: 'faq';
      head: Head<L>;
      items: Array<{ question: string; answer: string }>;
    })
  | (BlockShell & { kind: 'form'; head: Head<L>; form: 'inquiry' | 'contact' })
  | (Omit<BlockShell, 'tone'> & {
      kind: 'prose';
      docKey: ComplianceDocKey;
      sectionHead?: boolean;
      suppressFirstHeading?: boolean;
    })
  | (BlockShell & {
      kind: 'callout';
      variant: 'gold' | 'dark';
      head?: Head<L>;
      body: string;
      items?: string[];
    });

export interface ChannelPage<L extends Locale> {
  slug: string;
  header: Head<L> & { cta?: Cta; keepTitleOnMobile?: boolean };
  seo: { title: string; description: string };
  blocks: Block<L>[];
  bottomCta?: Cta;
}

export interface ChannelPagePair {
  zh: ChannelPage<'zh'>;
  en: ChannelPage<'en'>;
}

/* ============ 3. 白名单常量（数据层与渲染层共用） ============ */

export const TONE_VALUES = ['default', 'tint', 'dark'] as const satisfies readonly Tone[];
export const COLUMN_VALUES = [2, 3, 4, 'auto'] as const satisfies readonly Columns[];
export const CTA_VARIANT_VALUES = ['primary', 'onDark'] as const satisfies readonly CtaVariant[];
export const CALLOUT_VARIANT_VALUES = ['gold', 'dark'] as const;
export const KIND_VALUES = [
  'intro',
  'cards',
  'table',
  'principles',
  'faq',
  'form',
  'prose',
  'callout',
] as const;
export const DOC_KEY_VALUES = ['about', 'disclaimer', 'privacyNotice'] as const satisfies readonly ComplianceDocKey[];
export const FORM_VALUES = ['inquiry', 'contact'] as const;
export const NARROW_VALUES = ['scroll', 'stack'] as const;
export const REVEAL_VALUES = [0, 1, 2, 3] as const satisfies readonly (0 | 1 | 2 | 3)[];

/* ============ 4. 运行时校验（fail-fast） ============ */

function fail(path: string, reason: string): never {
  throw new Error(`[defineChannelPage] ${path}: ${reason}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function assertString(value: unknown, path: string, required = false): void {
  if (value === undefined && !required) return;
  if (typeof value !== 'string') fail(path, required ? '必填字符串' : '必须是字符串');
}

function assertStringArray(value: unknown, path: string, required = false): void {
  if (value === undefined && !required) return;
  if (!Array.isArray(value)) fail(path, '必须是数组');
  value.forEach((item, i) => assertString(item, `${path}[${i}]`, true));
}

function assertEnum(value: unknown, allowed: readonly unknown[], path: string): void {
  if (typeof value !== 'string' && typeof value !== 'number') {
    fail(path, `非法枚举值（允许：${allowed.join(' | ')}）`);
  }
  if (!allowed.includes(value)) {
    fail(path, `非法枚举值 ${JSON.stringify(value)}（允许：${allowed.join(' | ')}）`);
  }
}

function assertCta(value: unknown, path: string): void {
  if (value === undefined) return;
  if (!isRecord(value)) fail(path, 'cta 必须是对象');
  assertString(value.label, `${path}.label`, true);
  assertString(value.href, `${path}.href`, true);
  if (value.variant !== undefined) {
    assertEnum(value.variant, CTA_VARIANT_VALUES, `${path}.variant`);
  }
}

function assertHead(value: unknown, locale: Locale, path: string): void {
  if (!isRecord(value)) fail(path, 'head 必须是对象');
  for (const key of ['eyebrow', 'title', 'lede'] as const) {
    assertString(value[key], `${path}.${key}`);
  }
  if (locale === 'zh') {
    assertString(value.englishTitle, `${path}.englishTitle`);
  } else if (value.englishTitle !== undefined) {
    fail(`${path}.englishTitle`, '英文页禁止 englishTitle');
  }
}

/** 数据层不得携带任何表现层信息 */
function assertNoPresentationKeys(value: unknown, path: string, depth = 0): void {
  if (depth > 12) return;
  if (Array.isArray(value)) {
    value.forEach((item, i) => assertNoPresentationKeys(item, `${path}[${i}]`, depth + 1));
    return;
  }
  if (!isRecord(value)) return;
  for (const key of Object.keys(value)) {
    if (key === 'style' || key === 'class' || key === 'className') {
      fail(`${path}.${key}`, '数据层禁止 CSS 类名 / 内联 style');
    }
    assertNoPresentationKeys(value[key], `${path}.${key}`, depth + 1);
  }
}

function assertCardItem(value: unknown, path: string): void {
  if (!isRecord(value)) fail(path, '卡片项必须是对象');
  assertString(value.title, `${path}.title`, true);
  for (const key of ['description', 'meta', 'index', 'href'] as const) {
    assertString(value[key], `${path}.${key}`);
  }
}

function assertBlock(value: unknown, locale: Locale, path: string): void {
  if (!isRecord(value)) fail(path, 'block 必须是对象');
  assertNoPresentationKeys(value, path);
  assertEnum(value.kind, KIND_VALUES, `${path}.kind`);

  assertString(value.id, `${path}.id`);
  assertCta(value.cta, `${path}.cta`);
  if (value.revealOrder !== undefined) {
    assertEnum(value.revealOrder, REVEAL_VALUES, `${path}.revealOrder`);
  }
  if (value.kind !== 'prose' && value.tone !== undefined) {
    assertEnum(value.tone, TONE_VALUES, `${path}.tone`);
  }
  if (value.kind === 'prose' && 'tone' in value) {
    fail(`${path}.tone`, 'prose 区块不接受 tone');
  }

  switch (value.kind) {
    case 'intro':
      assertHead(value.head, locale, `${path}.head`);
      assertStringArray(value.paragraphs, `${path}.paragraphs`);
      break;
    case 'cards':
      assertHead(value.head, locale, `${path}.head`);
      if (value.columns !== undefined) assertEnum(value.columns, COLUMN_VALUES, `${path}.columns`);
      if (!Array.isArray(value.items)) fail(`${path}.items`, '必须是数组');
      value.items.forEach((item, i) => assertCardItem(item, `${path}.items[${i}]`));
      break;
    case 'table':
      assertHead(value.head, locale, `${path}.head`);
      assertString(value.caption, `${path}.caption`);
      assertStringArray(value.headers, `${path}.headers`, true);
      if (!Array.isArray(value.rows)) fail(`${path}.rows`, '必须是数组');
      value.rows.forEach((row, i) => assertStringArray(row, `${path}.rows[${i}]`, true));
      if (value.narrow !== undefined) assertEnum(value.narrow, NARROW_VALUES, `${path}.narrow`);
      break;
    case 'principles':
      assertHead(value.head, locale, `${path}.head`);
      if (value.numbered !== undefined && typeof value.numbered !== 'boolean') {
        fail(`${path}.numbered`, '必须是布尔值');
      }
      if (!Array.isArray(value.items)) fail(`${path}.items`, '必须是数组');
      value.items.forEach((item, i) => {
        const itemPath = `${path}.items[${i}]`;
        if (typeof item === 'string') return;
        if (!isRecord(item)) fail(itemPath, '必须是字符串或 { title, text }');
        assertString(item.title, `${itemPath}.title`, true);
        assertString(item.text, `${itemPath}.text`, true);
      });
      break;
    case 'faq':
      assertHead(value.head, locale, `${path}.head`);
      if (!Array.isArray(value.items)) fail(`${path}.items`, '必须是数组');
      value.items.forEach((item, i) => {
        const itemPath = `${path}.items[${i}]`;
        if (!isRecord(item)) fail(itemPath, '必须是对象');
        assertString(item.question, `${itemPath}.question`, true);
        assertString(item.answer, `${itemPath}.answer`, true);
      });
      break;
    case 'form':
      assertHead(value.head, locale, `${path}.head`);
      assertEnum(value.form, FORM_VALUES, `${path}.form`);
      break;
    case 'prose':
      assertEnum(value.docKey, DOC_KEY_VALUES, `${path}.docKey`);
      for (const key of ['sectionHead', 'suppressFirstHeading'] as const) {
        if (value[key] !== undefined && typeof value[key] !== 'boolean') {
          fail(`${path}.${key}`, '必须是布尔值');
        }
      }
      break;
    case 'callout':
      assertEnum(value.variant, CALLOUT_VARIANT_VALUES, `${path}.variant`);
      assertString(value.body, `${path}.body`, true);
      assertStringArray(value.items, `${path}.items`);
      if (value.head !== undefined) assertHead(value.head, locale, `${path}.head`);
      break;
  }
}

function assertPage(page: unknown, locale: Locale, path: string): void {
  if (!isRecord(page)) fail(path, '频道页必须是对象');
  assertNoPresentationKeys(page, path);
  assertString(page.slug, `${path}.slug`, true);
  assertHead(page.header, locale, `${path}.header`);
  assertCta(page.header && isRecord(page.header) ? page.header.cta : undefined, `${path}.header.cta`);
  if (
    page.header &&
    isRecord(page.header) &&
    page.header.keepTitleOnMobile !== undefined &&
    typeof page.header.keepTitleOnMobile !== 'boolean'
  ) {
    fail(`${path}.header.keepTitleOnMobile`, '必须是布尔值');
  }
  if (!isRecord(page.seo)) fail(`${path}.seo`, '必须是对象');
  assertString(page.seo.title, `${path}.seo.title`, true);
  assertString(page.seo.description, `${path}.seo.description`, true);
  assertCta(page.bottomCta, `${path}.bottomCta`);

  if (!Array.isArray(page.blocks) || page.blocks.length === 0) {
    fail(`${path}.blocks`, '至少需要 1 个区块');
  }
  page.blocks.forEach((block, i) => assertBlock(block, locale, `${path}.blocks[${i}]`));
}

function arrayLength(value: unknown): number | undefined {
  return Array.isArray(value) ? value.length : undefined;
}

function recordOf(value: unknown): Record<string, unknown> {
  return value as unknown as Record<string, unknown>;
}

/** 双语对等：数量、kind 顺序、items / headers / rows / paragraphs 长度、id / tone / columns 等表现开关 */
function assertParity(zh: ChannelPage<'zh'>, en: ChannelPage<'en'>): void {
  if (zh.slug !== en.slug) {
    fail('slug', `中英 slug 不一致：zh=${zh.slug} / en=${en.slug}`);
  }
  if (zh.blocks.length !== en.blocks.length) {
    fail('blocks', `中英区块数量不一致：zh=${zh.blocks.length} / en=${en.blocks.length}`);
  }

  zh.blocks.forEach((zhBlock, i) => {
    const enBlock = en.blocks[i];
    const path = `blocks[${i}]`;
    if (zhBlock.kind !== enBlock.kind) {
      fail(`${path}.kind`, `kind 顺序不一致：zh=${zhBlock.kind} / en=${enBlock.kind}`);
    }
    const z = recordOf(zhBlock);
    const e = recordOf(enBlock);

    if (z.id !== e.id) fail(`${path}.id`, `zh=${String(z.id)} / en=${String(e.id)}`);
    if (z.tone !== e.tone) fail(`${path}.tone`, `zh=${String(z.tone)} / en=${String(e.tone)}`);
    if (z.columns !== e.columns) {
      fail(`${path}.columns`, `zh=${String(z.columns)} / en=${String(e.columns)}`);
    }
    if (z.variant !== e.variant) {
      fail(`${path}.variant`, `zh=${String(z.variant)} / en=${String(e.variant)}`);
    }
    if (z.variant !== undefined && zhBlock.kind === 'callout' && enBlock.kind === 'callout') {
      if (zhBlock.variant !== enBlock.variant) {
        fail(`${path}.variant`, `zh=${zhBlock.variant} / en=${enBlock.variant}`);
      }
    }
    if (z.numbered !== e.numbered) {
      fail(`${path}.numbered`, `zh=${String(z.numbered)} / en=${String(e.numbered)}`);
    }

    for (const key of ['items', 'headers', 'rows', 'paragraphs'] as const) {
      const zLen = arrayLength(z[key]);
      const eLen = arrayLength(e[key]);
      if (zLen === undefined && eLen === undefined) continue;
      if (zLen !== eLen) fail(`${path}.${key}`, `长度不一致：zh=${zLen} / en=${eLen}`);
    }

    if (Array.isArray(z.rows) && Array.isArray(e.rows)) {
      z.rows.forEach((row, rowIndex) => {
        if (arrayLength(row) !== arrayLength((e.rows as unknown[][])[rowIndex])) {
          fail(`${path}.rows[${rowIndex}]`, '单元格数量不一致');
        }
      });
    }
  });
}

/**
 * 定义频道页双语对：结构不合法或双语不对等时立即抛错（构建期即暴露，不留到线上）。
 * 返回原对象，不克隆、不改写。
 */
export function defineChannelPage<P extends ChannelPagePair>(pair: P): P {
  if (!isRecord(pair)) fail('pair', '必须传入 { zh, en }');
  assertPage(pair.zh, 'zh', 'zh');
  assertPage(pair.en, 'en', 'en');
  assertParity(pair.zh, pair.en);
  return pair;
}
