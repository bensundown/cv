// Child-facing application: boot, hub, mission runner, station, videos, offline lab, settings.
import { h, add, clear, $, toast, modal, closeAllModals } from './ui.js';
import { api, sync, enqueueAttempt, fire, queued, STANDALONE } from './api.js';
import { sfx, speak, stopSpeaking, prefs, setMusic } from './audio.js';
import { vonk, astronaut, worldIcon } from './art.js';
import { t, setLang, getLang, tagHint } from './i18n.js';
import { renderItem } from './mechanics.js';
import { playVideo } from './video.js';
import { openTutor } from './tutor.js';
import { openParent } from './parent.js';
import { makeRng } from '/shared/rng.js';
import { SKILLS, SKILL_BY_ID, SUBJECTS, skillName } from '/shared/curriculum.js';
import { generate, checkAnswer, guessRate } from '/shared/items.js';
import { newModel, applyAttempt, recordSignal, skillState, status, retention, activeInvestigation } from '/shared/model.js';
import { adventures, buildMission, nextStep, WORLDS, levelFor, candidates } from '/shared/planner.js';
import { explain, nextMode } from '/shared/explain.js';
import { videoFor, VIDEO_TOPICS } from '/shared/videos.js';
import { OFFLINE, offlineFor } from '/shared/offline.js';

const app = $('#app');
window.__gu = { closeAllModals }; // inspection hooks used by the automated browser tests
const rng = makeRng((Date.now() ^ (Math.random() * 1e9)) >>> 0);
export const S = window.__gu.S = { learner: null, profile: null, model: newModel(), settings: {}, assignments: [], ai: false, approved: [], tried: {}, sessionStart: Date.now(), screen: 'hub' };
const L = () => getLang();
const opts = () => ({ langs: S.settings.langs, assignments: S.assignments, priorities: S.settings.priorities, blocked: S.settings.blocked, length: S.settings.missionLength });

// ------------------------------------------------------------------ boot
async function boot() {
  let b;
  try { b = await api.get('/api/boot'); try { localStorage.setItem('gu.boot', JSON.stringify(b)); } catch { /* storage blocked: fine, just no offline start */ } }
  catch { try { b = JSON.parse(localStorage.getItem('gu.boot')); } catch { b = null; } if (!b) return (app.textContent = 'Cannot reach the server. Check the connection and reload.'); toast('Offline mode'); }
  if (!b.signedIn) return authScreen(b.setup);
  Object.assign(S, { learner: b.learner, profile: b.learner.profile, model: b.model || newModel(), settings: b.settings, assignments: b.assignments, ai: b.ai, approved: b.approved || [], videos: b.videos || [] });
  setLang(S.profile.lang); applyPrefs();
  fire('/api/event', { kind: 'session_start' });
  trySync();
  hub();
}
function applyPrefs() {
  prefs.sound = S.profile.sound; prefs.speech = S.profile.speech;
  document.body.classList.toggle('calm', !S.profile.motion);
  document.documentElement.lang = L();
}
async function trySync() {
  try { const out = await sync(); if (out && queued() === 0) S.model = out.model; }
  catch (e) { if (e.status === 401) location.reload(); }
}
window.addEventListener('online', trySync);
setInterval(trySync, 30000);
if (!STANDALONE && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});

async function saveProfile(patch) {
  Object.assign(S.profile, patch, patch.avatar ? { avatar: { ...S.profile.avatar, ...patch.avatar } } : {});
  if (patch.lang) setLang(patch.lang);
  applyPrefs();
  fire('/api/profile', patch);
}

