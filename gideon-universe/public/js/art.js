// Original vector art, drawn in code: the companion robot, the avatar, world emblems and
// the teaching diagrams. Everything is flat, chunky and block-like to match the universe.
const svg = (vb, body, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${extra}>${body}</svg>`;

/** Vonk, the companion robot. mood: 'happy' | 'think' | 'wow' */
export function vonk(color = '#f5a524', mood = 'happy') {
  const eye = mood === 'think' ? '<rect x="42" y="50" width="14" height="5" rx="2.5" fill="#4cc9f0"/><rect x="72" y="50" width="14" height="5" rx="2.5" fill="#4cc9f0"/>'
    : mood === 'wow' ? '<circle cx="49" cy="52" r="8" fill="#4cc9f0"/><circle cx="79" cy="52" r="8" fill="#4cc9f0"/><circle cx="51" cy="50" r="2.5" fill="#fff"/><circle cx="81" cy="50" r="2.5" fill="#fff"/>'
    : '<circle cx="49" cy="52" r="6.5" fill="#4cc9f0"/><circle cx="79" cy="52" r="6.5" fill="#4cc9f0"/><circle cx="51" cy="50" r="2" fill="#fff"/><circle cx="81" cy="50" r="2" fill="#fff"/>';
  const mouth = mood === 'think' ? '<rect x="56" y="66" width="16" height="4" rx="2" fill="#7ae582"/>' : '<path d="M54 64 q10 9 20 0" stroke="#7ae582" stroke-width="4" fill="none" stroke-linecap="round"/>';
  return svg('0 0 128 128', `
    <rect x="60" y="10" width="8" height="16" rx="4" fill="#ffd166"/><circle cx="64" cy="10" r="7" fill="#ef476f"/>
    <rect x="14" y="44" width="12" height="22" rx="6" fill="${color}"/><rect x="102" y="44" width="12" height="22" rx="6" fill="${color}"/>
    <rect x="24" y="24" width="80" height="58" rx="16" fill="${color}"/><rect x="24" y="24" width="80" height="14" rx="7" fill="#fff" opacity=".18"/>
    <rect x="34" y="36" width="60" height="38" rx="12" fill="#0b1026"/>${eye}${mouth}
    <rect x="40" y="86" width="48" height="30" rx="10" fill="${color}"/><rect x="40" y="86" width="48" height="30" rx="10" fill="#000" opacity=".18"/>
    <rect x="54" y="94" width="20" height="12" rx="4" fill="#7ae582"/><rect x="26" y="90" width="12" height="20" rx="6" fill="${color}"/><rect x="90" y="90" width="12" height="20" rx="6" fill="${color}"/>`, 'role="img" aria-label="Vonk"');
}

export function astronaut(suit = '#4cc9f0', visor = '#ffd166') {
  return svg('0 0 128 128', `
    <rect x="36" y="70" width="56" height="44" rx="14" fill="${suit}"/><rect x="50" y="82" width="28" height="16" rx="5" fill="#0b1026"/><circle cx="58" cy="90" r="3" fill="#7ae582"/><circle cx="70" cy="90" r="3" fill="#ef476f"/>
    <rect x="22" y="76" width="16" height="30" rx="8" fill="${suit}"/><rect x="90" y="76" width="16" height="30" rx="8" fill="${suit}"/>
    <rect x="30" y="16" width="68" height="60" rx="26" fill="#f1f4ff"/><rect x="40" y="28" width="48" height="34" rx="15" fill="${visor}"/><path d="M48 36 q8 -6 18 -4" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`, 'role="img" aria-label="avatar"');
}

const ICONS = {
  refinery: '<rect x="24" y="60" width="26" height="50" rx="6" fill="#fff" opacity=".9"/><rect x="54" y="38" width="26" height="72" rx="6" fill="#fff" opacity=".75"/><rect x="84" y="18" width="26" height="92" rx="6" fill="#fff" opacity=".6"/><path d="M64 4 l-10 22 h9 l-5 18 16 -26 h-9 z" fill="#ffd166"/>',
  builder: '<g fill="#fff"><rect x="20" y="78" width="28" height="28" rx="5" opacity=".95"/><rect x="50" y="78" width="28" height="28" rx="5" opacity=".8"/><rect x="80" y="78" width="28" height="28" rx="5" opacity=".65"/><rect x="35" y="48" width="28" height="28" rx="5" opacity=".85"/><rect x="65" y="48" width="28" height="28" rx="5" opacity=".7"/><rect x="50" y="18" width="28" height="28" rx="5" opacity=".9"/></g>',
  launch: '<path d="M64 10 c18 16 22 44 14 70 h-28 c-8 -26 -4 -54 14 -70z" fill="#fff"/><circle cx="64" cy="46" r="10" fill="#0b1026" opacity=".7"/><path d="M50 80 l-16 20 18 -6z M78 80 l16 20 -18 -6z" fill="#fff" opacity=".8"/><path d="M56 84 q8 30 16 0z" fill="#ffd166"/>',
  radio: '<rect x="58" y="50" width="12" height="60" rx="4" fill="#fff"/><circle cx="64" cy="44" r="10" fill="#fff"/><path d="M40 28 a34 34 0 0 0 0 34 M88 28 a34 34 0 0 1 0 34 M26 16 a54 54 0 0 0 0 58 M102 16 a54 54 0 0 1 0 58" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>',
  archive: '<rect x="24" y="22" width="80" height="88" rx="10" fill="#fff" opacity=".9"/><rect x="36" y="38" width="56" height="8" rx="4" fill="#0b1026" opacity=".5"/><rect x="36" y="54" width="44" height="8" rx="4" fill="#0b1026" opacity=".5"/><rect x="36" y="70" width="50" height="8" rx="4" fill="#0b1026" opacity=".5"/><circle cx="88" cy="90" r="16" fill="none" stroke="#ffd166" stroke-width="7"/><path d="M99 102 l14 14" stroke="#ffd166" stroke-width="8" stroke-linecap="round"/>',
  letters: '<rect x="14" y="30" width="46" height="62" rx="10" fill="#fff" opacity=".92"/><rect x="68" y="30" width="46" height="62" rx="10" fill="#fff" opacity=".75"/><text x="37" y="78" font-size="44" font-weight="900" text-anchor="middle" fill="#0b1026" font-family="Verdana">b</text><text x="91" y="78" font-size="44" font-weight="900" text-anchor="middle" fill="#0b1026" font-family="Verdana">d</text>',
  rover: '<rect x="24" y="52" width="80" height="30" rx="8" fill="#fff"/><rect x="40" y="34" width="34" height="20" rx="5" fill="#fff" opacity=".8"/><path d="M84 52 v-28" stroke="#fff" stroke-width="5"/><circle cx="84" cy="20" r="7" fill="#ffd166"/><circle cx="38" cy="92" r="13" fill="#0b1026" stroke="#fff" stroke-width="5"/><circle cx="64" cy="92" r="13" fill="#0b1026" stroke="#fff" stroke-width="5"/><circle cx="90" cy="92" r="13" fill="#0b1026" stroke="#fff" stroke-width="5"/>',
  lab: '<path d="M52 16 h24 v30 l26 52 a10 10 0 0 1 -9 14 h-58 a10 10 0 0 1 -9 -14 l26 -52z" fill="#fff" opacity=".9"/><path d="M40 84 h48 l10 20 a5 5 0 0 1 -5 8 h-58 a5 5 0 0 1 -5 -8z" fill="#7ae582"/><circle cx="58" cy="70" r="5" fill="#7ae582"/><circle cx="72" cy="58" r="3.5" fill="#7ae582"/>',
  vault: '<rect x="18" y="18" width="92" height="92" rx="14" fill="#fff" opacity=".9"/><circle cx="64" cy="64" r="28" fill="none" stroke="#0b1026" stroke-width="8" opacity=".6"/><path d="M64 36 v56 M36 64 h56" stroke="#0b1026" stroke-width="8" opacity=".6" stroke-linecap="round"/><circle cx="64" cy="64" r="8" fill="#ffd166"/>',
  market: '<path d="M18 46 l10 -24 h72 l10 24z" fill="#fff"/><rect x="24" y="46" width="80" height="60" rx="6" fill="#fff" opacity=".8"/><rect x="50" y="66" width="28" height="40" rx="4" fill="#0b1026" opacity=".5"/><circle cx="96" cy="30" r="16" fill="#ffd166"/><text x="96" y="37" font-size="18" font-weight="900" text-anchor="middle" fill="#7a4b00" font-family="Verdana">R</text>',
  star: '<path d="M64 12 l15 34 37 4 -28 25 8 37 -32 -19 -32 19 8 -37 -28 -25 37 -4z" fill="#fff"/>',
};
export const worldIcon = (name, cls = 'art') => svg('0 0 128 128', ICONS[name] || ICONS.star, `class="${cls}" aria-hidden="true"`);

const SHAPES = {
  circle: '<circle cx="50" cy="50" r="38"/>', triangle: '<path d="M50 10 L92 86 H8z"/>', square: '<rect x="14" y="14" width="72" height="72" rx="3"/>',
  rectangle: '<rect x="6" y="26" width="88" height="48" rx="3"/>', pentagon: '<path d="M50 8 L92 40 76 90 H24 L8 40z"/>', hexagon: '<path d="M27 10 H73 L96 50 73 90 H27 L4 50z"/>',
};
export const shape = (name, fill = '#4cc9f0') => svg('0 0 100 100', `<g fill="${fill}" stroke="#fff" stroke-width="3" stroke-linejoin="round">${SHAPES[name] || ''}</g>`, 'width="120" height="120" aria-hidden="true"');

const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

/** Teaching diagram for an item's `visual` field. */
export function visual(v) {
  if (!v) return '';
  switch (v.kind) {
    case 'groups': {
      const per = Math.min(v.g, 5), gw = 92, gh = 78, rows = Math.ceil(v.g / per);
      let b = '';
      for (let i = 0; i < v.g; i++) {
        const gx = (i % per) * (gw + 10) + 5, gy = Math.floor(i / per) * (gh + 10) + 5;
        b += `<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="16" fill="#18214a" stroke="#4cc9f0" stroke-width="3"/>`;
        const cols = v.n <= 4 ? 2 : v.n <= 9 ? 3 : 4;
        for (let k = 0; k < v.n; k++) b += dot(gx + 20 + (k % cols) * (cols === 4 ? 17 : 24), gy + 20 + Math.floor(k / cols) * (v.n > 9 ? 16 : 20), v.n > 9 ? 6 : 8, '#7ae582');
      }
      return svg(`0 0 ${per * (gw + 10)} ${rows * (gh + 10)}`, b, `width="${Math.min(560, per * (gw + 10))}" role="img" aria-label="${v.g} groups of ${v.n}"`);
    }
    case 'add': case 'sub': {
      const n = v.kind === 'add' ? v.a + v.b : v.a, per = 10;
      let b = '';
      for (let i = 0; i < n; i++) {
        const x = 16 + (i % per) * 30, y = 16 + Math.floor(i / per) * 30;
        const second = v.kind === 'add' ? i >= v.a : i >= v.a - v.b;
        b += dot(x, y, 11, second ? (v.kind === 'add' ? '#f5a524' : '#3a4270') : '#7ae582');
        if (v.kind === 'sub' && second) b += `<path d="M${x - 8} ${y - 8} l16 16 M${x + 8} ${y - 8} l-16 16" stroke="#ef476f" stroke-width="3"/>`;
      }
      return svg(`0 0 ${per * 30 + 4} ${Math.ceil(n / per) * 30 + 4}`, b, 'width="320"');
    }
    case 'seq': {
      const all = [...v.nums, '?'];
      let b = `<path d="M10 62 H${all.length * 84}" stroke="#33407d" stroke-width="4"/>`;
      all.forEach((n, i) => { const x = 20 + i * 84; b += `<rect x="${x}" y="36" width="60" height="52" rx="12" fill="${n === '?' ? '#f5a524' : '#222d61'}"/><text x="${x + 30}" y="71" font-size="26" font-weight="900" text-anchor="middle" fill="#fff" font-family="Verdana">${n}</text>`; if (i < all.length - 1) b += `<path d="M${x + 40} 30 q26 -26 52 0" stroke="#4cc9f0" stroke-width="3" fill="none"/>`; });
      return svg(`0 0 ${all.length * 84 + 10} 96`, b, `width="${Math.min(520, all.length * 84)}"`);
    }
    case 'seq0': { // a number between its two neighbouring tens
      const [lo, n, hi] = v.nums, x = 30 + ((n - lo) / (hi - lo)) * 300;
      return svg('0 0 360 90', `<path d="M30 50 H330" stroke="#aab4d8" stroke-width="4"/><path d="M30 38 v24 M330 38 v24 M180 42 v16" stroke="#aab4d8" stroke-width="4"/><text x="30" y="84" font-size="20" font-weight="900" text-anchor="middle" fill="#fff" font-family="Verdana">${lo}</text><text x="330" y="84" font-size="20" font-weight="900" text-anchor="middle" fill="#fff" font-family="Verdana">${hi}</text><circle cx="${x}" cy="50" r="9" fill="#f5a524"/><text x="${x}" y="28" font-size="20" font-weight="900" text-anchor="middle" fill="#f5a524" font-family="Verdana">${n}</text>`, 'width="360"');
    }
    case 'grid': {
      let b = '';
      for (let r = 0; r < v.r; r++) for (let c = 0; c < v.c; c++) b += `<rect x="${4 + c * 40}" y="${4 + r * 40}" width="36" height="36" rx="6" fill="${r === 0 ? '#f5a524' : '#4cc9f0'}" opacity="${r === 0 ? 1 : 0.75}"/>`;
      return svg(`0 0 ${v.c * 40 + 4} ${v.r * 40 + 4}`, b, `width="${Math.min(420, v.c * 40)}"`);
    }
    case 'blocks': {
      const hN = Math.floor(v.n / 100), t = Math.floor(v.n / 10) % 10, o = v.n % 10;
      let b = '', x = 4;
      for (let i = 0; i < hN; i++) { b += `<rect x="${x}" y="4" width="76" height="76" rx="6" fill="#9b8cff"/>`; x += 84; }
      for (let i = 0; i < t; i++) { b += `<rect x="${x}" y="4" width="13" height="76" rx="4" fill="#f5a524"/>`; x += 18; }
      x += 8;
      for (let i = 0; i < o; i++) { b += `<rect x="${x + (i % 3) * 18}" y="${64 - Math.floor(i / 3) * 18}" width="14" height="14" rx="3" fill="#7ae582"/>`; }
      return svg(`0 0 ${x + 60} 84`, b, `width="${Math.min(520, x + 60)}"`);
    }
    case 'share': {
      let b = '';
      for (let i = 0; i < v.n; i++) b += dot(14 + (i % 12) * 26, 14 + Math.floor(i / 12) * 26, 10, '#7ae582');
      const y0 = Math.ceil(v.n / 12) * 26 + 16;
      for (let i = 0; i < v.d; i++) b += `<rect x="${6 + i * 76}" y="${y0}" width="64" height="48" rx="12" fill="none" stroke="#4cc9f0" stroke-width="3" stroke-dasharray="6 5"/><text x="${38 + i * 76}" y="${y0 + 32}" font-size="22" text-anchor="middle">🤖</text>`;
      return svg(`0 0 ${Math.max(12 * 26 + 4, v.d * 76 + 6)} ${y0 + 54}`, b, 'width="340"');
    }
    case 'coins': {
      let b = '';
      v.coins.forEach((c, i) => { const note = c >= 10, x = 8 + i * 78; b += note ? `<rect x="${x}" y="14" width="68" height="40" rx="6" fill="#7ae582"/><text x="${x + 34}" y="42" font-size="20" font-weight="900" text-anchor="middle" fill="#06310d" font-family="Verdana">R${c}</text>` : `<circle cx="${x + 34}" cy="34" r="${22 + c}" fill="#ffd166" stroke="#c98f00" stroke-width="3"/><text x="${x + 34}" y="41" font-size="19" font-weight="900" text-anchor="middle" fill="#7a4b00" font-family="Verdana">R${c}</text>`; });
      return svg(`0 0 ${v.coins.length * 78 + 12} 68`, b, `width="${Math.min(480, v.coins.length * 90)}"`);
    }
    case 'shape': return shape(v.shape);
    case 'prep': {
      const pos = { in: [100, 96], on: [100, 44], under: [100, 150], next: [182, 100], above: [100, 14] }[v.rel] || [100, 44];
      const crate = '<rect x="60" y="70" width="80" height="62" rx="8" fill="#c97d0e" stroke="#ffd89a" stroke-width="3"/><path d="M60 90 h80 M60 112 h80" stroke="#ffd89a" stroke-width="2" opacity=".6"/>';
      const bot = `<g transform="translate(${pos[0] - 20} ${pos[1] - 4}) scale(.31)">${vonk('#4cc9f0').replace(/<\/?svg[^>]*>/g, '')}</g>`;
      const floor = '<path d="M10 134 H250" stroke="#33407d" stroke-width="4"/>';
      return svg('0 0 260 190', floor + (v.rel === 'in' ? crate.replace('fill="#c97d0e"', 'fill="#c97d0e" opacity=".55"') + bot : v.rel === 'under' ? `<g transform="translate(0 -44)">${crate}</g>` + `<g transform="translate(0 -52)">${bot}</g>` : crate + bot), 'width="300" role="img"');
    }
    default: return '';
  }
}

/** Analogue clock face. */
export function clock(hh, mm, size = 240) {
  let b = '<circle cx="100" cy="100" r="94" fill="#f1f4ff" stroke="#f5a524" stroke-width="8"/>';
  for (let i = 1; i <= 12; i++) { const a = (i * 30 - 90) * Math.PI / 180; b += `<text x="${100 + Math.cos(a) * 74}" y="${100 + Math.sin(a) * 74 + 7}" font-size="19" font-weight="900" text-anchor="middle" fill="#17203f" font-family="Verdana">${i}</text>`; }
  for (let i = 0; i < 60; i++) { const a = i * 6 * Math.PI / 180, r1 = i % 5 ? 88 : 85; b += `<path d="M${100 + Math.cos(a) * r1} ${100 + Math.sin(a) * r1} L${100 + Math.cos(a) * 91} ${100 + Math.sin(a) * 91}" stroke="#17203f" stroke-width="${i % 5 ? 1 : 2.5}"/>`; }
  const ha = ((hh % 12) * 30 + mm * 0.5 - 90) * Math.PI / 180, ma = (mm * 6 - 90) * Math.PI / 180;
  b += `<path d="M100 100 L${100 + Math.cos(ha) * 44} ${100 + Math.sin(ha) * 44}" stroke="#ef476f" stroke-width="9" stroke-linecap="round"/><path d="M100 100 L${100 + Math.cos(ma) * 68} ${100 + Math.sin(ma) * 68}" stroke="#1b6ea8" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="100" r="7" fill="#17203f"/>`;
  return svg('0 0 200 200', b, `width="${size}" height="${size}" role="img" aria-label="clock"`);
}
