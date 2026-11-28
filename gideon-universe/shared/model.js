// Learner Intelligence Engine: a persistent, explainable model of what the learner
// knows. Deterministic maths only - no LLM involved.
//
// Per skill we keep:
//   p          - mastery estimate (Bayesian Knowledge Tracing posterior, 0..1)
//   n, correct - evidence counts;  indep = current run of unaided first-try successes
//   hl, last   - memory half-life (days) and last practice time -> retention forecast
//   delayed    - successful recalls after a real gap (>= 20h): evidence of DURABLE learning
//   ctx        - distinct activity formats answered correctly (transfer evidence)
//   tags       - misconception tag counts;  hist - sampled history for progress charts
//
// Everything inferred about causes is stored as a *hypothesis* with its evidence.

import { SKILLS, SKILL_BY_ID, prereqChain } from './curriculum.js';

export const DAY = 86400000;
const P0 = 0.25, SLIP = 0.1, LEARN = 0.12;

export function newModel() {
  return { v: 1, skills: {}, formats: {}, investigations: [], notes: [], signals: {}, baseline: null, created: Date.now() };
}
const blank = () => ({ p: P0, n: 0, correct: 0, indep: 0, hints: 0, hl: 1, last: 0, delayed: 0, ctx: [], tags: {}, hist: [], recent: [] });
export const skillState = (m, id) => m.skills[id] || blank();

/** Forecast probability the skill can be recalled right now (exponential forgetting). */
export function retention(st, now = Date.now()) {
  if (!st.last) return 0;
  return Math.pow(2, -Math.max(0, now - st.last) / DAY / st.hl);
}

export function confidence(st) {
  return Math.min(1, 0.7 * Math.min(1, st.n / 8) + 0.15 * Math.min(1, st.ctx.length / 2) + (st.delayed > 0 ? 0.15 : 0));
}

/** unknown -> emerging -> developing -> secure -> mastered (mastered needs delayed recall + transfer). */
export function status(st) {
  if (st.n < 2) return 'unknown';
  if (st.p >= 0.85 && st.n >= 4 && st.indep >= 3) return st.delayed >= 1 && st.ctx.length >= 2 ? 'mastered' : 'secure';
  if (st.p >= 0.55) return 'developing';
  return 'emerging';
}

/**
 * Record one attempt. a = { skill, correct, hints, timeMs, tag, type, guess, ts, lang, contentLang, stretch }
 * Returns { state, hypotheses } - hypotheses explain a wrong answer, each with evidence.
 */
