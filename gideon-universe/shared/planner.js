// Learning Planner + Retention Engine scheduling. Pure functions over the learner model.
// Decides what is worth doing next and WHY (every suggestion carries a reason an adult can read).

import { SKILLS, SKILL_BY_ID, SUBJECTS, dependents } from './curriculum.js';
import { GENERATABLE } from './items.js';
import { skillState, status, retention, activeInvestigation, investigationStep, subjectSummary, misconceptions, DAY } from './model.js';

const CAN = new Set(GENERATABLE);
export const START_GRADE = 2;

// Which adventure world hosts which skill (same objective can appear in several worlds).
export const WORLDS = {
  refinery: { en: 'Energy Refinery', af: 'Energie-raffinadery', icon: 'refinery', color: '#f5a524' },
  builder: { en: 'Station Builder', af: 'Stasiebouer', icon: 'builder', color: '#ff8c42' },
  launch: { en: 'Launch Control', af: 'Lanseerbeheer', icon: 'launch', color: '#ef476f' },
  radio: { en: 'Robot Radio', af: 'Robot-radio', icon: 'radio', color: '#4cc9f0' },
  archive: { en: 'Mystery Archive', af: 'Raaiselargief', icon: 'archive', color: '#9b8cff' },
  letters: { en: 'Letter Lab', af: 'Letterlab', icon: 'letters', color: '#7ae582' },
  rover: { en: 'Rover Bay', af: 'Verkennerbaai', icon: 'rover', color: '#ff7a90' },
  lab: { en: 'Science Lab', af: 'Wetenskaplab', icon: 'lab', color: '#b388ff' },
  vault: { en: 'Puzzle Vault', af: 'Raaiselkluis', icon: 'vault', color: '#ffd166' },
  market: { en: 'Space Market', af: 'Ruimtemark', icon: 'market', color: '#06d6a0' },
};

export function worldFor(id) {
  if (/^m\.pv/.test(id)) return 'refinery';
  if (/^m\.(arrays|groups|repadd|mult|area|div|frac|shapes)/.test(id)) return 'builder';
  if (/^m\.(time|cal)/.test(id)) return 'launch';
  if (/^(m\.money|fin\.)/.test(id)) return 'market';
  if (/^m\./.test(id)) return 'vault';
  if (/\.(comp|infer|begrip)$/.test(id)) return 'archive';
  if (/\.(bd|cvc|digraph|magice|spell|kort|lank|diftong|spel)$/.test(id)) return 'letters';
  if (/^(en|af)\./.test(id)) return 'radio';
  if (/^tech\./.test(id)) return 'rover';
  if (/^logic\.|^think\./.test(id)) return 'vault';
  return 'lab';
}

export function levelFor(m, id) {
  const st = skillState(m, id);
  const base = st.n < 2 ? 1 : st.p < 0.6 ? 1 : st.p < 0.88 ? 2 : 3;
  return Math.max(1, Math.min(3, base + ((m.adjust || {})[id] || 0)));
}

const done = (st) => { const s = status(st); return s === 'secure' || s === 'mastered'; };
const ready = (m, id) => { const s = skillState(m, id); return s.p >= 0.6; };

/** Is a skill open to the learner right now? Not gated by age or grade - only by prerequisites. */
export function isOpen(m, id, langs = ['en', 'af']) {
  const s = SKILL_BY_ID[id];
  if (!s || !CAN.has(id)) return false;
  if (s.lang && !langs.includes(s.lang)) return false;
  return s.grade <= START_GRADE || s.prereqs.every((p) => ready(m, p));
}

/**
 * Ranked candidate skills with reasons.
 * opts: { now, langs, assignments:[skillId], priorities:{subject:weight}, blocked:[skillId] }
 */
