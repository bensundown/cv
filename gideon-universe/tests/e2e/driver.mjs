// Drives the game mechanics through the real UI (shared by the e2e, soak and standalone tests).
// It is state-aware: after a wrong answer the games keep the learner's work on screen, so the
// driver adjusts what is there, the way a child would, instead of assuming a blank activity.
export function makeDriver(p) {
  const item = () => p.evaluate(() => window.__gu.item);
  const explore = async (skillName) => { await p.click('nav button:first-child'); await p.click('text=Explore everything'); await p.click(`.sheet button:text-is("${skillName}")`); await p.waitForSelector('.prompt'); };
  const pressNumber = async (n) => { for (const d of String(n)) await p.click(`.keypad button:text-is("${d}")`); };
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  /** Answer the current item. wrong=true gives a deliberately wrong answer. */
  async function answer(wrong = false) {
    const it = await item();
    await p.evaluate(() => document.querySelectorAll('.feedback').forEach((f) => f.setAttribute('data-old', '1')));
    switch (it.type) {
      case 'choice': await p.locator('.choice').nth(wrong ? (it.answer + 1) % it.options.length : it.answer).click(); break;
      case 'number': await pressNumber(wrong ? it.answer + 1 : it.answer); await p.click('.numrow .btn.go'); break;
      case 'order': {
        if (await p.locator('.slotline .token').count()) await p.click('.work .btn.ghost'); // Clear
        const seq = wrong ? it.answer.slice().reverse() : it.answer;
        for (const tok of seq) await p.locator('.tray .token:not(.used)', { hasText: new RegExp(`^${esc(tok)}$`) }).first().click();
        await p.click('.work .btn.go'); break;
      }
      case 'exchange': {
        const digits = String(wrong ? it.target + 1 : it.target).padStart(it.places, '0').split('').map(Number);
        for (let i = 0; i < digits.length; i++) {
          const tank = p.locator('.tank').nth(i);
          let cur = Number(await tank.locator('.n').innerText());
          for (; cur > digits[i]; cur--) await tank.locator('.ctl button').nth(0).click();
          for (; cur < digits[i]; cur++) await tank.locator('.ctl button').nth(1).click();
        }
        await p.click('.row .btn.go'); break;
      }
      case 'array': {
        const idx = (it.rows - 1) * 8 + (it.cols - 1); const box = await p.locator('.arrgrid i').nth(idx).boundingBox();
        await p.mouse.move(box.x + 5, box.y + 5); await p.mouse.down(); await p.mouse.up();
        await pressNumber(it.rows * it.cols + (wrong ? 1 : 0)); await p.click('.numrow .btn.go'); break;
      }
      case 'clock': {
        const step = it.step === 30 ? 30 : 5, wantH = wrong ? (it.h % 12) + 1 : it.h;
        const cur = await p.evaluate(() => { const f = document.querySelector('[data-clock-h]'); return { h: Number(f.dataset.clockH), m: Number(f.dataset.clockM) }; });
        for (let k = 0; k < (wantH - cur.h + 12) % 12; k++) await p.click('[aria-label="hour forward"]');
        for (let k = 0; k < ((it.m - cur.m + 60) % 60) / step; k++) await p.click('[aria-label="minutes forward"]');
        await p.click('.clockctl .btn.go'); break;
      }
      case 'sort': {
        const want = (text) => { const bin = it.items.find((x) => x.t === text).bin; return wrong ? (bin === 'b' ? 'd' : 'b') : bin; };
        const word = async (loc) => (await loc.innerText()).trim().split(/\s+/).pop();
        while (await p.locator('.tray .crate').count()) { const crate = p.locator('.tray .crate').first(); const text = await word(crate); await crate.click(); await p.click(`[aria-label="bin ${want(text)}"] > b`); }
        for (const bin of ['b', 'd']) { // move anything that sits in the other bin
          for (let guard = 0; guard < 8; guard++) {
            const crates = p.locator(`[aria-label="bin ${bin}"] .crate`); let moved = false;
            for (let i = 0; i < await crates.count(); i++) { const text = await word(crates.nth(i)); if (want(text) !== bin) { await crates.nth(i).click(); await p.click(`[aria-label="bin ${want(text)}"] > b`); moved = true; break; } }
            if (!moved) break;
          }
        }
        await p.click('.row .btn.go'); break;
      }
      case 'program': {
        if (await p.locator('.prog .blk').count()) await p.click('.work .btn.ghost'); // Clear
        for (const b of wrong ? ['L'] : it.solution) {
          if (typeof b === 'string') await p.click(`.palette [aria-label="${b}"]`);
          else { await p.click('.palette .blk.rep'); for (let g = 0; g < 8 && !(await p.locator('.prog [aria-label="change repeat count"]').innerText()).includes(`${b.rep}×`); g++) await p.click('.prog [aria-label="change repeat count"]'); for (const d of b.body) await p.click(`.palette [aria-label="${d}"]`); await p.click('.prog [aria-label="close repeat"]'); }
        }
        await p.locator('.work .btn.go').click(); break;
      }
      default: throw new Error(`no driver for ${it.type}`);
    }
    await p.waitForSelector('.feedback:not([data-old])', { timeout: 9000 });
    if (it.type === 'program' && wrong) await p.waitForTimeout(1000); // the rover returns to the start after a failed run
    return it;
  }
  const nextItem = async () => { await p.click('.feedback .btn.go'); await p.waitForTimeout(80); };
  return { item, explore, pressNumber, answer, nextItem };
}
