// Source: PDF p.1-11（精简数据入口）
// 保留模块：site / nav / home / membership / solutions / pricing / contact
// 首页已集成 journey / solutions / pricing 区块，无需独立内页

import site from './site';
import nav from './nav';
import home from './home';
import membership from './membership';
import solutions from './solutions';
import pricing from './pricing';
import sales from './sales';
import contact from './contact';

export const data = {
  site,
  nav,
  home,
  membership,
  solutions,
  pricing,
  sales,
  contact,
};

export { default as site } from './site';
export { default as nav } from './nav';
export { default as home } from './home';
export { default as membership } from './membership';
export { default as solutions } from './solutions';
export { default as pricing } from './pricing';
export { default as sales } from './sales';
export { default as contact } from './contact';

export * from './schema';
