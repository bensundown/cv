// HTTP application: static files + JSON API. No framework - Node's http module is enough here.
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { j } from './db.js';
import { hashPassword, verifyPassword, createSession, getSession, elevate, dropElevation, destroySession, makeLimiter, SESSION_MS } from './auth.js';
import { screenInput, FIXED } from './safety.js';
import * as ai from './ai.js';
import { SKILL_BY_ID, CURRICULUM_VERSION } from '../shared/curriculum.js';
import { newModel, applyAttempt, recordSignal, status, skillState, addNote, snapshot } from '../shared/model.js';
import { insights, buildPlans, weeklySummary } from '../shared/planner.js';
import { localTutor } from '../shared/tutor-local.js';
import { validateItem } from '../shared/items.js';
import { validateVideo } from '../shared/videos.js';
import { offlineFor } from '../shared/offline.js';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon' };
export const CONSENT_VERSION = '2026-11';
const DEFAULT_SETTINGS = { aiEnabled: true, aiAutoApprove: false, sessionMinutes: 25, missionLength: 6, chatRetentionDays: 30, attemptRetentionDays: 730, keepChat: true, priorities: {}, blocked: [], langs: ['af', 'en'], homeLang: 'af' };
const DEFAULT_PROFILE = { lang: 'af', sound: true, music: false, motion: true, speech: true, avatar: { suit: '#4cc9f0', visor: '#ffd166', bot: '#f5a524' } };

class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const bad = (msg, status = 400) => { throw new HttpError(status, msg); };

