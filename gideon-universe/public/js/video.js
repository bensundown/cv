// Micro-video player: renders a storyboard (shared/videos.js) to a canvas with programmatic
// animation, narrates each scene with text-to-speech and burns captions into the picture.
// No autoplay-next, no feed: one concept, then a comprehension check, then back to the mission.
import { h, modal } from './ui.js';
import { speak, stopSpeaking } from './audio.js';
import { t } from './i18n.js';

const W = 960, H = 540;
const C = { bg: '#0b1026', panel: '#18214a', ink: '#f1f4ff', amber: '#f5a524', teal: '#4cc9f0', green: '#7ae582', pink: '#ef476f', violet: '#9b8cff', gold: '#ffd166', mute: '#aab4d8' };
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const seg = (p, a, b) => ease((p - a) / (b - a)); // progress of a sub-interval

function rr(c, x, y, w, h2, r, fill, stroke) {
  c.beginPath(); c.roundRect(x, y, w, h2, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 4; c.stroke(); }
}
function text(c, s, x, y, size = 48, color = C.ink, align = 'center', font = 'Verdana, sans-serif') {
  c.font = `800 ${size}px ${font}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function wrap(c, s, x, y, maxW, size, color = C.ink, lh = 1.3) {
  c.font = `700 ${size}px Verdana, sans-serif`; c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
  const words = String(s).split(' '), lines = []; let cur = '';
  for (const w of words) { const test = cur ? `${cur} ${w}` : w; if (c.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test; }
  if (cur) lines.push(cur);
  const y0 = y - ((lines.length - 1) * size * lh) / 2;
  lines.forEach((ln, i) => c.fillText(ln, x, y0 + i * size * lh));
  return lines.length;
}
function robot(c, x, y, s = 1, blink = false) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -4, -62, 8, 16, 4, C.gold); c.beginPath(); c.arc(0, -62, 7, 0, 7); c.fillStyle = C.pink; c.fill();
  rr(c, -40, -48, 80, 58, 16, C.amber); rr(c, -30, -36, 60, 38, 12, C.bg);
  c.fillStyle = C.teal; if (blink) { c.fillRect(-22, -20, 13, 4); c.fillRect(9, -20, 13, 4); } else { c.beginPath(); c.arc(-15, -20, 6.5, 0, 7); c.arc(15, -20, 6.5, 0, 7); c.fill(); }
  c.strokeStyle = C.green; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, -8); c.quadraticCurveTo(0, 1, 10, -8); c.stroke();
  rr(c, -24, 14, 48, 30, 10, '#c97d0e'); rr(c, -10, 22, 20, 12, 4, C.green);
  c.restore();
}
function stars(c, time) {
  c.fillStyle = C.bg; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { const x = (i * 197) % W, y = (i * 113) % (H - 110); c.globalAlpha = 0.35 + 0.3 * Math.sin(time * 1.5 + i); c.fillStyle = '#fff'; c.fillRect(x, y, 2, 2); }
  c.globalAlpha = 1;
}

// ---- draw kinds: (ctx, progress 0..1, params, time seconds)
const DRAW = {
  title(c, p, d, time) {
    robot(c, W / 2, 190 + Math.sin(time * 2) * 6, 1.5 * (0.8 + 0.2 * seg(p, 0, 0.25)), Math.floor(time * 2) % 5 === 0);
    c.globalAlpha = seg(p, 0.1, 0.4); wrap(c, d.text, W / 2, 340, 820, d.text.length > 14 ? 54 : 84, C.gold); c.globalAlpha = 1;
  },
  text(c, p, d, time) {
    robot(c, 130, 250 + Math.sin(time * 2) * 5, 1.2);
    rr(c, 240, 70, 660, 300, 28, '#fff');
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(244, 250); c.lineTo(205, 270); c.lineTo(244, 290); c.fill();
    c.globalAlpha = seg(p, 0, 0.2); text(c, d.icon || '💡', 300, 120, 44, '#17203f');
    wrap(c, d.text, 570, 232, 590, d.text.length > 150 ? 24 : d.text.length > 90 ? 28 : 34, '#17203f'); c.globalAlpha = 1;
  },
  groups(c, p, d) {
    const per = Math.min(d.g, 5), rows = Math.ceil(d.g / per), gw = Math.min(150, 840 / per - 14), gh = rows > 1 ? 150 : 200;
    const x0 = (W - per * (gw + 14)) / 2, y0 = (H - 110 - rows * (gh + 14)) / 2 + 10;
    for (let i = 0; i < d.g; i++) {
      const a = seg(p, (i / d.g) * 0.75, (i / d.g) * 0.75 + 0.2); if (a <= 0) continue;
      const x = x0 + (i % per) * (gw + 14), y = y0 + Math.floor(i / per) * (gh + 14);
      c.globalAlpha = a; rr(c, x, y, gw, gh, 22, C.panel, C.teal);
      const cols = d.n <= 4 ? 2 : 3, r = Math.min(16, gw / (cols * 3.2));
      for (let k = 0; k < d.n; k++) { c.beginPath(); c.arc(x + gw / 2 + ((k % cols) - (cols - 1) / 2) * r * 2.8, y + 34 + Math.floor(k / cols) * r * 2.8, r, 0, 7); c.fillStyle = C.green; c.fill(); }
      text(c, String(d.n), x + gw / 2, y + gh - 22, 26, C.gold);
    }
    c.globalAlpha = 1;
  },
  equation(c, p, d) {
    const lines = d.lines, lh = 110, y0 = (H - 100) / 2 - ((lines.length - 1) * lh) / 2;
    lines.forEach((ln, i) => {
      const on = i === d.hi, a = i < lines.length - 1 || lines.length === 1 ? 1 : seg(p, 0.15, 0.5);
      c.globalAlpha = a * (on || lines.length === 1 ? 1 : 0.55);
      const size = Math.min(d.big ? 110 : 76, (880 / Math.max(6, ln.length)) * 1.7) * (on ? 1 + 0.06 * Math.sin(p * 9) * (p < 0.6 ? 1 : 0) : 1);
      text(c, ln, W / 2, y0 + i * lh, size, on ? C.gold : C.ink);
      if (i < lines.length - 1) text(c, '↓', W / 2, y0 + i * lh + lh / 2, 40, C.teal);
    });
    c.globalAlpha = 1;
  },
  numberline(c, p, d) {
    const start = d.start || 0, n = d.count, step = d.step, x0 = 90, x1 = W - 90, y = 300, dx = (x1 - x0) / n;
    c.strokeStyle = C.mute; c.lineWidth = 6; c.beginPath(); c.moveTo(x0 - 30, y); c.lineTo(x1 + 30, y); c.stroke();
    for (let i = 0; i <= n; i++) {
      const x = x0 + i * dx, reached = p * (n + 0.6) >= i;
      c.fillStyle = reached ? C.gold : C.mute; c.fillRect(x - 3, y - 16, 6, 32);
      text(c, String(start + i * step), x, y + 54, n > 8 ? 26 : 38, reached ? C.gold : C.mute);
    }
    const f = Math.min(n, p * (n + 0.6)), k = Math.floor(f), frac = f - k;
    for (let i = 0; i < Math.min(n, k + 1); i++) {
      const a = i < k ? 1 : frac; c.strokeStyle = C.teal; c.lineWidth = 5; c.beginPath();
      for (let s = 0; s <= 20 * a; s++) { const u = s / 20, xx = x0 + (i + u) * dx, yy = y - 22 - Math.sin(u * Math.PI) * 90; if (s === 0) c.moveTo(xx, yy); else c.lineTo(xx, yy); }
      c.stroke();
      if (i < k) text(c, `+${step}`, x0 + (i + 0.5) * dx, y - 138, n > 8 ? 22 : 30, C.teal);
    }
    const bx = x0 + f * dx, by = y - 30 - Math.sin(frac * Math.PI) * 90;
    robot(c, bx, by - 20, 0.55);
  },
  blocks(c, p, d) {
    if (d.fuse) {
      const f = seg(p, 0.35, 0.8);
      for (let i = 0; i < 10; i++) { const sx = 180 + (i % 5) * 130, sy = 150 + Math.floor(i / 5) * 120, tx = 300 + i * 36, ty = 240; rr(c, sx + (tx - sx) * f, sy + (ty - sy) * f, 34, 34 + 46 * f, 8, f > 0.95 ? C.amber : C.green); }
      c.globalAlpha = seg(p, 0.8, 1); text(c, '10', W / 2, 390, 60, C.gold); c.globalAlpha = 1;
      return;
    }
    const hN = Math.floor(d.n / 100), tN = Math.floor(d.n / 10) % 10, o = d.n % 10; let x = 80;
    const colW = (W - 160) / (hN ? 3 : 2);
    const col = (label, count, color, drawOne, a0) => {
      const a = seg(p, a0, a0 + 0.3); c.globalAlpha = a;
      for (let i = 0; i < count; i++) drawOne(x, i);
      text(c, String(count), x + colW / 2, 372, 64, color); text(c, label, x + colW / 2, 80, 28, C.mute);
      c.globalAlpha = 1; x += colW;
    };
    if (hN) col('100', hN, C.violet, (xx, i) => rr(c, xx + 20 + (i % 3) * 84, 110 + Math.floor(i / 3) * 84, 76, 76, 8, C.violet), 0);
    col('10', tN, C.amber, (xx, i) => rr(c, xx + 30 + i * 26, 110, 20, 210, 6, C.amber), hN ? 0.25 : 0);
    col('1', o, C.green, (xx, i) => rr(c, xx + 60 + (i % 3) * 44, 280 - Math.floor(i / 3) * 44, 36, 36, 6, C.green), hN ? 0.5 : 0.35);
  },
  clock(c, p, d) {
    const cx = W / 2, cy = 220, R = 185;
    c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fillStyle = '#f1f4ff'; c.fill(); c.lineWidth = 12; c.strokeStyle = C.amber; c.stroke();
    for (let i = 1; i <= 12; i++) { const a = (i * 30 - 90) * Math.PI / 180; text(c, String(i), cx + Math.cos(a) * (R - 36), cy + Math.sin(a) * (R - 36), 30, '#17203f'); }
    const showH = d.phase !== 'min', showM = d.phase !== 'hour';
    const mNow = d.phase === 'min' ? d.m * seg(p, 0.1, 0.8) : d.m;
    const ha = ((d.h % 12) * 30 + (d.phase === 'hour' ? d.m * 0.5 : mNow * 0.5) - 90) * Math.PI / 180, ma = (mNow * 6 - 90) * Math.PI / 180;
    const hand = (ang, len, w, color, alpha) => { c.globalAlpha = alpha; c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len); c.stroke(); c.globalAlpha = 1; };
    hand(ha, 92, 16, C.pink, showH ? 1 : 0.25); hand(ma, 140, 10, '#1b6ea8', showM ? 1 : 0.25);
    c.beginPath(); c.arc(cx, cy, 12, 0, 7); c.fillStyle = '#17203f'; c.fill();
    if (d.phase === 'min') { const steps = Math.round(mNow / 5); for (let i = 1; i <= steps; i++) { const a = (i * 30 - 90) * Math.PI / 180; text(c, String(i * 5), cx + Math.cos(a) * (R + 34), cy + Math.sin(a) * (R + 34), 26, C.teal); } }
    if (d.phase === 'both') { c.globalAlpha = seg(p, 0.3, 0.7); rr(c, 60, 170, 190, 100, 20, C.panel, C.teal); text(c, `${d.h}:${String(d.m).padStart(2, '0')}`, 155, 222, 54, C.gold); c.globalAlpha = 1; }
  },
  letters(c, p, d) {
    const drawLetter = (ch, x, y, s, stemA, bowlA) => {
      const stemX = ch === 'b' ? x - 0.42 * s : x + 0.42 * s;
      c.lineCap = 'round'; c.lineWidth = s * 0.2;
      c.globalAlpha = stemA; c.strokeStyle = C.teal; c.beginPath(); c.moveTo(stemX, y - s * 1.25); c.lineTo(stemX, y + s * 0.5); c.stroke();
      c.globalAlpha = bowlA; c.strokeStyle = C.amber; c.beginPath(); c.arc(x, y, s * 0.5, 0, 7); c.stroke(); c.globalAlpha = 1;
    };
    if (d.which === 'bed') {
      const s = 90, y = 250, a = seg(p, 0, 0.3);
      drawLetter('b', 290, y, s, a, a); drawLetter('d', 670, y, s, a, a);
      c.globalAlpha = a; c.lineWidth = 18; c.strokeStyle = C.green; c.lineCap = 'round'; c.beginPath(); c.arc(480, y, 44, 0.25 * Math.PI, 1.9 * Math.PI); c.moveTo(438, y); c.lineTo(522, y); c.stroke();
      c.globalAlpha = seg(p, 0.4, 0.8); rr(c, 250, y + 60, 460, 26, 10, C.gold); text(c, '😴', 480, y - 96, 60); c.globalAlpha = 1;
      return;
    }
    const first = d.which === 'b' ? 'stem' : 'bowl';
    drawLetter(d.which, 330, 250, 130, first === 'stem' ? seg(p, 0.05, 0.3) : seg(p, 0.45, 0.7), first === 'bowl' ? seg(p, 0.05, 0.3) : seg(p, 0.45, 0.7));
    text(c, d.which === 'b' ? '🏏' : '🥁', 640, 190, 110); c.globalAlpha = seg(p, 0.45, 0.7); text(c, d.which === 'b' ? '⚾' : '🥢', 770, 280, 90); c.globalAlpha = 1;
    text(c, '1', first === 'stem' ? (d.which === 'b' ? 250 : 410) : 330, 420, 40, first === 'stem' ? C.teal : C.amber);
    c.globalAlpha = seg(p, 0.45, 0.7); text(c, '2', first === 'stem' ? 330 : (d.which === 'b' ? 250 : 410), 420, 40, first === 'stem' ? C.amber : C.teal); c.globalAlpha = 1;
  },
  sentence(c, p, d) {
    c.font = '800 46px Verdana, sans-serif';
    const layout = (tokens) => { const ws = tokens.map((tk) => c.measureText(tk).width + 44); const total = ws.reduce((a, b) => a + b + 14, -14); let x = (W - Math.min(total, 880)) / 2, y = 220; const pos = []; ws.forEach((w, i) => { if (x + w > W - 30) { x = 60; y += 96; } pos.push({ x, y, w }); x += w + 14; }); return pos; };
    const from = layout(d.from), to = layout(d.to), f = d.from.join(' ') === d.to.join(' ') ? 1 : seg(p, 0.25, 0.75);
    const usedTo = new Set();
    d.from.forEach((tk, i) => {
      let j = d.to.findIndex((x, k) => x === tk && !usedTo.has(k)); if (j < 0) j = i; usedTo.add(j);
      const a = from[i], b = to[j], x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f - Math.sin(f * Math.PI) * 50 * ((i % 2) ? 1 : -1);
      const hi = (d.hi || []).includes(tk);
      rr(c, x, y - 36, a.w, 72, 16, hi ? C.gold : C.teal); text(c, tk, x + a.w / 2, y + 2, 46, '#032433');
    });
  },
  fall(c, p, d) {
    const groundY = 400;
    c.fillStyle = d.mode === 'moon' ? '#8f93a8' : '#2e7d4f'; c.fillRect(0, groundY, W, 40);
    text(c, d.mode === 'moon' ? '🌙' : '🌍', 110, 110, 90);
    const drop = (x, r, color, g) => { const tt = Math.min(1, p * 1.3), y = 90 + (groundY - 90 - r) * Math.min(1, g * tt * tt); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = color; c.fill(); c.strokeStyle = C.gold; c.lineWidth = 5; if (y < groundY - r - 4) { c.beginPath(); c.moveTo(x, y + r + 10); c.lineTo(x, y + r + 50); c.lineTo(x - 10, y + r + 38); c.moveTo(x, y + r + 50); c.lineTo(x + 10, y + r + 38); c.stroke(); } };
    if (d.mode === 'two') { drop(380, 54, '#8a8fa8', 1); drop(580, 22, '#c9cde0', 1); }
    else drop(W / 2, 40, C.pink, d.mode === 'moon' ? 0.3 : 1);
  },
  share(c, p, d) {
    const per = d.n / d.d, bw = Math.min(190, 820 / d.d - 16), x0 = (W - d.d * (bw + 16)) / 2;
    for (let j = 0; j < d.d; j++) { rr(c, x0 + j * (bw + 16), 210, bw, 180, 22, C.panel, C.teal); text(c, '🤖', x0 + j * (bw + 16) + bw / 2, 180, 44); }
    for (let i = 0; i < d.n; i++) {
      const a = seg(p, (i / d.n) * 0.85, (i / d.n) * 0.85 + 0.12), j = i % d.d, k = Math.floor(i / d.d), cols = Math.min(3, per);
      const sx = 120 + (i % 14) * 54, sy = 70, tx = x0 + j * (bw + 16) + bw / 2 + ((k % cols) - (cols - 1) / 2) * 44, ty = 250 + Math.floor(k / cols) * 44;
      c.beginPath(); c.arc(sx + (tx - sx) * a, sy + (ty - sy) * a, 17, 0, 7); c.fillStyle = C.green; c.fill();
    }
  },
  grid(c, p, d) {
    const s = Math.min(70, 780 / d.c, 300 / d.r), x0 = (W - d.c * s) / 2, y0 = (H - 100 - d.r * s) / 2;
    for (let r = 0; r < d.r; r++) { const a = seg(p, (r / d.r) * 0.7, (r / d.r) * 0.7 + 0.25); c.globalAlpha = a; for (let k = 0; k < d.c; k++) rr(c, x0 + k * s + 3, y0 + r * s + 3, s - 6, s - 6, 8, r % 2 ? C.teal : C.amber); text(c, String((r + 1) * d.c), x0 + d.c * s + 46, y0 + r * s + s / 2, 30, C.gold); }
    c.globalAlpha = 1;
  },
  word(c, p, d) {
    const s = 150, full = d.base + d.add, w0 = full.length * s * 0.62, x0 = (W - w0) / 2 + s * 0.31;
    d.base.split('').forEach((ch, i) => text(c, ch, x0 + i * s * 0.62, 230, s, /[aeiou]/.test(ch) && d.add ? C.gold : C.ink));
    if (d.add) { const a = seg(p, 0.15, 0.5); c.globalAlpha = a; text(c, d.add, x0 + d.base.length * s * 0.62, 230 - (1 - a) * 80, s, C.violet); text(c, '✨', x0 + d.base.length * s * 0.62, 110, 60); c.globalAlpha = 1; }
  },
};

function caption(c, s) {
  if (!s) return;
  c.fillStyle = 'rgba(6,10,28,.88)'; c.fillRect(0, H - 104, W, 104);
  wrap(c, s, W / 2, H - 52, W - 80, s.length > 90 ? 22 : s.length > 55 ? 26 : 32, '#fff', 1.25);
}

export function renderFrame(c, scene, p, time) {
  stars(c, time);
  try { (DRAW[scene.draw.kind] || DRAW.text)(c, p, scene.draw, time); } catch { /* a bad scene must never break playback */ }
  caption(c, scene.caption);
}

/** Open the player. Resolves when closed: { watched, check } (check = comprehension item or null). */
export function playVideo(script, { lang = 'en', calm = false } = {}) {
  return new Promise((resolve) => {
    const canvas = h('canvas', { width: W, height: H, role: 'img', 'aria-label': script.title });
    const c = canvas.getContext('2d');
    const bar = h('progress', { max: script.scenes.length, value: 0 });
    const live = h('p', { class: 'small mute', 'aria-live': 'polite', style: { minHeight: '1.4em' } });
    let i = 0, playing = false, raf = 0, t0 = 0, token = 0, finished = false, watched = false;
    const sayLang = script.sayLang || script.lang || lang;
    const playBtn = h('button', { type: 'button', class: 'btn primary', onclick: () => (playing ? pause() : play()) }, '▶');
    const checkBtn = h('button', { type: 'button', class: 'btn go', style: { display: 'none' }, onclick: () => done(true) }, script.check ? t('tryIt') : t('gotIt'));
    const frame = (now) => {
      const el = (now - t0) / 1000, sc = script.scenes[i];
      renderFrame(c, sc, calm ? 1 : Math.min(1, el / Math.max(2, sc.min * 0.8)), calm ? 0 : el);
      if (playing) raf = requestAnimationFrame(frame);
    };
    const run = async () => {
      const my = ++token, sc = script.scenes[i];
      bar.value = i; live.textContent = sc.say; t0 = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
      await Promise.all([speak(sc.say, sayLang, { force: true }), new Promise((r) => setTimeout(r, sc.min * 1000))]);
      if (my !== token || !playing) return;
      if (i < script.scenes.length - 1) { i++; run(); } else { playing = false; finished = watched = true; bar.value = script.scenes.length; playBtn.textContent = '↺'; checkBtn.style.display = ''; }
    };
    const play = () => { if (finished) { i = 0; finished = false; } playing = true; playBtn.textContent = '⏸'; run(); };
    const pause = () => { playing = false; token++; stopSpeaking(); cancelAnimationFrame(raf); playBtn.textContent = '▶'; };
    const jump = (d) => { i = Math.max(0, Math.min(script.scenes.length - 1, i + d)); finished = false; if (playing) run(); else { token++; stopSpeaking(); t0 = performance.now() - 99999; renderFrame(c, script.scenes[i], 1, 0); bar.value = i; live.textContent = script.scenes[i].say; } };
    const done = (toCheck) => { pause(); m.close(); resolve({ watched, check: toCheck ? script.check : null }); };
    const rec = h('button', { type: 'button', class: 'btn sm ghost', title: t('saveVideo'), onclick: async () => { pause(); rec.disabled = true; rec.textContent = '…'; try { await exportVideo(script, canvas); } catch { /* unsupported browser */ } rec.disabled = false; rec.textContent = '⬇'; renderFrame(c, script.scenes[i], 1, 0); } }, '⬇');
    const m = modal(h('div', { class: 'player' },
      h('div', { class: 'row', style: { marginBottom: '10px' } }, h('h2', { class: 'grow', style: { margin: 0 } }, script.title, ' ', script.source === 'ai' ? h('span', { class: 'ai-label' }, 'AI') : null), h('button', { type: 'button', class: 'icon-btn', 'aria-label': t('close'), onclick: () => done(false) }, '✕')),
      canvas, live,
      h('div', { class: 'ctl' }, h('button', { type: 'button', class: 'btn sm', 'aria-label': 'previous scene', onclick: () => jump(-1) }, '⏮'), playBtn, h('button', { type: 'button', class: 'btn sm', 'aria-label': 'next scene', onclick: () => jump(1) }, '⏭'), bar, !window.GU_STANDALONE && typeof MediaRecorder !== 'undefined' && canvas.captureStream ? rec : null, checkBtn)), { wide: true, dismiss: false });
    renderFrame(c, script.scenes[0], 0, 0);
    play();
  });
}

/** Render the storyboard to a WebM file (picture + burned-in captions; narration is not captured). */
export async function exportVideo(script, canvas) {
  const c = canvas.getContext('2d');
  const stream = canvas.captureStream(30), chunks = [];
  const mr = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm' });
  mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const stopped = new Promise((r) => (mr.onstop = r));
  mr.start();
  for (const sc of script.scenes) {
    const start = performance.now(), dur = sc.min * 1000;
    await new Promise((res) => { const tick = (now) => { const el = now - start; renderFrame(c, sc, Math.min(1, el / (dur * 0.8)), el / 1000); if (el < dur) requestAnimationFrame(tick); else res(); }; requestAnimationFrame(tick); });
  }
  mr.stop(); await stopped;
  const blob = new Blob(chunks, { type: 'video/webm' });
  const a = h('a', { href: URL.createObjectURL(blob), download: `${script.title.replace(/[^\w]+/g, '-').toLowerCase() || 'video'}.webm` });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  return blob;
}
