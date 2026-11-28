// Authentication: scrypt password hashes, opaque session tokens (only their SHA-256 is stored),
// and a short-lived "elevated" window for the parent area on a device the child also uses.
import { scryptSync, randomBytes, timingSafeEqual, createHash } from 'node:crypto';

export const SESSION_MS = 30 * 86400000;
export const ELEVATED_MS = 20 * 60000;

export function hashPassword(pw) {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString('hex')}$${scryptSync(pw, salt, 64).toString('hex')}`;
}
export function verifyPassword(pw, stored) {
  const [alg, salt, hash] = String(stored).split('$');
  if (alg !== 'scrypt' || !salt || !hash) return false;
  const a = Buffer.from(hash, 'hex'), b = scryptSync(String(pw), Buffer.from(salt, 'hex'), 64);
  return a.length === b.length && timingSafeEqual(a, b);
}
const sha = (t) => createHash('sha256').update(t).digest('hex');

export function createSession(db, familyId, now = Date.now()) {
  const token = randomBytes(32).toString('base64url');
  db.prepare('INSERT INTO sessions (token_hash, family_id, created, expires) VALUES (?, ?, ?, ?)').run(sha(token), familyId, now, now + SESSION_MS);
  return token;
}
export function getSession(db, token, now = Date.now()) {
  if (!token) return null;
  const s = db.prepare('SELECT * FROM sessions WHERE token_hash = ?').get(sha(token));
  if (!s || s.expires < now) return null;
  return { ...s, elevated: s.elevated_until > now };
}
export const elevate = (db, token, now = Date.now()) => db.prepare('UPDATE sessions SET elevated_until = ? WHERE token_hash = ?').run(now + ELEVATED_MS, sha(token));
export const dropElevation = (db, token) => db.prepare('UPDATE sessions SET elevated_until = 0 WHERE token_hash = ?').run(sha(token));
export const destroySession = (db, token) => db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha(token));

/** Tiny in-memory limiter for password endpoints. */
export function makeLimiter(max = 8, windowMs = 600000) {
  const hits = new Map();
  return (key, now = Date.now()) => {
    const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
    arr.push(now); hits.set(key, arr);
    return arr.length <= max;
  };
}
