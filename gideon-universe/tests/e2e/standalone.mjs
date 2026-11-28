// End-to-end test of the browser-only build (dist/index.html): no server at all.
// Run: node scripts/build-standalone.mjs && npm run test:standalone
import { createRequire } from 'node:module';
import { mkdtempSync, mkdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { makeDriver } from './driver.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const FILE = join(ROOT, 'dist/index.html');
if (!existsSync(FILE)) { console.error('Build first: node scripts/build-standalone.mjs'); process.exit(1); }
const SHOTS = process.env.GU_SHOTS || join(mkdtempSync(join(tmpdir(), 'gu-sa-')), 'shots'); mkdirSync(SHOTS, { recursive: true });

let passed = 0; const failures = [], errors = [];
const ok = (cond, name) => { if (cond) { passed++; console.log(`  ✓ ${name}`); } else { failures.push(name); console.log(`  ✗ ${name}`); } };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: Number(process.env.GU_DPR) || 1 });
const p = await ctx.newPage();
p.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load resource/.test(m.text())) errors.push(m.text()); if (/i18n/.test(m.text())) errors.push(m.text()); });
p.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
const shot = (n) => p.screenshot({ path: join(SHOTS, `${n}.png`) });
const { item, explore, answer, nextItem } = makeDriver(p);
const URL0 = pathToFileURL(FILE).href;

