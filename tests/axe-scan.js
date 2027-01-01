#!/usr/bin/env node
/**
 * Accessibility scan with axe-core (v36.65, audit block 6).
 *
 *     python3 -m http.server 8137 &
 *     node tests/axe-scan.js --port 8137
 *
 * The page, the recipe view with a real recipe in it, and EVERY dialog opened
 * in turn — because a dialog's controls only exist to a scanner while it is
 * open, and the audit found both of its findings (cards with buttons inside
 * them, an unlabelled field) in places a scan of the start page never sees.
 * Fails on anything axe rates serious or critical. Colour contrast is off
 * here: tests/contrast-scan.js does that, in both themes, more thoroughly.
 */
function loadPlaywright() {
  // Same resolution order as the other runners: CI installs playwright into the
  // workspace, this sandbox has it under /opt.
  for (const m of ['playwright', '/opt/node22/lib/node_modules/playwright']) {
    try { return require(m); } catch (e) { /* try the next one */ }
  }
  console.error('Could not require("playwright").');
  process.exit(2);
}
const { chromium } = loadPlaywright();
const fs = require('fs');
const path = require('path');

const argv = process.argv.slice(2);
const PORT = (() => { const i = argv.indexOf('--port'); return i > -1 ? argv[i + 1] : '8137'; })();
const axePath = require.resolve('axe-core/axe.min.js', { paths: [process.cwd(), path.join(__dirname, '..')] });
const axeSrc = fs.readFileSync(axePath, 'utf8');

