// Source: PDF p.1-11
// href 为不含 locale 前缀的站内路径，由页面层拼接 /zh、/en。
import type { NavData } from './schema';

const nav: NavData = {
  items: [
    { label: '首页', href: '/' },
    { label: '年度会员', href: '/membership/' },
    { label: '解决方案', href: '/solutions/' },
    { label: '收费结构', href: '/pricing/' },
    { label: '联系我们', href: '/contact/' },
  ],
};

export const navZh: NavData = nav;

export const navEn: NavData = {
  items: [
    { label: 'Home', href: '/' },
    { label: 'Membership', href: '/membership/' },
    { label: 'Solutions', href: '/solutions/' },
    { label: 'Pricing', href: '/pricing/' },
    { label: 'Contact', href: '/contact/' },
  ],
};

export const navigation: { zh: NavData; en: NavData } = {
  zh: navZh,
  en: navEn,
};

export default navigation;
