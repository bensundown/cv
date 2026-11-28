// Consistent online backup of the SQLite database (safe while the server is running).
// Usage: npm run backup [-- /path/to/backups]     Restore: stop the server, copy a backup over data/universe.db
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const src = process.env.GU_DB || resolve(ROOT, 'data', 'universe.db');
const dir = resolve(process.argv[2] || join(ROOT, 'data', 'backups'));
const keep = Number(process.env.GU_BACKUP_KEEP) || 14;
mkdirSync(dir, { recursive: true });
const out = join(dir, `universe-${new Date().toISOString().replace(/[:.]/g, '-')}.db`);
const db = new DatabaseSync(src);
db.exec(`VACUUM INTO '${out.replace(/'/g, "''")}'`);
db.close();
const old = readdirSync(dir).filter((f) => /^universe-.*\.db$/.test(f)).sort().slice(0, -keep);
for (const f of old) unlinkSync(join(dir, f));
console.log(`Backup written: ${out}${old.length ? ` (removed ${old.length} old)` : ''}`);