(async () => {
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } })).newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message)));
  await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  const off = page.locator('text=Continue offline').first();
  if (await off.count()) { await off.click(); await page.waitForTimeout(500); }
  await page.addScriptTag({ content: axeSrc });

  const found = await page.evaluate(async () => {
    const out = [];
    const opts = { rules: { 'color-contrast': { enabled: false } } };
    const keep = (where, r) => r.violations
      .filter(v => v.impact === 'serious' || v.impact === 'critical')
      .forEach(v => out.push({ where, id: v.id, impact: v.impact, n: v.nodes.length,
                               target: v.nodes[0].target.join(' '), help: v.help }));
    const wait = ms => new Promise(r => setTimeout(r, ms));
    for (const mode of ['list', 'grid']) { setView(mode); await wait(200); keep('page (' + mode + ')', await axe.run(document, opts)); }
    if (recipes.length) {
      openView(recipes[0].id); await wait(300);
      keep('viewOverlay', await axe.run(document.getElementById('viewOverlay'), opts));
      closeM('viewOverlay');
    }
    const skip = { selfTestOverlay: 1, progOverlay: 1, i18nOverlay: 1, viewOverlay: 1 };
    const ids = Array.from(document.querySelectorAll('[id$="Overlay"]')).map(e => e.id).filter(id => !skip[id]);
    for (const id of ids) {
      const el = document.getElementById(id);
      el.classList.add('open'); await wait(80);
      keep(id, await axe.run(el, opts));
      el.classList.remove('open');
    }
    // v41.37 — windows made when they are opened: the weekly meal plan (a dish on a day), its picker and its shopping list, and the accessibility statement
    // (which promises what this scan looks for)
    const made = ['mealOverlay', 'mealPickOverlay', 'mealShopOverlay', 'aboutOverlay', 'legalDocOverlay', 'mealHistOverlay', 'shopOverlay', 'shopChangeOverlay', 'shopOrderOverlay', 'shopIconOverlay', 'shopPickOverlay', 'shopLookOverlay', 'shopListsOverlay', 'shopListOverlay', 'cowOverlay', 'slowOverlay', 'slowOneOverlay', 'slowEditOverlay', 'fireOverlay', 'fireOneOverlay', 'fireEditOverlay', 'shopOwnOverlay', 'spiceOverlay', 'spiceOneOverlay', 'whyOverlay', 'whyEditOverlay', 'fishOverlay', 'fishOneOverlay', 'fishFreshOverlay', 'eggOverlay'];
    openMeals(); const t = mealToday(), r = recipes.find(x => !isCollection(x) && (x.ingredients || []).length);
    mealApply(Object.assign({ mscan01: { d: t, n: 'A line without a recipe', o: 1 } }, r ? { mscan02: mealMake(t, r) } : {})); await wait(150);
    keep(made[0], await axe.run(document.getElementById(made[0]), opts));
    mealPickOpen(t); await wait(150); keep(made[1], await axe.run(document.getElementById(made[1]), opts)); closeM(made[1]);
    mealShopOpen(); await wait(150); keep(made[2], await axe.run(document.getElementById(made[2]), opts)); closeM(made[2]);
    mealApply(Object.assign({ hscan03: { d: t, n: 'A line of a cleared list', o: 1, c: Date.now() } }, r ? { hscan04: Object.assign(mealMake(t, r), { c: Date.now() }) } : {})); mealHistOpen(); await wait(150);
    keep(made[5], await axe.run(document.getElementById(made[5]), opts)); closeMeals(); mealApply({ hscan03: null, hscan04: null }); mealApply({ mscan01: null, mscan02: null });
    // v41.42 — the shopping list and its windows
    openShop(); shopAddMany([{ n: 'Milk', a: '2 l' }, { n: 'Bread', a: '' }, { n: 'Eggs', a: '12' }].concat(['Plates', 'Duvets', 'Microwave', 'Hammer', 'Chairs', 'Flower pots', 'Socks', 'Pens', 'Balloons'].map(n => ({ n, a: '2' })))); await wait(500); keep(made[6], await axe.run(document.getElementById(made[6]), opts)); shopTap(shopIdOf('Milk')); await wait(650); shopShow('past'); await wait(120); keep(made[6] + ' (history)', await axe.run(document.getElementById(made[6]), opts));
    shopChange(shopIdOf('Eggs')); document.querySelector('#shopChangeOverlay .sh-fold').open = true; await wait(120); keep(made[7], await axe.run(document.getElementById(made[7]), opts)); shopLook(); await wait(120); keep(made[11], await axe.run(document.getElementById(made[11]), opts)); closeM(made[11]); closeM(made[7]); await wait(300); shopOwnEdit('', shopIdOf('Eggs')); document.getElementById('shopON').value = 'Cheese counter'; shopOwnName(); await wait(120); keep(made[21], await axe.run(document.getElementById(made[21]), opts)); shopOwnSave(); shopOrder(); await wait(120); keep(made[8], await axe.run(document.getElementById(made[8]), opts)); closeM(made[8]);
    { const was = [_shopMain, _shopHid]; _shopMain=_shopHid='k'.repeat(40);_shopLists={laaaa1:{n:'Hardware store',s:1,e:'\u{1F528}',k:'m'.repeat(40),o:1,c:0},laaaa2:{n:'IKEA',e:'\u{1FA91}',k:'n'.repeat(40),o:2,c:1}}; shopRender(); keep(made[6] + ' (several lists)', await axe.run(document.getElementById(made[6]), opts)); shopListsOpen(); await wait(120); keep(made[12], await axe.run(document.getElementById(made[12]), opts)); shopListEdit('laaaa1'); await wait(120); keep(made[13], await axe.run(document.getElementById(made[13]), opts)); closeM(made[13]); closeM(made[12]); [_shopMain, _shopHid] = was; _shopLists = {}; shopRender(); }   // v41.56
    shopIcon(); await wait(120); keep(made[9], await axe.run(document.getElementById(made[9]), opts)); closeM(made[9]); if (r) { shopFromRecipe(r.id); await wait(120); keep(made[10], await axe.run(document.getElementById(made[10]), opts)); } closeShop(); localStorage.removeItem('mkn_shop_device'); localStorage.removeItem('mkn_shop_lists_device'); _shopOwn = {};
    // v41.67 — 🐄 the butcher's cow (all of it, and one cut), and 🏺 the slow projects: the shelf, one project with its diary, the form
    await openFire(); await wait(250); keep(made[18], await axe.run(document.getElementById(made[18]), opts)); for (const f of ['fire', 'burn', 'salty']) { fireTest.answer(f); await wait(120); keep(made[19] + ' (' + f + ')', await axe.run(document.getElementById(made[19]), opts)); closeM(made[19]); }
    fireAdd(); document.getElementById('fbN').value = 'Flat rolls'; document.getElementById('fbS').value = 'Toast them.'; fireDep('new'); document.getElementById('fbT').value = 'Our own'; firePics(); await wait(120); keep(made[20], await axe.run(document.getElementById(made[20]), opts)); { const a = fireSave(); await wait(120); keep(made[18] + ' (own advice)', await axe.run(document.getElementById(made[18]), opts)); fireTest.answer(a); await wait(120); keep(made[19] + ' (own advice)', await axe.run(document.getElementById(made[19]), opts)); closeM(made[19]); } closeM(made[18]); fireTest.OWN.reset(); localStorage.removeItem('mkn_fire_device');   // v41.72
    // v41.75 — 🧂 the spice merchant (the stall, a jar with a spice missing) and 🦉 the wise owl (the fridge door with a note open; a recipe with its small sack and an answer)
    await openSpice(); await wait(200); keep(made[22], await axe.run(document.getElementById(made[22]), opts)); spicePick('baharat'); spiceOut('cumin'); await wait(150); keep(made[23], await axe.run(document.getElementById(made[23]), opts)); closeM(made[23]); closeM(made[22]);
    // v41.82 — 🐟 the stall, a search that finds nothing, one fish with the note about the cold, Is it fresh?; 🥚 the egg: choosing, boiling, ready
    await openFish(); await wait(200); keep(made[26], await axe.run(document.getElementById(made[26]), opts)); document.getElementById('fiQ').value = 'zzz'; fishDraw(); await wait(80); keep(made[26] + ' (no such fish)', await axe.run(document.getElementById(made[26]), opts)); fishPick('mackerel'); await wait(150); keep(made[27], await axe.run(document.getElementById(made[27]), opts)); fishFresh(); await wait(150); keep(made[28], await axe.run(document.getElementById(made[28]), opts)); closeM(made[28]); closeM(made[27]); closeM(made[26]);
    await openEgg(); await wait(200); keep(made[29], await axe.run(document.getElementById(made[29]), opts)); eggGo(); await wait(150); keep(made[29] + ' (boiling)', await axe.run(document.getElementById(made[29]), opts)); eggTest.state().r.e = Date.now() - 5; eggTest.check(); await wait(150); keep(made[29] + ' (ready)', await axe.run(document.getElementById(made[29]), opts)); eggAgain(); closeM(made[29]); localStorage.removeItem('mkn_egg');
    await openWhy({ id: 'rest' }); await wait(200); keep(made[24], await axe.run(document.getElementById(made[24]), opts));
    whyAdd(); document.getElementById('wyN').value = 'Why do we warm the plates?'; document.getElementById('wyS').value = 'A cold plate cools the food.'; whyDep('new'); document.getElementById('wyT').value = 'At the table'; await wait(120); keep(made[25], await axe.run(document.getElementById(made[25]), opts)); whySave(); await wait(200); keep(made[24] + ' (own question)', await axe.run(document.getElementById(made[24]), opts)); closeM(made[24]); whyTest.own.reset(); localStorage.removeItem('mkn_why_own_device');   // v41.76
    { recipes.push(normalizeRecipe({ id: 991175, uid: 'axe-why', name: 'Scan stew', category: 'Dinner', emoji: '\u{1F372}', ingredients: [{ a: '2 tsp', n: 'baharat' }, { a: '1 kg', n: 'beef' }], steps: ['Pat the meat dry and brown it in batches.', 'Let the meat rest for 10 minutes before slicing.'], updatedAt: Date.now() }));
      openView(991175); for (let i = 0; i < 40 && !document.querySelector('#viewOverlay .wy-ask'); i++) await wait(100);
      document.querySelector('#viewOverlay .wy-ask').click(); await wait(200); keep('viewOverlay (the owl, a sack)', await axe.run(document.getElementById('viewOverlay'), opts)); closeM('viewOverlay'); recipes = recipes.filter(x => x.id !== 991175); }
    await openCow(); await wait(150); keep(made[14], await axe.run(document.getElementById(made[14]), opts)); cowPick('5'); await wait(150); keep(made[14] + ' (a cut)', await axe.run(document.getElementById(made[14]), opts)); closeM(made[14]);
    await loadKitchenTools(); slowTest.load(); slowTest.apply({ pscan0001: { n: 'Biltong', k: 'dry', b: mealPlus(t, -3), l: 7, g: 1000, o: 40, at: 1 }, sscan0001: { p: 'pscan0001', t: 'Weigh it', d: 2, v: 1, z: '', o: 0 }, escan0001: { p: 'pscan0001', y: 'n', d: t, t: 'Smells good', o: 1 }, escan0002: { p: 'pscan0001', y: 'w', d: t, g: 800, o: 2 }, pscan0002: { n: 'Gravlax', k: 'cure', b: mealPlus(t, -9), l: 3, z: mealPlus(t, -6), at: 2 } });
    await openSlow(); await wait(150); keep(made[15], await axe.run(document.getElementById(made[15]), opts)); slowOne('pscan0001'); await wait(150); keep(made[16], await axe.run(document.getElementById(made[16]), opts)); closeM(made[16]); slowMake(); slowKind('dry'); await wait(150); keep(made[17], await axe.run(document.getElementById(made[17]), opts)); closeM(made[17]); closeM(made[15]); localStorage.removeItem('mkn_slow_device');
    openAbout(); await wait(150); keep(made[3], await axe.run(document.getElementById(made[3]), opts)); document.getElementById(made[3]).remove();
    openLegalDoc('accessibility'); await wait(600); keep(made[4], await axe.run(document.getElementById(made[4]), opts)); document.getElementById(made[4]).remove();
    return { out, dialogs: ids.length + made.length };
  });

  console.log(`scanned the page, the recipe view and ${found.dialogs} dialogs`);
  if (found.out.length) {
    console.log('\nSERIOUS / CRITICAL');
    found.out.forEach(f => console.log(`  ✗ ${f.impact} ${f.id} ×${f.n} in ${f.where} — ${f.help}\n      e.g. ${f.target}`));
  } else console.log('no serious or critical accessibility violations');
  if (errors.length) { console.log('\nUncaught page errors:'); errors.slice(0, 5).forEach(e => console.log('  ' + e)); }
  await browser.close();
  process.exit(found.out.length || errors.length ? 1 : 0);
})();
