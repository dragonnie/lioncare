// Source: PDF p.1-11（精简数据入口）
// 保留模块：site / nav / home / membership / solutions / pricing / contact / inquiry
// 页面结构：首页（权益摘要）+ 解决方案 + 服务与咨询（/pricing/，唯一收费口径）+ 很感兴趣（/inquire/）+ 联系我们

import site from './site';
import nav from './nav';
import home from './home';
import membership from './membership';
import solutions from './solutions';
import pricing from './pricing';
import sales from './sales';
import contact from './contact';
import inquiry from './inquiry';

export const data = {
  site,
  nav,
  home,
  membership,
  solutions,
  pricing,
  sales,
  contact,
  inquiry,
};

export { default as site } from './site';
export { default as nav } from './nav';
export { default as home } from './home';
export { default as membership } from './membership';
export { default as solutions } from './solutions';
export { default as pricing } from './pricing';
export { default as sales } from './sales';
export { default as contact } from './contact';
export { default as inquiry } from './inquiry';

export * from './schema';
