import test from 'node:test';
import assert from 'node:assert/strict';
import { SKILLS, validateCurriculum, prereqChain } from '../shared/curriculum.js';
import { generate, GENERATABLE, checkAnswer, validateItem, simulate } from '../shared/items.js';
import { makeRng } from '../shared/rng.js';
import { newModel, applyAttempt, recordAttempt, status, retention, skillState, gradeEstimate, subjectSummary, DAY, activeInvestigation, confidence } from '../shared/model.js';
import { adventures, candidates, buildMission, nextStep, buildPlans, isOpen } from '../shared/planner.js';
import { explain, nextMode, MODES } from '../shared/explain.js';
import { videoFor, validateVideo } from '../shared/videos.js';
import { localTutor } from '../shared/tutor-local.js';
import { OFFLINE, offlineFor } from '../shared/offline.js';
import { SENTENCES, PASSAGES } from '../shared/content.js';

const T0 = Date.UTC(2026, 0, 5, 8);
const att = (skill, correct, extra = {}) => ({ skill, correct, type: 'number', guess: 0.03, timeMs: 6000, ...extra });

test('curriculum graph is valid and every skill can generate activities', () => {
  assert.deepEqual(validateCurriculum(), []);
  assert.deepEqual(SKILLS.filter((s) => !GENERATABLE.includes(s.id)).map((s) => s.id), []);
  assert.ok(prereqChain('m.mult1').includes('m.count'));
});

