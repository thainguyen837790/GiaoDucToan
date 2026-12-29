import express from 'express';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import router from './routes/platform.js';
import authRouter from './routes/auth.js';

export const app = express();
app.use(express.json({ limit: '100kb' }));
app.use('/api/auth', authRouter);
app.use('/api', router);
app.use('/api', (req, res) => res.status(404).json({ error: 'Không tìm thấy API' }));

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get('/{*path}', (req, res) => res.sendFile(dist + 'index.html'));
}
app.use((error, req, res, next) => res.status(400).json({ error: error.message || 'Có lỗi xảy ra' }));