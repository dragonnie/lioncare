import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// dev 时代理到本地后端(生产由 apps/server 同源托管,无需代理)
export default defineConfig({
  base: '/app/',
  plugins: [react()],
  server: {
    port: <REDACTED_PORT>,
    host: '127.0.0.1',
    proxy: {
      '/api': 'http://127.0.0.1:<REDACTED_PORT>',
      '/uploads': 'http://127.0.0.1:<REDACTED_PORT>',
    },
  },
  build: { outDir: 'dist', sourcemap: false },
});
