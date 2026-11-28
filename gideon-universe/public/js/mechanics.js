// Game mechanics: one renderer per item type. A mechanic turns a validated item config into
// an interaction and reports the learner's response; marking is done by shared/items.js.
// Every mechanic returns { lock(), reveal() } so the mission runner can freeze it or show the answer.
import { h, clear } from './ui.js';
import { sfx, speak } from './audio.js';
import { visual, clock as clockSvg, shape } from './art.js';
import { simulate } from '/shared/items.js';
import { t } from './i18n.js';

const svgNode = (markup) => { const d = document.createElement('div'); d.className = 'visual'; d.innerHTML = markup; return d; };

function keypad(onChange, { max = 5 } = {}) {
  let val = '';
  const display = h('div', { class: 'display', 'aria-live': 'polite' }, '?');
  const set = (v) => { val = v; display.textContent = val === '' ? '?' : val; onChange(val); };
  const press = (k) => { sfx('tap'); if (k === '⌫') set(val.slice(0, -1)); else if (val.length < max) set(val === '0' ? k : val + k); };
  const pad = h('div', { class: 'keypad' }, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0'].map((k) => h('button', { type: 'button', onclick: () => press(k), 'aria-label': k === '⌫' ? 'delete' : k }, k)));
  const onKey = (e) => { if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('⌫'); };
  return { display, pad, get: () => val, set, onKey };
}

const MECH = {
  choice(item, root, submit) {
    const letter = item.options.every((o) => o.t.length <= 2);
    const btns = item.options.map((o, i) => h('button', { type: 'button', class: `choice${letter ? ' letter' : ''}`, onclick: () => { sfx('tap'); submit(i); } },
      o.shape ? h('span', { html: shape(o.shape), 'aria-label': o.t }) : null, o.hideText ? null : o.t));
    if (item.visual) root.append(svgNode(visual(item.visual)));
    root.append(h('div', { class: 'choices' }, btns));
    return { lock: () => btns.forEach((b) => (b.disabled = true)), mark: (i, ok) => btns[i]?.classList.add(ok ? 'right' : 'wrong'), reveal: () => btns[item.answer].classList.add('right') };
  },

  number(item, root, submit) {
    const ok = h('button', { type: 'button', class: 'btn go', disabled: true, onclick: () => submit(Number(kp.get())) }, t('check'));
    const kp = keypad((v) => { ok.disabled = v === ''; });
    if (item.visual) root.append(svgNode(visual(item.visual)));
    root.append(h('div', { class: 'numrow' }, kp.display, ok), kp.pad);
    const key = (e) => { kp.onKey(e); if (e.key === 'Enter' && !ok.disabled) ok.click(); };
    document.addEventListener('keydown', key);
    return { lock: () => { ok.disabled = true; document.removeEventListener('keydown', key); kp.pad.style.display = 'none'; }, retry: () => kp.set(''), reveal: () => kp.set(String(item.answer)), dispose: () => document.removeEventListener('keydown', key) };
  },

  order(item, root, submit) {
    const placed = [];
    const line = h('div', { class: 'slotline', 'aria-label': t('yourSentence') });
    const tray = h('div', { class: 'tray' });
    const check = h('button', { type: 'button', class: 'btn go', disabled: true, onclick: () => submit(placed.map((i) => item.tokens[i])) }, t('check'));
    const draw = () => {
      clear(line); clear(tray);
      if (!placed.length) line.append(h('span', { class: 'mute' }, t('tapWords')));
      placed.forEach((ti, pos) => line.append(h('button', { type: 'button', class: 'token', onclick: () => { sfx('tap'); placed.splice(pos, 1); draw(); } }, item.tokens[ti])));
      item.tokens.forEach((tok, i) => tray.append(h('button', { type: 'button', class: `token${placed.includes(i) ? ' used' : ''}`, onclick: () => { sfx('place'); placed.push(i); draw(); } }, tok)));
      check.disabled = placed.length !== item.tokens.length;
    };
    draw();
    root.append(line, tray, h('div', { class: 'row', style: { marginTop: '12px', justifyContent: 'center' } }, h('button', { type: 'button', class: 'btn ghost', onclick: () => { placed.length = 0; draw(); } }, t('clear')), check));
    return { lock: () => root.querySelectorAll('button').forEach((b) => (b.disabled = true)), reveal: () => { clear(line); item.answer.forEach((tok) => line.append(h('span', { class: 'token' }, tok))); } };
  },

  // Energy refinery: place value by exchanging 10 small units for 1 bigger unit.
  exchange(item, root, submit) {
    const places = item.places, names = places === 3 ? ['h', 't', 'o'] : ['t', 'o'];
    const counts = names.map(() => 0);
    const label = { h: t('hundreds'), t: t('tens'), o: t('ones') };
    const readout = h('div', { class: 'readout' });
    const wrap = h('div', { class: 'refinery' });
    const check = h('button', { type: 'button', class: 'btn go', onclick: () => submit({ counts: counts.slice() }) }, t('check'));
    const draw = () => {
      clear(wrap);
      names.forEach((nm, i) => {
        const cells = h('div', { class: 'cells' }, Array.from({ length: counts[i] }, () => h('i', { class: `cell ${nm}` })));
        const canFuse = i > 0 && counts[i] >= 10;
        wrap.append(h('div', { class: 'tank' }, h('div', { class: 'small mute' }, label[nm]), cells, h('div', { class: 'n' }, counts[i]),
          h('div', { class: 'ctl' }, h('button', { type: 'button', 'aria-label': `${label[nm]} -`, onclick: () => { if (counts[i] > 0) { counts[i]--; sfx('tap'); draw(); } } }, '−'), h('button', { type: 'button', 'aria-label': `${label[nm]} +`, onclick: () => { if (counts[i] < 19) { counts[i]++; sfx('place'); draw(); } } }, '+')),
          i > 0 ? h('button', { type: 'button', class: 'btn sm primary fuse', disabled: !canFuse, onclick: () => { counts[i] -= 10; counts[i - 1]++; sfx('fuse'); draw(); } }, `⚡ ${t('fuse')}`) : null));
      });
      const total = counts.reduce((a, b, i) => a + b * 10 ** (places - 1 - i), 0);
      readout.textContent = `${t('energy')}: ${total}`;
      check.disabled = counts.some((c) => c > 9); // must be fused into standard form first
    };
    draw();
    root.append(readout, wrap, h('div', { class: 'row', style: { marginTop: '12px', justifyContent: 'center' } }, check));
    return { lock: () => root.querySelectorAll('button').forEach((b) => (b.disabled = true)), reveal: () => { String(item.target).padStart(places, '0').split('').forEach((d, i) => (counts[i] = Number(d))); draw(); root.querySelectorAll('button').forEach((b) => (b.disabled = true)); } };
  },

  // Station builder: drag out a rectangle of tiles, then count them.
  array(item, root, submit) {
    const R = 6, C = 8; let rows = 0, cols = 0, locked = false;
    const grid = h('div', { class: 'arrgrid', style: { gridTemplateColumns: `repeat(${C}, auto)` } });
    const cells = [];
    const size = h('div', { class: 'readout' });
    const kp = keypad(() => upd(), { max: 3 });
    const check = h('button', { type: 'button', class: 'btn go', disabled: true, onclick: () => submit({ rows, cols, total: Number(kp.get()) }) }, t('check'));
    const upd = () => { check.disabled = !(rows && cols && kp.get() !== ''); };
    const paint = () => { cells.forEach((c, i) => c.classList.toggle('on', Math.floor(i / C) < rows && i % C < cols)); size.textContent = rows ? `${rows} ${t('rows')} × ${cols} ${t('inEachRow')}` : t('dragTiles'); upd(); };
    const pick = (i) => { if (locked) return; const r = Math.floor(i / C) + 1, c = (i % C) + 1; if (r !== rows || c !== cols) { rows = r; cols = c; sfx('place'); paint(); } };
    for (let i = 0; i < R * C; i++) { const cell = h('i', { 'data-i': i }); cells.push(cell); grid.append(cell); }
    let down = false;
    const at = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY); if (el?.dataset?.i != null && grid.contains(el)) pick(Number(el.dataset.i)); };
    grid.addEventListener('pointerdown', (e) => { down = true; at(e); });
    grid.addEventListener('pointermove', (e) => { if (down) at(e); });
    window.addEventListener('pointerup', () => { down = false; });
    paint();
    root.append(size, grid, h('div', { class: 'numrow' }, h('b', {}, t('howManyTiles')), kp.display, check), kp.pad);
    const key = (e) => { kp.onKey(e); if (e.key === 'Enter' && !check.disabled) check.click(); };
    document.addEventListener('keydown', key);
    return { lock: () => { locked = true; check.disabled = true; kp.pad.style.display = 'none'; document.removeEventListener('keydown', key); }, retry: () => kp.set(''), reveal: () => { rows = item.rows; cols = item.cols; paint(); kp.set(String(item.rows * item.cols)); }, dispose: () => document.removeEventListener('keydown', key) };
  },

  // Launch control: set the hands of the clock.
  clock(item, root, submit) {
    let hh = 12, mm = 0; const step = item.step === 30 ? 30 : 5;
    const face = h('div', {});
    const draw = () => { face.innerHTML = clockSvg(hh, mm); face.dataset.clockH = hh; face.dataset.clockM = mm; };
    const btn = (label, fn, aria) => h('button', { type: 'button', class: 'icon-btn', 'aria-label': aria, onclick: () => { fn(); sfx('tap'); draw(); } }, label);
    const check = h('button', { type: 'button', class: 'btn go', onclick: () => submit({ h: hh, m: mm }) }, t('check'));
    draw();
    root.append(h('div', { class: 'clockwrap' }, face, h('div', { class: 'clockctl' },
      h('div', { class: 'row' }, btn('−', () => { hh = hh === 1 ? 12 : hh - 1; }, 'hour back'), h('div', { class: 'lbl', style: { color: '#ff8fa3' } }, t('shortHand')), btn('+', () => { hh = hh === 12 ? 1 : hh + 1; }, 'hour forward')),
      h('div', { class: 'row' }, btn('−', () => { mm = (mm - step + 60) % 60; }, 'minutes back'), h('div', { class: 'lbl', style: { color: '#7cc4f5' } }, t('longHand')), btn('+', () => { mm = (mm + step) % 60; }, 'minutes forward')),
      h('div', { class: 'row' }, check))));
    return { lock: () => root.querySelectorAll('button').forEach((b) => (b.disabled = true)), reveal: () => { hh = item.h; mm = item.m; draw(); } };
  },

  // Letter lab: sort crates into two bins.
  sort(item, root, submit) {
    const where = item.items.map(() => null); let sel = null;
    const pool = h('div', { class: 'tray' });
    const bins = h('div', { class: 'bins' });
    const check = h('button', { type: 'button', class: 'btn go', disabled: true, onclick: () => submit(where.slice()) }, t('check'));
    const crate = (it, i) => h('button', { type: 'button', class: `crate${sel === i ? ' sel' : ''}`, onclick: (e) => { e.stopPropagation(); sfx('tap'); if (where[i] != null && sel != null && sel !== i) { where[sel] = where[i]; sel = null; /* tapping a full bin still drops the held crate there */ } else if (where[i] != null) { where[i] = null; sel = i; } else sel = sel === i ? null : i; if (it.t) speak(it.t, item.sayLang || 'en'); draw(); } }, `${it.pic || ''} ${it.t}`);
    const draw = () => {
      clear(pool); clear(bins);
      item.items.forEach((it, i) => { if (where[i] == null) pool.append(crate(it, i)); });
      if (!pool.children.length) pool.append(h('span', { class: 'mute' }, t('allSorted')));
      item.bins.forEach((b) => bins.append(h('div', { class: `bin${sel != null ? ' target' : ''}`, role: 'button', tabindex: 0, 'aria-label': `bin ${b}`, onclick: () => { if (sel != null) { where[sel] = b; sel = null; sfx('place'); draw(); } } }, h('b', {}, b), item.items.map((it, i) => (where[i] === b ? crate(it, i) : null)))));
      check.disabled = where.some((w) => w == null);
    };
    draw();
    root.append(h('p', { class: 'mute small', style: { marginBottom: '8px' } }, t('tapCrateThenBin')), pool, h('div', { style: { height: '12px' } }), bins, h('div', { class: 'row', style: { marginTop: '12px', justifyContent: 'center' } }, check));
    return { lock: () => root.querySelectorAll('button').forEach((b) => (b.disabled = true)), reveal: () => { item.items.forEach((it, i) => (where[i] = it.bin)); draw(); root.querySelectorAll('button').forEach((b) => (b.disabled = true)); } };
  },

  // Rover bay: build a program from blocks, run it, debug it.
  program(item, root, submit) {
    const g = item.grid; let prog = [], open = -1, running = false;
    const grid = h('div', { class: 'rovergrid', style: { gridTemplateColumns: `repeat(${g.w}, auto)` } });
    const line = h('div', { class: 'prog' });
    const count = h('span', { class: 'mute small' });
    const ARROW = { U: '↑', D: '↓', L: '←', R: '→' };
    const used = () => prog.reduce((n, b) => n + (typeof b === 'string' ? 1 : 1 + b.body.length), 0);
    const drawGrid = (pos = g.start, trail = []) => {
      clear(grid);
      for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
        const wall = g.walls.some((c) => c.x === x && c.y === y), here = pos.x === x && pos.y === y, goal = g.goal.x === x && g.goal.y === y;
        grid.append(h('i', { class: wall ? 'wall' : trail.some((c) => c.x === x && c.y === y) ? 'trail' : '' }, here ? '🤖' : goal ? '💎' : wall ? '🪨' : ''));
      }
    };
    const drawProg = () => {
      clear(line);
      if (!prog.length) line.append(h('span', { class: 'mute' }, t('addBlocks')));
      prog.forEach((b, i) => {
        if (typeof b === 'string') line.append(h('button', { type: 'button', class: 'blk', 'aria-label': `remove ${b}`, onclick: () => { prog.splice(i, 1); if (open > i) open--; drawProg(); } }, ARROW[b]));
        else line.append(h('span', { class: `blk rep${open === i ? ' open' : ''}` },
          h('button', { type: 'button', style: { color: '#fff', fontWeight: 900 }, 'aria-label': 'change repeat count', onclick: () => { b.rep = b.rep >= 6 ? 2 : b.rep + 1; drawProg(); } }, `🔁 ${b.rep}×`),
          b.body.map((d, k) => h('button', { type: 'button', class: 'blk', style: { background: '#6b5fd1' }, onclick: () => { b.body.splice(k, 1); drawProg(); } }, ARROW[d])),
          h('button', { type: 'button', style: { color: '#fff' }, 'aria-label': open === i ? 'close repeat' : 'open repeat', onclick: () => { open = open === i ? -1 : i; drawProg(); } }, open === i ? '✔' : '✎'),
          h('button', { type: 'button', style: { color: '#fff' }, 'aria-label': 'remove repeat', onclick: () => { prog.splice(i, 1); open = -1; drawProg(); } }, '✕')));
      });
      count.textContent = `${used()} / ${item.maxBlocks} ${t('blocks')}`;
      go.disabled = !prog.length || running;
    };
    const add = (d) => { if (running || used() >= item.maxBlocks) return; sfx('place'); if (open >= 0) prog[open].body.push(d); else prog.push(d); drawProg(); };
    const go = h('button', { type: 'button', class: 'btn go', onclick: async () => {
      running = true; drawProg();
      const res = simulate(g, prog);
      for (let i = 0; i < res.trace.length; i++) { drawGrid(res.trace[i], res.trace.slice(0, i)); sfx('step'); await new Promise((r) => setTimeout(r, 260)); }
      running = false; submit(JSON.parse(JSON.stringify(prog)));
      setTimeout(() => { if (!locked) { drawGrid(); drawProg(); } }, 900);
    } }, `▶ ${t('go')}`);
    let locked = false;
    const palette = h('div', { class: 'palette' }, ['U', 'D', 'L', 'R'].map((d) => h('button', { type: 'button', class: 'blk', 'aria-label': d, onclick: () => add(d) }, ARROW[d])),
      item.loop ? h('button', { type: 'button', class: 'blk rep', onclick: () => { if (used() < item.maxBlocks) { prog.push({ rep: 3, body: [] }); open = prog.length - 1; sfx('place'); drawProg(); } } }, `🔁 ${t('repeat')}`) : null);
    drawGrid(); drawProg();
    root.append(grid, line, h('div', { class: 'row', style: { justifyContent: 'space-between', marginTop: '6px' } }, count, h('button', { type: 'button', class: 'btn sm ghost', onclick: () => { prog = []; open = -1; drawProg(); drawGrid(); } }, t('clear'))), palette, h('div', { class: 'row', style: { justifyContent: 'center', marginTop: '12px' } }, go));
    return { lock: () => { locked = true; root.querySelectorAll('button').forEach((b) => (b.disabled = true)); }, reveal: () => { prog = JSON.parse(JSON.stringify(item.solution)); open = -1; drawProg(); root.querySelectorAll('button').forEach((b) => (b.disabled = true)); } };
  },
};

/** Render an item. `submit(response)` is called each time the learner commits an answer. */
export function renderItem(item, root, submit) {
  clear(root);
  const m = MECH[item.type];
  if (!m) { root.append(h('p', {}, `Unsupported activity type: ${item.type}`)); return { lock() {}, reveal() {} }; }
  return { mark() {}, dispose() {}, retry() {}, ...m(item, root, submit) };
}
