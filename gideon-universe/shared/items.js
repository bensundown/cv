// Item engine: deterministic generators, validation and answer checking.
//
// An "item" is a plain, validated JSON config (never code). Game mechanics on the
// client are renderers for item types, so any content source - these generators,
// the parent, or the AI - can only ever produce data that fits this schema.
//
// Types: choice | number | order | exchange | array | clock | sort | program
// Every wrong answer that reveals a known misconception carries a `tag`.

import { SKILL_BY_ID } from './curriculum.js';
import { BANK, SENTENCES, PASSAGES } from './content.js';

const T = (lang, en, af) => (lang === 'af' ? af : en);

function choice(rng, base, correct, distractors) {
  const opts = rng.shuffle([{ ...asOpt(correct), ok: true }, ...distractors.map(asOpt)]);
  return { type: 'choice', ...base, options: opts.map(({ ok, ...o }) => o), answer: opts.findIndex((o) => o.ok) };
}
const asOpt = (o) => (typeof o === 'object' ? o : { t: String(o) });

function number(base, answer, wrong = {}) {
  const w = {};
  for (const [k, v] of Object.entries(wrong)) if (Number(k) !== answer && Number.isFinite(Number(k))) w[k] = v;
  return { type: 'number', ...base, answer, wrong: w };
}

const THINGS = {
  en: ['energy cells', 'crystals', 'bolts', 'robots', 'moon rocks', 'fuel pods'],
  af: ['energieselle', 'kristalle', 'boute', 'robotte', 'maanklippe', 'brandstofpeule'],
};
const thing = (rng, lang) => { const i = rng.int(0, 5); return { i, w: THINGS[lang === 'af' ? 'af' : 'en'][i] }; };

const AFNUM = ['', 'een', 'twee', 'drie', 'vier', 'vyf', 'ses', 'sewe', 'agt', 'nege', 'tien', 'elf', 'twaalf'];
const fmtTime = (h, m) => `${h}:${String(m).padStart(2, '0')}`;

