// Soak test: every skill, both languages, easy and hard levels - answer wrongly, take a hint,
// retry, open the explainer video and an explanation. Fails on any page error or stuck screen.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeDriver } from './driver.mjs';
import { SKILLS } from '../../shared/curriculum.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const PORT = 9000 + Math.floor(Math.random() * 90), dir = mkdtempSync(join(tmpdir(), 'gu-soak-'));
const server = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', join(ROOT, 'server/index.js')], { env: { ...process.env, PORT: String(PORT), GU_DB: join(dir, 'soak.db'), ANTHROPIC_API_KEY: '', ANTHROPIC_AUTH_TOKEN: '' }, stdio: 'pipe' });
await new Promise((res, rej) => { server.stdout.on('data', (d) => String(d).includes('running') && res()); setTimeout(rej, 8000); });
const browser = await chromium.launch();
const p = await (await browser.newContext({ viewport: { width: 1024, height: 768 } })).newPage();
p.setDefaultTimeout(6000);
const errors = []; let where = '';
p.on('console', (m) => { if (m.type() === 'error' || /i18n/.test(m.text())) errors.push(`${where}: ${m.text()}`); });
p.on('pageerror', (e) => errors.push(`${where}: PAGEERROR ${e.message}`));
const { item, answer, nextItem } = makeDriver(p);
await p.goto(`http://localhost:${PORT}`); await p.waitForSelector('form');
await p.fill('input[type=email]', 's@example.com'); await p.fill('input[type=password]', 'soak password 1');
for (const c of (await p.$$('input[type=checkbox]')).slice(0, 2)) await c.check();
await p.click('button[type=submit]'); await p.waitForSelector('.adv');

const STRONG = { p: 0.95, n: 6, correct: 6, indep: 2, hints: 0, hl: 3, last: 0, delayed: 0, ctx: [], tags: {}, hist: [], recent: [1, 1] };
let n = 0; const problems = []; const types = {};
for (const lang of (process.env.GU_LANGS || 'af,en').split(',')) {
  if (await p.locator('.hud .icon-btn').count()) { await p.click('.hud .icon-btn'); await p.waitForSelector('.adv'); }
  if (await p.evaluate(() => document.documentElement.lang) !== lang) { await p.click('[aria-label=language]'); await p.waitForTimeout(150); }
  for (const s of SKILLS.slice(Number(process.env.GU_FROM) || 0, Number(process.env.GU_TO) || undefined)) for (const hard of [false, true]) {
    where = `${s.id}/${lang}/${hard ? 'hard' : 'easy'}`;
    try {
      await p.evaluate(([id, state]) => { const m = window.__gu.S.model; m.investigations = []; m.skills[id] = state || undefined; window.__gu.start(id); }, [s.id, hard ? { ...STRONG, last: Date.now() } : null]);
      await p.waitForSelector('.prompt');
      const it = await item(); types[it.type] = (types[it.type] || 0) + 1;
      if (it.skill !== s.id) throw new Error(`asked for ${s.id}, got ${it.skill}`);
      if (it.lang !== lang) throw new Error(`item language ${it.lang}`);
      const txt = await p.innerText('.stage');
      if (/undefined|NaN|\[object|\bnull\b/.test(txt)) throw new Error(`placeholder text on screen: ${txt.slice(0, 120)}`);
      await answer(true);
      if (await p.locator('.feedback.no').count() !== 1) throw new Error('wrong answer was not handled as "not yet"');
      await p.click('.helpbar .btn >> nth=0'); // hint
      if (await p.locator('.hintbox').count() < 1 && await p.locator('.sheet').count() < 1) throw new Error('hint did nothing');
      if (await p.locator('.sheet').count()) await p.evaluate(() => window.__gu.closeAllModals());
      await answer(false);
      if (await p.locator('.feedback.ok').count() !== 1) throw new Error('correct answer after a miss was not accepted');
      if (hard) { // explainer video + explanation ladder
        await nextItem(); await p.waitForSelector('.prompt');
        await p.click('.helpbar .btn >> nth=1'); await p.waitForSelector('.player canvas'); await p.waitForTimeout(250);
        const lit = await p.evaluate(() => { const c = document.querySelector('.player canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4000) if (d[i] + d[i + 1] + d[i + 2] > 120) k++; return k; });
        if (lit < 10) throw new Error('video frame is blank');
        for (let k = 0; k < 9; k++) await p.click('.player [aria-label="next scene"]');
        await p.waitForTimeout(120);
        await p.click('.player .icon-btn'); await p.waitForSelector('.player', { state: 'detached' });
        await p.click('.helpbar .btn.teal'); await p.click('.feelgrid .btn >> nth=3'); await p.waitForSelector('.sheet h2, .player');
        for (let k = 0; k < 5; k++) {
          if (await p.locator('.player').count()) { await p.click('.player .icon-btn'); await p.waitForSelector('.player', { state: 'detached' }); break; }
          const body = await p.innerText('.sheet');
          if (body.length < 40) throw new Error('empty explanation');
          await p.click('.sheet .actions .btn >> nth=1'); await p.waitForTimeout(80);
        }
        await p.evaluate(() => window.__gu.closeAllModals());
      }
      n++; if (n % 40 === 0) console.log(`  ...${n} scenarios clean`);
    } catch (e) { problems.push(`${where}: ${e.message.split('\n')[0]}`); console.log(`PROBLEM ${where}: ${e.message.split('\n')[0]}`); await p.screenshot({ path: join(dir, `fail-${problems.length}.png`) }).catch(() => {}); await p.evaluate(() => window.__gu.closeAllModals()).catch(() => {}); }
  }
}
await browser.close(); server.kill();
console.log(`soak: ${n} of ${SKILLS.length * 4} scenarios clean; item types seen: ${JSON.stringify(types)}`);
if (problems.length) console.log(`PROBLEMS (${problems.length}):\n - ${problems.slice(0, 40).join('\n - ')}\nscreenshots: ${dir}`);
if (errors.length) console.log(`CONSOLE ERRORS (${errors.length}):\n - ${[...new Set(errors)].slice(0, 20).join('\n - ')}`);
process.exit(problems.length || errors.length ? 1 : 0);