// ------------------------------------------------------------------ auth + consent (adult)
function authScreen(setup) {
  const err = h('div', { class: 'err', role: 'alert' });
  const f = (label, attrs) => h('label', { class: 'f' }, label, h('input', attrs));
  const email = f('Parent email', { type: 'email', autocomplete: 'email', required: true });
  const pw = f(setup ? 'Create a parent password (10+ characters)' : 'Password', { type: 'password', autocomplete: setup ? 'new-password' : 'current-password', required: true });
  const val = (el) => el.querySelector('input').value;
  let extra = [];
  const name = f('Child\'s first name', { type: 'text', value: 'Gideon', maxLength: 40 });
  const year = f('Year of birth (optional - used only to compare with age expectations)', { type: 'number', min: 2005, max: 2024, placeholder: '2018' });
  const lang = h('label', { class: 'f' }, 'Home language', h('select', {}, h('option', { value: 'af' }, 'Afrikaans'), h('option', { value: 'en' }, 'English')));
  const chk = (text) => { const i = h('input', { type: 'checkbox' }); return [h('label', { class: 'chk' }, i, h('span', {}, text)), i]; };
  const [c1, i1] = chk('I am this child\'s parent or legal guardian and I am 18 or older.');
  const [c2, i2] = chk('I consent to this app storing my child\'s first name, learning activity and progress on this server, so that it can personalise lessons. I can export or delete everything at any time from the parent area.');
  const [c3, i3] = chk('Optional: allow the AI tutor (Anthropic Claude). My child\'s questions and a small part of the skill map are sent for a reply; the name and other identifiers are removed first. Without this, the built-in tutor is used.');
  if (setup) extra = [h('h3', { style: { marginTop: '20px' } }, 'Your child'), name, year, lang, h('h3', { style: { marginTop: '20px' } }, 'Consent (POPIA)'), c1, c2, c3];
  const go = h('button', { type: 'submit', class: 'btn primary big', style: { marginTop: '18px', width: '100%' } }, setup ? 'Create the universe' : 'Sign in');
  const form = h('form', { class: 'card auth stack', onsubmit: async (e) => {
    e.preventDefault(); err.textContent = ''; go.disabled = true;
    try {
      if (setup) await api.post('/api/setup', { email: val(email), password: val(pw), learnerName: val(name), birthYear: val(year), homeLang: lang.querySelector('select').value, consent: { guardian: i1.checked, processing: i2.checked, ai: i3.checked } });
      else await api.post('/api/login', { email: val(email), password: val(pw) });
      location.reload();
    } catch (ex) { err.textContent = ex.message; go.disabled = false; }
  } },
    h('div', { class: 'row' }, h('span', { html: vonk(), style: { width: '72px' } }), h('div', {}, h('h1', {}, setup ? 'Welcome, parent' : 'Sign in'), h('p', { class: 'mute' }, setup ? 'A grown-up sets this up once. It takes a minute.' : 'A grown-up signs in once on this device.'))),
    email, pw, extra, err, go);
  clear(app).append(h('div', { class: 'screen' }, form));
}

// ------------------------------------------------------------------ shell
function shell(screen, body, { title, sub } = {}) {
  S.screen = screen; stopSpeaking();
  const nav = [['hub', '🪐', t('navHub')], ['station', '🛰️', t('navStation')], ['videos', '🎬', t('navVideos')], ['lab', '🧪', t('navLab')], ['ask', '🤖', t('navAsk')]];
  const goNav = { hub, station, videos, lab, ask: () => openTutor(tutorCtx()) };
  clear(app).append(
    h('div', { class: 'topbar' }, h('span', { html: astronaut(S.profile.avatar.suit, S.profile.avatar.visor), style: { width: '52px', height: '52px', flex: 'none' } }),
      h('div', { class: 'title' }, h('b', {}, title || `${S.learner.name}${L() === 'af' ? ' se Heelal' : '\'s Universe'}`), sub ? h('span', { class: 'small mute' }, sub) : null),
      h('button', { class: 'btn sm ghost', 'aria-label': 'language', onclick: () => { saveProfile({ lang: L() === 'af' ? 'en' : 'af' }); rerender(); } }, L() === 'af' ? 'English' : 'Afrikaans'),
      h('button', { class: 'icon-btn', 'aria-label': t('settings'), onclick: settings }, '⚙️')),
    h('main', { class: 'screen' }, h('div', { class: 'wrap' }, body)),
    h('nav', { class: 'nav', 'aria-label': 'main' }, nav.map(([id, ic, label]) => h('button', { class: id === screen ? 'on' : '', 'aria-current': id === screen ? 'page' : null, onclick: () => { sfx('tap'); goNav[id](); } }, h('span', { class: 'ic' }, ic), label))));
}
const rerender = () => ({ hub, station, videos, lab }[S.screen] || hub)();
const tutorCtx = (skill) => ({ S, skill, onVideo: (sk) => showVideo(sk), onPlay: (sk) => startMission({ skill: sk, world: null, reason: 'grow' }) });

function vonkSays(text, mood = 'happy') {
  const say = h('button', { class: 'btn sm ghost say', 'aria-label': t('readAloud'), onclick: () => speak(text, L(), { force: true }) }, '🔊');
  return h('div', { class: 'vonk' }, h('span', { html: vonk(S.profile.avatar.bot, mood) }), h('div', { class: 'bubble' }, text, say));
}