try {
  console.log('Opens straight into a working state, no sign-up');
  await p.goto(URL0); await p.waitForSelector('.adv');
  ok(await p.locator('.adv').count() === 4 && (await p.innerText('.bubble')).includes('Gideon'), 'hub with four adventures appears immediately');
  ok(await p.locator('.journey .stop').count() === 5, 'today\'s journey is shown');
  await shot('sa-01-hub');
  await p.click('[aria-label=language]'); await p.waitForSelector('text=Explore everything');

  console.log('Every game mechanic');
  for (const [type, skill] of [['choice', 'South Africa on the map'], ['number', 'Rounding to the nearest 10'], ['order', 'Building sentences'], ['exchange', 'Place value: tens and ones'], ['array', 'Arrays (rows and columns)'], ['clock', 'Time: hours and half hours'], ['program', 'Coding: repeat loops']]) {
    await explore(skill); const it = await item();
    await answer(true); const no = await p.locator('.feedback.no').count() === 1;
    await answer(false);
    ok(it.type === type && no && await p.locator('.feedback.ok').count() === 1, `${type}: miss handled, retry accepted`);
    await p.click('[aria-label="Leave mission"]'); await p.waitForSelector('.adv');
  }

  console.log('Gap detection, video, full mission, persistence');
  await explore('Multiplication: 2, 3, 4, 5 and 10');
  await answer(true); await answer(false); await nextItem(); await p.waitForSelector('.prompt');
  await answer(true); await answer(false); await nextItem(); await p.waitForSelector('.prompt');
  ok(await p.evaluate(() => window.__gu.step.detour === true), 'two misses start a prerequisite detour');
  await p.click('.helpbar >> text=Show me'); await p.waitForSelector('.player canvas'); await p.waitForTimeout(600); await shot('sa-02-video');
  ok(await p.locator('.player .ctl .btn.sm.ghost').count() === 0, 'video download button is hidden (the hosted frame cannot download)');
  await p.click('.player [aria-label="Close"]');
  for (let i = 0; i < 40 && await p.locator('.prompt').count(); i++) { await answer(false); await nextItem(); await p.waitForTimeout(50); }
  ok(await p.locator('text=Mission complete').count() === 1, 'a full mission (with detour) completes');
  await p.click('text=Next adventure'); await p.waitForSelector('.adv');
  const n1 = await p.evaluate(() => JSON.parse(localStorage.getItem('gu.local.v1')).attempts.length);
  await p.reload(); await p.waitForSelector('.adv');
  const st = await p.evaluate(() => ({ n: JSON.parse(localStorage.getItem('gu.local.v1')).attempts.length, lang: document.documentElement.lang, skills: Object.keys(window.__gu.S.model.skills).length, inv: window.__gu.S.model.investigations.length }));
  ok(n1 > 8 && st.n === n1 && st.lang === 'en' && st.skills >= 3 && st.inv === 1, `progress, language and investigation survive a reload (${st.n} answers kept)`);
  ok(await p.locator('.journey .stop.done').count() === 1, 'journey remembers today\'s finished mission');

  console.log('Built-in tutor (no Claude available)');
  await p.click('nav >> text=Ask Vonk'); await p.fill('.chatin input', 'what is a food chain?'); await p.click('.chatin button[type=submit]');
  await p.waitForFunction(() => document.querySelector('.msg:last-child')?.classList.contains('tutor') && !document.querySelector('.msg:last-child').textContent.startsWith('…'));
  ok(/who eats whom/i.test(await p.innerText('.msg.tutor:last-child')), 'built-in tutor answers from its library');
  ok(await p.locator('.chatin .icon-btn').count() === 0, 'microphone button is hidden (the hosted frame has no microphone)');
  await p.click('.sheet [aria-label="Close"]');

  console.log('Parent area');
  await p.click('[aria-label="Settings"]'); await p.click('text=Grown-ups'); await p.waitForSelector('.sheet input[type=password]');
  ok(/Choose a parent password/.test(await p.innerText('.sheet')), 'first visit asks the parent to choose a password');
  await p.fill('.sheet input[type=password]', 'abc'); await p.click('text=Set password'); await p.waitForFunction(() => document.querySelector('.sheet .err')?.textContent.length > 0);
  await p.fill('.sheet input[type=password]', 'secret12'); await p.click('text=Set password'); await p.waitForSelector('.parent .tabs');
  for (const tab of ['Overview', 'Skill map', 'Insights & evidence', 'Plan', 'Materials & AI content', 'Settings & privacy']) { await p.click(`.parent .tabs >> text=${tab}`); await p.waitForTimeout(120); ok((await p.innerText('.parent')).length > 300, `dashboard tab renders: ${tab}`); await shot(`sa-10-${tab.split(' ')[0].toLowerCase()}`); }
  await p.click('.parent .tabs >> text=Insights'); ok(/Multiplication.*(resolved|in progress)/s.test(await p.innerText('.parent')), 'the investigation is reported with its log');
  await p.click('.parent .tabs >> text=Skill map'); await p.click('.parent details[open] tr:nth-child(4) >> text=Assign'); await p.waitForTimeout(200);
  await p.click('.parent .tabs >> text=Settings'); await p.fill('.parent input[type=text]', 'Tester'); await p.locator('.parent input[type=text]').blur(); await p.waitForTimeout(200);
  await p.click('text=Download all data'); await p.waitForSelector('textarea');
  const exp = JSON.parse(await p.inputValue('textarea'));
  ok(exp.learner.name === 'Tester' && exp.attempts.length === st.n && exp.assignments.length === 1, 'export shows all stored data as copyable text; rename and assignment were saved');
  await p.click('.modal:last-child .btn:text-is("Close")'); await p.click('text=Lock & close'); await p.waitForSelector('.adv');
  ok((await p.innerText('.bubble')).includes('Tester'), 'child view uses the new name');
  await p.click('[aria-label="Settings"]'); await p.click('text=Grown-ups'); await p.waitForSelector('.sheet input[type=password]');
  await p.fill('.sheet input[type=password]', 'wrong'); await p.click('text=Unlock'); await p.waitForFunction(() => /not correct/.test(document.querySelector('.sheet .err')?.textContent || ''));
  ok(true, 'parent area is locked again and refuses a wrong password'); await p.click('.sheet >> text=Cancel'); await p.evaluate(() => window.__gu.closeAllModals());

  console.log('With Claude available through the page runtime (stand-in)');
  // A stand-in for the page runtime: records what the page sends, so we can check nothing identifying leaves it.
  const ctx2 = await browser.newContext({ viewport: { width: 1180, height: 820 } });
  await ctx2.addInitScript(() => {
    window.__sent = [];
    const sample = async (input) => {
      window.__sent.push(String(input));
      if (/Return ONLY/.test(input) && /"items"/.test(input)) return { text: 'Here: {"items":[{"prompt":"Which one is a star?","correct":"the Sun","distractors":[{"text":"the Moon","mistake":"moon is a star"},{"text":"Mars","mistake":"planet_is_star"}],"hint":"It gives us daylight."},{"prompt":"","correct":"x","distractors":[],"hint":""}]}' };
      if (/Return ONLY/.test(input)) return { text: '{"title":"Day and night","scenes":[{"say":"Why does it get dark?","visual":"title","text":"Why dark?","a":0,"b":0,"seconds":4},{"say":"The Earth spins like a top.","visual":"text","text":"","a":0,"b":0,"seconds":6},{"say":"One spin takes 24 hours.","visual":"numberline","text":"","a":6,"b":4,"seconds":6}]}' };
      return { text: 'Great question, [learner]! Gravity pulls things toward the Earth.\nNEXT: video sci.forces' };
    };
    window.claude = { use: async (n) => (n === 'sample' ? sample : null) };
  });
  const p2 = await ctx2.newPage();
  p2.on('pageerror', (e) => errors.push(`pageerror(p2): ${e.message}`));
  await p2.goto(URL0); await p2.waitForSelector('.adv');
  await p2.click('[aria-label=language]'); await p2.waitForSelector('text=Explore everything');
  await p2.evaluate(() => { window.__sent = []; });
  await p2.click('nav >> text=Ask Vonk'); await p2.fill('.chatin input', 'My name is Gideon and my mail is t@x.co.za - why do things fall?'); await p2.click('.chatin button[type=submit]');
  await p2.waitForFunction(() => document.querySelectorAll('.msg.tutor').length >= 2 && !document.querySelector('.msg.tutor:last-of-type').textContent.startsWith('…'));
  const reply = await p2.innerText('.chatlog');
  const sent = await p2.evaluate(() => window.__sent.join('\n'));
  ok(/Great question, Gideon!/.test(reply) && /AI/.test(reply), 'Claude tutor reply is shown, labelled AI, with the name re-inserted locally');
  ok(sent.length > 500 && !/Gideon/.test(sent) && !/t@x\.co\.za/.test(sent) && /\[learner\]/.test(sent), 'the child\'s name and email never leave the page');
  ok(!/NEXT:/.test(reply), 'the routing line is not shown to the child');
  await p2.waitForSelector('.player canvas', { timeout: 5000 }); ok(true, 'tutor\'s suggestion opens the matching explainer video'); await p2.click('.player [aria-label="Close"]');
  await p2.click('nav >> text=Ask Vonk'); await p2.evaluate(() => { window.__sent = []; }); await p2.fill('.chatin input', 'someone hurts me'); await p2.click('.chatin button[type=submit]');
  await p2.waitForFunction(() => /grown-up you trust/.test(document.querySelector('.chatlog').textContent));
  ok(await p2.evaluate(() => window.__sent.length) === 0, 'a wellbeing message is answered locally and not sent to Claude');
  await p2.click('.sheet [aria-label="Close"]');
  await p2.click('[aria-label="Settings"]'); await p2.click('text=Grown-ups'); await p2.waitForSelector('.sheet input[type=password]'); await p2.fill('.sheet input[type=password]', 'secret12'); await p2.click('text=Set password'); await p2.waitForSelector('.parent .tabs');
  await p2.click('.parent .tabs >> text=Materials'); await p2.click('text=Write 5 questions'); await p2.waitForFunction(() => /Which one is a star\?/.test(document.querySelector('.parent').textContent), null, { timeout: 8000 });
  ok(/pending/.test(await p2.innerText('.parent')) && !/x \/ /.test(await p2.innerText('.parent')), 'AI-written questions are validated (bad one dropped) and wait for approval');
  await p2.click('text=Write an explainer video'); await p2.waitForFunction(() => /Day and night/.test(document.querySelector('.parent').textContent), null, { timeout: 8000 });
  await p2.click('.parent >> text=Preview'); await p2.waitForSelector('.player canvas'); await p2.waitForTimeout(500); await p2.screenshot({ path: join(SHOTS, 'sa-20-ai-video.png') });
  ok(true, 'AI-written storyboard is validated and can be previewed'); await p2.click('.player [aria-label="Close"]');
  await p2.locator('.parent >> text=Approve').first().click(); await p2.waitForTimeout(200);
  ok(await p2.evaluate(() => JSON.parse(localStorage.getItem('gu.local.v1')).aiContent.filter((c) => c.status === 'approved').length) === 1, 'approval is recorded');

  console.log('Phone layout');
  await p.setViewportSize({ width: 390, height: 800 }); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'no horizontal overflow at 390px'); await shot('sa-30-phone');
  ok(errors.length === 0, `no page errors or missing translations${errors.length ? `: ${errors.slice(0, 5).join(' | ')}` : ''}`);
} catch (e) { failures.push(`crashed: ${e.message.split('\n')[0]}`); console.error(e); await shot('sa-99-crash').catch(() => {}); if (errors.length) console.error('console:', errors.slice(0, 8)); }
await browser.close();
console.log(`\n${passed} passed, ${failures.length} failed${failures.length ? `:\n - ${failures.join('\n - ')}` : ''}\nscreenshots: ${SHOTS}`);
process.exit(failures.length ? 1 : 0);
