// Cookie 政策与同意面板文案（中英双语）
// 事实口径（2026-11 复核）：官网不写任何 Cookie，不含统计/广告/社交插件；
// 仅用 localStorage 记录同意选择；业务系统 /app/ 用 sessionStorage 存登录令牌；
// 唯一第三方资源是 Google Fonts（fonts.googleapis.com）。

export interface CookieBannerCopy {
  /** 面板标题 */
  title: string;
  /** 一句话说明（≤ 60 字） */
  body: string;
  /** 主按钮：接受全部 */
  acceptAll: string;
  /** 次按钮：仅必要 */
  necessaryOnly: string;
  /** 次按钮旁的内联链接：查看完整政策（在弹窗内展开） */
  policyLink: string;
  /** 关闭按钮的无障碍标签 */
  close: string;
  /** 页脚入口文案（重新打开弹窗） */
  settingsLink: string;
  /** 已选择后的 aria-live 播报 */
  saved: string;
}

export interface CookieCopy {
  banner: CookieBannerCopy;
  // 原有 Cookie 政策已整块替换为完整最新隐私声明（docs/compliance/Privacy Notice隐私声明.docx），
  // 内容见 src/data/compliance.ts 的 privacyZh / privacyEn，中英双语严格复制。
}

export const cookie: { zh: CookieCopy; en: CookieCopy } = {
  zh: {
    banner: {
      title: 'Cookie 与隐私设置',
      body: '本站不使用广告或跨站追踪 Cookie。若你同意，我们只在你的浏览器本地记录这个选择。',
      acceptAll: '全部接受',
      necessaryOnly: '仅必要',
      policyLink: '隐私声明',
      close: '关闭',
      settingsLink: 'Cookie 设置',
      saved: '已保存你的 Cookie 选择。',
    },
  },

  en: {
    banner: {
      title: 'Cookies & privacy settings',
      body: 'We use no advertising or cross-site tracking cookies. With your consent we record that choice in your browser only.',
      acceptAll: 'Accept all',
      necessaryOnly: 'Necessary only',
      policyLink: 'Privacy Notice',
      close: 'Close',
      settingsLink: 'Cookie settings',
      saved: 'Your cookie choice has been saved.',
    },
  },
};

export default cookie;