// ------------------------------------------------------------------ hub
const REASON = { gap: 'rsGap', assigned: 'rsAssigned', review: 'rsReview', grow: 'rsGrow', new: 'rsNew', stretch: 'rsStretch' };
function hub() {
  const advs = adventures(S.model, opts(), 4);
  const hour = new Date().getHours();
  const greet = t(hour < 12 ? 'greetMorning' : hour < 18 ? 'greetDay' : 'greetEvening', { name: S.learner.name });
  const inv = activeInvestigation(S.model);
  const cards = advs.map((a) => {
    const w = WORLDS[a.world];
    return h('button', { class: 'adv', style: { '--c1': w.color, '--c2': shade(w.color) }, onclick: () => { sfx('tap'); startMission(a); } },
      h('span', { class: 'tag' }, t(REASON[a.reason])), h('span', { class: 'world' }, w[L()]), h('span', { class: 'skill' }, skillName(a.skill, L())), h('span', { html: worldIcon(w.icon) }));
  });
  shell('hub', [vonkSays(`${greet} ${inv ? t('hubDetour') : t('hubPick')}`), h('div', { class: 'grid' }, cards), journeyStrip(advs),
    h('div', { class: 'row', style: { marginTop: '18px' } }, h('button', { class: 'btn ghost', onclick: explore }, `🧭 ${t('exploreAll')}`), queued() ? h('span', { class: 'small mute' }, t('offlineSaved')) : null)]);
}
// Visual schedule: a predictable outline of today (a suggestion, never a requirement).
function todayLog() {
  const key = new Date().toDateString();
  let log; try { log = JSON.parse(localStorage.getItem('gu.today')); } catch { log = null; }
  if (!log || log.day !== key) log = { day: key, done: [], offline: false };
  return log;
}
const saveToday = (log) => { try { localStorage.setItem('gu.today', JSON.stringify(log)); } catch { /* storage unavailable */ } };
function journeyStrip(advs) {
  const log = todayLog(), n = log.done.length;
  const stop = (icon, label, done, now) => h('div', { class: `stop${done ? ' done' : ''}${now ? ' now' : ''}` }, h('span', { class: 'ic' }, done ? '✅' : icon), h('span', {}, label));
  // Finished adventures show what he actually did; open slots show the current suggestions.
  const slots = [0, 1, 2].map((i) => (i < n ? { world: log.done[i].world, done: true } : { world: advs[i - n]?.world, done: false }));
  return h('div', { class: 'journey', 'aria-label': t('journeyTitle') }, h('b', {}, t('journeyTitle')),
    h('div', { class: 'stops' }, slots.map((sl, i) => stop(['1️⃣', '2️⃣', '3️⃣'][i], WORLDS[sl.world]?.[L()] || t('navHub'), sl.done, i === n)),
      stop('🧃', t('breakShort'), false, false), stop('🧪', t('navLab'), log.offline, n >= 3 && !log.offline)),
    h('span', { class: 'small mute' }, t('journeyHint')));
}
const shade = (hex) => { const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.round(v * 0.55)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };

/** Free exploration: the learner can open ANY topic, including ones far beyond the current grade. */
function explore() {
  const list = h('div', { class: 'stack' }, Object.entries(SUBJECTS).map(([sid, sub]) => h('div', {}, h('h3', { style: { margin: '10px 0 8px' } }, sub[L()]),
    h('div', { class: 'row' }, SKILLS.filter((s) => s.subject === sid && (!s.lang || S.settings.langs.includes(s.lang)) && !S.settings.blocked.includes(s.id)).map((s) => h('button', { class: 'btn sm', onclick: () => { m.close(); startMission({ skill: s.id, reason: 'grow' }); } }, s.name[L()]))))));
  const m = modal([h('h2', {}, t('exploreAll')), h('p', { class: 'mute' }, t('exploreHint')), list, h('div', { class: 'actions' }, h('button', { class: 'btn', onclick: () => m.close() }, t('close')))], { wide: true });
}

// ------------------------------------------------------------------ mission runner
let mission = null;
window.__gu.start = (skill) => startMission({ skill, reason: 'grow' });
function startMission(adv) {
  closeAllModals();
  mission = buildMission(S.model, adv.skill, opts());
  mission.world = adv.world || mission.world; mission.changes = []; mission.clean = 0; mission.total = 0; mission.videoOffered = {};
  fire('/api/event', { kind: 'mission_start', data: { skill: adv.skill, reason: adv.reason, world: mission.world } });
  step();
}

function pickItem(st) {
  const pool = S.approved.filter((i) => i.skill === st.skill && (i.lang === L()));
  if (pool.length && rng.chance(0.3)) { const it = { ...rng.pick(pool) }; const order = rng.shuffle(it.options.map((_, i) => i)); return { ...it, options: order.map((i) => it.options[i]), answer: order.indexOf(it.answer) }; }
  let item, n = 0;
  do { item = generate(st.skill, { rng, lang: L(), level: st.level }); n++; } while (n < 6 && item.prompt === mission.lastPrompt);
  mission.lastPrompt = item.prompt;
  return item;
}

