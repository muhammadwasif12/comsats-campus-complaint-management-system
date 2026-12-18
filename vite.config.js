import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  publicDir: 'client/public',
  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:3000'
    }
  },
  build: {
    outDir: 'client/dist',
    emptyOutDir: true
  }
});
