import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// dev:访问 http://localhost:5173/app/
// 业务接口统一在 /app/api 下,代理到本地后端(生产由 apps/server 同源托管)
const API_TARGET = process.env.APP_API_TARGET || 'http://127.0.0.1:<REDACTED_PORT>';

export default defineConfig({
  base: '/app/',
  plugins: [react()],
  server: {
    port: 5173,
    host: '127.0.0.1',
    proxy: {
      '/app/api': API_TARGET,
    },
  },
  build: { outDir: 'dist', sourcemap: false },
});