function record(item, st, res, hints, ms) {
  const a = { uid: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`, ts: Date.now(), skill: item.skill, type: item.type, correct: res.correct, hints, timeMs: ms, tag: res.tag, guess: guessRate(item), lang: item.lang, purpose: st.purpose, world: mission.world };
  const out = applyAttempt(S.model, { ...a, contentLang: item.contentLang, homeLang: S.settings.homeLang, stretch: st.purpose === 'stretch' });
  enqueueAttempt(a); trySync();
  if (out.statusChanged) mission.changes.push({ skill: item.skill, to: out.statusChanged });
  mission.total++; if (res.correct && !hints) mission.clean++;
  return out;
}

async function step() {
  const st = nextStep(S.model, mission);
  if (!st) return finishMission();
  const inv = activeInvestigation(S.model);
  // A gap was found: offer a short explainer before practising it (learner chooses).
  if (inv && inv.stage === 'remediate' && !mission.videoOffered[inv.gap]) {
    mission.videoOffered[inv.gap] = true;
    const want = await ask(vonkSays(t('foundGap', { skill: skillName(inv.gap, L()) }), 'think'), [[`🎬 ${t('showMe')}`, 'video', 'primary'], [t('justPractise'), 'skip']]);
    if (want === 'video') await showVideo(inv.gap, null, true);
  }
  const item = pickItem(st);
  let tries = 0, hints = 0, recorded = false, solved = false; const t0 = Date.now();
  const stage = h('div', { class: 'inner' });
  const work = h('div', { class: 'work' });
  const fb = h('div', {});
  const hintArea = h('div', {});
  const purposeLabel = st.detour ? (st.purpose === 'probe' ? t('pDetective') : st.purpose === 'verify' ? t('pVerify') : t('pRepair')) : st.purpose === 'review' ? t('pReview') : st.purpose === 'stretch' ? t('pStretch') : null;
  const sayText = item.say && item.sayLang ? null : item.prompt;
  const speakPrompt = () => (item.say && item.sayLang ? speak(item.say, item.sayLang, { force: true, rate: 0.8 }) : speak(item.passage ? `${item.passage.text} ${item.prompt}` : sayText, item.passage ? item.sayLang || L() : L(), { force: true }));

  const dots = h('div', { class: 'dots', 'aria-label': `${mission.i + 1} / ${mission.slots.length}` }, mission.slots.map((_, i) => h('i', { class: i < mission.i ? (mission.results[i] ? 'done' : 'miss') : i === mission.i ? 'now' : '' })));
  const showHint = () => {
    const hs = item.hints || [];
    if (hints < hs.length) { hintArea.append(h('div', { class: 'hintbox pop' }, `💡 ${hs[hints]}`)); speak(hs[hints], L()); hints++; }
    else { hints++; openExplain(item.skill, item); }
  };
  const next = () => { ctl.dispose?.(); if (st.detour) mission.detours = (mission.detours || 0) + 1; if (!st.detour) { mission.results[mission.i] = solved && tries === 0; mission.i++; } step(); };
  const submit = (resp) => {
    if (solved) return;
    const res = checkAnswer(item, resp);
    if (!recorded) { recorded = true; const out = record(item, st, res, hints, Date.now() - t0); announceInvestigation(out, inv); }
    clear(fb);
    if (res.correct) {
      solved = true; ctl.lock(); ctl.mark?.(resp, true); sfx('ok');
      const msg = tries > 0 ? t('praiseStuck') : hints > 0 ? t('praiseHint') : t(['praise1', 'praise2', 'praise3'][rng.int(0, 2)]);
      fb.append(h('div', { class: 'feedback ok pop' }, h('span', { class: 'grow' }, `✅ ${msg}${item.why ? `  ${item.why}` : ''}`), h('button', { class: 'btn go', onclick: next }, `${t('next')} →`)));
      fb.querySelector('button').focus();
    } else {
      tries++; ctl.mark?.(resp, false); ctl.retry(); sfx('no');
      if (tries >= 3) {
        solved = true; ctl.reveal(); ctl.lock();
        fb.append(h('div', { class: 'feedback no pop' }, h('span', { class: 'grow' }, `${t('revealed')}${item.why ? `  ${item.why}` : ''}`), h('button', { class: 'btn sm', onclick: () => openExplain(item.skill, item) }, `🤔 ${t('explainIt')}`), h('button', { class: 'btn go', onclick: next }, `${t('next')} →`)));
      } else {
        const specific = res.tag ? tagHint(res.tag) : null;
        fb.append(h('div', { class: 'feedback no pop' }, h('span', { class: 'grow' }, `${t('notYet')} ${specific || ''}`), h('button', { class: 'btn sm', onclick: showHint }, `💡 ${t('hint')}`)));
        if (tries === 2 && (item.hints || []).length > hints) showHint();
      }
    }
  };

  add(stage, purposeLabel ? h('div', { class: 'purpose' }, purposeLabel) : null,
    h('div', { class: 'prompt' }, h('div', { class: 'txt' }, item.prompt, item.source === 'ai' ? h('span', { class: 'ai-label', style: { marginLeft: '8px' } }, 'AI') : null), h('button', { class: 'icon-btn', 'aria-label': t('readAloud'), onclick: speakPrompt }, '🔊')),
    item.passage ? h('div', { class: 'passage' }, h('b', {}, item.passage.title), item.passage.text) : null, work, hintArea, fb);
  const ctl = renderItem(item, work, submit);
  window.__gu.item = item; window.__gu.step = st;

  const help = h('div', { class: 'helpbar' },
    h('button', { class: 'btn', onclick: () => { sfx('tap'); showHint(); } }, `💡 ${t('hint')}`),
    h('button', { class: 'btn', onclick: async () => { hints++; await showVideo(item.skill, item, true); } }, `🎬 ${t('showMe')}`),
    h('button', { class: 'btn', onclick: () => openTutor(tutorCtx(item.skill)) }, `🤖 ${t('askVonk')}`),
    h('button', { class: 'btn teal', onclick: () => feelings(item, st, ctl) }, `🙋 ${t('tellVonk')}`));
  S.screen = 'mission'; stopSpeaking();
  clear(app).append(h('div', { class: 'mission' },
    h('div', { class: 'hud' }, h('button', { class: 'icon-btn', 'aria-label': t('leaveMission'), onclick: () => { ctl.dispose?.(); fire('/api/event', { kind: 'mission_done', data: { left: true, done: mission.i } }); hub(); } }, '✕'), dots,
      h('span', { class: 'small mute', style: { maxWidth: '34vw', textAlign: 'right' } }, `${WORLDS[mission.world]?.[L()] || ''}`)),
    h('div', { class: 'stage' }, stage), help));
  if (S.profile.speech && (item.say || item.prompt.length < 160)) speakPrompt();
}

function announceInvestigation(out, before) {
  const inv = out.investigation;
  if (inv && !before && inv.stage !== 'done') toast(`🔍 ${t('detourStart')}`, 3800);
  else if (before && inv && inv.stage === 'done') toast(inv.resolved ? `🎉 ${t('detourDone')}` : t('detourLater'), 3800);
}

function ask(content, buttons) {
  return new Promise((res) => { const m = modal([content, h('div', { class: 'actions' }, buttons.map(([label, val, cls]) => h('button', { class: `btn ${cls || ''}`, onclick: () => { m.close(); res(val); } }, label)))], { dismiss: false }); });
}

async function showVideo(skill, item = null, inMission = false) {
  // A parent-approved AI storyboard is used when there is no item-specific animation to personalise.
  const aiVid = !item && (S.videos || []).find((v) => v.skill === skill && v.lang === L());
  const script = aiVid ? { ...aiVid, check: videoFor(skill, { lang: L(), seed: Date.now() % 100000 }).check } : videoFor(skill, { lang: L(), item, seed: Date.now() % 100000 });
  const out = await playVideo(script, { lang: L(), calm: !S.profile.motion });
  fire('/api/event', { kind: 'video', data: { skill, template: script.template, watched: out.watched } });
  if (out.check && !inMission) startMission({ skill, reason: 'grow' });
  return out;
}

// "Explain it differently": walks the representation ladder, never repeating a mode.
function openExplain(skill, item, prefer) {
  const tried = (S.tried[skill] ||= []);
  const mode = nextMode(tried, prefer);
  if (!tried.includes(mode)) tried.push(mode);
  if (tried.length >= 7) tried.length = 0;
  fire('/api/event', { kind: 'explain', data: { skill, mode } });
  const ex = explain(skill, L(), mode);
  if (ex.action === 'visual') return showVideo(skill, item, true);
  let body;
  if (ex.action === 'example' || ex.action === 'play') {
    const w = generate(skill, { rng, lang: L(), level: 1 });
    const ans = w.type === 'choice' ? w.options[w.answer].t : w.type === 'number' ? w.answer : w.type === 'order' ? w.answer.join(' ') : w.type === 'exchange' ? String(w.target).split('').join(' | ') : w.type === 'array' ? `${w.rows} × ${w.cols} = ${w.rows * w.cols}` : w.type === 'clock' ? `${w.h}:${String(w.m).padStart(2, '0')}` : '';
    body = [h('p', { class: 'mute' }, t('workedExample')), h('div', { class: 'prompt' }, h('div', { class: 'txt' }, w.prompt)), (w.hints || []).map((x) => h('div', { class: 'hintbox' }, `👉 ${x}`)), ans !== '' ? h('div', { class: 'feedback ok' }, `${t('answerIs')} ${ans}`) : null];
  } else if (ex.steps) body = h('ol', { style: { fontFamily: 'var(--read)', fontSize: '20px', lineHeight: 1.6 } }, ex.steps.map((s) => h('li', {}, s)));
  else body = vonkSays(ex.text, mode === 'deeper' ? 'wow' : 'happy');
  const spoken = ex.steps ? ex.steps.join('. ') : ex.text || '';
  const m = modal([h('h2', {}, `${t('mode_' + mode)}: ${ex.title}`), body,
    h('div', { class: 'actions' }, spoken ? h('button', { class: 'btn ghost', onclick: () => speak(spoken, L(), { force: true }) }, '🔊') : null,
      h('button', { class: 'btn', onclick: () => { m.close(); openExplain(skill, item); } }, `🔄 ${t('explainDifferently')}`),
      h('button', { class: 'btn', onclick: () => { m.close(); showVideo(skill, item, true); } }, `🎬 ${t('showMe')}`),
      h('button', { class: 'btn go', onclick: () => m.close() }, t('gotIt')))]);
  if (spoken && S.profile.speech) speak(spoken, L());
}

// Learner signals: treated as information, answered constructively, never as misbehaviour.
function feelings(item, st, ctl) {
  const send = (kind) => { recordSignal(S.model, { kind, skill: item.skill, type: item.type }); if (kind === 'too_easy' || kind === 'too_hard') { S.model.adjust ||= {}; S.model.adjust[item.skill] = Math.max(-1, Math.min(1, (S.model.adjust[item.skill] || 0) + (kind === 'too_easy' ? 1 : -1))); } fire('/api/signal', { kind, skill: item.skill, type: item.type }); };
  const act = {
    too_easy: () => { send('too_easy'); toast(t('fbTooEasy')); ctl.dispose?.(); step(); },
    too_hard: () => { send('too_hard'); toast(t('fbTooHard')); ctl.dispose?.(); step(); },
    dont_understand: () => { send('dont_understand'); openExplain(item.skill, item, (S.tried[item.skill] || []).includes('one') ? undefined : 'one'); },
    explain_differently: () => { send('explain_differently'); openExplain(item.skill, item); },
    bored: async () => {
      send('bored');
      const alt = candidates(S.model, opts()).filter((c) => c.world !== mission.world).slice(0, 2);
      const pick = await ask([h('h2', {}, t('boredTitle')), h('p', { class: 'mute' }, t('boredBody'))], [[`🚀 ${t('harder')}`, 'hard', 'primary'], ...alt.map((a) => [`${WORLDS[a.world][L()]}`, a]), [t('keepGoing'), 'stay']]);
      if (pick === 'hard') { S.model.adjust ||= {}; S.model.adjust[item.skill] = 1; ctl.dispose?.(); step(); } else if (pick !== 'stay') { ctl.dispose?.(); startMission(pick); }
    },
    break: () => { send('break'); takeBreak(); },
    something_else: () => { send('something_else'); ctl.dispose?.(); fire('/api/event', { kind: 'mission_done', data: { left: true, done: mission.i } }); hub(); },
  };
  const rows = [['too_easy', '😎'], ['too_hard', '🥵'], ['dont_understand', '❓'], ['explain_differently', '🔄'], ['bored', '🥱'], ['break', '🧃'], ['something_else', '🧭']];
  const m = modal([h('h2', {}, t('tellVonkTitle')), h('div', { class: 'feelgrid' }, rows.map(([k, ic]) => h('button', { class: 'btn', onclick: () => { m.close(); act[k](); } }, `${ic}  ${t('sig_' + k)}`))), h('div', { class: 'actions' }, h('button', { class: 'btn ghost', onclick: () => m.close() }, t('close')))]);
}

function takeBreak() {
  fire('/api/event', { kind: 'break' });
  const ideas = ['breakIdea1', 'breakIdea2', 'breakIdea3', 'breakIdea4'];
  const m = modal([h('h2', {}, t('breakTitle')), h('p', { class: 'mute' }, t('breakBody')), h('div', { class: 'breath' }, t('breathe')), h('p', { style: { textAlign: 'center', fontWeight: 700 } }, `💡 ${t(ideas[rng.int(0, 3)])}`),
    h('div', { class: 'actions' }, h('button', { class: 'btn go', onclick: () => m.close() }, t('imBack')))], { dismiss: false });
}

function finishMission() {
  sfx('done');
  const mins = Math.round((Date.now() - S.sessionStart) / 60000), long = mins >= (S.settings.sessionMinutes || 25);
  fire('/api/event', { kind: 'mission_done', data: { focus: mission.focus, total: mission.total, clean: mission.clean, changes: mission.changes } });
  { const log = todayLog(); log.done.push({ skill: mission.focus, world: mission.world }); saveToday(log); }
  const built = mission.changes.filter((c) => c.to === 'secure' || c.to === 'mastered');
  const practised = [...new Set([mission.focus, ...mission.slots.map((s) => s.skill)])];
  S.screen = 'done';
  clear(app).append(h('main', { class: 'screen' }, h('div', { class: 'wrap stack', style: { maxWidth: '720px', paddingTop: '4vh' } },
    h('h1', {}, `🎉 ${t('missionDone')}`),
    vonkSays(mission.clean >= Math.ceil(mission.total * 0.6) ? t('doneStrong', { n: mission.clean }) : t('doneEffort'), 'wow'),
    built.length ? h('div', { class: 'card' }, h('h3', {}, `🛰️ ${t('newModules')}`), built.map((c) => h('p', {}, `${c.to === 'mastered' ? '⭐' : '🧱'} ${skillName(c.skill, L())}`))) : null,
    h('div', { class: 'card' }, h('h3', {}, t('youPractised')), practised.map((id) => h('p', {}, `• ${skillName(id, L())}`))),
    long ? h('div', { class: 'card', style: { borderColor: 'var(--gold)' } }, `🧃 ${t('goodStop', { mins })}`) : null,
    h('div', { class: 'row' }, h('button', { class: 'btn primary big', onclick: hub }, `🪐 ${t('nextAdventure')}`), h('button', { class: 'btn', onclick: station }, `🛰️ ${t('navStation')}`), h('button', { class: 'btn', onclick: takeBreak }, `🧃 ${t('sig_break')}`)))));
}

// ------------------------------------------------------------------ station (visible progress + creation space)
function station() {
  const now = Date.now();
  const wings = Object.entries(SUBJECTS).map(([sid, sub]) => {
    const skills = SKILLS.filter((s) => s.subject === sid && (!s.lang || S.settings.langs.includes(s.lang)));
    return h('div', { class: 'wing' }, h('h3', {}, h('span', { style: { width: '14px', height: '14px', borderRadius: '4px', background: sub.color, display: 'inline-block' } }), sub[L()]),
      h('div', { class: 'mods' }, skills.map((s) => { const st = skillState(S.model, s.id), stat = status(st), due = (stat === 'secure' || stat === 'mastered') && retention(st, now) < 0.6;
        return h('button', { class: `mod ${stat}`, style: { '--c': sub.color }, title: s.name[L()], 'aria-label': `${s.name[L()]}: ${t('st_' + stat)}`, onclick: () => moduleInfo(s, stat, due) }, stat === 'mastered' ? '⭐' : stat === 'secure' ? '🧱' : stat === 'unknown' ? '' : '🚧', due ? h('span', { class: 'due' }, '🔧') : null); })));
  });
  const built = Object.values(S.model.skills).filter((st) => ['secure', 'mastered'].includes(status(st))).length;
  const sw = (key, colors) => h('div', { class: 'swatches' }, colors.map((c) => h('button', { style: { background: c }, class: S.profile.avatar[key] === c ? 'on' : '', 'aria-label': `${key} ${c}`, onclick: () => { saveProfile({ avatar: { [key]: c } }); station(); } })));
  shell('station', [vonkSays(built ? t('stationSome', { n: built }) : t('stationNone')),
    h('div', { class: 'card', style: { marginBottom: '16px' } }, h('p', { class: 'small mute' }, t('stationKey'))), wings,
    h('div', { class: 'card stack' }, h('h3', {}, `🎨 ${t('workshop')}`), h('div', { class: 'row' }, h('span', { html: astronaut(S.profile.avatar.suit, S.profile.avatar.visor), style: { width: '90px' } }), h('span', { html: vonk(S.profile.avatar.bot), style: { width: '90px' } })),
      h('p', { class: 'small mute' }, t('suit')), sw('suit', ['#4cc9f0', '#7ae582', '#ef476f', '#9b8cff', '#ff8c42', '#f1f4ff']), h('p', { class: 'small mute' }, t('visor')), sw('visor', ['#ffd166', '#4cc9f0', '#b388ff', '#7ae582', '#ff7a90']), h('p', { class: 'small mute' }, t('robot')), sw('bot', ['#f5a524', '#4cc9f0', '#7ae582', '#ef476f', '#9b8cff', '#c0c6dc']))],
  { title: t('navStation') });
}
function moduleInfo(s, stat, due) {
  const m = modal([h('h2', {}, s.name[L()]), h('p', {}, `${t('st_' + stat)}${due ? ` - ${t('needsTuneUp')}` : ''}`),
    h('div', { class: 'actions' }, h('button', { class: 'btn', onclick: () => { m.close(); showVideo(s.id); } }, `🎬 ${t('showMe')}`), h('button', { class: 'btn primary', onclick: () => { m.close(); startMission({ skill: s.id, reason: 'grow' }); } }, `▶ ${t('play')}`), h('button', { class: 'btn ghost', onclick: () => m.close() }, t('close')))]);
}

// ------------------------------------------------------------------ video library (finite list, no feed)
function videos() {
  const cards = VIDEO_TOPICS.filter((id) => !SKILL_BY_ID[id].lang || S.settings.langs.includes(SKILL_BY_ID[id].lang)).map((id) => { const s = SKILL_BY_ID[id], sub = SUBJECTS[s.subject]; return h('button', { class: 'adv', style: { '--c1': sub.color, '--c2': shade(sub.color), minHeight: '130px' }, onclick: () => showVideo(id) }, h('span', { class: 'tag' }, `🎬 ${sub[L()]}`), h('span', { class: 'world', style: { fontSize: '19px', maxWidth: '100%' } }, s.name[L()])); });
  shell('videos', [vonkSays(t('videosIntro')), h('div', { class: 'grid' }, cards)], { title: t('navVideos') });
}

// ------------------------------------------------------------------ offline lab
function lab() {
  const focus = adventures(S.model, opts(), 6).map((a) => a.skill);
  const rec = offlineFor(focus, 3), rest = OFFLINE.filter((a) => !rec.includes(a));
  const card = (a, star) => h('button', { class: 'card', style: { textAlign: 'left' }, onclick: () => activity(a) }, h('h3', {}, `${star ? '⭐ ' : ''}${a.title[L()]}`), h('p', { class: 'small mute' }, `${a.mins} min · ${t('kind_' + a.kind)}${a.adult ? ` · ${t('withAdult')}` : ''}`));
  shell('lab', [vonkSays(t('labIntro')), rec.length ? h('h3', { style: { margin: '6px 0 10px' } }, t('labForYou')) : null, h('div', { class: 'grid' }, rec.map((a) => card(a, true))), h('h3', { style: { margin: '18px 0 10px' } }, t('labAll')), h('div', { class: 'grid' }, rest.map((a) => card(a))),
    h('div', { class: 'row', style: { marginTop: '18px' } }, STANDALONE ? null : h('button', { class: 'btn', onclick: () => printSheet('bd') }, `🖨️ ${t('printBd')}`), STANDALONE ? null : h('button', { class: 'btn', onclick: () => printSheet('arrays') }, `🖨️ ${t('printArrays')}`))], { title: t('navLab') });
}
function activity(a) {
  const m = modal([h('h2', {}, a.title[L()]), a.safety ? h('div', { class: 'hintbox' }, `⚠️ ${a.safety[L()]}`) : null, h('p', {}, h('b', {}, `${t('youNeed')}: `), a.materials[L()]),
    h('ol', { style: { fontFamily: 'var(--read)', lineHeight: 1.6 } }, a.steps[L()].map((s) => h('li', {}, s))),
    h('div', { class: 'actions' }, STANDALONE ? null : h('button', { class: 'btn ghost', onclick: () => printSheet('activity', a) }, `🖨️ ${t('print')}`), h('button', { class: 'btn go', onclick: () => { fire('/api/event', { kind: 'offline_done', data: { id: a.id } }); { const log = todayLog(); log.offline = true; saveToday(log); } toast(t('offlineLogged')); m.close(); } }, `✅ ${t('weDidIt')}`), h('button', { class: 'btn', onclick: () => m.close() }, t('close')))], { wide: true });
}
function printSheet(kind, a) {
  let root = $('#print-root'); if (!root) { root = h('div', { id: 'print-root' }); document.body.append(root); }
  clear(root);
  if (kind === 'activity') add(root, h('h1', {}, a.title[L()]), h('p', {}, `${t('youNeed')}: ${a.materials[L()]}`), h('ol', {}, a.steps[L()].map((s) => h('li', {}, s))), a.safety ? h('p', {}, `⚠ ${a.safety[L()]}`) : null);
  else if (kind === 'bd') {
    let b = '';
    ['b', 'd', 'b', 'd', 'bed', 'bad', 'dab'].forEach((w, r) => { const y = 60 + r * 120; b += `<path d="M20 ${y - 70} H780 M20 ${y} H780" stroke="#555" stroke-width="1.5"/><path d="M20 ${y - 35} H780" stroke="#999" stroke-width="1" stroke-dasharray="6 6"/>`; for (let i = 0; i < (w.length > 1 ? 4 : 9); i++) b += `<text x="${40 + i * (w.length > 1 ? 190 : 82)}" y="${y}" font-size="78" font-family="Verdana" fill="${i === 0 ? '#000' : 'none'}" stroke="#888" stroke-width="${i === 0 ? 0 : 1.2}" stroke-dasharray="${i === 0 ? '' : '3 4'}">${w}</text>`; });
    root.append(h('h1', {}, t('printBd')), h('p', {}, t('printBdHelp')), h('div', { html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 880">${b}</svg>` }));
  } else {
    const probs = Array.from({ length: 6 }, () => [rng.int(2, 5), rng.int(2, 6)]);
    add(root, h('h1', {}, t('printArrays')), h('p', {}, t('printArraysHelp')), probs.map(([r, c]) => h('div', { style: { margin: '6mm 0', display: 'flex', gap: '10mm', alignItems: 'center' } }, h('div', { html: `<svg xmlns="http://www.w3.org/2000/svg" width="${c * 26}" height="${r * 26}">${Array.from({ length: r * c }, (_, i) => `<rect x="${(i % c) * 26 + 2}" y="${Math.floor(i / c) * 26 + 2}" width="22" height="22" fill="none" stroke="#000"/>`).join('')}</svg>` }), h('span', {}, `___ ${t('rows')} × ___ = ___`))));
  }
  window.print();
}

