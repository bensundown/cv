// Micro-video engine (script side). A video is a validated JSON storyboard:
//   { id, skill, lang, title, scenes:[{ say, caption, draw:{kind,...}, min }], check }
// The client renders scenes on a canvas with programmatic animation, narrates them with
// text-to-speech and burns in captions. Scripts are parametric: they use the numbers or
// words from the item the learner just struggled with.
//
// One concept per video, 15-90 seconds, ends with a comprehension check, never autoplays the next.

import { SKILL_BY_ID } from './curriculum.js';
import { CONCEPTS, conceptFor } from './explain.js';
import { generate } from './items.js';
import { makeRng } from './rng.js';

const T = (l, en, af) => (l === 'af' ? af : en);
const sc = (say, draw, min = 4, caption) => ({ say, caption: caption || say, draw, min });

export const DRAW_KINDS = ['title', 'groups', 'equation', 'numberline', 'blocks', 'clock', 'letters', 'sentence', 'fall', 'share', 'grid', 'word', 'text'];

const TEMPLATES = {
  multiplication(l, p) {
    const g = p.g || 4, n = p.n || 3, tot = g * n, rep = Array.from({ length: g }, () => n).join(' + ');
    return { title: T(l, `What does ${g} × ${n} mean?`, `Wat beteken ${g} × ${n}?`), scenes: [
      sc(T(l, `What does ${g} times ${n} really mean?`, `Wat beteken ${g} maal ${n} regtig?`), { kind: 'title', text: `${g} × ${n} = ?` }, 3),
      sc(T(l, `Vonk collects ${g} pods. Each pod holds ${n} energy cells.`, `Vonk versamel ${g} peule. Elke peul hou ${n} energieselle.`), { kind: 'groups', g, n }, 5),
      sc(T(l, `We could add them: ${rep.replace(/\+/g, 'plus')}.`, `Ons kan hulle optel: ${rep.replace(/\+/g, 'plus')}.`), { kind: 'equation', lines: [rep], hi: 0 }, 5, rep),
      sc(T(l, `That is ${n}, written ${g} times. The short way to write it is ${g} times ${n}.`, `Dit is ${n}, ${g} keer geskryf. Die kort manier om dit te skryf is ${g} maal ${n}.`), { kind: 'equation', lines: [rep, `${g} × ${n}`], hi: 1 }, 5, `${rep}  →  ${g} × ${n}`),
      sc(T(l, `Count in ${n}s, ${g} jumps.`, `Tel in ${n}\'s, ${g} spronge.`), { kind: 'numberline', step: n, count: g }, 5),
      sc(T(l, `So ${g} times ${n} is ${tot}.`, `Dus is ${g} maal ${n} gelyk aan ${tot}.`), { kind: 'equation', lines: [`${g} × ${n} = ${tot}`], hi: 0, big: true }, 3, `${g} × ${n} = ${tot}`),
    ] };
  },
  arrays(l, p) {
    const r = p.r || 3, c = p.c || 5;
    return { title: T(l, 'Rows and columns', 'Rye en kolomme'), scenes: [
      sc(T(l, 'How can you count tiles without counting every single one?', 'Hoe kan jy teëls tel sonder om elkeen te tel?'), { kind: 'title', text: T(l, 'Count faster!', 'Tel vinniger!') }, 3),
      sc(T(l, `Here are ${r} rows. Each row has ${c} tiles.`, `Hier is ${r} rye. Elke ry het ${c} teëls.`), { kind: 'grid', r, c, mode: 'rows' }, 5),
      sc(T(l, `Count one row: ${c}. Then jump once for every row.`, `Tel een ry: ${c}. Spring dan een keer vir elke ry.`), { kind: 'numberline', step: c, count: r }, 5),
      sc(T(l, `${r} rows of ${c} is ${r * c}. That is ${r} times ${c}.`, `${r} rye van ${c} is ${r * c}. Dit is ${r} maal ${c}.`), { kind: 'equation', lines: [`${r} × ${c} = ${r * c}`], hi: 0, big: true }, 4, `${r} × ${c} = ${r * c}`),
    ] };
  },
  placevalue(l, p) {
    const n = p.n || 47, t = Math.floor(n / 10) % 10, o = n % 10, h = Math.floor(n / 100);
    return { title: T(l, `What is ${n} made of?`, `Waaruit bestaan ${n}?`), scenes: [
      sc(T(l, `What is the number ${n} really made of?`, `Waaruit bestaan die getal ${n} regtig?`), { kind: 'title', text: String(n) }, 3),
      sc(T(l, 'Ten loose energy cells fuse into one power bar.', 'Tien los energieselle smelt saam tot een kragstaaf.'), { kind: 'blocks', n: 10, fuse: true }, 5),
      sc(h ? T(l, `${n} has ${h} hundreds, ${t} tens and ${o} ones.`, `${n} het ${h} honderde, ${t} tiene en ${o} ene.`) : T(l, `${n} has ${t} tens and ${o} ones.`, `${n} het ${t} tiene en ${o} ene.`), { kind: 'blocks', n }, 6),
      sc(T(l, 'The place of each digit tells you what it is worth.', 'Die plek van elke syfer sê vir jou wat dit werd is.'), { kind: 'equation', lines: [h ? `${h * 100} + ${t * 10} + ${o} = ${n}` : `${t * 10} + ${o} = ${n}`], hi: 0, big: true }, 4, h ? `${h * 100} + ${t * 10} + ${o} = ${n}` : `${t * 10} + ${o} = ${n}`),
    ] };
  },
  skip(l, p) {
    const step = p.step || 5;
    return { title: T(l, `Counting in ${step}s`, `Tel in ${step}\'s`), scenes: [
      sc(T(l, 'Why count one at a time when you can jump?', 'Hoekom een-een tel as jy kan spring?'), { kind: 'title', text: T(l, 'Jump!', 'Spring!') }, 3),
      sc(T(l, `Every jump is ${step} big. ` + [1, 2, 3, 4].map((i) => i * step).join(', ') + '.', `Elke sprong is ${step} groot. ` + [1, 2, 3, 4].map((i) => i * step).join(', ') + '.'), { kind: 'numberline', step, count: 4 }, 6),
      sc(T(l, `To find the next number, just add ${step} again.`, `Om die volgende getal te kry, tel net weer ${step} by.`), { kind: 'equation', lines: [`${4 * step} + ${step} = ${5 * step}`], hi: 0, big: true }, 4, `${4 * step} + ${step} = ${5 * step}`),
    ] };
  },
  addition(l, p) {
    const a = p.a || 8, b = p.b || 5;
    return { title: `${a} + ${b}`, scenes: [
      sc(T(l, `What is ${a} plus ${b}?`, `Wat is ${a} plus ${b}?`), { kind: 'title', text: `${a} + ${b} = ?` }, 3),
      sc(T(l, `Start at ${Math.max(a, b)}. Count on ${Math.min(a, b)} more.`, `Begin by ${Math.max(a, b)}. Tel ${Math.min(a, b)} verder.`), { kind: 'numberline', step: 1, count: Math.min(a, b), start: Math.max(a, b) }, 6),
      sc(T(l, `${a} plus ${b} is ${a + b}.`, `${a} plus ${b} is ${a + b}.`), { kind: 'equation', lines: [`${a} + ${b} = ${a + b}`], hi: 0, big: true }, 3, `${a} + ${b} = ${a + b}`),
    ] };
  },
  division(l, p) {
    const n = p.n || 12, d = p.d || 3;
    return { title: T(l, 'Sharing fairly', 'Regverdig verdeel'), scenes: [
      sc(T(l, `How do ${d} robots share ${n} crystals fairly?`, `Hoe verdeel ${d} robotte ${n} kristalle regverdig?`), { kind: 'title', text: `${n} ÷ ${d} = ?` }, 3),
      sc(T(l, 'Deal them out one at a time, like cards.', 'Deel hulle een-een uit, soos kaarte.'), { kind: 'share', n, d }, 7),
      sc(T(l, `Each robot gets ${n / d}.`, `Elke robot kry ${n / d}.`), { kind: 'equation', lines: [`${n} ÷ ${d} = ${n / d}`], hi: 0, big: true }, 3, `${n} ÷ ${d} = ${n / d}`),
    ] };
  },
  time(l, p) {
    const h = p.h || 7, m = p.m ?? 25;
    return { title: T(l, 'Reading the clock', 'Lees die klok'), scenes: [
      sc(T(l, 'Two hands, two jobs. Which is which?', 'Twee wysers, twee take. Watter een doen wat?'), { kind: 'title', text: '🕒' }, 3),
      sc(T(l, 'The short hand is slow. It shows the hour.', 'Die kort wyser is stadig. Dit wys die uur.'), { kind: 'clock', h, m, phase: 'hour' }, 5),
      sc(T(l, 'The long hand is fast. It shows the minutes. Count in fives from the top.', 'Die lang wyser is vinnig. Dit wys die minute. Tel in vywe van bo af.'), { kind: 'clock', h, m, phase: 'min' }, 6),
      sc(T(l, `Hour ${h}, minutes ${m}. The time is ${h}:${String(m).padStart(2, '0')}.`, `Uur ${h}, minute ${m}. Die tyd is ${h}:${String(m).padStart(2, '0')}.`), { kind: 'clock', h, m, phase: 'both' }, 4, `${h}:${String(m).padStart(2, '0')}`),
    ] };
  },
  bd(l) {
    return { title: T(l, 'b or d?', 'b of d?'), scenes: [
      sc(T(l, 'b and d look like twins. How do you tell them apart?', 'b en d lyk soos \'n tweeling. Hoe onderskei jy hulle?'), { kind: 'title', text: 'b  d' }, 3),
      sc(T(l, 'b: first the bat, then the ball. The line comes first.', 'b: eers die kolf, dan die bal. Die streep kom eerste.'), { kind: 'letters', which: 'b' }, 5),
      sc(T(l, 'd: first the drum, then the stick. The circle comes first.', 'd: eers die drom, dan die stok. Die sirkel kom eerste.'), { kind: 'letters', which: 'd' }, 5),
      sc(T(l, 'The word bed looks like a bed. b is the head, d is the foot.', 'Die woord bed lyk soos \'n bed. b is die kop, d is die voet.'), { kind: 'letters', which: 'bed' }, 5),
    ] };
  },
  sentence(l, p) {
    const to = p.tokens || (l === 'af' ? ['Die', 'robot', 'bou', '\'n', 'toring.'] : ['The', 'robot', 'builds', 'a', 'tower.']);
    const from = p.scrambled || [to[2], to[0], to[4], to[1], to[3]].filter(Boolean);
    return { title: T(l, 'Building a sentence', 'Bou \'n sin'), scenes: [
      sc(T(l, 'The message is scrambled. How do we fix it?', 'Die boodskap is deurmekaar. Hoe maak ons dit reg?'), { kind: 'sentence', from, to: from, hi: [] }, 3),
      sc(T(l, 'Find the capital letter. That word launches the sentence.', 'Soek die hoofletter. Daardie woord lanseer die sin.'), { kind: 'sentence', from, to: from, hi: [to[0]] }, 4),
      sc(T(l, 'Find the full stop. That word lands the sentence.', 'Soek die punt. Daardie woord laat die sin land.'), { kind: 'sentence', from, to: from, hi: [to[to.length - 1]] }, 4),
      sc(T(l, 'Now: who, and what do they do?', 'Nou: wie, en wat doen hulle?'), { kind: 'sentence', from, to, hi: [] }, 5, to.join(' ')),
    ] };
  },
  ontken() {
    const l = 'af';
    return { title: 'nie ... nie', scenes: [
      sc('Hoe sê jy "nie" in Afrikaans? Jy gebruik dit twee keer!', { kind: 'title', text: 'nie ... nie' }, 3),
      sc('Hier is die sin: Ek sien die ster.', { kind: 'sentence', from: ['Ek', 'sien', 'die', 'ster.'], to: ['Ek', 'sien', 'die', 'ster.'], hi: ['sien'] }, 4),
      sc('Die eerste nie kom net ná die werkwoord.', { kind: 'sentence', from: ['Ek', 'sien', 'nie', 'die', 'ster.'], to: ['Ek', 'sien', 'nie', 'die', 'ster.'], hi: ['nie'] }, 4),
      sc('Die tweede nie maak die sin toe. Ek sien nie die ster nie.', { kind: 'sentence', from: ['Ek', 'sien', 'nie', 'die', 'ster', 'nie.'], to: ['Ek', 'sien', 'nie', 'die', 'ster', 'nie.'], hi: ['nie', 'nie.'] }, 5),
    ], lang: l };
  },
  magice(l, p) {
    const base = p.base || 'cap', word = p.word || base + 'e';
    return { title: T(l, 'Magic e', 'Towery-e'), scenes: [
      sc(T(l, 'One quiet letter can change a whole word.', 'Een stil letter kan \'n hele woord verander.'), { kind: 'title', text: `${base} → ?` }, 3),
      sc(T(l, `This word says "${base}". The vowel is short.`, `Hierdie woord sê "${base}". Die vokaal is kort.`), { kind: 'word', base, add: '' }, 4, base),
      sc(T(l, `Add magic e. It stays silent, but the vowel now says its name: "${word}".`, `Sit die towery-e by. Dit bly stil, maar die vokaal sê nou sy naam: "${word}".`), { kind: 'word', base, add: 'e' }, 6, word),
    ], sayLang: 'en' };
  },
  gravity(l) {
    return { title: T(l, 'Why do things fall?', 'Hoekom val dinge?'), scenes: [
      sc(T(l, 'Why does a ball fall down and never up?', 'Hoekom val \'n bal af en nooit op nie?'), { kind: 'title', text: T(l, 'Why?', 'Hoekom?') }, 3),
      sc(T(l, 'Earth pulls everything towards its middle. That pull is called gravity.', 'Die Aarde trek alles na sy middel toe. Daardie trekkrag heet swaartekrag.'), { kind: 'fall', mode: 'ball' }, 6),
      sc(T(l, 'A heavy rock and a light pebble fall together. Gravity speeds them up the same way.', '\'n Swaar klip en \'n ligte klippie val saam. Swaartekrag versnel hulle op dieselfde manier.'), { kind: 'fall', mode: 'two' }, 6),
      sc(T(l, 'The Moon is smaller, so its pull is weaker. You could jump six times higher there!', 'Die Maan is kleiner, dus is sy trekkrag swakker. Jy kan daar ses keer hoër spring!'), { kind: 'fall', mode: 'moon' }, 6),
      sc(T(l, 'Everything with mass pulls on everything else. Even you pull on the Earth, just a tiny bit.', 'Alles met massa trek aan alles anders. Selfs jy trek aan die Aarde, net \'n klein bietjie.'), { kind: 'text', icon: '🌍', text: T(l, 'mass pulls mass', 'massa trek massa') }, 5),
    ] };
  },
};

