import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { newsHandler } from './server/news.js';
import { aiHandler } from './server/ai.js';

const api = {
  name: 'api',
  configureServer: (s) => { s.middlewares.use('/api/news', newsHandler); s.middlewares.use('/api/ai', aiHandler); },
  configurePreviewServer: (s) => { s.middlewares.use('/api/news', newsHandler); s.middlewares.use('/api/ai', aiHandler); },
};

export default defineConfig(({ mode }) => {
  process.env.GEMINI_API_KEY ??= loadEnv(mode, process.cwd(), '').GEMINI_API_KEY;
  return { plugins: [react(), api] };
});