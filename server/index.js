import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { authRouter } from './auth.js';
import { api, receiptPage } from './routes.js';
import { geminiEnabled, geminiModel } from './gemini.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
    'X-Frame-Options': 'DENY',
    'Permissions-Policy': 'microphone=(self)',
    'Content-Security-Policy': "default-src 'self'; media-src 'self' blob:; img-src 'self' data:; connect-src 'self'; style-src 'self'; script-src 'self'; frame-ancestors 'none'",
  });
  next();
});
app.use(express.json({ limit: '4mb' }));

app.get('/api/health', (req, res) => res.json({ ok: true, mode: geminiEnabled() ? 'gemini' : 'keyless', model: geminiEnabled() ? geminiModel() : null }));
app.use('/api/auth', authRouter);
app.use('/api', api);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

app.get('/r/:token', receiptPage);
app.use('/shared', express.static(join(root, 'shared')));
app.use(express.static(join(root, 'web')));
app.get('*', (req, res) => res.sendFile(join(root, 'web', 'index.html')));

app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' });
  console.error('[server]', err);
  res.status(500).json({ error: 'Something went wrong' });
});

const port = Number(process.env.PORT) || 3000;
if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => console.log(`[server] Bol Khata on http://localhost:${port} (mode: ${geminiEnabled() ? 'gemini ' + geminiModel() : 'keyless'})`));
}
export default app;