// ------------------------------------------------------------------ generators
// (rng, lang, level 1..3) => item (without skill/lang fields; added by generate)
const GEN = {
  'm.count': (r, l, lv) => {
    if (lv === 1 || r.chance(0.4)) {
      const a = r.int(1, 9), b0 = r.int(1, 9), b2 = b0 === a ? (a % 9) + 1 : b0;
      const big = Math.max(a, b2) * 10 + Math.min(a, b2), rev = Math.min(a, b2) * 10 + Math.max(a, b2);
      const other = Math.max(1, rev - r.int(2, 8));
      return choice(r, { prompt: T(l, 'Which number is the biggest?', 'Watter getal is die grootste?'),
        hints: [T(l, 'Look at the tens first. More tens means a bigger number.', 'Kyk eers na die tiene. Meer tiene beteken \'n groter getal.')] },
        big, [{ t: String(rev), tag: 'digit_reversal' }, { t: String(other), tag: 'compare_ones_first' }].filter((o, i, a2) => o.t !== String(big) && a2.findIndex((x) => x.t === o.t) === i));
    }
    const n = r.int(11, lv === 3 ? 198 : 98), after = r.chance(0.5);
    return number({ prompt: after ? T(l, `What number comes just after ${n}?`, `Watter getal kom net ná ${n}?`) : T(l, `What number comes just before ${n}?`, `Watter getal kom net voor ${n}?`),
      hints: [T(l, 'Count on one step in your head.', 'Tel een stap in jou kop.')] },
      after ? n + 1 : n - 1, { [after ? n - 1 : n + 1]: 'before_after_confusion', [n]: 'repeated_given' });
  },
  'm.add20': (r, l, lv) => {
    const a = r.int(lv === 1 ? 1 : 4, lv === 1 ? 6 : 12), b = r.int(1, Math.min(9, 20 - a));
    const w = thing(r, l).w;
    return number({ prompt: T(l, `You have ${a} ${w}. You find ${b} more. How many now?`, `Jy het ${a} ${w}. Jy kry nog ${b}. Hoeveel het jy nou?`),
      say: `${a} + ${b}`, visual: { kind: 'add', a, b },
      hints: [T(l, `Start at ${Math.max(a, b)} and count on ${Math.min(a, b)}.`, `Begin by ${Math.max(a, b)} en tel ${Math.min(a, b)} verder.`), T(l, 'Count the dots in the picture.', 'Tel die kolletjies in die prent.')] },
      a + b, { [a + b + 1]: 'count_slip', [a + b - 1]: 'count_slip', [Math.abs(a - b)]: 'subtracted_instead' });
  },
  'm.sub20': (r, l, lv) => {
    const a = r.int(lv === 1 ? 4 : 9, lv === 1 ? 10 : 20), b = r.int(1, Math.min(9, a - 1));
    const w = thing(r, l).w;
    return number({ prompt: T(l, `The station has ${a} ${w}. It uses ${b}. How many are left?`, `Die stasie het ${a} ${w}. Dit gebruik ${b}. Hoeveel bly oor?`),
      say: `${a} - ${b}`, visual: { kind: 'sub', a, b },
      hints: [T(l, `Start at ${a} and count back ${b}.`, `Begin by ${a} en tel ${b} terug.`), T(l, 'Cross out dots in the picture, then count what is left.', 'Trek kolletjies in die prent dood en tel wat oorbly.')] },
      a - b, { [a + b]: 'added_instead', [a - b + 1]: 'count_slip', [a - b - 1]: 'count_slip' });
  },
  'm.pv2': (r, l, lv) => placeValue(r, l, lv, 2),
  'm.pv3': (r, l, lv) => placeValue(r, l, lv, 3),
  'm.add100': (r, l, lv) => addBig(r, l, lv, 99),
  'm.add1000': (r, l, lv) => addBig(r, l, lv, 999),
  'm.sub100': (r, l, lv) => {
    let a, b;
    do { a = r.int(21, 99); b = r.int(lv === 1 ? 1 : 11, a - 1); } while ((lv === 1) !== (a % 10 >= b % 10) && lv !== 3);
    const digitwise = Math.abs(Math.floor(a / 10) - Math.floor(b / 10)) * 10 + Math.abs((a % 10) - (b % 10));
    return number({ prompt: T(l, `The tank holds ${a} litres of fuel. A trip uses ${b}. How much is left?`, `Die tenk hou ${a} liter brandstof. \'n Reis gebruik ${b}. Hoeveel bly oor?`),
      say: `${a} - ${b}`,
      hints: [T(l, `Take away the tens first, then the ones: ${a} - ${Math.floor(b / 10) * 10}, then - ${b % 10}.`, `Trek eers die tiene af, dan die ene: ${a} - ${Math.floor(b / 10) * 10}, dan - ${b % 10}.`)] },
      a - b, { [digitwise]: 'smaller_from_larger', [a + b]: 'added_instead', [a - b + 10]: 'tens_slip', [a - b - 10]: 'tens_slip' });
  },
  'm.skip': (r, l, lv) => {
    const step = r.pick(lv === 1 ? [2, 5, 10] : lv === 2 ? [2, 3, 5, 10] : [3, 4, 6]);
    const start = step * r.int(lv === 1 ? 1 : 0, 5), seq = [0, 1, 2, 3].map((i) => start + i * step);
    return number({ prompt: T(l, `The jump pads count: ${seq.join(', ')}, ... What comes next?`, `Die springblokke tel: ${seq.join(', ')}, ... Wat kom volgende?`),
      visual: { kind: 'seq', nums: seq },
      hints: [T(l, `How big is each jump? Look at ${seq[0]} to ${seq[1]}.`, `Hoe groot is elke sprong? Kyk van ${seq[0]} na ${seq[1]}.`), T(l, `Each jump adds ${step}.`, `Elke sprong tel ${step} by.`)] },
      seq[3] + step, { [seq[3] + 1]: 'counted_by_ones', [seq[3] + step + 1]: 'count_slip', [seq[3] + step - 1]: 'count_slip' });
  },
  'm.patterns': (r, l, lv) => {
    const step = r.pick(lv === 1 ? [2, 5, 10] : [3, 4, 6, 7]) * (lv >= 2 && r.chance(0.4) ? -1 : 1);
    const start = step > 0 ? r.int(1, 20) : r.int(60, 90), seq = [0, 1, 2, 3, 4].map((i) => start + i * step);
    const hole = r.int(1, 3), shown = seq.map((n, i) => (i === hole ? '?' : n));
    return number({ prompt: T(l, `Crack the code. Which number is missing?  ${shown.join(', ')}`, `Breek die kode. Watter getal ontbreek?  ${shown.join(', ')}`),
      hints: [T(l, 'Find the rule: what changes from one number to the next?', 'Vind die reël: wat verander van een getal na die volgende?'), T(l, `The rule is ${step > 0 ? 'add' : 'take away'} ${Math.abs(step)}.`, `Die reël is ${step > 0 ? 'tel by' : 'trek af'} ${Math.abs(step)}.`)] },
      seq[hole], { [seq[hole - 1] + 1]: 'counted_by_ones', [seq[hole] + 1]: 'count_slip', [seq[hole] - 1]: 'count_slip' });
  },
  'm.groups': (r, l, lv) => {
    const g = r.int(2, lv === 1 ? 4 : 6), n = r.pick(lv === 1 ? [2, 5] : [2, 3, 4, 5]);
    const w = thing(r, l).w;
    return number({ prompt: T(l, `There are ${g} pods. Each pod holds ${n} ${w}. How many altogether?`, `Daar is ${g} peule. Elke peul hou ${n} ${w}. Hoeveel altesaam?`),
      visual: { kind: 'groups', g, n },
      hints: [T(l, `Count in ${n}s: one jump for each pod.`, `Tel in ${n}\'s: een sprong vir elke peul.`), T(l, Array.from({ length: g }, () => n).join(' + ') + ' = ?', Array.from({ length: g }, () => n).join(' + ') + ' = ?')] },
      g * n, { [g * n - n]: 'skip_count_slip', [g * n + n]: 'skip_count_slip', [g + n]: 'added_instead' });
  },
  'm.repadd': (r, l, lv) => {
    const g = r.int(3, 5), n = r.pick([2, 3, 4, 5].filter((x) => x !== g));
    if (lv >= 2 && r.chance(0.5)) {
      const sum = Array.from({ length: g }, () => n).join(' + ');
      return number({ prompt: `${sum} = ?`, visual: { kind: 'groups', g, n },
        hints: [T(l, `Count in ${n}s, ${g} times.`, `Tel in ${n}\'s, ${g} keer.`)] },
        g * n, { [g * n - n]: 'skip_count_slip', [g * n + n]: 'skip_count_slip', [g + n]: 'added_instead' });
    }
    const rep = (k, v) => Array.from({ length: k }, () => v).join(' + ');
    return choice(r, { prompt: T(l, `Which sum matches ${g} groups of ${n}?`, `Watter som pas by ${g} groepe van ${n}?`), visual: { kind: 'groups', g, n },
      hints: [T(l, `Each group has ${n}. Write ${n} once for every group.`, `Elke groep het ${n}. Skryf ${n} een keer vir elke groep.`)] },
      rep(g, n), [{ t: `${g} + ${n}`, tag: 'added_instead' }, { t: rep(g + 1, n), tag: 'wrong_group_count' }, { t: rep(g - 1, n), tag: 'wrong_group_count' }]);
  },
  'm.arrays': (r, l, lv) => {
    const rows = r.int(2, lv === 1 ? 3 : 5), cols = r.int(2, lv === 1 ? 5 : 6);
    return { type: 'array', rows, cols,
      prompt: T(l, `Build a landing pad: ${rows} rows with ${cols} tiles in each row. Then count the tiles.`, `Bou \'n landingsblad: ${rows} rye met ${cols} teëls in elke ry. Tel dan die teëls.`),
      hints: [T(l, 'A row goes across. Make one row first, then copy it.', '\'n Ry loop dwars. Maak eers een ry en kopieer dit dan.'), T(l, `Count one row (${cols}), then skip count for every row.`, `Tel een ry (${cols}), en tel dan in spronge vir elke ry.`)] };
  },
  'm.mult1': (r, l, lv) => mult(r, l, r.pick(lv === 1 ? [2, 5, 10] : [2, 3, 4, 5, 10]), r.int(lv === 1 ? 1 : 2, lv === 3 ? 10 : 6)),
  'm.mult2': (r, l, lv) => mult(r, l, r.pick([6, 7, 8, 9]), r.int(2, lv === 1 ? 5 : 9)),
  'm.multbig': (r, l, lv) => {
    const a = r.int(12, lv === 1 ? 24 : 68), b = r.int(2, lv === 1 ? 4 : 8);
    const t = Math.floor(a / 10), o = a % 10;
    return number({ prompt: T(l, `Each cargo ship carries ${a} crates. How many crates on ${b} ships?`, `Elke vragskip dra ${a} kratte. Hoeveel kratte op ${b} skepe?`),
      say: `${a} × ${b}`,
      hints: [T(l, `Split ${a} into ${t * 10} and ${o}. Multiply each part by ${b}.`, `Breek ${a} op in ${t * 10} en ${o}. Vermenigvuldig elke deel met ${b}.`), `${t * 10} × ${b} = ${t * 10 * b},  ${o} × ${b} = ${o * b}`] },
      a * b, { [t * b * 10 + ((o * b) % 10)]: 'forgot_carry', [a + b]: 'added_instead', [t * 10 * b]: 'ignored_ones' });
  },
  'm.div': (r, l, lv) => {
    const d = r.pick(lv === 1 ? [2, 5] : [2, 3, 4, 5]), q = r.int(2, lv === 3 ? 9 : 6), n = d * q;
    const w = thing(r, l).w;
    return number({ prompt: T(l, `Share ${n} ${w} equally between ${d} robots. How many does each robot get?`, `Verdeel ${n} ${w} gelyk tussen ${d} robotte. Hoeveel kry elke robot?`),
      visual: { kind: 'share', n, d },
      hints: [T(l, 'Deal them out one at a time, like cards.', 'Deel hulle een-een uit, soos kaarte.'), T(l, `${d} × ? = ${n}`, `${d} × ? = ${n}`)] },
      q, { [n - d]: 'subtracted_instead', [n]: 'repeated_given', [d]: 'repeated_given', [q + 1]: 'count_slip', [q - 1]: 'count_slip' });
  },
  'm.frac': (r, l, lv) => {
    const den = lv === 1 ? 2 : lv === 2 ? r.pick([2, 4]) : r.pick([2, 3, 4]);
    const q = r.int(2, 6), n = den * q;
    const name = { 2: T(l, 'half', 'die helfte'), 3: T(l, 'a third', '\'n derde'), 4: T(l, 'a quarter', '\'n kwart') }[den];
    return number({ prompt: T(l, `The robot eats ${name} of ${n} battery snacks. How many is that?`, `Die robot eet ${name} van ${n} batteryhappies. Hoeveel is dit?`),
      visual: { kind: 'share', n, d: den },
      hints: [T(l, `Split ${n} into ${den} equal groups. One group is the answer.`, `Verdeel ${n} in ${den} gelyke groepe. Een groep is die antwoord.`)] },
      q, { [n - den]: 'subtracted_denominator', [den]: 'repeated_given', [n * den]: 'multiplied_instead' });
  },
  'm.time1': (r, l, lv) => {
    const h = r.int(1, 12), m = lv === 1 ? 0 : r.pick([0, 30, 30]);
    const words = m === 0 ? T(l, `${h} o'clock`, `${h}-uur`) : T(l, `half past ${h}`, `half${AFNUM[h === 12 ? 1 : h + 1]}`);
    return { type: 'clock', h, m, step: 30,
      prompt: T(l, `Set the launch clock to ${words}.`, `Stel die lanseerklok op ${words}.`),
      hints: [T(l, 'The short hand shows the hour. The long hand shows the minutes.', 'Die kort wyser wys die uur. Die lang wyser wys die minute.'),
        m === 0 ? T(l, 'For "o\'clock" the long hand points straight up to 12.', 'Vir "-uur" wys die lang wyser reguit op na 12.') : T(l, `Half past: the long hand points down to 6 and the short hand is halfway past ${h}.`, `Half: die lang wyser wys af na 6. In Afrikaans sê ons die uur wat KOM: half${AFNUM[h === 12 ? 1 : h + 1]} is ${fmtTime(h, 30)}.`)] };
  },
  'm.time5': (r, l, lv) => {
    const h = r.int(1, 12), m = r.pick(lv === 1 ? [15, 30, 45] : [5, 10, 20, 25, 35, 40, 50, 55]);
    return { type: 'clock', h, m, step: 5,
      prompt: T(l, `Set the launch clock to ${fmtTime(h, m)}.`, `Stel die lanseerklok op ${fmtTime(h, m)}.`),
      hints: [T(l, 'Each number on the clock is 5 minutes for the long hand. Count in 5s.', 'Elke getal op die klok is 5 minute vir die lang wyser. Tel in 5\'s.'), T(l, `${m} minutes: the long hand points to ${m / 5}.`, `${m} minute: die lang wyser wys na ${m / 5}.`)] };
  },
  'm.timedur': (r, l, lv) => {
    const h = r.int(1, 10), m = r.pick([0, 10, 15, 20, 30]), d = r.pick(lv === 1 ? [10, 20, 30] : [25, 35, 40, 45, 50]);
    const end = h * 60 + m + d, eh = Math.floor(end / 60), em = end % 60;
    if (r.chance(0.5) && eh === h) {
      return number({ prompt: T(l, `A rocket leaves at ${fmtTime(h, m)} and lands at ${fmtTime(eh, em)}. How many minutes is the trip?`, `\'n Vuurpyl vertrek om ${fmtTime(h, m)} en land om ${fmtTime(eh, em)}. Hoeveel minute duur die reis?`),
        hints: [T(l, `Count on from ${m} to ${em} minutes.`, `Tel aan van ${m} tot ${em} minute.`)] }, d, { [em + m]: 'added_instead' });
    }
    const wrongNoCarry = fmtTime(h, (m + d) % 60);
    const opts = [{ t: wrongNoCarry, tag: 'forgot_hour_rollover' }, { t: fmtTime(eh + 1, em), tag: 'hour_slip' }, { t: fmtTime(h, Math.abs(m - d) % 60), tag: 'subtracted_instead' }];
    const seen = new Set([fmtTime(eh, em)]);
    return choice(r, { prompt: T(l, `A rocket leaves at ${fmtTime(h, m)}. The trip takes ${d} minutes. When does it land?`, `\'n Vuurpyl vertrek om ${fmtTime(h, m)}. Die reis duur ${d} minute. Wanneer land dit?`),
      hints: [T(l, 'There are 60 minutes in an hour. If the minutes go past 60, a new hour starts.', 'Daar is 60 minute in \'n uur. As die minute verby 60 gaan, begin \'n nuwe uur.')] },
      fmtTime(eh, em), opts.filter((o) => !seen.has(o.t) && seen.add(o.t)));
  },
  'm.shapes2': (r, l, lv) => {
    const SH = [['triangle', 3, 'triangle', 'driehoek'], ['square', 4, 'square', 'vierkant'], ['rectangle', 4, 'rectangle', 'reghoek'], ['pentagon', 5, 'pentagon', 'vyfhoek'], ['hexagon', 6, 'hexagon', 'seshoek'], ['circle', 0, 'circle', 'sirkel']];
    const s = r.pick(SH.slice(0, lv === 1 ? 3 : 5));
    if (r.chance(0.5)) {
      return number({ prompt: T(l, `Scan the hatch. How many sides does this ${s[2]} have?`, `Skandeer die luik. Hoeveel sye het hierdie ${s[3]}?`), visual: { kind: 'shape', shape: s[0] },
        hints: [T(l, 'Trace around the shape with your finger and count each straight side.', 'Trek met jou vinger om die vorm en tel elke reguit sy.')] }, s[1], { [s[1] + 1]: 'count_slip', [s[1] - 1]: 'count_slip' });
    }
    const others = r.shuffle(SH.filter((x) => x[0] !== s[0] && !(s[1] === 4 && x[1] === 4))).slice(0, 3);
    return choice(r, { prompt: T(l, `Which hatch is a ${s[2]}?`, `Watter luik is \'n ${s[3]}?`),
      hints: [T(l, 'Count the sides and corners of each shape.', 'Tel die sye en hoeke van elke vorm.')] },
      { t: T(l, s[2], s[3]), shape: s[0], hideText: true }, others.map((o) => ({ t: T(l, o[2], o[3]), shape: o[0], hideText: true, tag: 'shape_name_confusion' })));
  },
  'm.money': (r, l, lv) => {
    if (lv >= 2 && r.chance(0.4)) {
      const rand = r.int(1, 4), c = r.pick([10, 20, 50]);
      return number({ prompt: T(l, `How many cents is R${rand} and ${c}c together?`, `Hoeveel sent is R${rand} en ${c}c saam?`),
        hints: [T(l, 'R1 is the same as 100 cents.', 'R1 is dieselfde as 100 sent.')] }, rand * 100 + c, { [rand + c]: 'rand_cent_confusion', [rand * 10 + c]: 'rand_cent_confusion' });
    }
    const coins = Array.from({ length: r.int(2, lv === 1 ? 3 : 5) }, () => r.pick(lv === 1 ? [1, 2, 5] : [1, 2, 5, 10, 20]));
    const sum = coins.reduce((a, b) => a + b, 0);
    return number({ prompt: T(l, 'How many rand is in the coin tray?', 'Hoeveel rand is in die muntbak?'), visual: { kind: 'coins', coins },
      hints: [T(l, 'Start with the biggest coin or note and count on.', 'Begin by die grootste munt of noot en tel verder.')] }, sum, { [coins.length]: 'counted_coins_not_value' });
  },
  'm.area': (r, l, lv) => {
    const rows = r.int(2, lv === 1 ? 3 : 6), cols = r.int(3, lv === 1 ? 5 : 8);
    return number({ prompt: T(l, `The lab floor is ${rows} tiles by ${cols} tiles. How many tiles cover the whole floor?`, `Die laboratoriumvloer is ${rows} teëls by ${cols} teëls. Hoeveel teëls bedek die hele vloer?`),
      visual: { kind: 'grid', r: rows, c: cols },
      hints: [T(l, `Count one row, then multiply by the number of rows.`, `Tel een ry en vermenigvuldig dan met die getal rye.`), `${rows} × ${cols} = ?`] },
      rows * cols, { [2 * (rows + cols)]: 'perimeter_confusion', [rows + cols]: 'added_instead' });
  },
  'm.round': (r, l, lv) => {
    let n; do { n = r.int(11, lv === 1 ? 99 : 498); } while (n % 10 === 0 || (lv === 1 && n % 10 === 5));
    const ans = Math.round(n / 10) * 10, down = Math.floor(n / 10) * 10, up = down + 10;
    return number({ prompt: T(l, `The scanner shows ${n} asteroids. Round it to the nearest 10 for the report.`, `Die skandeerder wys ${n} asteroïdes. Rond dit af tot die naaste 10 vir die verslag.`),
      visual: { kind: 'seq0', nums: [down, n, up] },
      hints: [T(l, `${n} lies between ${down} and ${up}. Which one is closer?`, `${n} lê tussen ${down} en ${up}. Watter een is nader?`), T(l, 'Look at the ones digit: 5 or more rounds up, 4 or less rounds down.', 'Kyk na die ene-syfer: 5 of meer rond op, 4 of minder rond af.')] },
      ans, { [ans === down ? up : down]: n % 10 >= 5 ? 'always_rounds_down' : 'always_rounds_up', [n]: 'repeated_given', [Math.round(n / 100) * 100]: 'wrong_place' });
  },
  'm.fraceq': (r, l, lv) => {
    const [a, b] = r.pick(lv === 1 ? [[1, 2]] : [[1, 2], [1, 3], [1, 4], [2, 3], [3, 4]]), k = r.int(2, lv === 3 ? 5 : 3);
    const f = (x, y) => `${x}/${y}`;
    const ds = [{ t: f(a + k, b + k), tag: 'added_same_to_both' }, { t: f(a, b * k), tag: 'scaled_denominator_only' }, { t: f(a * k, b), tag: 'scaled_numerator_only' }];
    const seen = new Set([f(a * k, b * k)]);
    return choice(r, { prompt: T(l, `The fuel gauge shows ${f(a, b)} full. Which fraction means exactly the same amount?`, `Die brandstofmeter wys ${f(a, b)} vol. Watter breuk beteken presies dieselfde hoeveelheid?`),
      hints: [T(l, 'Cut every piece into smaller equal pieces: the top and the bottom both get multiplied by the same number.', 'Sny elke stuk in kleiner gelyke stukke: die boonste en die onderste getal word albei met dieselfde getal vermenigvuldig.'), `${f(a, b)} = ${f(`${a} × ${k}`, `${b} × ${k}`)}`] },
      f(a * k, b * k), ds.filter((o) => !seen.has(o.t) && seen.add(o.t) && !(Number(o.t.split('/')[0]) * b === Number(o.t.split('/')[1]) * a)));
  },
  'fin.change': (r, l, lv) => {
    const pay = r.pick(lv === 1 ? [10, 20] : [20, 50, 100]), cost = r.int(3, pay - 2);
    const dw = Math.abs(Math.floor(pay / 10) - Math.floor(cost / 10)) * 10 + Math.abs((pay % 10) - (cost % 10));
    return number({ prompt: T(l, `A robot part costs R${cost}. You pay with R${pay}. How much change do you get?`, `\'n Robotonderdeel kos R${cost}. Jy betaal met R${pay}. Hoeveel kleingeld kry jy?`),
      hints: [T(l, `Count up from R${cost} to R${pay}.`, `Tel op van R${cost} tot R${pay}.`)] }, pay - cost, { [dw]: 'smaller_from_larger', [pay + cost]: 'added_instead' });
  },

  // ---------- language: letters & phonics ----------
  'en.bd': (r, l, lv) => bd(r, l, lv, 'en'),
  'af.bd': (r, l, lv) => bd(r, l, lv, 'af'),
  'en.cvc': (r, l) => picWord(r, l, 'en.cvc', 'vowel_confusion'),
  'af.kort': (r, l) => picWord(r, l, 'af.kort', 'vowel_confusion'),
  'af.lank': (r, l) => picWord(r, l, 'af.lank', 'long_vowel_spelling'),
  'af.diftong': (r, l) => picWord(r, l, 'af.diftong', 'vowel_team_confusion'),
  'en.digraph': (r, l) => {
    const e = r.pick(BANK['en.digraph']);
    return choice(r, { prompt: T(l, `Which two letters start this word?  ${e.pic}  __${e.rest}`, `Watter twee letters begin hierdie woord?  ${e.pic}  __${e.rest}`), say: e.word, sayLang: 'en',
      hints: [T(l, 'Tap the speaker and listen to the first sound.', 'Tik op die luidspreker en luister na die eerste klank.')] },
      e.dg, ['sh', 'ch', 'th'].filter((x) => x !== e.dg).map((t) => ({ t, tag: 'digraph_confusion' })));
  },
  'en.magice': (r, l) => {
    const e = r.pick(BANK['en.magice']);
    return choice(r, { prompt: T(l, `Add a magic e to "${e.base}". Which word do you get?  ${e.pic}`, `Sit \'n towery-e by "${e.base}". Watter woord kry jy?  ${e.pic}`), say: e.word, sayLang: 'en',
      hints: [T(l, 'Magic e sits at the end and makes the vowel say its own name.', 'Die towery-e sit aan die einde en laat die vokaal sy eie naam sê.')] },
      e.word, e.d.map((t) => ({ t, tag: 'magic_e_placement' })));
  },
  'en.spell': (r, l) => spell(r, l, 'en.spell', 'en'),
  'af.spel': (r, l) => spell(r, l, 'af.spel', 'af'),

  // ---------- language: sentences & grammar ----------
  'en.sentorder': (r, l, lv) => sentOrder(r, l, lv, 'en'),
  'af.sinorde': (r, l, lv) => sentOrder(r, l, lv, 'af'),
  'en.punct': (r, l) => punct(r, l, 'en'),
  'af.punkt': (r, l) => punct(r, l, 'af'),
  'en.pronoun': (r, l) => gap(r, l, 'en.pronoun', 'pronoun_mismatch', 'en'),
  'af.vnw': (r, l) => gap(r, l, 'af.vnw', 'pronoun_mismatch', 'af'),
  'en.prep': (r, l) => prep(r, l, 'en'),
  'af.voors': (r, l) => prep(r, l, 'af'),
  'en.nounverb': (r, l) => {
    const e = r.pick(BANK['en.nounverb']);
    const wantVerb = r.chance(0.5);
    return choice(r, { prompt: wantVerb ? T(l, 'Which word is a verb (a doing word)?', 'Watter woord is \'n "verb" (\'n doen-woord)?') : T(l, 'Which word is a noun (a naming word)?', 'Watter woord is \'n "noun" (\'n naam-woord)?'),
      hints: [wantVerb ? T(l, 'Can you DO it? Then it is a verb.', 'Kan jy dit DOEN? Dan is dit \'n verb.') : T(l, 'Is it a person, place or thing? Then it is a noun.', 'Is dit \'n persoon, plek of ding? Dan is dit \'n noun.')] },
      wantVerb ? e.v : e.n, [{ t: wantVerb ? e.n : e.v, tag: 'noun_verb_confusion' }, { t: e.a, tag: 'adjective_confusion' }]);
  },
  'en.plural': (r, l) => gap(r, l, 'en.plural', 'plural_rule', 'en'),
  'af.meervoud': (r, l) => gap(r, l, 'af.meervoud', 'plural_rule', 'af'),
  'en.tense': (r, l) => gap(r, l, 'en.tense', 'tense_form', 'en'),
  'af.verlede': (r, l) => {
    const e = r.pick(BANK['af.verlede']);
    return choice(r, { prompt: T(l, 'Which sentence tells about yesterday correctly?', 'Watter sin vertel reg van gister?'),
      hints: [T(l, 'Afrikaans past tense: "het" comes second, and the verb gets "ge-" and goes to the end.', 'Verlede tyd: "het" kom tweede, en die werkwoord kry "ge-" en gaan na die einde.')] },
      `Gister het ek ${e.rest} ${e.ge}.`, [{ t: `Gister het ek ${e.rest} ${e.v}.`, tag: 'missing_ge' }, { t: `Gister ek het ${e.rest} ${e.ge}.`, tag: 'verb_second_order' }, { t: `Gister ek ${e.v} ${e.rest}.`, tag: 'present_for_past' }]);
  },
  'af.ontken': (r, l) => {
    const e = r.pick(BANK['af.ontken']);
    return choice(r, { prompt: T(l, `Make it say NOT:  "${e.s} ${e.v} ${e.o}."`, `Maak dit ontkennend:  "${e.s} ${e.v} ${e.o}."`),
      hints: [T(l, 'Afrikaans uses "nie" twice: once after the verb and once at the very end.', 'Afrikaans gebruik "nie" twee keer: een keer ná die werkwoord en een keer heel aan die einde.')] },
      `${e.s} ${e.v} nie ${e.o} nie.`, [{ t: `${e.s} ${e.v} nie ${e.o}.`, tag: 'missing_second_nie' }, { t: `${e.s} nie ${e.v} ${e.o} nie.`, tag: 'nie_position' }, { t: `${e.s} ${e.v} ${e.o} nie nie.`, tag: 'nie_position' }]);
  },
  'en.comp': (r, l) => passage(r, l, 'en', 'literal'),
  'en.infer': (r, l) => passage(r, l, 'en', 'infer'),
  'af.begrip': (r, l) => passage(r, l, 'af', 'literal'),

  // ---------- coding ----------
  'tech.seq': (r, l, lv) => program(r, l, lv, false),
  'tech.loop': (r, l, lv) => program(r, l, lv, true),
};

