// Persistence: SQLite via Node's built-in driver (no native build step). Schema changes are
// append-only migrations tracked in the `migrations` table.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const MIGRATIONS = [
  { id: 1, name: 'init', sql: `
    CREATE TABLE families (id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, pass_hash TEXT NOT NULL, settings TEXT NOT NULL DEFAULT '{}', created INTEGER NOT NULL);
    CREATE TABLE consents (id INTEGER PRIMARY KEY, family_id INTEGER NOT NULL REFERENCES families(id) ON DELETE CASCADE, ts INTEGER NOT NULL, version TEXT NOT NULL, items TEXT NOT NULL);
    CREATE TABLE sessions (token_hash TEXT PRIMARY KEY, family_id INTEGER NOT NULL REFERENCES families(id) ON DELETE CASCADE, created INTEGER NOT NULL, expires INTEGER NOT NULL, elevated_until INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE learners (id INTEGER PRIMARY KEY, family_id INTEGER NOT NULL REFERENCES families(id) ON DELETE CASCADE, name TEXT NOT NULL, birth_year INTEGER, profile TEXT NOT NULL DEFAULT '{}', model TEXT NOT NULL, updated INTEGER NOT NULL);
    CREATE TABLE attempts (id INTEGER PRIMARY KEY, learner_id INTEGER NOT NULL REFERENCES learners(id) ON DELETE CASCADE, ts INTEGER NOT NULL, skill TEXT NOT NULL, type TEXT, correct INTEGER NOT NULL, hints INTEGER NOT NULL DEFAULT 0, time_ms INTEGER, tag TEXT, lang TEXT, purpose TEXT, world TEXT, uid TEXT UNIQUE);
    CREATE INDEX attempts_learner_ts ON attempts(learner_id, ts);
    CREATE TABLE events (id INTEGER PRIMARY KEY, learner_id INTEGER NOT NULL REFERENCES learners(id) ON DELETE CASCADE, ts INTEGER NOT NULL, kind TEXT NOT NULL, data TEXT NOT NULL DEFAULT '{}');
    CREATE INDEX events_learner_ts ON events(learner_id, ts);
    CREATE TABLE chat (id INTEGER PRIMARY KEY, learner_id INTEGER NOT NULL REFERENCES learners(id) ON DELETE CASCADE, ts INTEGER NOT NULL, role TEXT NOT NULL, text TEXT NOT NULL, lang TEXT, source TEXT, flagged TEXT);
    CREATE TABLE assignments (id INTEGER PRIMARY KEY, learner_id INTEGER NOT NULL REFERENCES learners(id) ON DELETE CASCADE, skill TEXT NOT NULL, note TEXT, created INTEGER NOT NULL, done INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE uploads (id INTEGER PRIMARY KEY, learner_id INTEGER NOT NULL REFERENCES learners(id) ON DELETE CASCADE, ts INTEGER NOT NULL, name TEXT NOT NULL, mime TEXT NOT NULL, size INTEGER NOT NULL, note TEXT, data BLOB, analysis TEXT, status TEXT NOT NULL DEFAULT 'stored');
    CREATE TABLE ai_content (id INTEGER PRIMARY KEY, learner_id INTEGER NOT NULL REFERENCES learners(id) ON DELETE CASCADE, kind TEXT NOT NULL, skill TEXT NOT NULL, lang TEXT NOT NULL, payload TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created INTEGER NOT NULL);
    CREATE TABLE ai_usage (id INTEGER PRIMARY KEY, ts INTEGER NOT NULL, purpose TEXT NOT NULL, model TEXT, input_tokens INTEGER, output_tokens INTEGER);
  ` },
];

export function openDb(path) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 3000;');
  db.exec('CREATE TABLE IF NOT EXISTS migrations (id INTEGER PRIMARY KEY, name TEXT NOT NULL, applied INTEGER NOT NULL)');
  const applied = new Set(db.prepare('SELECT id FROM migrations').all().map((r) => r.id));
  for (const m of MIGRATIONS) {
    if (applied.has(m.id)) continue;
    db.exec('BEGIN');
    try { db.exec(m.sql); db.prepare('INSERT INTO migrations (id, name, applied) VALUES (?, ?, ?)').run(m.id, m.name, Date.now()); db.exec('COMMIT'); }
    catch (e) { db.exec('ROLLBACK'); throw e; }
  }
  return db;
}

export const j = (s, fallback = {}) => { try { return JSON.parse(s); } catch { return fallback; } };
