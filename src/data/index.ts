// 内容入口：全部文案来自《狮城医疗管家用户手册》(2026-11)
// 页面结构：首页 + 四大服务 + 医疗网络 + 会员与费用（唯一收费口径）+ 管理团队 + 感兴趣 + 联系我们

import site from './site';
import nav from './nav';
import home from './home';
import membership from './membership';
import solutions from './solutions';
import pricing from './pricing';
import network from './network';
import team from './team';
import contact from './contact';
import inquiry from './inquiry';
import cookie from './cookie';

export const data = {
  site,
  nav,
  home,
  membership,
  solutions,
  pricing,
  network,
  team,
  contact,
  inquiry,
  cookie,
};

export { default as site } from './site';
export { default as nav } from './nav';
export { default as home } from './home';
export { default as membership } from './membership';
export { default as solutions } from './solutions';
export { default as pricing } from './pricing';
export { default as network } from './network';
export { default as team } from './team';
export { default as contact } from './contact';
export { default as inquiry } from './inquiry';
export { default as cookie } from './cookie';

export * from './schema';
export * from './schema-channel';
export { default as showcase } from './showcase';
