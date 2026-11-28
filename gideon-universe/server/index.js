// Entry point. Configuration is by environment variable (see docs/INSTALL.md).
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDb } from './db.js';
import { createApp } from './app.js';
import { validateCurriculum } from '../shared/curriculum.js';
import { aiAvailable } from './ai.js';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PORT = Number(process.env.PORT) || 8787;
const DB_PATH = process.env.GU_DB || resolve(ROOT, 'data', 'universe.db');

const errs = validateCurriculum();
if (errs.length) { console.error('Curriculum graph is invalid:', errs); process.exit(1); }

const db = openDb(DB_PATH);
const app = createApp({ db, secureCookies: process.env.GU_SECURE_COOKIES === '1' });
app.purge();
setInterval(() => { try { app.purge(); } catch (e) { console.error('[purge]', e); } }, 6 * 3600000).unref();

const server = createServer((req, res) => app.handle(req, res));
server.listen(PORT, process.env.HOST || '0.0.0.0', () => {
  console.log(`Gideon's Universe is running on http://localhost:${PORT}`);
  console.log(`  database: ${DB_PATH}`);
  console.log(`  AI tutor: ${aiAvailable() ? 'enabled (Claude)' : 'built-in mode (set ANTHROPIC_API_KEY to enable Claude)'}`);
});
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { server.close(() => { db.close(); process.exit(0); }); });