// knowledge-bank skills share one generator
for (const id of ['m.dec', 'sci.eco', 'sci.energy', 'geo.sa', 'hist.time', 'hist.sa', 'tech.ai', 'think.cause', 'm.cal', 'm.shapes3', 'sci.living', 'sci.states', 'sci.forces', 'sci.space', 'sci.method', 'geo.dir', 'logic.odd', 'logic.deduce', 'fin.needs', 'think.evidence']) {
  GEN[id] = (r, l) => {
    const e = r.pick(BANK[id]);
    return choice(r, { prompt: e.q[l] || e.q.en, hints: e.h ? [e.h[l] || e.h.en] : [], why: e.why ? e.why[l] || e.why.en : undefined },
      e.a[l] || e.a.en, e.d.map((d) => ({ t: d[l] || d.en, tag: d.tag || 'concept_gap' })));
  };
}

// ------------------------------------------------------------------ helpers
function placeValue(r, l, lv, places) {
  const lo = places === 2 ? 11 : 101, hi = places === 2 ? 99 : 999;
  let n; do { n = r.int(lo, hi); } while (new Set(String(n)).size < 2);
  if (lv === 1 || r.chance(0.6)) {
    return { type: 'exchange', target: n, places,
      prompt: T(l, `The refinery needs exactly ${n} energy. Build it. 10 small units fuse into 1 bigger unit.`, `Die raffinadery het presies ${n} energie nodig. Bou dit. 10 klein eenhede smelt saam tot 1 groter eenheid.`),
      hints: [T(l, `How many tens are in ${n}? Start with the big units.`, `Hoeveel tiene is in ${n}? Begin by die groot eenhede.`),
        places === 2 ? T(l, `${n} = ${Math.floor(n / 10)} tens and ${n % 10} ones.`, `${n} = ${Math.floor(n / 10)} tiene en ${n % 10} ene.`) : T(l, `${n} = ${Math.floor(n / 100)} hundreds, ${Math.floor(n / 10) % 10} tens and ${n % 10} ones.`, `${n} = ${Math.floor(n / 100)} honderde, ${Math.floor(n / 10) % 10} tiene en ${n % 10} ene.`)] };
  }
  const digits = String(n).split('').map(Number), i = r.int(0, places - 1), d = digits[i] || digits[0];
  const idx = digits[i] ? i : 0, val = d * 10 ** (places - 1 - idx);
  const ds = [{ t: String(d), tag: 'face_value' }, { t: String(n), tag: 'whole_number' }, { t: String(d * 10 ** ((places - idx) % places)), tag: 'wrong_place' }];
  const seen = new Set([String(val)]);
  return choice(r, { prompt: T(l, `In the number ${n}, how much is the digit ${d} worth?`, `In die getal ${n}, hoeveel is die syfer ${d} werd?`),
    visual: { kind: 'blocks', n },
    hints: [T(l, 'Where does the digit sit? Ones, tens or hundreds?', 'Waar sit die syfer? Ene, tiene of honderde?')] },
    String(val), ds.filter((o) => !seen.has(o.t) && seen.add(o.t)));
}

