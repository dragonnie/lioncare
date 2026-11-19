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

export interface CookiePolicySection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
}

export interface CookiePolicyCopy {
  title: string;
  englishTitle: string;
  lead: string;
  updatedLabel: string;
  updated: string;
  sections: CookiePolicySection[];
  contactLabel: string;
  /** 「联系我们」链接指向的站内路径（含 locale 前缀由页面层拼接） */
  contactHref: string;
}

export interface CookieCopy {
  banner: CookieBannerCopy;
  policy: CookiePolicyCopy;
}

export const cookie: { zh: CookieCopy; en: CookieCopy } = {
  zh: {
    banner: {
      title: 'Cookie 与隐私设置',
      body: '本站不使用广告或跨站追踪 Cookie。若你同意，我们只在你的浏览器本地记录这个选择。',
      acceptAll: '全部接受',
      necessaryOnly: '仅必要',
      policyLink: 'Cookie 政策',
      close: '关闭',
      settingsLink: 'Cookie 设置',
      saved: '已保存你的 Cookie 选择。',
    },
    policy: {
      title: 'Cookie 政策',
      englishTitle: 'Cookie Policy',
      lead: '本页说明狮城医管家官网（www.bwell.com.sg）如何使用 Cookie 与浏览器本地存储。一句话结论：官网当前不使用任何广告、统计或跨站追踪 Cookie。',
      updatedLabel: '最后更新',
      updated: '2026 年 11 月 19 日',
      sections: [
        {
          heading: '本站当前实际使用的内容',
          list: [
            '同意记录（localStorage，键名 lioncare-cookie-consent）：保存你的选择（「仅必要」或「全部接受」）与选择时间，用于避免重复询问。该记录仅存于你的设备，不会上传到服务器；保存期 180 天，或直到你清除浏览器数据。',
            '语言版本：通过网址路径（/zh/、/en/）区分，不使用 Cookie 记录。',
            '业务系统登录（/app/）：使用 sessionStorage 保存登录令牌，关闭标签页即失效，不写入 Cookie。',
          ],
        },
        {
          heading: '第三方资源',
          paragraphs: [
            '页面字体通过 Google Fonts（fonts.googleapis.com）加载。加载时浏览器会向 Google 发起请求，Google 可能据此获知你的 IP 地址与浏览器信息；该请求不代表本站写入 Cookie，本站也无法控制 Google 侧的处理方式。',
            '若你的网络无法访问该服务，页面会自动回退到系统字体，功能与内容不受影响。',
          ],
        },
        {
          heading: '本站不会做的事',
          list: [
            '不投放个性化或再营销广告。',
            '不做跨站行为追踪，不建立访客画像。',
            '不向第三方出售或共享访客数据。',
            '页面不包含社交插件与第三方统计脚本。',
          ],
        },
        {
          heading: '如果将来引入访问统计',
          paragraphs: [
            '若日后启用访问统计（例如页面浏览量），相关脚本只会在你选择「全部接受」后才加载；选择「仅必要」时不会加载任何统计脚本。政策如有变更，会在本页标注更新日期。',
          ],
        },
        {
          heading: '如何修改或撤回选择',
          paragraphs: [
            '页脚的「Cookie 设置」可随时重新打开选择面板并改选。',
            '清除浏览器中本站的站点数据会一并删除同意记录，下次访问将重新询问。',
          ],
        },
        {
          heading: '联系我们',
          paragraphs: [
            '电话：+65 8097 7064（中文、英文接听）。',
            '运营主体：BRIGHTON WELLNESS TECHNOLOGIES PTE. LTD.，808 French Road, #05-155, Kitchener Complex, Singapore 200808。',
          ],
        },
      ],
      contactLabel: '如对本政策有疑问，请通过「联系我们」页面的方式与我们沟通。',
      contactHref: '/contact/',
    },
  },

  en: {
    banner: {
      title: 'Cookies & privacy settings',
      body: 'We use no advertising or cross-site tracking cookies. With your consent we record that choice in your browser only.',
      acceptAll: 'Accept all',
      necessaryOnly: 'Necessary only',
      policyLink: 'Cookie policy',
      close: 'Close',
      settingsLink: 'Cookie settings',
      saved: 'Your cookie choice has been saved.',
    },
    policy: {
      title: 'Cookie Policy',
      englishTitle: 'Cookie 政策',
      lead: 'This page explains how the LionCare website (www.bwell.com.sg) uses cookies and browser storage. In one line: the website currently sets no advertising, analytics or cross-site tracking cookies.',
      updatedLabel: 'Last updated',
      updated: '19 November 2026',
      sections: [
        {
          heading: 'What the website actually stores',
          list: [
            'Consent record (localStorage, key lioncare-cookie-consent): your choice ("Necessary only" or "Accept all") and the time you made it, so we do not ask again. It stays on your device, is never uploaded to our servers, and is kept for 180 days or until you clear your browser data.',
            'Language: selected through the URL path (/zh/, /en/). No cookie is used.',
            'Business system sign-in (/app/): the access token is kept in sessionStorage and expires when you close the tab. No cookie is written.',
          ],
        },
        {
          heading: 'Third-party resources',
          paragraphs: [
            'Web fonts are loaded from Google Fonts (fonts.googleapis.com). Your browser makes a request to Google, which may therefore see your IP address and browser details. That request does not mean this website sets a cookie, and we do not control how Google handles it.',
            'If the service is unreachable from your network, the page falls back to system fonts and remains fully functional.',
          ],
        },
        {
          heading: 'What we never do',
          list: [
            'No personalised or remarketing advertising.',
            'No cross-site behavioural tracking and no visitor profiling.',
            'No selling or sharing of visitor data with third parties.',
            'No social plug-ins and no third-party analytics scripts on any page.',
          ],
        },
        {
          heading: 'If analytics are introduced later',
          paragraphs: [
            'Should we add analytics (for example page views), the relevant script will only load after you choose "Accept all". Choosing "Necessary only" loads no analytics script. Any change will be reflected in the update date on this page.',
          ],
        },
        {
          heading: 'Changing or withdrawing your choice',
          paragraphs: [
            'The "Cookie settings" link in the footer reopens the panel at any time so you can change your choice.',
            'Clearing this site\'s data in your browser also deletes the consent record, and you will be asked again on your next visit.',
          ],
        },
        {
          heading: 'Contact',
          paragraphs: [
            'Phone: +65 8097 7064 (Chinese and English).',
            'Operator: BRIGHTON WELLNESS TECHNOLOGIES PTE. LTD., 808 French Road, #05-155, Kitchener Complex, Singapore 200808.',
          ],
        },
      ],
      contactLabel: 'For any question about this policy, please reach us through the contact page.',
      contactHref: '/contact/',
    },
  },
};

export default cookie;
