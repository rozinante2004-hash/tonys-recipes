const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });
  for (const [name, vp, touch] of [['desk', { width: 1200, height: 900 }, false], ['phone', { width: 390, height: 844 }, true]]) {
    const c = await b.newContext({ viewport: vp, hasTouch: touch, isMobile: touch }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/fonts|ERR_/.test(m.text()) && errs.push(m.text()));
    await p.goto('http://127.0.0.1:8171/test.html'); await p.waitForFunction(() => document.getElementById('go')); await p.waitForTimeout(1500);
    await p.screenshot({ path: `page-${name}.jpg`, type: 'jpeg', quality: 75 });
    await p.click('#go'); await p.waitForTimeout(4500); const a = await p.evaluate(() => [document.getElementById('time').textContent, document.getElementById('msg').textContent, document.getElementById('cap').textContent]);
    await p.click('#he'); await p.waitForFunction(() => document.getElementById('stage').lang === 'he' && document.getElementById('go')); await p.click('[data-n="17"]'); await p.waitForFunction(() => /^#clip17-he/.test(location.hash) && document.getElementById('go')); await p.waitForTimeout(700); await p.click('#play'); await p.waitForTimeout(3500);
    const h = await p.evaluate(() => [document.getElementById('time').textContent, document.getElementById('msg').textContent, document.getElementById('cap').textContent, document.documentElement.scrollWidth - innerWidth]);
    await p.click('#said li:nth-child(5) button'); await p.waitForTimeout(1800); const j = await p.evaluate(() => [document.getElementById('time').textContent, document.getElementById('cap').textContent]); await p.screenshot({ path: `page-${name}-he.jpg`, type: 'jpeg', quality: 75, fullPage: touch });
    await p.click('#next'); await p.waitForFunction(() => /^#clip18-he/.test(location.hash)); console.log(name, JSON.stringify([a, h, j]), errs.length ? errs : 'no errors'); await c.close(); }
  await b.close(); })();
