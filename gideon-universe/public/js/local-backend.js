// Browser-only backend for the standalone build (single HTML page, no server).
// It answers the same /api/* routes as server/app.js using the same shared logic, keeps
// everything in this browser's storage, and asks Claude through the page runtime when the
// viewer allows it. Nothing here runs in the self-hosted (server) mode.
import { SKILL_BY_ID, SKILLS, CURRICULUM_VERSION } from '/shared/curriculum.js';
import { newModel, applyAttempt, recordSignal, status, skillState, addNote, snapshot } from '/shared/model.js';
import { insights, buildPlans, weeklySummary } from '/shared/planner.js';
import { localTutor } from '/shared/tutor-local.js';
import { validateItem } from '/shared/items.js';
import { validateVideo } from '/shared/videos.js';
import { offlineFor } from '/shared/offline.js';
import { scrubPII, screenInput, screenOutput, FIXED } from '/shared/safety.js';
import { TUTOR_SYSTEM, ITEMS_SYSTEM, itemsRequest, buildItems, VIDEO_SYSTEM, videoRequest, VIDEO_SCHEMA, buildStoryboard } from '/shared/ai-shared.js';

const KEY = 'gu.local.v1';
const DEFAULT_SETTINGS = { aiEnabled: true, aiAutoApprove: false, sessionMinutes: 25, missionLength: 6, chatRetentionDays: 30, attemptRetentionDays: 730, keepChat: true, priorities: {}, blocked: [], langs: ['af', 'en'], homeLang: 'af' };
const DEFAULT_PROFILE = { lang: 'af', sound: true, music: false, motion: true, speech: true, avatar: { suit: '#4cc9f0', visor: '#ffd166', bot: '#f5a524' } };

let mem = null, elevatedUntil = 0, aiDeclined = false;
const fresh = () => ({ v: 1, created: Date.now(), pass: null, settings: { ...DEFAULT_SETTINGS }, learner: { name: 'Gideon', birthYear: null, profile: structuredClone(DEFAULT_PROFILE), model: newModel() }, attempts: [], uids: [], events: [], chat: [], assignments: [], aiContent: [], usage: {}, seq: 1 });
function load() {
  if (mem) return mem;
  try { mem = JSON.parse(localStorage.getItem(KEY)); } catch { mem = null; }
  if (!mem || mem.v !== 1) mem = fresh();
  return mem;
}
function save() {
  const d = load();
  d.attempts = d.attempts.slice(-3000); d.uids = d.uids.slice(-3000); d.events = d.events.slice(-300); d.chat = d.chat.slice(-200);
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* storage blocked or full: keep working from memory */ }
}
class ApiError extends Error { constructor(status, msg, data) { super(msg); this.status = status; this.data = data; } }
const bad = (msg, status = 400) => { throw new ApiError(status, msg); };
const str = (v, max) => (typeof v === 'string' && v ? v.slice(0, max) : null);
const clampInt = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(v) || 0)));
const clampNum = (v, lo, hi) => Math.max(lo, Math.min(hi, Number(v) || 0));

async function hash(pw, salt) {
  const text = `${salt}:${pw}`;
  try { const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)); return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join(''); }
  catch { let h = 5381; for (const ch of text) h = ((h << 5) + h + ch.charCodeAt(0)) >>> 0; return `x${h.toString(16)}`; } // gate only, not a secret store
}
async function checkPw(pw) { const d = load(); return !!d.pass && (await hash(String(pw || ''), d.pass.salt)) === d.pass.hash; }

// ---- Claude through the page runtime (viewer's own account; the platform asks consent on first use)
let samplePromise = null;
function getSample() {
  if (!samplePromise) samplePromise = window.claude?.use ? Promise.race([window.claude.use('sample').catch(() => null), new Promise((r) => setTimeout(() => r(null), 11000))]) : Promise.resolve(null);
  return samplePromise;
}
const logUse = (purpose) => { const d = load(); d.usage[purpose] = (d.usage[purpose] || 0) + 1; };
async function aiOn() { const d = load(); return d.settings.aiEnabled && !aiDeclined && !!(await getSample()); }
function aiFail(e) { if (e && e.code === 'not_granted') aiDeclined = true; return e?.code || 'error'; }
function parseJson(text) { const m = String(text).match(/\{[\s\S]*\}/); return JSON.parse(m ? m[0] : text); }