function paramsFrom(item) {
  if (!item) return {};
  const v = item.visual || {};
  if (v.kind === 'groups') return { g: v.g, n: v.n };
  if (v.kind === 'grid') return { r: v.r, c: v.c };
  if (v.kind === 'add') return { a: v.a, b: v.b };
  if (v.kind === 'share') return { n: v.n, d: v.d };
  if (v.kind === 'seq') return { step: v.nums[1] - v.nums[0] };
  if (v.kind === 'blocks') return { n: v.n };
  if (item.type === 'exchange') return { n: item.target };
  if (item.type === 'array') return { r: item.rows, c: item.cols };
  if (item.type === 'clock') return { h: item.h, m: item.m };
  if (item.type === 'order') return { tokens: item.answer, scrambled: item.tokens };
  return {};
}

function templateFor(skillId) {
  if (/^m\.(groups|repadd|mult)/.test(skillId)) return 'multiplication';
  if (/^m\.(arrays|area)/.test(skillId)) return 'arrays';
  if (/^m\.pv/.test(skillId)) return 'placevalue';
  if (/^m\.(skip|patterns)/.test(skillId)) return 'skip';
  if (/^m\.add20/.test(skillId)) return 'addition';
  if (/^m\.(div|frac)/.test(skillId)) return 'division';
  if (/^m\.time[15]/.test(skillId)) return 'time';
  if (/\.bd$/.test(skillId)) return 'bd';
  if (/(sentorder|sinorde|punct|punkt)/.test(skillId)) return 'sentence';
  if (/ontken/.test(skillId)) return 'ontken';
  if (/magice/.test(skillId)) return 'magice';
  if (/sci\.forces/.test(skillId)) return 'gravity';
  return null;
}