export function candidates(m, opts = {}) {
  const now = opts.now || Date.now(), langs = opts.langs || ['en', 'af'];
  const blocked = new Set(opts.blocked || []);
  const out = [];
  const inv = activeInvestigation(m);
  const step = investigationStep(inv);
  for (const s of SKILLS) {
    if (!CAN.has(s.id) || blocked.has(s.id) || (s.lang && !langs.includes(s.lang))) continue;
    const st = skillState(m, s.id), stat = status(st), ret = retention(st, now);
    let reason = null, score = 0;
    if (step && step.skill === s.id) { reason = 'gap'; score = 100; }
    else if ((opts.assignments || []).includes(s.id)) { reason = 'assigned'; score = 90; }
    else if (st.n >= 2 && stat !== 'emerging' && ret < 0.6) { reason = 'review'; score = 60 + (0.6 - ret) * 40 + (done(st) ? 5 : 0); }
    else if (!done(st) && isOpen(m, s.id, langs)) {
      reason = st.n > 0 ? 'grow' : 'new';
      // prefer skills already in progress, then the lowest open grade (foundations first)
      score = 40 + (st.n > 0 ? 12 : 0) - s.grade * 2 + (st.n > 0 && st.p < 0.6 ? 6 : 0);
    } else if (!done(st) && s.prereqs.length && s.prereqs.every((p) => skillState(m, p).p >= 0.45) && s.prereqs.some((p) => skillState(m, p).n >= 2)) {
      reason = 'stretch'; score = 25;
    }
    if (!reason) continue;
    score *= (opts.priorities || {})[s.subject] ?? 1;
    if (st.last && now - st.last < DAY / 24 && reason !== 'gap') score -= 8; // variety
    out.push({ skill: s.id, subject: s.subject, reason, score, world: worldFor(s.id), level: levelFor(m, s.id) });
  }
  return out.sort((a, b) => b.score - a.score);
}

/** Up to `n` adventure choices from different worlds, so the learner always has a real choice. */
export function adventures(m, opts = {}, n = 4) {
  const cands = candidates(m, opts);
  const picks = [], worlds = new Set(), subjects = {};
  const take = (c) => { picks.push(c); worlds.add(c.world); subjects[c.subject] = (subjects[c.subject] || 0) + 1; };
  for (const c of cands) { if (picks.length >= n) break; if (!worlds.has(c.world) && (subjects[c.subject] || 0) < 2) take(c); }
  for (const c of cands) { if (picks.length >= n) break; if (!picks.includes(c)) take(c); }
  return picks;
}

/** A mission is a short plan of slots: mostly the focus skill, with spaced review and one stretch woven in. */
export function buildMission(m, focus, opts = {}) {
  const len = opts.length || 6, now = opts.now || Date.now();
  const cands = candidates(m, opts);
  const review = cands.find((c) => c.reason === 'review' && c.skill !== focus);
  const st = skillState(m, focus);
  const up = dependents(focus).find((d) => CAN.has(d) && (!SKILL_BY_ID[d].lang || (opts.langs || ['en', 'af']).includes(SKILL_BY_ID[d].lang)));
  const slots = Array.from({ length: len }, () => ({ skill: focus, purpose: 'focus' }));
  if (review && len >= 4) slots[Math.floor(len / 2)] = { skill: review.skill, purpose: 'review' };
  if (up && st.p >= 0.8 && len >= 5) slots[len - 1] = { skill: up, purpose: 'stretch' };
  return { id: `mis${now}`, focus, world: worldFor(focus), slots, i: 0, started: now, results: [] };
}

/** Next step of a mission - an open gap investigation takes over until it is resolved. */
export const MAX_DETOUR = 8; // detour items per mission; the investigation simply resumes next time
export function nextStep(m, mission) {
  const step = (mission.detours || 0) < MAX_DETOUR ? investigationStep(activeInvestigation(m)) : null;
  if (step && CAN.has(step.skill)) return { ...step, level: step.purpose === 'probe' ? 2 : levelFor(m, step.skill), detour: true };
  const slot = mission.slots[mission.i];
  if (!slot) return null;
  return { ...slot, level: Math.min(3, levelFor(m, slot.skill) + (slot.purpose === 'stretch' ? 0 : 0)) };
}

