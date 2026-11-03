/**
 * i18n 工具：locale 类型、路径解析与语言切换 href 计算
 */

export type Locale = 'zh' | 'en';

export const locales: readonly Locale[] = ['zh', 'en'] as const;

export const defaultLocale: Locale = 'zh';

/** 语言的显示名称（用于 LocaleSwitcher 占位） */
export const localeLabels: Record<Locale, string> = {
  zh: '中文',
  en: 'English',
};

/** 判断任意字符串是否为受支持的 locale */
export function isLocale(value: string | undefined | null): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value);
}

/**
 * 从任意 pathname 中解析 locale。
 * 例如 /zh/services/ -> 'zh'，/en -> 'en'，未知路径回退 defaultLocale。
 */
export function getLocaleFromPath(pathname: string): Locale {
  const segment = pathname.split('/').filter(Boolean)[0];
  return isLocale(segment) ? segment : defaultLocale;
}

/**
 * 计算「切换语言」后的 href：保持 /zh/** 与 /en/** 的其余路径不变。
 *
 * switchLocaleHref('/zh/services/', 'en') => '/en/services/'
 * switchLocaleHref('/en', 'zh')            => '/zh'
 * switchLocaleHref('/unknown', 'en')       => '/en/'
 */
export function switchLocaleHref(pathname: string, target: Locale): string {
  const segments = pathname.split('/').filter(Boolean);

  // 去掉当前 locale 前缀，保留其余路径段
  if (isLocale(segments[0])) {
    segments.shift();
  }

  const tail = segments.join('/');
  return tail ? `/${target}/${tail}` : `/${target}/`;
}

/** 当前 href 是否已是目标语言 */
export function isSameLocale(pathname: string, target: Locale): boolean {
  return getLocaleFromPath(pathname) === target;
}