export function recordAttempt(m, a) {
  const now = a.ts || Date.now();
  const st = (m.skills[a.skill] ||= blank());
  const before = { p: st.p, status: status(st), ret: retention(st, now) };
  const gap = st.last ? (now - st.last) / DAY : 0;
  const hinted = (a.hints | 0) > 0;
  const hypotheses = a.correct ? [] : explainError(m, a, st, before, gap);

  // --- Bayesian Knowledge Tracing. A hinted success is weak evidence, so it is
  // treated like an answer with a 50% guess rate.
  const g = hinted ? 0.5 : Math.min(0.5, a.guess ?? 0.1);
  const post = a.correct ? (st.p * (1 - SLIP)) / (st.p * (1 - SLIP) + (1 - st.p) * g) : (st.p * SLIP) / (st.p * SLIP + (1 - st.p) * (1 - g));
  st.p = clamp(post + (1 - post) * LEARN * (a.stretch && a.correct ? 1.5 : 1), 0.02, 0.98);

  // --- memory half-life: grows when recall succeeds after a meaningful gap, halves on a lapse.
  if (st.n > 0) {
    if (a.correct && !hinted) { st.hl = Math.min(120, st.hl * (1 + 1.3 * Math.min(1, gap / st.hl))); if (gap >= 0.83) st.delayed++; }
    else if (!a.correct) st.hl = Math.max(0.5, st.hl * 0.5);
  }
  st.n++; st.last = now;
  if (a.correct) { st.correct++; st.indep = hinted ? 0 : st.indep + 1; if (!hinted && a.type && !st.ctx.includes(a.type)) st.ctx.push(a.type); }
  else { st.indep = 0; if (a.tag) st.tags[a.tag] = (st.tags[a.tag] || 0) + 1; }
  if (hinted) st.hints++;
  st.recent = [...st.recent, a.correct ? (hinted ? 2 : 1) : 0].slice(-6);
  const lastH = st.hist[st.hist.length - 1];
  if (!lastH || now - lastH[0] > DAY / 4 || st.hist.length < 3) st.hist.push([now, round2(st.p)]); else lastH[1] = round2(st.p);
  if (st.hist.length > 60) st.hist.shift();

  if (a.type) { const f = (m.formats[a.type] ||= { n: 0, correct: 0, ms: 0 }); f.n++; if (a.correct) f.correct++; f.ms += Math.min(a.timeMs | 0, 120000); }

  // Demonstrating a later skill is indirect evidence for the skills underneath it. We lift
  // untested prerequisites to "probably fine" (flagged as inferred, never counted as evidence).
  if (a.correct && !hinted && st.n >= 2 && st.p >= 0.85) {
    for (const p of prereqChain(a.skill)) { const ps = (m.skills[p] ||= blank()); if (ps.n === 0 && ps.p < 0.7) { ps.p = 0.7; ps.inferred = true; } }
  }
  const after = status(st);
  if (after !== before.status) addNote(m, { ts: now, kind: 'status', skill: a.skill, from: before.status, to: after });
  return { state: st, hypotheses, before, statusChanged: after !== before.status ? after : null };
}

/** Why might this answer be wrong? Ordered hypotheses, each testable by the planner. */
function explainError(m, a, st, before, gap) {
  const h = [];
  const add = (kind, evidence) => h.push({ kind, evidence });
  if (a.tag) add('misconception', `Chose an answer that matches the pattern "${a.tag}"` + ((st.tags[a.tag] || 0) >= 1 ? ` (seen ${(st.tags[a.tag] || 0) + 1} times)` : ''));
  if ((a.timeMs | 0) > 0 && a.timeMs < 1500 && a.type === 'choice') add('guessing', `Answered in ${(a.timeMs / 1000).toFixed(1)}s - too fast to have read the options`);
  if (before.status === 'secure' || before.status === 'mastered') {
    if (gap > st.hl * 1.5) add('forgotten', `Was ${before.status}, but ${gap.toFixed(0)} days have passed (forecast recall ${Math.round(before.ret * 100)}%)`);
    else add('slip', `Skill was ${before.status} (${Math.round(before.p * 100)}%) - probably a careless slip`);
  }
  const weak = prereqChain(a.skill).filter((p) => { const s = skillState(m, p); return s.n < 2 || s.p < 0.6; });
  if (weak.length && before.status !== 'secure' && before.status !== 'mastered') add('prerequisite', `Earlier skills not yet shown to be solid: ${weak.join(', ')}`);
  if (a.contentLang && a.homeLang && a.contentLang !== a.homeLang) add('language', `The task was in ${a.contentLang}; home language is ${a.homeLang}`);
  if (a.lang && a.homeLang && a.lang !== a.homeLang && !h.some((x) => x.kind === 'language')) add('language', `Instructions were in ${a.lang}, not the home language`);
  if (!h.length) add('concept', 'No specific pattern yet - the concept itself may need a different explanation');
  return h;
}

export function addNote(m, note) { m.notes.push(note); if (m.notes.length > 300) m.notes.splice(0, m.notes.length - 300); }

/** Explicit learner signals ("too easy", "bored", ...) are information, never misbehaviour. */
export function recordSignal(m, { kind, skill, type, ts = Date.now() }) {
  m.signals[kind] = (m.signals[kind] || 0) + 1;
  if (type) { const f = (m.formats[type] ||= { n: 0, correct: 0, ms: 0 }); f[kind] = (f[kind] || 0) + 1; }
  addNote(m, { ts, kind: 'signal', signal: kind, skill, type });
}