export function createApp({ db, aiImpl = ai, now = () => Date.now(), secureCookies = false }) {
  const limiter = makeLimiter();
  const q = (sql) => db.prepare(sql);
  const settingsOf = (fam) => ({ ...DEFAULT_SETTINGS, ...j(fam.settings) });
  const learnerOf = (fam) => q('SELECT * FROM learners WHERE family_id = ? ORDER BY id LIMIT 1').get(fam.id);
  const saveModel = (l, m) => q('UPDATE learners SET model = ?, updated = ? WHERE id = ?').run(JSON.stringify(m), now(), l.id);
  const logUsage = (u) => q('INSERT INTO ai_usage (ts, purpose, model, input_tokens, output_tokens) VALUES (?, ?, ?, ?, ?)').run(now(), u.purpose, u.model || null, u.input_tokens || 0, u.output_tokens || 0);
  const aiOn = (settings) => aiImpl.aiAvailable() && settings.aiEnabled;

  function purge() {
    for (const fam of q('SELECT * FROM families').all()) {
      const s = settingsOf(fam), l = learnerOf(fam); if (!l) continue;
      q('DELETE FROM chat WHERE learner_id = ? AND ts < ?').run(l.id, s.keepChat ? now() - s.chatRetentionDays * 86400000 : now() + 1);
      q('DELETE FROM attempts WHERE learner_id = ? AND ts < ?').run(l.id, now() - s.attemptRetentionDays * 86400000);
    }
    q('DELETE FROM sessions WHERE expires < ?').run(now());
  }

  // ------------------------------------------------------------ route table
  const routes = {
    'GET /api/health': () => ({ ok: true, curriculum: CURRICULUM_VERSION, ai: aiImpl.aiAvailable() }),

    'GET /api/boot': (c) => {
      const families = q('SELECT COUNT(*) AS n FROM families').get().n;
      if (!c.fam) return { setup: families === 0, signedIn: false, consentVersion: CONSENT_VERSION };
      const l = learnerOf(c.fam), s = settingsOf(c.fam);
      return { signedIn: true, parent: c.session.elevated, learner: { id: l.id, name: l.name, profile: { ...DEFAULT_PROFILE, ...j(l.profile) } }, model: j(l.model, newModel()),
        settings: { sessionMinutes: s.sessionMinutes, missionLength: s.missionLength, langs: s.langs, homeLang: s.homeLang, priorities: s.priorities, blocked: s.blocked },
        assignments: q('SELECT skill FROM assignments WHERE learner_id = ? AND done = 0').all(l.id).map((r) => r.skill), ai: aiOn(s),
        approved: q("SELECT payload FROM ai_content WHERE learner_id = ? AND status = 'approved' AND kind = 'item'").all(l.id).map((r) => j(r.payload)),
        videos: q("SELECT payload FROM ai_content WHERE learner_id = ? AND status = 'approved' AND kind = 'video'").all(l.id).map((r) => j(r.payload)) };
    },

    'POST /api/setup': (c) => {
      const { email, password, learnerName, birthYear, homeLang, consent } = c.body;
      if (q('SELECT COUNT(*) AS n FROM families').get().n > 0 && process.env.GU_OPEN_SIGNUP !== '1') bad('This server is already set up. Sign in instead.', 403);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email || '')) bad('Please enter a valid email address.');
      if (String(password || '').length < 10) bad('Password must be at least 10 characters.');
      if (!String(learnerName || '').trim()) bad('Please enter the learner\'s first name.');
      if (!consent || !consent.guardian || !consent.processing) bad('Parental consent is required to create a child profile.');
      const t = now();
      const fam = q('INSERT INTO families (email, pass_hash, settings, created) VALUES (?, ?, ?, ?)').run(String(email).toLowerCase(), hashPassword(password), JSON.stringify({ ...DEFAULT_SETTINGS, homeLang: homeLang === 'en' ? 'en' : 'af', aiEnabled: !!consent.ai }), t);
      const fid = Number(fam.lastInsertRowid);
      q('INSERT INTO consents (family_id, ts, version, items) VALUES (?, ?, ?, ?)').run(fid, t, CONSENT_VERSION, JSON.stringify({ guardian: true, processing: true, ai: !!consent.ai }));
      q('INSERT INTO learners (family_id, name, birth_year, profile, model, updated) VALUES (?, ?, ?, ?, ?, ?)').run(fid, String(learnerName).trim().slice(0, 40), Number(birthYear) || null, JSON.stringify({ ...DEFAULT_PROFILE, lang: homeLang === 'en' ? 'en' : 'af' }), JSON.stringify(newModel()), t);
      c.setSession(createSession(db, fid, t));
      return { ok: true };
    },

    'POST /api/login': (c) => {
      if (!limiter(`login:${c.ip}`, now())) bad('Too many attempts. Please wait a few minutes.', 429);
      const fam = q('SELECT * FROM families WHERE email = ?').get(String(c.body.email || '').toLowerCase());
      if (!fam || !verifyPassword(c.body.password, fam.pass_hash)) bad('Email or password is not correct.', 401);
      c.setSession(createSession(db, fam.id, now()));
      return { ok: true };
    },
    'POST /api/logout': (c) => { if (c.token) destroySession(db, c.token); c.setSession(null); return { ok: true }; },

    // ---------------- child-facing (signed-in device) ----------------
    'POST /api/attempts': (c) => {
      const l = c.learner(), m = j(l.model, newModel()), s = settingsOf(c.fam);
      const list = Array.isArray(c.body.attempts) ? c.body.attempts.slice(0, 200) : [];
      const ins = q('INSERT OR IGNORE INTO attempts (learner_id, ts, skill, type, correct, hints, time_ms, tag, lang, purpose, world, uid) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
      let applied = 0; const changes = [];
      for (const a of list.sort((x, y) => (x.ts || 0) - (y.ts || 0))) {
        if (!SKILL_BY_ID[a.skill] || typeof a.correct !== 'boolean') continue;
        const ts = Math.min(Number(a.ts) || now(), now());
        const r = ins.run(l.id, ts, a.skill, str(a.type, 20), a.correct ? 1 : 0, clampInt(a.hints, 0, 9), clampInt(a.timeMs, 0, 3600000), str(a.tag, 40), str(a.lang, 5), str(a.purpose, 20), str(a.world, 20), str(a.uid, 60));
        if (!r.changes) continue; // duplicate uid (offline replay) - already counted
        const res = applyAttempt(m, { skill: a.skill, correct: a.correct, hints: clampInt(a.hints, 0, 9), timeMs: clampInt(a.timeMs, 0, 3600000), tag: str(a.tag, 40), type: str(a.type, 20), guess: clampNum(a.guess, 0, 0.6), ts, lang: str(a.lang, 5), contentLang: SKILL_BY_ID[a.skill].lang || str(a.lang, 5), homeLang: s.homeLang, stretch: a.purpose === 'stretch' });
        if (res.statusChanged) changes.push({ skill: a.skill, to: res.statusChanged });
        if ((res.statusChanged === 'secure' || res.statusChanged === 'mastered')) q('UPDATE assignments SET done = 1 WHERE learner_id = ? AND skill = ?').run(l.id, a.skill);
        applied++;
      }
      saveModel(l, m);
      return { applied, model: m, changes };
    },
    'POST /api/signal': (c) => {
      const kinds = ['too_easy', 'too_hard', 'dont_understand', 'explain_differently', 'bored', 'break', 'something_else'];
      if (!kinds.includes(c.body.kind)) bad('unknown signal');
      const l = c.learner(), m = j(l.model, newModel()), skill = SKILL_BY_ID[c.body.skill] ? c.body.skill : null;
      recordSignal(m, { kind: c.body.kind, skill, type: str(c.body.type, 20), ts: now() });
      if (skill && (c.body.kind === 'too_easy' || c.body.kind === 'too_hard')) { m.adjust ||= {}; m.adjust[skill] = Math.max(-1, Math.min(1, (m.adjust[skill] || 0) + (c.body.kind === 'too_easy' ? 1 : -1))); }
      saveModel(l, m);
      q('INSERT INTO events (learner_id, ts, kind, data) VALUES (?, ?, ?, ?)').run(l.id, now(), 'signal', JSON.stringify({ kind: c.body.kind, skill }));
      return { model: m };
    },
    'POST /api/event': (c) => {
      const kinds = ['mission_start', 'mission_done', 'video', 'break', 'session_start', 'session_end', 'offline_done', 'explain'];
      if (!kinds.includes(c.body.kind)) bad('unknown event');
      q('INSERT INTO events (learner_id, ts, kind, data) VALUES (?, ?, ?, ?)').run(c.learner().id, now(), c.body.kind, JSON.stringify(c.body.data || {}).slice(0, 2000));
      return { ok: true };
    },
    'POST /api/profile': (c) => {
      const l = c.learner(), p = { ...DEFAULT_PROFILE, ...j(l.profile) }, b = c.body || {};
      if (['en', 'af'].includes(b.lang)) p.lang = b.lang;
      for (const k of ['sound', 'music', 'motion', 'speech']) if (typeof b[k] === 'boolean') p[k] = b[k];
      if (b.avatar && typeof b.avatar === 'object') for (const k of ['suit', 'visor', 'bot']) if (/^#[0-9a-f]{6}$/i.test(b.avatar[k] || '')) p.avatar[k] = b.avatar[k];
      q('UPDATE learners SET profile = ? WHERE id = ?').run(JSON.stringify(p), l.id);
      return { profile: p };
    },
    'POST /api/tutor': async (c) => {
      const l = c.learner(), s = settingsOf(c.fam), m = j(l.model, newModel());
      const text = String(c.body.message || '').slice(0, 500).trim();
      const lang = c.body.lang === 'en' ? 'en' : 'af';
      if (!text) bad('empty message');
      const skill = SKILL_BY_ID[c.body.skill] ? c.body.skill : null;
      const screen = screenInput(text);
      const save = (role, t, source, flag) => { if (s.keepChat) q('INSERT INTO chat (learner_id, ts, role, text, lang, source, flagged) VALUES (?, ?, ?, ?, ?, ?, ?)').run(l.id, now(), role, t, lang, source, flag); };
      save('child', text, null, screen.flag);
      let out;
      if (screen.action !== 'ok') out = { reply: FIXED[screen.action][lang], suggest: null, source: 'safety' };
      else if (aiOn(s)) {
        try {
          const history = q('SELECT role, text FROM chat WHERE learner_id = ? AND ts > ? ORDER BY id DESC LIMIT 9').all(l.id, now() - 3600000).reverse().slice(0, -1);
          const near = skill ? [skill, ...SKILL_BY_ID[skill].prereqs] : Object.keys(m.skills).slice(-8);
          out = await aiImpl.tutorReply(text, { lang, names: [l.name], skill, history, skillLevels: near.map((id) => ({ id, status: status(skillState(m, id)) })) }, logUsage);
          out.reply = out.reply.replace(/\[learner\]/gi, l.name);
        } catch (e) { out = { ...localTutor(text, { lang, skill, tried: c.body.tried || [] }), fallback: e.code || 'error' }; }
      } else out = localTutor(text, { lang, skill, tried: c.body.tried || [] });
      save('tutor', out.reply, out.source, null);
      return out;
    },

    // ---------------- parent area ----------------
    'POST /api/parent/unlock': (c) => {
      if (!limiter(`unlock:${c.ip}`, now())) bad('Too many attempts. Please wait a few minutes.', 429);
      if (!verifyPassword(c.body.password, c.fam.pass_hash)) bad('That password is not correct.', 401);
      elevate(db, c.token, now());
      return { ok: true };
    },
    'POST /api/parent/lock': (c) => { dropElevation(db, c.token); return { ok: true }; },

    'GET /api/parent/dashboard': (c) => {
      const l = c.learner(), m = j(l.model, newModel()), s = settingsOf(c.fam), t = now();
      const attempts = q('SELECT ts, skill, type, correct, hints, time_ms AS timeMs, tag, purpose, world FROM attempts WHERE learner_id = ? AND ts > ? ORDER BY ts').all(l.id, t - 60 * 86400000).map((a) => ({ ...a, correct: !!a.correct }));
      const assignments = q('SELECT id, skill, note, created, done FROM assignments WHERE learner_id = ? ORDER BY id DESC LIMIT 50').all(l.id);
      const opts = { now: t, langs: s.langs, assignments: assignments.filter((a) => !a.done).map((a) => a.skill), priorities: s.priorities, blocked: s.blocked };
      const ins = insights(m, { now: t, ageGrade: l.birth_year ? Math.max(0, new Date(t).getFullYear() - l.birth_year - 6) : 2 });
      const focus = [...ins.needs.map((n) => n.skill), ...buildPlans(m, opts).today.map((x) => x.skill)];
      return { learner: { name: l.name, birthYear: l.birth_year }, model: m, settings: s, insights: ins, plans: buildPlans(m, opts), weekly: weeklySummary(attempts, t), attempts: attempts.slice(-400),
        baseline: m.baseline, current: snapshot(m, t), assignments, offline: offlineFor(focus, 5),
        events: q('SELECT ts, kind, data FROM events WHERE learner_id = ? ORDER BY id DESC LIMIT 80').all(l.id).map((e) => ({ ...e, data: j(e.data) })),
        chat: q('SELECT ts, role, text, source, flagged FROM chat WHERE learner_id = ? ORDER BY id DESC LIMIT 60').all(l.id).reverse(),
        uploads: q('SELECT id, ts, name, mime, size, note, analysis, status FROM uploads WHERE learner_id = ? ORDER BY id DESC').all(l.id).map((u) => ({ ...u, analysis: j(u.analysis, null) })),
        aiContent: q('SELECT id, kind, skill, lang, payload, status, created FROM ai_content WHERE learner_id = ? ORDER BY id DESC LIMIT 100').all(l.id).map((r) => ({ ...r, payload: j(r.payload) })),
        ai: { available: aiImpl.aiAvailable(), model: aiImpl.AI_INFO?.model, usage: q('SELECT purpose, COUNT(*) AS calls, SUM(input_tokens) AS input, SUM(output_tokens) AS output FROM ai_usage WHERE ts > ? GROUP BY purpose').all(t - 30 * 86400000) },
        consent: q('SELECT ts, version, items FROM consents WHERE family_id = ? ORDER BY id DESC LIMIT 1').get(c.fam.id), curriculum: CURRICULUM_VERSION };
    },
    'POST /api/parent/settings': (c) => {
      const s = settingsOf(c.fam), b = c.body || {};
      for (const k of ['aiEnabled', 'aiAutoApprove', 'keepChat']) if (typeof b[k] === 'boolean') s[k] = b[k];
      if (b.sessionMinutes != null) s.sessionMinutes = clampInt(b.sessionMinutes, 5, 120);
      if (b.missionLength != null) s.missionLength = clampInt(b.missionLength, 3, 12);
      if (b.chatRetentionDays != null) s.chatRetentionDays = clampInt(b.chatRetentionDays, 1, 365);
      if (b.attemptRetentionDays != null) s.attemptRetentionDays = clampInt(b.attemptRetentionDays, 30, 3650);
      if (['en', 'af'].includes(b.homeLang)) s.homeLang = b.homeLang;
      if (Array.isArray(b.langs) && b.langs.length && b.langs.every((x) => ['en', 'af'].includes(x))) s.langs = [...new Set(b.langs)];
      if (b.priorities && typeof b.priorities === 'object') { s.priorities = {}; for (const [k, v] of Object.entries(b.priorities)) s.priorities[k] = clampNum(v, 0, 3); }
      if (Array.isArray(b.blocked)) s.blocked = b.blocked.filter((x) => SKILL_BY_ID[x]);
      q('UPDATE families SET settings = ? WHERE id = ?').run(JSON.stringify(s), c.fam.id);
      if (b.aiEnabled === true) q('INSERT INTO consents (family_id, ts, version, items) VALUES (?, ?, ?, ?)').run(c.fam.id, now(), CONSENT_VERSION, JSON.stringify({ guardian: true, processing: true, ai: true }));
      purge();
      return { settings: s };
    },
    'POST /api/parent/assign': (c) => {
      if (!SKILL_BY_ID[c.body.skill]) bad('unknown skill');
      const l = c.learner();
      if (c.body.remove) q('DELETE FROM assignments WHERE learner_id = ? AND skill = ? AND done = 0').run(l.id, c.body.skill);
      else q('INSERT INTO assignments (learner_id, skill, note, created) VALUES (?, ?, ?, ?)').run(l.id, c.body.skill, str(c.body.note, 300), now());
      return { ok: true };
    },
    // Parent override of the AI's estimate. Recorded as a note so the evidence trail stays honest.
    'POST /api/parent/override': (c) => {
      const { skill, action } = c.body;
      if (!SKILL_BY_ID[skill] || !['secure', 'reset'].includes(action)) bad('bad override');
      const l = c.learner(), m = j(l.model, newModel());
      if (action === 'reset') delete m.skills[skill];
      else { const st = (m.skills[skill] ||= { p: 0.25, n: 0, correct: 0, indep: 0, hints: 0, hl: 1, last: 0, delayed: 0, ctx: [], tags: {}, hist: [], recent: [] }); st.p = Math.max(st.p, 0.9); st.parentSet = true; }
      addNote(m, { ts: now(), kind: 'override', skill, action });
      saveModel(l, m);
      return { model: m };
    },
    'POST /api/parent/upload': async (c) => {
      const l = c.learner(), s = settingsOf(c.fam), b = c.body;
      const mime = String(b.mime || ''), ok = /^(image\/(png|jpeg|webp|gif)|application\/pdf|text\/plain)$/.test(mime);
      if (!ok) bad('Supported files: PDF, PNG, JPEG, WebP, GIF or plain text.');
      const buf = Buffer.from(String(b.data || ''), 'base64');
      if (!buf.length || buf.length > 8 * 1024 * 1024) bad('File is empty or larger than 8 MB.');
      const r = q('INSERT INTO uploads (learner_id, ts, name, mime, size, note, data) VALUES (?, ?, ?, ?, ?, ?, ?)').run(l.id, now(), str(b.name, 120) || 'upload', mime, buf.length, str(b.note, 500), buf);
      const id = Number(r.lastInsertRowid);
      let analysis = null, status = 'stored';
      if (aiOn(s) && b.analyse !== false) {
        try { analysis = await aiImpl.analyseUpload({ mime, base64: buf.toString('base64'), text: mime === 'text/plain' ? buf.toString('utf8') : null, note: b.note }, logUsage); status = 'analysed'; }
        catch (e) { status = 'analysis_failed'; analysis = { error: String(e.message || e).slice(0, 200) }; }
        q('UPDATE uploads SET analysis = ?, status = ? WHERE id = ?').run(JSON.stringify(analysis), status, id);
      }
      return { id, status, analysis, aiUsed: status !== 'stored' };
    },
    'POST /api/parent/upload/delete': (c) => { q('DELETE FROM uploads WHERE id = ? AND learner_id = ?').run(Number(c.body.id), c.learner().id); return { ok: true }; },
    'POST /api/parent/generate': async (c) => {
      const l = c.learner(), s = settingsOf(c.fam);
      if (!aiOn(s)) bad('AI features are switched off or no API key is configured.', 409);
      if (!SKILL_BY_ID[c.body.skill]) bad('unknown skill');
      const lang = c.body.lang === 'en' ? 'en' : 'af';
      const out = await aiImpl.generateItems({ skill: c.body.skill, lang, n: clampInt(c.body.n || 5, 1, 10) }, logUsage);
      const ins = q('INSERT INTO ai_content (learner_id, kind, skill, lang, payload, status, created) VALUES (?, ?, ?, ?, ?, ?, ?)');
      for (const it of out.items) ins.run(l.id, 'item', it.skill, lang, JSON.stringify(it), s.aiAutoApprove ? 'approved' : 'pending', now());
      return { created: out.items.length, rejected: out.rejected, status: s.aiAutoApprove ? 'approved' : 'pending' };
    },
    'POST /api/parent/generate-video': async (c) => {
      const l = c.learner(), s = settingsOf(c.fam);
      if (!aiOn(s)) bad('AI features are switched off or no API key is configured.', 409);
      if (!SKILL_BY_ID[c.body.skill]) bad('unknown skill');
      const lang = c.body.lang === 'en' ? 'en' : 'af';
      let video;
      try { video = await aiImpl.generateVideo({ skill: c.body.skill, lang, focus: str(c.body.focus, 200) || '' }, logUsage); }
      catch (e) { bad(e.code === 'invalid' || e.code === 'unsafe_output' ? 'The AI wrote a storyboard that did not pass the checks. Nothing was saved - try again.' : 'The AI request failed. Nothing was saved.', 502); }
      q('INSERT INTO ai_content (learner_id, kind, skill, lang, payload, status, created) VALUES (?, ?, ?, ?, ?, ?, ?)').run(l.id, 'video', video.skill, lang, JSON.stringify(video), s.aiAutoApprove ? 'approved' : 'pending', now());
      return { created: 1, status: s.aiAutoApprove ? 'approved' : 'pending', seconds: video.seconds };
    },
    'POST /api/parent/content': (c) => {
      const { id, status: st } = c.body, l = c.learner();
      if (!['approved', 'rejected', 'pending'].includes(st)) bad('bad status');
      const row = q('SELECT payload FROM ai_content WHERE id = ? AND learner_id = ?').get(Number(id), l.id);
      if (!row) bad('not found', 404);
      const pl = j(row.payload);
      if (st === 'approved' && (pl.scenes ? validateVideo(pl).length : validateItem(pl).length)) bad('This item failed validation and cannot be approved.');
      q('UPDATE ai_content SET status = ? WHERE id = ?').run(st, Number(id));
      return { ok: true };
    },
    'GET /api/parent/export': (c) => {
      const l = c.learner();
      const all = (sql) => q(sql).all(l.id);
      return { exported: new Date(now()).toISOString(), format: 'gideon-universe-export-v1', family: { email: c.fam.email, created: c.fam.created, settings: settingsOf(c.fam) },
        consents: q('SELECT ts, version, items FROM consents WHERE family_id = ?').all(c.fam.id), learner: { name: l.name, birthYear: l.birth_year, profile: j(l.profile), model: j(l.model) },
        attempts: all('SELECT ts, skill, type, correct, hints, time_ms, tag, lang, purpose, world FROM attempts WHERE learner_id = ? ORDER BY ts'), events: all('SELECT ts, kind, data FROM events WHERE learner_id = ? ORDER BY ts'),
        chat: all('SELECT ts, role, text, lang, source, flagged FROM chat WHERE learner_id = ? ORDER BY ts'), assignments: all('SELECT skill, note, created, done FROM assignments WHERE learner_id = ?'),
        uploads: all('SELECT ts, name, mime, size, note, analysis, status FROM uploads WHERE learner_id = ?'), aiContent: all('SELECT kind, skill, lang, payload, status, created FROM ai_content WHERE learner_id = ?') };
    },
    'POST /api/parent/delete': (c) => {
      if (!verifyPassword(c.body.password, c.fam.pass_hash)) bad('That password is not correct.', 401);
      const l = c.learner(), scope = c.body.scope;
      if (scope === 'chat') q('DELETE FROM chat WHERE learner_id = ?').run(l.id);
      else if (scope === 'uploads') q('DELETE FROM uploads WHERE learner_id = ?').run(l.id);
      else if (scope === 'progress') { for (const t of ['attempts', 'events', 'chat', 'assignments', 'ai_content']) q(`DELETE FROM ${t} WHERE learner_id = ?`).run(l.id); saveModel(l, newModel()); }
      else if (scope === 'account') { q('DELETE FROM families WHERE id = ?').run(c.fam.id); c.setSession(null); db.exec('VACUUM'); }
      else bad('unknown scope');
      return { ok: true, scope };
    },
    'POST /api/parent/password': (c) => {
      if (!verifyPassword(c.body.current, c.fam.pass_hash)) bad('Current password is not correct.', 401);
      if (String(c.body.next || '').length < 10) bad('New password must be at least 10 characters.');
      q('UPDATE families SET pass_hash = ? WHERE id = ?').run(hashPassword(c.body.next), c.fam.id);
      q('DELETE FROM sessions WHERE family_id = ? AND token_hash != (SELECT token_hash FROM sessions WHERE family_id = ? ORDER BY created DESC LIMIT 1)').run(c.fam.id, c.fam.id);
      return { ok: true };
    },
  };
  const PUBLIC = new Set(['GET /api/health', 'GET /api/boot', 'POST /api/setup', 'POST /api/login', 'POST /api/logout']);

  // ------------------------------------------------------------ request handling
  async function handle(req, res) {
    const url = new URL(req.url, 'http://x');
    const send = (status, body, headers = {}) => { res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...SEC_HEADERS, ...headers }); res.end(JSON.stringify(body)); };
    try {
      if (!url.pathname.startsWith('/api/')) return await serveStatic(url.pathname, res);
      const key = `${req.method} ${url.pathname}`, fn = routes[key];
      if (!fn) return send(404, { error: 'Not found' });
      // CSRF: state-changing requests must be same-origin JSON.
      if (req.method !== 'GET') {
        const origin = req.headers.origin;
        if (origin && new URL(origin).host !== req.headers.host) return send(403, { error: 'Cross-site request blocked' });
        if (!/^application\/json/.test(req.headers['content-type'] || '')) return send(415, { error: 'JSON required' });
      }
      const token = parseCookie(req.headers.cookie).gu_s || null;
      const session = getSession(db, token, now());
      const fam = session ? q('SELECT * FROM families WHERE id = ?').get(session.family_id) : null;
      const headers = {};
      const c = { body: req.method === 'GET' ? {} : await readJson(req, key === 'POST /api/parent/upload' ? 12e6 : 300000), query: url.searchParams, token, session, fam, ip: req.socket?.remoteAddress || 'local',
        learner: () => learnerOf(fam),
        setSession: (t) => { headers['Set-Cookie'] = `gu_s=${t || ''}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${t ? Math.floor(SESSION_MS / 1000) : 0}${secureCookies ? '; Secure' : ''}`; } };
      if (!PUBLIC.has(key)) {
        if (!fam) return send(401, { error: 'Please sign in.' });
        if (url.pathname.startsWith('/api/parent/') && key !== 'POST /api/parent/unlock' && !session.elevated) return send(403, { error: 'Parent area is locked.', locked: true });
      }
      const out = await fn(c);
      send(200, out, headers);
    } catch (e) {
      if (e instanceof HttpError) return send(e.status, { error: e.message });
      console.error('[error]', req.method, url.pathname, e);
      send(500, { error: 'Something went wrong on the server.' });
    }
  }

  async function serveStatic(pathname, res) {
    let p = decodeURIComponent(pathname);
    if (p === '/') p = '/index.html';
    const base = p.startsWith('/shared/') ? ROOT : join(ROOT, 'public');
    const file = normalize(join(base, p));
    if (!file.startsWith(base) || /(^|\/)\./.test(p)) { res.writeHead(403); return res.end(); }
    try {
      const data = await readFile(file);
      res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache', ...SEC_HEADERS });
      res.end(data);
    } catch { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('Not found'); }
  }

  return { handle, purge };
}

const SEC_HEADERS = {
  'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=(self)',
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
};

function parseCookie(h = '') { const o = {}; for (const part of h.split(';')) { const i = part.indexOf('='); if (i > 0) o[part.slice(0, i).trim()] = part.slice(i + 1).trim(); } return o; }
function readJson(req, limit) {
  return new Promise((ok, fail) => {
    let size = 0; const chunks = [];
    req.on('data', (d) => { size += d.length; if (size > limit) { fail(new HttpError(413, 'Request too large')); req.destroy(); } else chunks.push(d); });
    req.on('end', () => { try { ok(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch { fail(new HttpError(400, 'Invalid JSON')); } });
    req.on('error', fail);
  });
}
const str = (v, max) => (typeof v === 'string' && v ? v.slice(0, max) : null);
const clampInt = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(v) || 0)));
const clampNum = (v, lo, hi) => Math.max(lo, Math.min(hi, Number(v) || 0));
