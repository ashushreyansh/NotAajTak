// Production server: serves the built site and the API
import { createServer } from 'node:http';
import sirv from 'sirv';
import { handleApi } from './routes.js';

try { process.loadEnvFile(); } catch { /* no .env file: the host provides the variables */ }

const files = sirv('dist', { single: true });
const port = process.env.PORT || 3000;

createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  if (!handleApi(req, res)) files(req, res);
}).listen(port, () => console.log(`Running on http://localhost:${port}`));