function addBig(r, l, lv, max) {
  const big = max > 99;
  let a, b, carry;
  do {
    a = r.int(big ? 110 : 12, big ? 780 : 78); b = r.int(lv === 1 && !big ? 2 : 11, big ? 199 : 99 - a > 11 ? 99 - a : 12);
    carry = (a % 10) + (b % 10) >= 10;
  } while (a + b > max || (lv === 1 && carry) || (lv === 2 && !carry));
  const noCarry = digitwiseNoCarry(a, b);
  const w = thing(r, l).w;
  return number({ prompt: T(l, `Cargo bay A has ${a} ${w}. Bay B has ${b}. How many altogether?`, `Vragruim A het ${a} ${w}. Ruim B het ${b}. Hoeveel altesaam?`),
    say: `${a} + ${b}`,
    hints: [T(l, 'Add the tens, add the ones, then put them together.', 'Tel die tiene op, tel die ene op, en sit hulle dan saam.'),
      T(l, `${a} + ${Math.floor(b / 10) * 10} = ${a + Math.floor(b / 10) * 10}. Now add ${b % 10}.`, `${a} + ${Math.floor(b / 10) * 10} = ${a + Math.floor(b / 10) * 10}. Tel nou ${b % 10} by.`)] },
    a + b, { [noCarry]: 'forgot_regroup', [a + b + 10]: 'tens_slip', [a + b - 10]: 'tens_slip', [a + b + 1]: 'count_slip', [a + b - 1]: 'count_slip' });
}
function digitwiseNoCarry(a, b) {
  let out = 0, m = 1;
  while (a > 0 || b > 0) { out += (((a % 10) + (b % 10)) % 10) * m; a = Math.floor(a / 10); b = Math.floor(b / 10); m *= 10; }
  return out;
}

