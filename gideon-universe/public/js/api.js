// Server API + offline queue. Attempts are applied to the local model immediately (same shared
// code as the server) and synced when a connection is available; uids make replays idempotent.
import { localCall } from './local-backend.js';

const QKEY = 'gu.queue.v1';
export const STANDALONE = !!window.GU_STANDALONE; // single-file build: no server, data stays in this browser

async function call(method, path, body) {
  if (STANDALONE) return localCall(method, path, body);
  const res = await fetch(path, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' });
  let data = null; try { data = await res.json(); } catch { /* empty */ }
  if (!res.ok) throw Object.assign(new Error(data?.error || `Request failed (${res.status})`), { status: res.status, data });
  return data;
}
export const api = { get: (p) => call('GET', p), post: (p, b) => call('POST', p, b || {}) };

const readQ = () => { try { return JSON.parse(localStorage.getItem(QKEY)) || []; } catch { return []; } };
const writeQ = (q) => { try { localStorage.setItem(QKEY, JSON.stringify(q.slice(-500))); } catch { /* storage full or blocked */ } };
export const queued = () => readQ().length;

let syncing = false;
/** Send queued attempts. Returns the authoritative model, or null if still offline. */
export async function sync() {
  if (syncing) return null;
  const q = readQ(); if (!q.length) return null;
  syncing = true;
  try { const out = await api.post('/api/attempts', { attempts: q }); writeQ(readQ().slice(q.length)); return out; }
  catch (e) { if (e.status === 401) throw e; return null; }
  finally { syncing = false; }
}
export function enqueueAttempt(a) { const q = readQ(); q.push(a); writeQ(q); }
export const fire = (path, body) => api.post(path, body).catch(() => null); // best-effort (events, signals)