// ---------------------------------------------------------------- plans for humans
export function buildPlans(m, opts = {}) {
  const now = opts.now || Date.now();
  const cands = candidates(m, opts);
  const today = adventures(m, opts, 3);
  const bySubject = {};
  for (const c of cands) (bySubject[c.subject] ||= []).push(c);
  const week = Object.entries(bySubject).map(([subject, cs]) => ({ subject, goals: cs.slice(0, 2).map((c) => ({ skill: c.skill, reason: c.reason, target: targetFor(m, c.skill) })) }));
  const month = Object.keys(SUBJECTS).map((subject) => {
    const open = SKILLS.filter((s) => s.subject === subject && CAN.has(s.id) && !done(skillState(m, s.id)));
    return { subject, aim: open.slice(0, 4).map((s) => s.id) };
  });
  const roadmap = {};
  for (const subject of Object.keys(SUBJECTS)) roadmap[subject] = SKILLS.filter((s) => s.subject === subject).sort((a, b) => a.grade - b.grade).map((s) => ({ skill: s.id, grade: s.grade, status: status(skillState(m, s.id)), open: isOpen(m, s.id, opts.langs) }));
  return { generated: now, today, week, month, roadmap };
}
function targetFor(m, id) {
  const s = status(skillState(m, id));
  return { unknown: 'developing', emerging: 'developing', developing: 'secure', secure: 'mastered', mastered: 'mastered' }[s];
}

/** Plain-language insights for the parent dashboard, each with the evidence behind it. */
export function insights(m, opts = {}) {
  const now = opts.now || Date.now(), ageGrade = opts.ageGrade || 2;
  const subjects = Object.keys(SUBJECTS).map((s) => subjectSummary(m, s, now));
  const strengths = [], needs = [];
  for (const s of subjects) {
    if (s.grade.est != null && s.grade.lo > ageGrade) strengths.push({ subject: s.subject, text: 'working above age-grade expectations', evidence: `${s.grade.evidence} skills assessed; estimate Grade ${s.grade.lo}-${s.grade.hi}` });
    for (const r of s.rows) {
      const st = skillState(m, r.id);
      if (r.n >= 4 && r.p < 0.5) needs.push({ skill: r.id, text: 'still shaky after several tries', evidence: `${st.correct}/${st.n} correct, ${st.hints} with hints` });
      else if ((r.status === 'secure' || r.status === 'mastered') && r.ret < 0.5) needs.push({ skill: r.id, text: 'learned earlier, due for a refresh', evidence: `forecast recall ${Math.round(r.ret * 100)}%` });
    }
  }
  const formats = Object.entries(m.formats).filter(([, f]) => f.n >= 5).map(([type, f]) => ({ type, n: f.n, accuracy: f.correct / f.n, avgSec: Math.round(f.ms / f.n / 1000), bored: f.bored || 0, too_hard: f.too_hard || 0 })).sort((a, b) => b.accuracy - a.accuracy);
  return { subjects, strengths, needs, formats, misconceptions: misconceptions(m), investigations: m.investigations.slice(-10).reverse() };
}

/** Weekly summary from raw attempts (rows: {ts, skill, correct, hints}). */
export function weeklySummary(attempts, now = Date.now()) {
  const from = now - 7 * DAY, rows = attempts.filter((a) => a.ts >= from);
  const days = new Set(rows.map((a) => new Date(a.ts).toDateString()));
  const bySkill = {};
  for (const a of rows) { const b = (bySkill[a.skill] ||= { n: 0, ok: 0, hints: 0 }); b.n++; if (a.correct) b.ok++; if (a.hints) b.hints++; }
  const indep = rows.filter((a) => a.correct && !a.hints).length;
  return { from, to: now, attempts: rows.length, activeDays: days.size, accuracy: rows.length ? rows.filter((a) => a.correct).length / rows.length : null, independent: rows.length ? indep / rows.length : null, bySkill };
}