function mult(r, l, a, b) {
  const [g, n] = r.chance(0.5) ? [a, b] : [b, a];
  const w = thing(r, l).w;
  return number({ prompt: T(l, `${g} drones each carry ${n} ${w}. How many is that altogether?  (${g} × ${n})`, `${g} hommeltuie dra elk ${n} ${w}. Hoeveel is dit altesaam?  (${g} × ${n})`),
    say: `${g} × ${n}`, visual: { kind: 'groups', g, n },
    hints: [T(l, `${g} × ${n} means ${g} groups of ${n}. Skip count in ${n}s.`, `${g} × ${n} beteken ${g} groepe van ${n}. Tel in ${n}\'s.`), Array.from({ length: g }, () => n).join(' + ') + ' = ?'] },
    g * n, { [g * n + n]: 'skip_count_slip', [g * n - n]: 'skip_count_slip', [g * n + g]: 'skip_count_slip', [g * n - g]: 'skip_count_slip', [Number(`${g}${n}`)]: 'concatenated', [g + n]: 'added_instead' }); // later keys win: most informative tag last
}

function bd(r, l, lv, cl) {
  const words = BANK[`${cl}.bd`];
  if (lv >= 2 && r.chance(0.5)) {
    const pick = r.shuffle(words).slice(0, 6);
    return { type: 'sort', bins: ['b', 'd'], items: pick.map((w) => ({ t: w.word, pic: w.pic, bin: w.word[0] })), say: null, sayLang: cl,
      prompt: T(l, 'Sort the crates. Does the word START with b or d?', 'Sorteer die kratte. BEGIN die woord met b of d?'),
      hints: [T(l, 'Make a "bed" with your fists, thumbs up: the left hand is b, the right hand is d.', 'Maak \'n "bed" met jou vuiste, duime op: die linkerhand is b, die regterhand is d.')] };
  }
  const w = r.pick(words), first = w.word[0];
  const ds = [{ t: first === 'b' ? 'd' : 'b', tag: 'bd_reversal' }];
  if (lv >= 2) ds.push({ t: 'p', tag: 'bp_reversal' });
  return choice(r, { prompt: T(l, `Which letter starts this word?  ${w.pic}  _${w.word.slice(1)}`, `Watter letter begin hierdie woord?  ${w.pic}  _${w.word.slice(1)}`), say: w.word, sayLang: cl,
    hints: [T(l, 'b: the bat comes first, then the ball.  d: the drum comes first, then the stick.', 'b: eers die kolf, dan die bal.  d: eers die drom, dan die stok.'), T(l, 'Make a "bed" with your fists, thumbs up: the left hand is b, the right hand is d.', 'Maak \'n "bed" met jou vuiste, duime op: die linkerhand is b, die regterhand is d.')] },
    first, ds);
}