// ---------------------------------------------------------------- gap investigations
// State machine: probe prerequisites (deepest first) -> remediate the first weak one ->
// return to the original skill and verify. Outcomes are recorded as evidence.

export function shouldInvestigate(m, skill) {
  const st = skillState(m, skill);
  const fails = st.recent.slice(-3).filter((x) => x === 0).length;
  return fails >= 2 && !m.investigations.some((i) => i.skill === skill && i.stage !== 'done') && prereqChain(skill).length > 0;
}

export function openInvestigation(m, skill, now = Date.now()) {
  // closest prerequisites are most likely to be the cause, so probe those first,
  // but skip ones we already have solid, fresh evidence for.
  const order = [], seen = new Set();
  let layer = SKILL_BY_ID[skill]?.prereqs || [];
  while (layer.length) { const next = []; for (const p of layer) if (!seen.has(p)) { seen.add(p); order.push(p); next.push(...(SKILL_BY_ID[p]?.prereqs || [])); } layer = next; }
  const queue = order.filter((p) => { const s = skillState(m, p); return !(s.n >= 4 && s.p >= 0.85 && retention(s, now) > 0.5); }).slice(0, 4);
  const inv = { id: `inv${now}`, skill, opened: now, stage: queue.length ? 'probe' : 'reteach', queue, probes: {}, gap: null, log: [`Two misses on ${skill}: checking the skills underneath it.`] };
  m.investigations.push(inv);
  if (m.investigations.length > 40) m.investigations.shift();
  addNote(m, { ts: now, kind: 'investigation', skill, text: 'opened' });
  return inv;
}

export const activeInvestigation = (m) => m.investigations.find((i) => i.stage !== 'done') || null;

/** What should the investigation do next? -> { skill, purpose } | null */
export function investigationStep(inv) {
  if (!inv || inv.stage === 'done') return null;
  if (inv.stage === 'probe') return { skill: inv.queue[0], purpose: 'probe' };
  if (inv.stage === 'remediate') return { skill: inv.gap, purpose: 'remediate' };
  return { skill: inv.skill, purpose: inv.stage }; // 'reteach' | 'verify'
}

/** Feed an attempt result into the investigation. */
export function advanceInvestigation(m, inv, a, now = Date.now()) {
  const step = investigationStep(inv);
  if (!step || a.skill !== step.skill) return inv;
  const clean = a.correct && !(a.hints > 0);
  if (inv.stage === 'probe') {
    const pr = (inv.probes[a.skill] ||= { n: 0, ok: 0 });
    pr.n++; if (clean) pr.ok++;
    if (pr.n - pr.ok >= 2 || (pr.n >= 2 && pr.ok === 0)) {
      inv.gap = a.skill; inv.stage = 'remediate'; inv.rem = { n: 0, ok: 0 };
      inv.log.push(`Found a likely gap: ${a.skill} (${pr.ok}/${pr.n} unaided). Teaching it before going back.`);
    } else if (pr.ok >= 2) {
      inv.log.push(`${a.skill} looks solid (${pr.ok}/${pr.n}).`);
      inv.queue.shift();
      if (!inv.queue.length) { inv.stage = 'reteach'; inv.rem = { n: 0, ok: 0 }; inv.log.push('No missing prerequisite found - the concept itself needs a different explanation.'); }
    }
  } else if (inv.stage === 'remediate') {
    inv.rem.n++; if (clean) inv.rem.ok++; else inv.rem.ok = Math.max(0, inv.rem.ok - 1);
    if (inv.rem.ok >= 3 || inv.rem.n >= 10) { inv.stage = 'verify'; inv.ver = { n: 0, ok: 0 }; inv.log.push(`Practised ${a.skill} (${inv.rem.n} tries). Returning to ${inv.skill} to check.`); }
  } else if (inv.stage === 'reteach') {
    inv.rem.n++; if (clean) inv.rem.ok++;
    if (inv.rem.ok >= 2 || inv.rem.n >= 6) { inv.stage = 'verify'; inv.ver = { n: 0, ok: 0 }; }
  } else if (inv.stage === 'verify') {
    inv.ver.n++; if (clean) inv.ver.ok++;
    if (inv.ver.n >= 3 || inv.ver.ok >= 2) {
      inv.stage = 'done'; inv.closed = now; inv.resolved = inv.ver.ok >= 2;
      inv.log.push(inv.resolved ? `Verified: ${inv.skill} answered correctly ${inv.ver.ok}/${inv.ver.n} after the detour.` : `Not resolved yet (${inv.ver.ok}/${inv.ver.n}). Flagged for an adult to look at.`);
      addNote(m, { ts: now, kind: 'investigation', skill: inv.skill, gap: inv.gap, resolved: inv.resolved });
    }
  }
  return inv;
}

