// 导航：href 为不含 locale 前缀的站内路径，由页面层拼接 /zh、/en。
import type { NavData } from './schema';

const nav: NavData = {
  items: [
    { label: '首页', href: '/' },
    { label: '四大服务', href: '/solutions/' },
    { label: '医疗网络', href: '/network/' },
    { label: '会员与费用', href: '/pricing/' },
    { label: '管理团队', href: '/team/' },
    { label: '关于我们', href: '/about/' },
  ],
};

export const navZh: NavData = nav;

export const navEn: NavData = {
  items: [
    { label: 'Home', href: '/' },
    { label: 'Services', href: '/solutions/' },
    { label: 'Medical network', href: '/network/' },
    { label: 'Membership & fees', href: '/pricing/' },
    { label: 'Our management', href: '/team/' },
    { label: 'About us', href: '/about/' },
  ],
};

export const navigation: { zh: NavData; en: NavData } = {
  zh: navZh,
  en: navEn,
};

export default navigation;