async function aiTutor(text, { lang, skill, name, model, history }) {
  const sample = await getSample();
  const near = skill ? [skill, ...SKILL_BY_ID[skill].prereqs] : Object.keys(model.skills).slice(-8);
  const ctx = { reply_language: lang, age_band: '7-9', current_activity_skill: skill, what_we_know: near.slice(0, 12).map((id) => ({ id, status: status(skillState(model, id)) })) };
  const turns = history.slice(-6).map((h) => `${h.role === 'tutor' ? 'Vonk' : 'Child'}: ${h.role === 'tutor' ? h.text : scrubPII(h.text, [name])}`).join('\n');
  const input = `${TUTOR_SYSTEM}\n\nSkill ids:\n${SKILLS.map((s) => `${s.id}: ${s.name.en}`).join('\n')}\n\nOUTPUT FORMAT: write only what Vonk says to the child, as plain text. Then, on a final separate line, write exactly one of:\nNEXT: none\nNEXT: video <skill-id>\nNEXT: game <skill-id>\nNEXT: example <skill-id>\n\nLearner context: ${JSON.stringify(ctx)}\n${turns ? `Conversation so far:\n${turns}\n` : ''}<child_message>${scrubPII(text, [name])}</child_message>`;
  const res = await sample(input, { modelTier: 'quick', cache: false });
  logUse('tutor');
  const raw = String(res.text || '');
  const m = raw.match(/\n?\s*NEXT:\s*(none|video|game|example)\s*([a-z0-9.]+)?\s*$/i);
  const safe = screenOutput((m ? raw.slice(0, m.index) : raw).trim());
  if (!safe.ok) throw Object.assign(new Error('unsafe output'), { code: 'unsafe_output' });
  const sk = m && m[2] && SKILL_BY_ID[m[2]] ? m[2] : null;
  return { reply: safe.text.replace(/\[learner\]/gi, name), suggest: m && m[1].toLowerCase() !== 'none' && sk ? { type: m[1].toLowerCase(), skill: sk } : null, unsure: false, source: 'ai' };
}
async function aiJson(purpose, system, request, shape) {
  const sample = await getSample();
  const res = await sample(`${system}\n\n${request}\n\nReturn ONLY a JSON object, no other text, in this shape:\n${shape}`, { modelTier: 'default', cache: false });
  logUse(purpose);
  return parseJson(res.text);
}
const ITEMS_SHAPE = '{"items":[{"prompt":"...","correct":"...","distractors":[{"text":"...","mistake":"snake_case_name_of_the_misunderstanding"}],"hint":"..."}]}';
const VIDEO_SHAPE = `{"title":"...","scenes":[{"say":"narration","visual":"one of ${VIDEO_SCHEMA.properties.scenes.items.properties.visual.enum.join(' | ')}","text":"title: big words; text: the sentence; equation: e.g. 3 + 3 = 6; otherwise empty","a":0,"b":0,"seconds":5}]}\nMeaning of a and b - groups: a groups of b items; numberline: jump size a, b jumps; grid: a rows, b columns; share: a things between b sharers; blocks: the number a; clock: hour a, minutes b.`;