function picWord(r, l, key, tag) {
  const e = r.pick(BANK[key]);
  const cl = key.slice(0, 2);
  return choice(r, { prompt: T(l, `Which word matches the picture?  ${e.pic}`, `Watter woord pas by die prent?  ${e.pic}`), say: e.word, sayLang: cl,
    hints: [T(l, 'Say each sound slowly, then blend them together.', 'Sê elke klank stadig en smelt hulle dan saam.')] },
    e.word, e.d.map((t) => ({ t, tag })));
}

function spell(r, l, key, cl) {
  const e = r.pick(BANK[key]);
  return choice(r, { prompt: T(l, 'Which spelling is right? Tap the speaker to hear the word.', 'Watter spelling is reg? Tik op die luidspreker om die woord te hoor.'), say: e[0], sayLang: cl,
    hints: [T(l, 'Look for the word you have seen in books.', 'Soek die woord wat jy al in boeke gesien het.')] },
    e[0], e.slice(1).map((t) => ({ t, tag: 'phonetic_spelling' })));
}

function sentOrder(r, l, lv, cl) {
  const pool = SENTENCES[cl].filter((s) => (lv === 1 ? s.t.length <= 5 : lv === 2 ? s.t.length <= 7 : true));
  const s = r.pick(pool);
  let tokens; do { tokens = r.shuffle(s.t); } while (tokens.join(' ') === s.t.join(' '));
  return { type: 'order', tokens, answer: s.t, alts: s.alts || [], v2: !!s.v2, sayLang: cl,
    prompt: T(l, 'The transmission is scrambled! Put the words in the right order.', 'Die boodskap is deurmekaar! Sit die woorde in die regte volgorde.'),
    hints: [T(l, 'A sentence starts with a capital letter and ends with a full stop or question mark.', '\'n Sin begin met \'n hoofletter en eindig met \'n punt of vraagteken.'),
      cl === 'af' ? T(l, 'In Afrikaans the verb likes to be the SECOND idea in the sentence.', 'In Afrikaans wil die werkwoord die TWEEDE idee in die sin wees.') : T(l, 'Who is doing something? Put them first, then what they do.', 'Wie doen iets? Sit hulle eerste, dan wat hulle doen.')] };
}