// ---------------------------------------------------------------- summaries
export function subjectSummary(m, subject, now = Date.now()) {
  const skills = SKILLS.filter((s) => s.subject === subject);
  const rows = skills.map((s) => { const st = skillState(m, s.id); return { id: s.id, grade: s.grade, status: status(st), p: st.p, n: st.n, conf: confidence(st), ret: retention(st, now) }; });
  return { subject, rows, grade: gradeEstimate(rows) };
}

/**
 * Grade-level estimate with honest uncertainty. For each grade we compute how much of that
 * grade's content is secure; the estimate is the highest grade with >= 60% secure (interpolated),
 * and the band widens when evidence is thin.
 */
export function gradeEstimate(rows) {
  const grades = [...new Set(rows.map((r) => r.grade))].sort((a, b) => a - b);
  const assessed = rows.filter((r) => r.n >= 2);
  if (assessed.length < 2) return { est: null, lo: null, hi: null, evidence: assessed.length, note: 'not enough evidence yet' };
  let est = grades[0] - 1;
  for (const g of grades) {
    const at = rows.filter((r) => r.grade === g);
    const frac = at.filter((r) => r.status === 'secure' || r.status === 'mastered').length / at.length;
    const part = at.reduce((s, r) => s + (r.n >= 2 ? r.p : 0), 0) / at.length;
    if (frac >= 0.6) est = g; else { est = Math.max(est, g - 1 + Math.min(0.9, part)); break; }
  }
  const coverage = assessed.length / rows.length;
  const width = 0.4 + (1 - coverage) * 1.4;
  return { est: round1(est), lo: round1(Math.max(grades[0] - 1, est - width)), hi: round1(est + width), evidence: assessed.length, coverage: round2(coverage) };
}

export function misconceptions(m) {
  const out = [];
  for (const [id, st] of Object.entries(m.skills)) for (const [tag, n] of Object.entries(st.tags)) if (n >= 2) out.push({ skill: id, tag, count: n });
  return out.sort((a, b) => b.count - a.count);
}

/** Snapshot used as the baseline for later "has it improved?" comparisons. */
export function snapshot(m, now = Date.now()) {
  const s = { ts: now, skills: {} };
  for (const [id, st] of Object.entries(m.skills)) if (SKILL_BY_ID[id]) s.skills[id] = { p: round2(st.p), status: status(st), n: st.n };
  return s;
}

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const round2 = (x) => Math.round(x * 100) / 100;
const round1 = (x) => Math.round(x * 10) / 10;

/** One entry point used by both server and (offline) client: record + drive gap investigations. */
export function applyAttempt(m, a) {
  const res = recordAttempt(m, a);
  let inv = activeInvestigation(m);
  if (inv) advanceInvestigation(m, inv, a, a.ts || Date.now());
  else if (!a.correct && shouldInvestigate(m, a.skill)) inv = openInvestigation(m, a.skill, a.ts || Date.now());
  const total = Object.values(m.skills).reduce((s, x) => s + x.n, 0);
  if (!m.baseline && total >= 30) m.baseline = snapshot(m, a.ts || Date.now());
  return { ...res, investigation: inv };
}