// ------------------------------------------------------------------ settings (child-safe) + parent gate
function settings() {
  const tog = (key, label) => h('button', { class: `btn ${S.profile[key] ? 'primary' : 'ghost'}`, 'aria-pressed': String(!!S.profile[key]), onclick: () => { saveProfile({ [key]: !S.profile[key] }); if (key === 'music') setMusic(S.profile.music); m.close(); settings(); } }, `${label}: ${S.profile[key] ? t('on') : t('off')}`);
  const m = modal([h('h2', {}, t('settings')), h('div', { class: 'feelgrid' }, tog('sound', `🔔 ${t('setSound')}`), tog('music', `🎵 ${t('setMusic')}`), tog('speech', `🗣️ ${t('setSpeech')}`), tog('motion', `✨ ${t('setMotion')}`)),
    h('p', { class: 'small mute', style: { marginTop: '14px' } }, t('setHelp')),
    h('div', { class: 'actions' }, h('button', { class: 'btn ghost', onclick: () => { m.close(); openParent({ S, reload: () => location.reload() }); } }, `🔒 ${t('parentArea')}`), h('button', { class: 'btn go', onclick: () => m.close() }, t('close')))]);
}

window.addEventListener('pagehide', () => { if (STANDALONE) return; try { navigator.sendBeacon?.('/api/event', new Blob([JSON.stringify({ kind: 'session_end', data: { mins: Math.round((Date.now() - S.sessionStart) / 60000) } })], { type: 'application/json' })); } catch { /* ignore */ } });
boot();