function punct(r, l, cl) {
  const s = r.pick(SENTENCES[cl].filter((x) => !x.t[0].startsWith('\'')));
  const full = s.t.join(' '), end = full.slice(-1), body = full.slice(0, -1);
  const lower = body[0].toLowerCase() + body.slice(1);
  return choice(r, { prompt: T(l, 'Which transmission is written correctly?', 'Watter boodskap is korrek geskryf?'), sayLang: cl,
    hints: [T(l, 'Check two things: a capital letter at the start, and the right mark at the end.', 'Kyk na twee dinge: \'n hoofletter aan die begin en die regte leesteken aan die einde.')] },
    full, [{ t: lower + end, tag: 'no_capital' }, { t: body, tag: 'no_end_mark' }, { t: body + (end === '?' ? '.' : '?'), tag: 'wrong_end_mark' }]);
}

function gap(r, l, key, tag, cl) {
  const e = r.pick(BANK[key]);
  return choice(r, { prompt: T(l, `Fill the gap:  ${e.s}`, `Vul die gaping in:  ${e.s}`), sayLang: cl, hints: e.h ? [e.h[l] || e.h.en] : [] }, e.a, e.d.map((t) => ({ t, tag })));
}

function prep(r, l, cl) {
  const RELS = { in: ['in', 'in'], on: ['on', 'op'], under: ['under', 'onder'], next: ['next to', 'langs'], above: ['above', 'bo'] };
  const keys = Object.keys(RELS), rel = r.pick(keys), i = cl === 'af' ? 1 : 0;
  const s = cl === 'af' ? 'Die robot is ___ die krat.' : 'The robot is ___ the crate.';
  return choice(r, { prompt: T(l, `Look at the picture. Fill the gap:  ${s}`, `Kyk na die prent. Vul die gaping in:  ${s}`), visual: { kind: 'prep', rel }, sayLang: cl,
    hints: [T(l, 'Where is the robot compared with the crate?', 'Waar is die robot in vergelyking met die krat?')] },
    RELS[rel][i], r.shuffle(keys.filter((k) => k !== rel)).slice(0, 3).map((k) => ({ t: RELS[k][i], tag: 'preposition_confusion' })));
}

function passage(r, l, cl, kind) {
  const p = r.pick(PASSAGES[cl]);
  const qs = p.q.filter((q) => (kind === 'infer' ? q.infer : !q.infer));
  const q = r.pick(qs.length ? qs : p.q);
  return choice(r, { prompt: q.q, passage: { title: p.title, text: p.text }, sayLang: cl,
    hints: [kind === 'infer' ? T(l, 'The answer is not written down. Use the clues in the text like a detective.', 'Die antwoord staan nie neergeskryf nie. Gebruik die leidrade in die teks soos \'n speurder.') : T(l, 'Read the log again and find the sentence that answers the question.', 'Lees weer die logboek en soek die sin wat die vraag beantwoord.')] },
    q.a, q.d.map((t) => ({ t, tag: kind === 'infer' ? 'inference_gap' : 'detail_recall' })));
}

// ---- rover programs
const DIRS = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };

function program(r, l, lv, loop) {
  const w = 6, h = 4;
  let start, path = [], body = [], reps = 0;
  if (loop) {
    if (lv === 1 || r.chance(0.5)) { reps = r.int(3, 5); body = ['R']; start = { x: 0, y: r.int(0, 3) }; }
    else { reps = 3; body = ['R', 'U']; start = { x: r.int(0, 2), y: 3 }; }
    for (let i = 0; i < reps; i++) path.push(...body);
  } else {
    start = { x: 0, y: r.int(1, 2) };
    const len = lv === 1 ? 3 : lv === 2 ? 4 : 6;
    let x = start.x, y = start.y; const seen = new Set([`${x},${y}`]);
    while (path.length < len) {
      const opts = ['R', 'R', 'U', 'D'].filter((d) => { const nx = x + DIRS[d][0], ny = y + DIRS[d][1]; return nx >= 0 && nx < w && ny >= 0 && ny < h && !seen.has(`${nx},${ny}`); });
      if (!opts.length) break;
      const d = r.pick(opts); x += DIRS[d][0]; y += DIRS[d][1]; seen.add(`${x},${y}`); path.push(d);
    }
  }
  const cells = [`${start.x},${start.y}`]; let x = start.x, y = start.y;
  for (const d of path) { x += DIRS[d][0]; y += DIRS[d][1]; cells.push(`${x},${y}`); }
  const goal = { x, y }, walls = [];
  const nWalls = loop ? 0 : lv + 1;
  for (let i = 0; i < 40 && walls.length < nWalls; i++) {
    const wx = r.int(0, w - 1), wy = r.int(0, h - 1), k = `${wx},${wy}`;
    if (!cells.includes(k) && !walls.some((c) => c.x === wx && c.y === wy)) walls.push({ x: wx, y: wy });
  }
  return { type: 'program', grid: { w, h, start, goal, walls }, loop, maxBlocks: loop ? body.length + 1 : path.length + 2, solution: loop ? [{ rep: reps, body }] : path,
    prompt: loop ? T(l, `Drive the rover to the crystal using only ${body.length + 1} blocks. Use the REPEAT block!`, `Bestuur die verkenner na die kristal met net ${body.length + 1} blokke. Gebruik die HERHAAL-blok!`)
      : T(l, 'Program the rover to reach the crystal. Add the steps in order, then press Go.', 'Programmeer die verkenner om die kristal te bereik. Voeg die stappe in volgorde by en druk dan Gaan.'),
    hints: [loop ? T(l, 'Which steps happen again and again? Put them inside the repeat block.', 'Watter stappe gebeur oor en oor? Sit hulle binne die herhaal-blok.') : T(l, 'Trace the path with your finger first. Say each step out loud.', 'Volg eers die pad met jou vinger. Sê elke stap hardop.'),
      T(l, 'If the rover bumps into something, change just that one step and try again. That is called debugging!', 'As die verkenner teen iets stamp, verander net daardie een stap en probeer weer. Dit word ontfouting genoem!')] };
}

/** Run a rover program. Returns the visited cells and outcome. */
export function simulate(grid, prog) {
  const flat = [];
  for (const b of prog || []) {
    if (typeof b === 'string') flat.push(b);
    else if (b && Array.isArray(b.body)) for (let i = 0; i < Math.min(9, b.rep | 0); i++) flat.push(...b.body);
    if (flat.length > 60) break;
  }
  let { x, y } = grid.start; const trace = [{ x, y }];
  for (const d of flat) {
    const v = DIRS[d]; if (!v) return { ok: false, trace, why: 'bad_block' };
    const nx = x + v[0], ny = y + v[1];
    if (nx < 0 || ny < 0 || nx >= grid.w || ny >= grid.h || grid.walls.some((c) => c.x === nx && c.y === ny)) return { ok: false, trace, why: 'crash', at: { x: nx, y: ny } };
    x = nx; y = ny; trace.push({ x, y });
    if (x === grid.goal.x && y === grid.goal.y) return { ok: true, trace };
  }
  return { ok: false, trace, why: 'short' };
}
const blockCount = (prog) => (prog || []).reduce((n, b) => n + (typeof b === 'string' ? 1 : 1 + (b.body?.length || 0)), 0);