// ------------------------------------------------------------------ routes
const routes = {
  'GET /api/boot': async () => {
    const d = load(); save();
    return { signedIn: true, standalone: true, parent: elevatedUntil > Date.now(), learner: { id: 1, name: d.learner.name, profile: { ...DEFAULT_PROFILE, ...d.learner.profile } }, model: d.learner.model,
      settings: { sessionMinutes: d.settings.sessionMinutes, missionLength: d.settings.missionLength, langs: d.settings.langs, homeLang: d.settings.homeLang, priorities: d.settings.priorities, blocked: d.settings.blocked },
      assignments: d.assignments.filter((a) => !a.done).map((a) => a.skill), ai: d.settings.aiEnabled && !!window.claude?.use,
      approved: d.aiContent.filter((c) => c.status === 'approved' && c.kind === 'item').map((c) => c.payload), videos: d.aiContent.filter((c) => c.status === 'approved' && c.kind === 'video').map((c) => c.payload) };
  },
  'POST /api/logout': async () => ({ ok: true }),
  'POST /api/attempts': async (b) => {
    const d = load(), m = d.learner.model; let applied = 0; const changes = [];
    for (const a of (Array.isArray(b.attempts) ? b.attempts.slice(0, 200) : []).sort((x, y) => (x.ts || 0) - (y.ts || 0))) {
      if (!SKILL_BY_ID[a.skill] || typeof a.correct !== 'boolean') continue;
      if (a.uid && d.uids.includes(a.uid)) continue;
      if (a.uid) d.uids.push(String(a.uid).slice(0, 60));
      const ts = Math.min(Number(a.ts) || Date.now(), Date.now());
      d.attempts.push({ ts, skill: a.skill, type: str(a.type, 20), correct: a.correct, hints: clampInt(a.hints, 0, 9), timeMs: clampInt(a.timeMs, 0, 3600000), tag: str(a.tag, 40), purpose: str(a.purpose, 20), world: str(a.world, 20), lang: str(a.lang, 5) });
      const res = applyAttempt(m, { skill: a.skill, correct: a.correct, hints: clampInt(a.hints, 0, 9), timeMs: clampInt(a.timeMs, 0, 3600000), tag: str(a.tag, 40), type: str(a.type, 20), guess: clampNum(a.guess, 0, 0.6), ts, lang: str(a.lang, 5), contentLang: SKILL_BY_ID[a.skill].lang || str(a.lang, 5), homeLang: d.settings.homeLang, stretch: a.purpose === 'stretch' });
      if (res.statusChanged) changes.push({ skill: a.skill, to: res.statusChanged });
      if (res.statusChanged === 'secure' || res.statusChanged === 'mastered') for (const as of d.assignments) if (as.skill === a.skill) as.done = 1;
      applied++;
    }
    save();
    return { applied, model: m, changes };
  },
  'POST /api/signal': async (b) => {
    if (!['too_easy', 'too_hard', 'dont_understand', 'explain_differently', 'bored', 'break', 'something_else'].includes(b.kind)) bad('unknown signal');
    const d = load(), m = d.learner.model, skill = SKILL_BY_ID[b.skill] ? b.skill : null;
    recordSignal(m, { kind: b.kind, skill, type: str(b.type, 20) });
    if (skill && (b.kind === 'too_easy' || b.kind === 'too_hard')) { m.adjust ||= {}; m.adjust[skill] = Math.max(-1, Math.min(1, (m.adjust[skill] || 0) + (b.kind === 'too_easy' ? 1 : -1))); }
    d.events.push({ ts: Date.now(), kind: 'signal', data: { kind: b.kind, skill } }); save();
    return { model: m };
  },
  'POST /api/event': async (b) => { const d = load(); d.events.push({ ts: Date.now(), kind: String(b.kind).slice(0, 30), data: b.data || {} }); save(); return { ok: true }; },
  'POST /api/profile': async (b) => {
    const d = load(), p = { ...DEFAULT_PROFILE, ...d.learner.profile };
    if (['en', 'af'].includes(b.lang)) p.lang = b.lang;
    for (const k of ['sound', 'music', 'motion', 'speech']) if (typeof b[k] === 'boolean') p[k] = b[k];
    if (b.avatar && typeof b.avatar === 'object') { p.avatar = { ...p.avatar }; for (const k of ['suit', 'visor', 'bot']) if (/^#[0-9a-f]{6}$/i.test(b.avatar[k] || '')) p.avatar[k] = b.avatar[k]; }
    d.learner.profile = p; save();
    return { profile: p };
  },
  'POST /api/tutor': async (b) => {
    const d = load(), text = String(b.message || '').slice(0, 500).trim(), lang = b.lang === 'en' ? 'en' : 'af';
    if (!text) bad('empty message');
    const skill = SKILL_BY_ID[b.skill] ? b.skill : null, screen = screenInput(text);
    const keep = (role, t, source, flagged) => { if (d.settings.keepChat) d.chat.push({ ts: Date.now(), role, text: t, lang, source, flagged }); };
    const history = d.chat.filter((c) => c.ts > Date.now() - 3600000).slice(-8);
    keep('child', text, null, screen.flag);
    let out;
    if (screen.action !== 'ok') out = { reply: FIXED[screen.action][lang], suggest: null, source: 'safety' };
    else if (await aiOn()) {
      try { out = await aiTutor(text, { lang, skill, name: d.learner.name, model: d.learner.model, history }); }
      catch (e) { out = { ...localTutor(text, { lang, skill, tried: b.tried || [] }), fallback: aiFail(e) }; }
    } else out = localTutor(text, { lang, skill, tried: b.tried || [] });
    keep('tutor', out.reply, out.source, null); save();
    return out;
  },

  // ---------------- parent area (a device-local gate in this build) ----------------
  'GET /api/parent/status': async () => ({ passwordSet: !!load().pass }),
  'POST /api/parent/unlock': async (b) => {
    const d = load(), pw = String(b.password || '');
    if (!d.pass) { if (pw.length < 4) bad('Choose a password of at least 4 characters.'); const salt = Math.random().toString(36).slice(2); d.pass = { salt, hash: await hash(pw, salt) }; save(); }
    else if (!(await checkPw(pw))) bad('That password is not correct.', 401);
    elevatedUntil = Date.now() + 20 * 60000;
    return { ok: true };
  },
  'POST /api/parent/lock': async () => { elevatedUntil = 0; return { ok: true }; },
  'GET /api/parent/dashboard': async () => {
    const d = load(), m = d.learner.model, s = d.settings, t = Date.now();
    const attempts = d.attempts.filter((a) => a.ts > t - 60 * 86400000);
    const opts = { now: t, langs: s.langs, assignments: d.assignments.filter((a) => !a.done).map((a) => a.skill), priorities: s.priorities, blocked: s.blocked };
    const ins = insights(m, { now: t, ageGrade: d.learner.birthYear ? Math.max(0, new Date(t).getFullYear() - d.learner.birthYear - 6) : 2 });
    const plans = buildPlans(m, opts);
    return { learner: { name: d.learner.name, birthYear: d.learner.birthYear }, model: m, settings: s, insights: ins, plans, weekly: weeklySummary(attempts, t), attempts: attempts.slice(-400), baseline: m.baseline, current: snapshot(m, t),
      assignments: d.assignments.slice().reverse().slice(0, 50), offline: offlineFor([...ins.needs.map((n) => n.skill), ...plans.today.map((x) => x.skill)], 5), events: d.events.slice(-80).reverse(), chat: d.chat.slice(-60),
      uploads: [], aiContent: d.aiContent.slice().reverse().slice(0, 100), standalone: true,
      ai: { available: !!(await getSample()), model: 'Claude, through your own Claude account', usage: Object.entries(d.usage).map(([purpose, calls]) => ({ purpose, calls })) },
      consent: { ts: d.created, version: 'device-only', items: 'Data stays in this browser. Claude is asked only after you allow it in the prompt.' }, curriculum: CURRICULUM_VERSION };
  },
  'POST /api/parent/settings': async (b) => {
    const d = load(), s = d.settings;
    for (const k of ['aiEnabled', 'aiAutoApprove', 'keepChat']) if (typeof b[k] === 'boolean') s[k] = b[k];
    if (b.sessionMinutes != null) s.sessionMinutes = clampInt(b.sessionMinutes, 5, 120);
    if (b.missionLength != null) s.missionLength = clampInt(b.missionLength, 3, 12);
    if (b.chatRetentionDays != null) s.chatRetentionDays = clampInt(b.chatRetentionDays, 1, 365);
    if (b.attemptRetentionDays != null) s.attemptRetentionDays = clampInt(b.attemptRetentionDays, 30, 3650);
    if (['en', 'af'].includes(b.homeLang)) s.homeLang = b.homeLang;
    if (Array.isArray(b.langs) && b.langs.length && b.langs.every((x) => ['en', 'af'].includes(x))) s.langs = [...new Set(b.langs)];
    if (b.priorities && typeof b.priorities === 'object') { s.priorities = {}; for (const [k, v] of Object.entries(b.priorities)) s.priorities[k] = clampNum(v, 0, 3); }
    if (Array.isArray(b.blocked)) s.blocked = b.blocked.filter((x) => SKILL_BY_ID[x]);
    if (typeof b.learnerName === 'string' && b.learnerName.trim()) d.learner.name = b.learnerName.trim().slice(0, 40);
    if (!s.keepChat) d.chat = []; else d.chat = d.chat.filter((c) => c.ts > Date.now() - s.chatRetentionDays * 86400000);
    if (b.aiEnabled === true) aiDeclined = false;
    save();
    return { settings: s };
  },
  'POST /api/parent/assign': async (b) => {
    if (!SKILL_BY_ID[b.skill]) bad('unknown skill');
    const d = load();
    if (b.remove) d.assignments = d.assignments.filter((a) => !(a.skill === b.skill && !a.done));
    else d.assignments.push({ id: d.seq++, skill: b.skill, note: str(b.note, 300), created: Date.now(), done: 0 });
    save(); return { ok: true };
  },
  'POST /api/parent/override': async (b) => {
    if (!SKILL_BY_ID[b.skill] || !['secure', 'reset'].includes(b.action)) bad('bad override');
    const m = load().learner.model;
    if (b.action === 'reset') delete m.skills[b.skill];
    else { const st = (m.skills[b.skill] ||= { p: 0.25, n: 0, correct: 0, indep: 0, hints: 0, hl: 1, last: 0, delayed: 0, ctx: [], tags: {}, hist: [], recent: [] }); st.p = Math.max(st.p, 0.9); st.parentSet = true; }
    addNote(m, { ts: Date.now(), kind: 'override', skill: b.skill, action: b.action }); save();
    return { model: m };
  },
  'POST /api/parent/generate': async (b) => {
    const d = load();
    if (!(await aiOn())) bad('Claude is not available here, or was not allowed.', 409);
    if (!SKILL_BY_ID[b.skill]) bad('unknown skill');
    const lang = b.lang === 'en' ? 'en' : 'af';
    let out;
    try { out = buildItems(await aiJson('generate_items', ITEMS_SYSTEM, itemsRequest(SKILL_BY_ID[b.skill], lang, clampInt(b.n || 5, 1, 10)), ITEMS_SHAPE), { skill: b.skill, lang }); }
    catch (e) { aiFail(e); bad(e.code === 'not_granted' ? 'Claude was not allowed, so nothing was written.' : 'Claude could not write usable questions this time. Nothing was saved.', 502); }
    for (const it of out.items) d.aiContent.push({ id: d.seq++, kind: 'item', skill: it.skill, lang, payload: it, status: d.settings.aiAutoApprove ? 'approved' : 'pending', created: Date.now() });
    save();
    return { created: out.items.length, rejected: out.rejected, status: d.settings.aiAutoApprove ? 'approved' : 'pending' };
  },
  'POST /api/parent/generate-video': async (b) => {
    const d = load();
    if (!(await aiOn())) bad('Claude is not available here, or was not allowed.', 409);
    if (!SKILL_BY_ID[b.skill]) bad('unknown skill');
    const lang = b.lang === 'en' ? 'en' : 'af';
    let video;
    try { video = buildStoryboard(await aiJson('generate_video', VIDEO_SYSTEM, videoRequest(SKILL_BY_ID[b.skill], lang, scrubPII(str(b.focus, 200) || '')), VIDEO_SHAPE), { skill: b.skill, lang }); }
    catch (e) { aiFail(e); bad(e.code === 'not_granted' ? 'Claude was not allowed, so nothing was written.' : 'The storyboard did not pass the checks. Nothing was saved - try again.', 502); }
    d.aiContent.push({ id: d.seq++, kind: 'video', skill: video.skill, lang, payload: video, status: d.settings.aiAutoApprove ? 'approved' : 'pending', created: Date.now() }); save();
    return { created: 1, status: d.settings.aiAutoApprove ? 'approved' : 'pending', seconds: video.seconds };
  },
  'POST /api/parent/content': async (b) => {
    const d = load(), row = d.aiContent.find((c) => c.id === Number(b.id));
    if (!row) bad('not found', 404);
    if (!['approved', 'rejected', 'pending'].includes(b.status)) bad('bad status');
    if (b.status === 'approved' && (row.payload.scenes ? validateVideo(row.payload).length : validateItem(row.payload).length)) bad('This item failed validation and cannot be approved.');
    row.status = b.status; save(); return { ok: true };
  },
  'GET /api/parent/export': async () => {
    const d = load();
    return { exported: new Date().toISOString(), format: 'gideon-universe-export-v1', family: { settings: d.settings, created: d.created }, learner: d.learner, attempts: d.attempts, events: d.events, chat: d.chat, assignments: d.assignments, aiContent: d.aiContent };
  },
  'POST /api/parent/delete': async (b) => {
    if (!(await checkPw(b.password))) bad('That password is not correct.', 401);
    const d = load();
    if (b.scope === 'chat') d.chat = [];
    else if (b.scope === 'uploads') { /* no uploads in this build */ }
    else if (b.scope === 'progress') { Object.assign(d, { attempts: [], uids: [], events: [], chat: [], assignments: [], aiContent: [] }); d.learner.model = newModel(); }
    else if (b.scope === 'account') { mem = fresh(); elevatedUntil = 0; try { localStorage.removeItem(KEY); } catch { /* ignore */ } return { ok: true, scope: b.scope }; }
    else bad('unknown scope');
    save(); return { ok: true, scope: b.scope };
  },
  'POST /api/parent/password': async (b) => {
    if (!(await checkPw(b.current))) bad('Current password is not correct.', 401);
    if (String(b.next || '').length < 4) bad('New password must be at least 4 characters.');
    const d = load(), salt = Math.random().toString(36).slice(2); d.pass = { salt, hash: await hash(String(b.next), salt) }; save();
    return { ok: true };
  },
};

export async function localCall(method, path, body) {
  const fn = routes[`${method} ${path}`];
  if (!fn) throw new ApiError(404, 'This feature needs the self-hosted version.');
  if (path.startsWith('/api/parent/') && !['/api/parent/unlock', '/api/parent/status'].includes(path) && elevatedUntil < Date.now()) throw new ApiError(403, 'Parent area is locked.', { locked: true });
  return JSON.parse(JSON.stringify(await fn(body || {})));
}