/** Build a storyboard for a skill, personalised from the item that caused trouble (if any). */
export function videoFor(skillId, { lang = 'en', item = null, seed = 1 } = {}) {
  const tpl = templateFor(skillId);
  const skill = SKILL_BY_ID[skillId];
  let v;
  if (tpl) v = TEMPLATES[tpl](lang, paramsFrom(item));
  else {
    // Generic storyboard assembled from the Simplicity Engine's text for this concept.
    const c = CONCEPTS[conceptFor(skillId)];
    const name = skill?.name[lang] || skillId;
    const scenes = [sc(name, { kind: 'title', text: name }, 3)];
    if (c) {
      scenes.push(sc(c.one[lang], { kind: 'text', icon: '💡', text: c.one[lang] }, 5));
      scenes.push(sc(c.analogy[lang], { kind: 'text', icon: '🤖', text: c.analogy[lang] }, 8));
      for (const s of c.steps[lang].slice(0, 3)) scenes.push(sc(s, { kind: 'text', icon: '👉', text: s }, 4));
    }
    v = { title: name, scenes };
  }
  const rng = makeRng(seed);
  let check = null;
  try { check = generate(skillId, { rng, lang, level: 1 }); } catch { /* no check available */ }
  const script = { id: `vid:${skillId}:${tpl || 'generic'}:${lang}:${JSON.stringify(paramsFrom(item))}`, skill: skillId, lang: v.lang || lang, sayLang: v.sayLang, title: v.title, template: tpl || 'generic', scenes: v.scenes, check, source: 'built-in' };
  script.seconds = script.scenes.reduce((s, x) => s + x.min, 0);
  return script;
}

/** Validation for storyboards from any source (incl. AI-written ones). */
export function validateVideo(v) {
  const e = [];
  if (!v || !Array.isArray(v.scenes) || v.scenes.length < 2 || v.scenes.length > 10) return ['needs 2-10 scenes'];
  let secs = 0;
  for (const s of v.scenes) {
    if (typeof s.say !== 'string' || !s.say || s.say.length > 320) e.push('bad narration');
    if (!s.draw || !DRAW_KINDS.includes(s.draw.kind)) e.push(`unknown draw kind ${s.draw?.kind}`);
    if (!(s.min >= 2 && s.min <= 15)) e.push('bad scene length');
    secs += s.min || 0;
  }
  if (secs < 10 || secs > 95) e.push(`length ${secs}s outside 10-95s`);
  return e;
}

export const VIDEO_TOPICS = ['m.mult1', 'm.arrays', 'm.pv2', 'm.skip', 'm.add20', 'm.div', 'm.time5', 'en.bd', 'en.sentorder', 'af.sinorde', 'af.ontken', 'en.magice', 'sci.forces', 'sci.space', 'sci.states', 'sci.living', 'tech.seq', 'think.evidence', 'm.frac', 'sci.method'];
