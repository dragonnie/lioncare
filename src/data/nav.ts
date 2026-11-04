// Source: PDF p.1-11
// href 为不含 locale 前缀的站内路径，由页面层拼接 /zh、/en。
import type { NavData } from './schema';

const nav: NavData = {
  items: [
    { label: '首页', href: '/' },
    { label: '服务与咨询', href: '/pricing/' },
    { label: '解决方案', href: '/solutions/' },
    { label: '很感兴趣', href: '/inquire/' },
    { label: '联系我们', href: '/contact/' },
  ],
};

export const navZh: NavData = nav;

export const navEn: NavData = {
  items: [
    { label: 'Home', href: '/' },
    { label: 'Services & consultation', href: '/pricing/' },
    { label: 'Solutions', href: '/solutions/' },
    { label: 'I’m interested', href: '/inquire/' },
    { label: 'Contact', href: '/contact/' },
  ],
};

export const navigation: { zh: NavData; en: NavData } = {
  zh: navZh,
  en: navEn,
};

export default navigation;