test('generators always produce valid items whose reference answer is marked correct (both languages, all levels)', () => {
  let n = 0;
  for (const id of GENERATABLE) for (const lang of ['en', 'af']) for (const level of [1, 2, 3]) for (let seed = 0; seed < 40; seed++) {
    const it = generate(id, { rng: makeRng(seed * 31 + level), lang, level });
    assert.deepEqual(validateItem(it), [], `${id} ${lang} L${level}`);
    assert.ok(!/undefined|NaN|\[object/.test(JSON.stringify(it)), `${id}: placeholder leaked`);
    const ref = { choice: it.answer, number: it.answer, order: it.answer, exchange: { counts: String(it.target || 0).padStart(it.places || 2, '0').split('').map(Number) }, array: { rows: it.rows, cols: it.cols, total: it.rows * it.cols }, clock: { h: it.h, m: it.m }, sort: it.items?.map((x) => x.bin), program: it.solution }[it.type];
    assert.equal(checkAnswer(it, ref).correct, true, `${id} reference answer`);
    n++;
  }
  assert.ok(n > 15000);
});

test('wrong answers are tagged with the misconception they reveal', () => {
  const rng = makeRng(5);
  let it; do { it = generate('m.mult1', { rng, level: 2 }); } while (it.visual.g === it.visual.n || it.visual.g + it.visual.n === it.answer);
  assert.deepEqual(checkAnswer(it, it.visual.g + it.visual.n), { correct: false, tag: 'added_instead' });
  const pv = { skill: 'm.pv2', type: 'exchange', target: 47, places: 2, prompt: 'x' };
  assert.equal(checkAnswer(pv, { counts: [7, 4] }).tag, 'digit_reversal');
  assert.equal(checkAnswer(pv, { counts: [3, 17] }).correct, false, '3 tens + 17 ones is not standard form until fused');
  const clock = { type: 'clock', h: 3, m: 30 };
  assert.equal(checkAnswer(clock, { h: 6, m: 15 }).tag, 'hands_swapped');
  const order = { type: 'order', tokens: ['bou', 'Die', 'robot', 'toring.'], answer: ['Die', 'robot', 'bou', 'toring.'] };
  assert.equal(checkAnswer(order, ['robot', 'Die', 'bou', 'toring.']).tag, 'capital_first');
});

test('item validation rejects malformed content (the gate for AI-written items)', () => {
  const base = { skill: 'sci.space', prompt: 'What is the Sun?', type: 'choice', options: [{ t: 'a star' }, { t: 'a planet' }], answer: 0 };
  assert.deepEqual(validateItem(base), []);
  assert.ok(validateItem({ ...base, answer: 5 }).length);
  assert.ok(validateItem({ ...base, options: [{ t: 'a star' }, { t: 'a star' }] }).length);
  assert.ok(validateItem({ ...base, skill: 'nope' }).length);
  assert.ok(validateItem({ ...base, type: 'script', code: 'alert(1)' }).length);
  assert.ok(validateItem({ skill: 'tech.seq', prompt: 'x', type: 'program', grid: { w: 3, h: 1, start: { x: 0, y: 0 }, goal: { x: 2, y: 0 }, walls: [{ x: 1, y: 0 }] }, solution: ['R', 'R'], maxBlocks: 3 }).length, 'unsolvable program rejected');
});

test('rover simulation: loops, crashes and incomplete paths', () => {
  const g = { w: 5, h: 2, start: { x: 0, y: 0 }, goal: { x: 4, y: 0 }, walls: [{ x: 2, y: 1 }] };
  assert.equal(simulate(g, [{ rep: 4, body: ['R'] }]).ok, true);
  assert.equal(simulate(g, ['R', 'R']).why, 'short');
  assert.equal(simulate(g, ['R', 'R', 'D']).why, 'crash');
  assert.equal(simulate(g, ['L']).why, 'crash');
});

test('Afrikaans content sanity: sentences end with an end mark and start with a capital', () => {
  for (const lang of ['en', 'af']) for (const s of SENTENCES[lang]) { assert.match(s.t.at(-1), /[.?!]$/); assert.match(s.t[0][0], /[A-ZÔ]/); }
  for (const lang of ['en', 'af']) for (const p of PASSAGES[lang]) for (const q of p.q) assert.equal(new Set([q.a, ...q.d]).size, q.d.length + 1);
});

test('mastery rises with unaided success; a hinted success counts for less', () => {
  const a = newModel(), b = newModel();
  recordAttempt(a, att('m.add20', true, { ts: T0 }));
  recordAttempt(b, att('m.add20', true, { ts: T0, hints: 1 }));
  assert.ok(skillState(a, 'm.add20').p > skillState(b, 'm.add20').p);
  assert.equal(skillState(b, 'm.add20').indep, 0);
});

test('one correct answer is never "mastered": mastery needs repetition, delay and a second format', () => {
  const m = newModel();
  recordAttempt(m, att('m.add20', true, { ts: T0 }));
  assert.equal(status(skillState(m, 'm.add20')), 'unknown');
  for (let i = 1; i < 5; i++) recordAttempt(m, att('m.add20', true, { ts: T0 + i * 60000 }));
  assert.equal(status(skillState(m, 'm.add20')), 'secure', 'same-day success is secure, not mastered');
  recordAttempt(m, att('m.add20', true, { ts: T0 + 2 * DAY }));
  assert.equal(status(skillState(m, 'm.add20')), 'secure', 'still one format only');
  recordAttempt(m, att('m.add20', true, { ts: T0 + 2 * DAY + 60000, type: 'choice' }));
  assert.equal(status(skillState(m, 'm.add20')), 'mastered');
});

test('retention decays with time and half-life grows after successful delayed recall', () => {
  const m = newModel();
  for (let i = 0; i < 4; i++) recordAttempt(m, att('m.skip', true, { ts: T0 + i * 60000 }));
  const st = skillState(m, 'm.skip'), hl0 = st.hl;
  assert.ok(retention(st, T0 + 5 * 60000) > 0.95);
  assert.ok(retention(st, T0 + 10 * DAY) < 0.3);
  recordAttempt(m, att('m.skip', true, { ts: T0 + 3 * DAY }));
  assert.ok(st.hl > hl0 * 1.5);
  recordAttempt(m, att('m.skip', false, { ts: T0 + 4 * DAY }));
  assert.ok(st.hl < hl0 * 2.3 * 0.6, 'a lapse shortens the half-life');
});

test('error hypotheses distinguish guessing, slips, prerequisites and language', () => {
  const m = newModel();
  const fast = recordAttempt(m, att('m.mult1', false, { ts: T0, type: 'choice', timeMs: 600, tag: 'added_instead', lang: 'en', contentLang: 'en', homeLang: 'af' }));
  const kinds = fast.hypotheses.map((h) => h.kind);
  for (const k of ['misconception', 'guessing', 'prerequisite', 'language']) assert.ok(kinds.includes(k), k);
  const m2 = newModel();
  for (let i = 0; i < 5; i++) recordAttempt(m2, att('m.add20', true, { ts: T0 + i * 1000 }));
  assert.deepEqual(recordAttempt(m2, att('m.add20', false, { ts: T0 + 9000 })).hypotheses.map((h) => h.kind), ['slip']);
  const m3 = newModel();
  for (let i = 0; i < 5; i++) recordAttempt(m3, att('m.add20', true, { ts: T0 + i * 1000 }));
  assert.ok(recordAttempt(m3, att('m.add20', false, { ts: T0 + 60 * DAY })).hypotheses.some((h) => h.kind === 'forgotten'));
});

test('gap investigation: probe prerequisites, remediate the weak one, verify the original skill', () => {
  const m = newModel(); let t = T0;
  applyAttempt(m, att('m.mult1', false, { ts: t++ }));
  applyAttempt(m, att('m.mult1', false, { ts: t++ }));
  const inv = activeInvestigation(m);
  assert.equal(inv.stage, 'probe');
  assert.deepEqual(inv.queue.slice(0, 2), ['m.repadd', 'm.arrays'], 'closest prerequisites are probed first');
  applyAttempt(m, att('m.repadd', false, { ts: t++ })); applyAttempt(m, att('m.repadd', false, { ts: t++ }));
  assert.equal(inv.stage, 'remediate'); assert.equal(inv.gap, 'm.repadd');
  for (let i = 0; i < 3; i++) applyAttempt(m, att('m.repadd', true, { ts: t++ }));
  assert.equal(inv.stage, 'verify');
  applyAttempt(m, att('m.mult1', true, { ts: t++ })); applyAttempt(m, att('m.mult1', true, { ts: t++ }));
  assert.equal(inv.stage, 'done'); assert.equal(inv.resolved, true);
  assert.ok(inv.log.length >= 4);
});

test('investigation with solid prerequisites concludes the concept itself needs re-teaching', () => {
  const m = newModel(); let t = T0;
  applyAttempt(m, att('m.pv2', false, { ts: t++ })); applyAttempt(m, att('m.pv2', false, { ts: t++ }));
  const inv = activeInvestigation(m);
  applyAttempt(m, att('m.count', true, { ts: t++ })); applyAttempt(m, att('m.count', true, { ts: t++ }));
  assert.equal(inv.stage, 'reteach'); assert.equal(inv.gap, null);
});

test('grade estimates carry uncertainty and refuse to guess without evidence', () => {
  const m = newModel();
  assert.equal(subjectSummary(m, 'math', T0).grade.est, null);
  let t = T0;
  for (const s of SKILLS.filter((x) => x.subject === 'math' && x.grade <= 2)) for (let i = 0; i < 4; i++) recordAttempt(m, att(s.id, true, { ts: t++ }));
  const g = subjectSummary(m, 'math', t).grade;
  assert.ok(g.est >= 2 && g.est < 3.2, `estimate ${g.est}`); assert.ok(g.hi - g.lo >= 0.8, 'band is never falsely precise');
  assert.ok(gradeEstimate([{ grade: 1, n: 0, p: 0.25, status: 'unknown' }]).est === null);
});

test('asynchronous development: strong maths does not unlock or imply language skills', () => {
  const m = newModel(); let t = T0;
  for (const id of ['m.count', 'm.skip', 'm.groups', 'm.add20', 'm.repadd', 'm.arrays', 'm.mult1', 'm.mult2', 'm.pv2', 'm.pv3']) for (let i = 0; i < 4; i++) recordAttempt(m, att(id, true, { ts: t++ }));
  assert.equal(isOpen(m, 'm.multbig'), true, 'Grade 5 maths is open to an 8-year-old who has shown the prerequisites');
  assert.equal(isOpen(m, 'en.infer'), false);
  assert.equal(status(skillState(m, 'en.bd')), 'unknown');
});

test('planner: cold start offers real choice; reviews come due; parent controls are respected', () => {
  const m = newModel();
  const adv = adventures(m, {}, 4);
  assert.equal(adv.length, 4); assert.equal(new Set(adv.map((a) => a.world)).size, 4);
  let t = T0; for (let i = 0; i < 4; i++) recordAttempt(m, att('m.skip', true, { ts: t++ }));
  assert.ok(!candidates(m, { now: T0 + 3600000 }).some((c) => c.skill === 'm.skip'), 'secure and fresh: not offered');
  assert.equal(candidates(m, { now: T0 + 9 * DAY }).find((c) => c.skill === 'm.skip').reason, 'review');
  assert.equal(candidates(m, { now: T0, assignments: ['sci.method'] })[0].skill, 'sci.method');
  assert.ok(!candidates(m, { now: T0, blocked: ['m.count'] }).some((c) => c.skill === 'm.count'));
  assert.ok(!candidates(m, { now: T0, langs: ['af'] }).some((c) => c.skill.startsWith('en.')));
  assert.ok(candidates(m, { now: T0, priorities: { sci: 0 } }).filter((c) => c.subject === 'sci').every((c) => c.score === 0 || c.score <= 0));
  const plans = buildPlans(m, { now: T0 });
  assert.ok(plans.today.length && plans.week.length && plans.month.length && plans.roadmap.math.length);
});

test('missions weave spaced review into new work and hand over to an open investigation', () => {
  const m = newModel(); let t = T0;
  for (let i = 0; i < 4; i++) recordAttempt(m, att('m.skip', true, { ts: t++ }));
  const mission = buildMission(m, 'm.add20', { now: T0 + 9 * DAY, length: 6 });
  assert.ok(mission.slots.some((s) => s.purpose === 'review' && s.skill === 'm.skip'));
  applyAttempt(m, att('m.mult1', false, { ts: t++ })); applyAttempt(m, att('m.mult1', false, { ts: t++ }));
  const step = nextStep(m, mission);
  assert.equal(step.detour, true); assert.equal(step.purpose, 'probe');
  mission.detours = 8;
  assert.equal(nextStep(m, mission).detour, undefined, 'a mission never turns into an endless detour: after 8 detour items it carries on');
});

test('simplicity engine: "explain differently" never repeats a representation', () => {
  const tried = [];
  for (let i = 0; i < MODES.length; i++) { const mode = nextMode(tried); assert.ok(!tried.includes(mode)); tried.push(mode); }
  assert.deepEqual(tried, MODES);
  for (const lang of ['en', 'af']) for (const s of SKILLS) for (const mode of ['one', 'analogy', 'steps', 'deeper']) { const ex = explain(s.id, lang, mode); assert.ok(ex.text || ex.steps, `${s.id} ${mode}`); }
  assert.notEqual(explain('m.mult1', 'af', 'one').text, explain('m.mult1', 'en', 'one').text);
});

test('every skill has a valid 10-95s video storyboard in both languages, personalised from the missed item', () => {
  for (const s of SKILLS) for (const lang of ['en', 'af']) assert.deepEqual(validateVideo(videoFor(s.id, { lang })), [], `${s.id} ${lang}`);
  const item = generate('m.mult1', { rng: makeRng(2), level: 2 });
  const v = videoFor('m.mult1', { lang: 'en', item });
  assert.ok(v.title.includes(`${item.visual.g} × ${item.visual.n}`));
  assert.ok(v.check && validateItem(v.check).length === 0, 'ends with a comprehension check');
  assert.ok(validateVideo({ scenes: [{ say: 'x', draw: { kind: 'evil' }, min: 5 }, { say: 'y', draw: { kind: 'text' }, min: 5 }] }).length);
});

test('built-in tutor: answers known topics, changes approach, and admits ignorance', () => {
  assert.equal(localTutor('hoekom val dinge?', { lang: 'af' }).skill, 'sci.forces');
  assert.equal(localTutor('show me multiplication', { lang: 'en' }).suggest.type, 'video');
  assert.equal(localTutor('who won the rugby?', { lang: 'en', skill: 'm.add20' }).unsure, true);
  const a = localTutor('explain it more simply', { lang: 'en', skill: 'm.pv2', tried: ['one'] });
  assert.ok(a.mode !== 'one');
});

test('offline activities are bilingual, have materials and steps, and match skills', () => {
  for (const a of OFFLINE) { for (const l of ['en', 'af']) { assert.ok(a.title[l] && a.materials[l] && a.steps[l].length >= 3); } for (const s of a.skills) assert.ok(SKILLS.some((x) => x.id === s), s); if (a.adult) assert.ok(a.safety); }
  assert.equal(offlineFor(['m.arrays'])[0].id, 'egg-arrays');
});

test('service worker shell list names only files that exist, and covers every client module', async () => {
  const { readFileSync, existsSync, readdirSync } = await import('node:fs');
  const root = new URL('..', import.meta.url).pathname;
  const sw = readFileSync(root + 'public/sw.js', 'utf8');
  const list = [...sw.match(/const SHELL = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  for (const u of list) if (u !== '/') assert.ok(existsSync(root + (u.startsWith('/shared/') ? u.slice(1) : 'public' + u)), `missing ${u}`);
  for (const f of readdirSync(root + 'public/js').filter((x) => x.endsWith('.js'))) assert.ok(list.includes('/js/' + f), `/js/${f} not cached for offline use`);
  for (const f of readdirSync(root + 'shared')) assert.ok(list.includes('/shared/' + f), `/shared/${f} not cached for offline use`);
});

test('confidence reflects amount and variety of evidence', () => {
  const m = newModel();
  recordAttempt(m, att('m.cal', true, { ts: T0 }));
  const c1 = confidence(skillState(m, 'm.cal'));
  for (let i = 1; i < 8; i++) recordAttempt(m, att('m.cal', true, { ts: T0 + i * DAY, type: i % 2 ? 'choice' : 'number' }));
  assert.ok(c1 < 0.3 && confidence(skillState(m, 'm.cal')) > 0.9);
});
