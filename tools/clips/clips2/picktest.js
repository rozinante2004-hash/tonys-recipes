const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const [name, w, h] of [['phone', 390, 900], ['desk', 1100, 700]]) { const p = await b.newPage({ viewport: { width: w, height: h } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://127.0.0.1:8171/test.html#clip16-he'); await p.waitForFunction(() => window.__clip || document.querySelector('#play')); await p.waitForTimeout(600);
    const out = []; for (const k of ['1a', '1c', '2a', '2d']) { await p.click(`[data-w="${k}"]`); await p.waitForTimeout(500); out.push(k + ':' + await p.evaluate(() => [...document.querySelectorAll('.words .on')].map(x => x.dataset.w).join())); }
    await p.click('[data-w="2d"]'); const off = await p.evaluate(() => document.querySelectorAll('.words .on').length); await p.screenshot({ path: `pick-${name}.png` });
    await p.click('#en'); await p.waitForTimeout(300); console.log(name, out.join(' '), 'stopped:', off === 0, 'hidden in English:', await p.evaluate(() => document.getElementById('pick').hidden), 'sideways:', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), errs.join('|') || 'no errors'); await p.close(); }
  await b.close(); })();
