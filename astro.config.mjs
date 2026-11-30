// @ts-check
import { defineConfig } from 'astro/config';

import cloudflare from "@astrojs/cloudflare";

// https://astro.build/config
export default defineConfig({
  site: 'https://www.bwell.com.sg',

  i18n: {
    defaultLocale: 'zh',
    locales: ['zh', 'en'],
    routing: {
      prefixDefaultLocale: true,
      // 关闭 Astro 内置的「/ -> /zh/」自动跳转，改由 src/pages/index.astro 自行实现
      redirectToDefaultLocale: false,
    },
  },

  // 根路径 / -> /zh/ 由 src/pages/index.astro 实现（meta refresh 重定向）

  adapter: cloudflare()
});