// ------------------------------------------------------------------ public API
export const GENERATABLE = Object.keys(GEN);

/** Generate a validated item for a skill. `lang` is the instruction language. */
export function generate(skillId, { rng, lang = 'en', level = 2 } = {}) {
  const g = GEN[skillId];
  if (!g) throw new Error(`no generator for ${skillId}`);
  const lv = Math.max(1, Math.min(3, Math.round(level)));
  const item = { skill: skillId, lang, level: lv, source: 'built-in', ...g(rng, lang, lv) };
  item.contentLang = SKILL_BY_ID[skillId]?.lang || lang;
  const errs = validateItem(item);
  if (errs.length) throw new Error(`generator ${skillId} produced invalid item: ${errs.join('; ')}`);
  return item;
}

/** Structural validation - applied to every item regardless of source (incl. AI). */
export function validateItem(it) {
  const e = [];
  const str = (v, max = 600) => typeof v === 'string' && v.length > 0 && v.length <= max;
  if (!it || typeof it !== 'object') return ['not an object'];
  if (!SKILL_BY_ID[it.skill]) e.push('unknown skill');
  if (!str(it.prompt)) e.push('bad prompt');
  if (it.hints && !(Array.isArray(it.hints) && it.hints.every((h) => str(h, 300)))) e.push('bad hints');
  switch (it.type) {
    case 'choice': {
      if (!Array.isArray(it.options) || it.options.length < 2 || it.options.length > 5) e.push('choice needs 2-5 options');
      else {
        if (!it.options.every((o) => o && str(o.t, 200))) e.push('bad option');
        if (new Set(it.options.map((o) => o.t.trim())).size !== it.options.length) e.push('duplicate options');
        if (!Number.isInteger(it.answer) || it.answer < 0 || it.answer >= it.options.length) e.push('bad answer index');
      }
      if (it.passage && !(str(it.passage.text, 1500) && str(it.passage.title, 80))) e.push('bad passage');
      break;
    }
    case 'number': if (!Number.isFinite(it.answer) || it.answer < 0 || it.answer > 99999) e.push('bad numeric answer'); break;
    case 'order':
      if (!Array.isArray(it.answer) || it.answer.length < 2 || it.answer.length > 10 || !it.answer.every((t) => str(t, 30))) e.push('bad order answer');
      else if (!Array.isArray(it.tokens) || it.tokens.slice().sort().join('|') !== it.answer.slice().sort().join('|')) e.push('tokens do not match answer');
      break;
    case 'exchange': if (!Number.isInteger(it.target) || it.target < 1 || it.target > 999 || ![2, 3].includes(it.places)) e.push('bad exchange'); break;
    case 'array': if (!(it.rows >= 1 && it.rows <= 6 && it.cols >= 1 && it.cols <= 8)) e.push('bad array'); break;
    case 'clock': if (!(it.h >= 1 && it.h <= 12 && it.m >= 0 && it.m < 60 && it.m % 5 === 0)) e.push('bad clock'); break;
    case 'sort':
      if (!Array.isArray(it.bins) || it.bins.length < 2 || !Array.isArray(it.items) || it.items.length < 2 || !it.items.every((i) => str(i.t, 40) && it.bins.includes(i.bin))) e.push('bad sort');
      break;
    case 'program': {
      const g = it.grid;
      if (!g || !(g.w <= 8 && g.h <= 6) || !g.start || !g.goal || !Array.isArray(g.walls)) e.push('bad grid');
      else if (!simulate(g, it.solution).ok) e.push('reference solution does not reach goal');
      else if (blockCount(it.solution) > it.maxBlocks) e.push('solution exceeds block limit');
      break;
    }
    default: e.push(`unknown type ${it.type}`);
  }
  return e;
}

/** Deterministic answer checking. Returns { correct, tag } - tag names a suspected misconception. */
export function checkAnswer(it, resp) {
  switch (it.type) {
    case 'choice': {
      const ok = resp === it.answer;
      return { correct: ok, tag: ok ? null : it.options[resp]?.tag || null };
    }
    case 'number': {
      const n = Number(resp), ok = n === it.answer;
      return { correct: ok, tag: ok ? null : it.wrong?.[String(n)] || null };
    }
    case 'order': {
      const s = (resp || []).join(' ');
      const ok = s === it.answer.join(' ') || (it.alts || []).some((a) => a.join(' ') === s);
      if (ok) return { correct: true, tag: null };
      const first = (resp || [])[0] || '';
      const last = (resp || [])[resp.length - 1] || '';
      if (first !== it.answer[0] && first[0] === first[0]?.toLowerCase() && /[a-z']/i.test(first[0] || '')) return { correct: false, tag: 'capital_first' };
      if (!/[.?!]$/.test(last)) return { correct: false, tag: 'end_mark_last' };
      return { correct: false, tag: it.v2 ? 'verb_second_order' : 'word_order' };
    }
    case 'exchange': {
      const c = resp?.counts || [];
      const val = c.reduce((a, b) => a * 10 + (b | 0), 0);
      if (val === it.target && c.every((x) => x >= 0 && x <= 9)) return { correct: true, tag: null };
      const rev = Number(String(it.target).split('').reverse().join(''));
      return { correct: false, tag: val === rev ? 'digit_reversal' : null };
    }
    case 'array': {
      const { rows, cols, total } = resp || {};
      const shape = (rows === it.rows && cols === it.cols) || (rows === it.cols && cols === it.rows);
      const tot = Number(total) === it.rows * it.cols;
      if (shape && tot) return { correct: true, tag: null };
      if (!shape) return { correct: false, tag: 'rows_columns_confusion' };
      return { correct: false, tag: Number(total) === it.rows + it.cols ? 'added_instead' : 'count_slip' };
    }
    case 'clock': {
      const h = ((resp?.h | 0) % 12) || 12, m = resp?.m | 0;
      if (h === it.h && m === it.m) return { correct: true, tag: null };
      const swapped = (h % 12) * 5 === it.m && Math.round(m / 5) % 12 === it.h % 12;
      return { correct: false, tag: swapped ? 'hands_swapped' : m === it.m ? 'hour_hand' : h === it.h ? 'minute_hand' : null };
    }
    case 'sort': {
      const wrong = it.items.filter((x, i) => resp?.[i] !== x.bin);
      return { correct: wrong.length === 0, tag: wrong.length ? 'bd_reversal' : null };
    }
    case 'program': {
      const res = simulate(it.grid, resp);
      if (res.ok && blockCount(resp) <= it.maxBlocks) return { correct: true, tag: null };
      return { correct: false, tag: res.ok ? 'too_many_blocks' : res.why === 'crash' ? 'path_crash' : 'path_incomplete' };
    }
    default: return { correct: false, tag: null };
  }
}

/** Probability of answering correctly by pure guessing - used by the learner model. */
export function guessRate(it) {
  if (it.type === 'choice') return 1 / it.options.length;
  if (it.type === 'sort') return 0.05;
  return 0.03;
}
