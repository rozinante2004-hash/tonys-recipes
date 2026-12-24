// Clips 13–16: the screens.  node shots-ideas.js <lang> [clip…]
const K = require('./kit.js'); const [lang, ...only] = process.argv.slice(2); const he = lang === 'he'; const T = (e, h) => he ? h : e;
const want = n => !only.length || only.includes(String(n));
const IDEAS = he ? [
  { name: 'תבשיל עוף בלימון ושום', cuisine: 'ים־תיכוני', category: 'Dinner', difficulty: 'Easy', prep: '40 דק׳', servings: '4', why: 'משתמש בעוף, בלימון ובשום שיש לכם', ingredients: [{ a: '1 ק״ג', n: 'עוף' }, { a: '2', n: 'לימון' }, { a: '6 שיני', n: 'שום' }, { a: '3', n: 'תפוחי אדמה' }], steps: ['צורבים את העוף במחבת חמה עד שהוא מזהיב.', 'מוסיפים את השום, הלימון ותפוחי האדמה, ואופים 30 דקות ב־200 מעלות.'] },
  { name: 'עוף צלוי עם אורז ולימון', cuisine: 'יווני', category: 'Dinner', difficulty: 'Easy', prep: '55 דק׳', servings: '4', why: 'סיר אחד', ingredients: [{ a: '', n: 'עוף' }, { a: '', n: 'אורז' }, { a: '', n: 'לימון' }], steps: ['אופים.'] },
  { name: 'מרק עוף עם לימון', cuisine: 'יווני', category: 'Soup', difficulty: 'Easy', prep: '45 דק׳', servings: '6', why: 'חם וקל', ingredients: [{ a: '', n: 'עוף' }, { a: '', n: 'לימון' }], steps: ['מבשלים.'] }]
 : [{ name: 'Lemon and garlic chicken', cuisine: 'Mediterranean', category: 'Dinner', difficulty: 'Easy', prep: '40 min', servings: '4', why: 'Uses the chicken, lemon and garlic you have', ingredients: [{ a: '1 kg', n: 'chicken' }, { a: '2', n: 'lemons' }, { a: '6 cloves', n: 'garlic' }, { a: '3', n: 'potatoes' }], steps: ['Brown the chicken in a hot pan until golden.', 'Add the garlic, lemon and potatoes, and bake for 30 minutes at 200 °C.'] },
  { name: 'Baked chicken with lemon rice', cuisine: 'Greek', category: 'Dinner', difficulty: 'Easy', prep: '55 min', servings: '4', why: 'One pot', ingredients: [{ a: '', n: 'chicken' }, { a: '', n: 'rice' }, { a: '', n: 'lemon' }], steps: ['Bake.'] },
  { name: 'Lemony chicken soup', cuisine: 'Greek', category: 'Soup', difficulty: 'Easy', prep: '45 min', servings: '6', why: 'Warm and light', ingredients: [{ a: '', n: 'chicken' }, { a: '', n: 'lemon' }], steps: ['Simmer.'] }];
const SUG = he ? [
  { name: 'פסטה עם עגבניות צלויות', cuisine: 'איטלקי', category: 'Dinner', difficulty: 'Easy', prep: '35 דק׳', servings: '4', why: 'צמחוני, עם העגבניות שביקשתם', ingredients: [{ a: '400 גרם', n: 'פסטה' }, { a: '600 גרם', n: 'עגבניות שרי' }, { a: '4 שיני', n: 'שום' }, { a: '', n: 'בזיליקום' }], steps: ['צולים את העגבניות עם השום 25 דקות.', 'מערבבים עם הפסטה והבזיליקום ומגישים.'] },
  { name: 'ריזוטו עגבניות', cuisine: 'איטלקי', category: 'Dinner', difficulty: 'Medium', prep: '45 דק׳', servings: '4', why: 'קרמי, בלי בשר', ingredients: [{ a: '', n: 'אורז' }, { a: '', n: 'עגבניות' }], steps: ['מבשלים.'] }]
 : [{ name: 'Roasted tomato pasta', cuisine: 'Italian', category: 'Dinner', difficulty: 'Easy', prep: '35 min', servings: '4', why: 'Vegetarian, with the tomatoes you asked for', ingredients: [{ a: '400 g', n: 'pasta' }, { a: '600 g', n: 'cherry tomatoes' }, { a: '4 cloves', n: 'garlic' }, { a: '', n: 'basil' }], steps: ['Roast the tomatoes with the garlic for 25 minutes.', 'Toss with the pasta and the basil, and serve.'] },
  { name: 'Tomato risotto', cuisine: 'Italian', category: 'Dinner', difficulty: 'Medium', prep: '45 min', servings: '4', why: 'Creamy, no meat', ingredients: [{ a: '', n: 'rice' }, { a: '', n: 'tomatoes' }], steps: ['Simmer.'] }];
(async () => {
  const all = {};
  if (want(13)) { const k = await K.start({ lang, out: `13/${lang}/shots` }), { p } = k;
    await k.menu('ideas', 'button[onclick*="openExploreModal"]');
    await p.evaluate(() => { openExploreModal(); }); await k.snap('win'); await k.box('diet', '#dietTrigger'); await k.box('ings', '#tagWrap');
    await p.evaluate(() => { toggleDietDD(); }); await k.snap('dietOpen'); await k.box('dietOne', '#dietDD .diet-check-item:nth-child(8)');
    await p.evaluate(() => { const c = document.querySelector('#dietDD input[value="Gluten-Free"]'); c.checked = true; syncDiets(); toggleDietDD(); }); await k.snap('dietDone');
    const add = T(['chicken', 'lemon', 'garlic'], ['עוף', 'לימון', 'שום']);
    for (let i = 0; i < 3; i++) { await p.evaluate(t => addIngTag(t), add[i]); await k.snap('ing' + (i + 1)); }
    await k.box('ings3', '#tagWrap'); await k.box('find', '#exploreOverlay .btn-submit');
    await p.evaluate(() => { document.getElementById('exploreResult').innerHTML = spinner('Finding meal ideas\u2026'); }); await k.scrollTo('#exploreOverlay .btn-submit', 330); await k.snap('busy');
    await p.evaluate(s => renderSuggestions(s, 'exploreResult'), IDEAS); await k.scrollTo('#sugcard-exploreResult-0', 130); await k.snap('res'); await k.box('card', '#sugcard-exploreResult-0'); await k.box('addBtn', '#sugadd-exploreResult-0');
    await p.evaluate(() => { const t = window.toast; window.toast = () => {}; addSuggestion(0, 'exploreResult'); window.toast = t; }); await k.snap('added');
    await p.evaluate(() => { document.getElementById('exploreOverlay').classList.remove('open'); openView(recipes[0].id); }); await k.snap('open', 1000);
    all[13] = await k.done(); }
  if (want(14)) { const k = await K.start({ lang, out: `14/${lang}/shots` }), { p } = k;
    await k.menu('ideas', 'button[onclick*="openSuggestModal"]');
    await p.evaluate(() => openSuggestModal()); await k.snap('win');
    const chip = async (g, i, n) => { await p.evaluate(([g, i]) => { document.querySelectorAll('#' + g + '-chips .sel-chip')[i].click(); }, [g, i]); await k.snap(n); };
    const at = async (g, i, n) => { await p.evaluate(([g, i]) => { document.querySelectorAll('#' + g + '-chips .sel-chip')[i].setAttribute('data-at', '1'); }, [g, i]); await k.box(n, `#${g}-chips [data-at]`); };
    await at('sug-diet', 4, 'dietChip'); await chip('sug-diet', 4, 'c1'); await at('sug-meal', 3, 'mealChip'); await chip('sug-meal', 3, 'c2');
    await k.scrollTo('#sug-cuisine-chips', 180); await k.snap('c3'); await at('sug-cuisine', 1, 'cuiChip'); await chip('sug-cuisine', 1, 'c4');
    await p.evaluate(t => { document.getElementById('sug-keywords').value = t; }, T('tomatoes', 'עגבניות')); await k.snap('c5'); await k.box('kw', '#sug-keywords'); await k.box('count', '#sug-count-row'); await k.box('go', '#suggestOverlay .btn-submit');
    if (!k.rects.go || k.rects.go[1] > 780) { await k.scrollTo('#sug-keywords', 330); await k.snap('c5'); await k.box('kw', '#sug-keywords'); await k.box('count', '#sug-count-row'); await k.box('go', '#suggestOverlay .btn-submit'); }
    await p.evaluate(() => { document.getElementById('suggestResult').innerHTML = spinner('Analysing your collection\u2026'); }); await k.scrollTo('#suggestOverlay .btn-submit', 330); await k.snap('busy');
    await p.evaluate(s => renderSuggestions(s, 'suggestResult'), SUG); await k.scrollTo('#sugcard-suggestResult-0', 130); await k.snap('res'); await k.box('card', '#sugcard-suggestResult-0'); await k.box('addBtn', '#sugadd-suggestResult-0');
    await p.evaluate(() => { const t = window.toast; window.toast = () => {}; addSuggestion(0, 'suggestResult'); window.toast = t; }); await k.snap('added');
    await p.evaluate(() => { document.getElementById('suggestOverlay').classList.remove('open'); openView(recipes[0].id); }); await k.snap('open', 1000);
    all[14] = await k.done(); }
  if (want(15)) { const k = await K.start({ lang, out: `15/${lang}/shots` }), { p } = k;
    await p.evaluate(() => setPantry([])); await k.menu('ideas', 'button[onclick*="openWhatCanIMake"]');
    await p.evaluate(() => openWhatCanIMake()); await k.snap('empty'); await k.box('setup', '#wcimBody .ai-fail-btn');
    await p.evaluate(() => { document.querySelector('#wcimBody .ai-fail-btn').click(); }); await k.snap('pan0'); await k.box('box', '#pantryInput');
    const P = T(['salt', 'rice', 'olive oil', 'bell peppers', 'aubergines', 'courgettes', 'small cucumbers'], ['מלח', 'אורז', 'שמן זית', 'פלפלים', 'חצילים', 'קישואים', 'מלפפונים קטנים']);
    await p.evaluate(t => { document.getElementById('pantryInput').value = t; }, P.slice(0, 3).join('\n')); await k.snap('pan1');
    await p.evaluate(t => { document.getElementById('pantryInput').value = t; }, P.join('\n')); await k.snap('pan2'); await k.box('save', '#pantryOverlay button[onclick*="savePantry"]');
    await p.evaluate(l => { const t = window.toast; window.toast = () => {}; savePantry(); window.toast = t; }, P); await k.snap('list'); await k.box('row1', '#wcimBody .wcim-row:nth-of-type(2)'); await k.box('have', '#wcimBody .wcim-tag.have'); await k.box('need', '#wcimBody .wcim-tag:not(.have)');
    await p.evaluate(() => { const r = document.querySelector('#wcimBody .wcim-row'); r.click(); }); await k.snap('open', 900);
    all[15] = await k.done(); }
  if (want(16)) { const k = await K.start({ lang, out: `16/${lang}/shots` }), { p } = k;
    await k.menu('tools', '#planItem');
    await p.evaluate(() => { try { localStorage.removeItem('mkn_planner'); localStorage.removeItem('mkn_planner_run'); } catch (e) {} _plan = planClean(null); });
    await p.evaluate(() => openPlanner()); await k.snap('res'); await k.box('resRows', '#planResRows'); await k.box('resSave', '#planResOverlay .pl-go');
    await p.evaluate(() => { document.getElementById('planResOverlay').remove(); _plan.res = planResClean({ n: { stove: 4, oven: 1, microwave: 1 }, custom: [], asked: true, no: [] }); planRender(); }); await k.snap('empty'); await k.box('add', '#planBody .pl-add');
    await p.evaluate(() => planAddMenu()); await k.snap('addMenu'); await k.box('fromList', '#planAddBody .pl-choice');
    await p.evaluate(() => { const t = window.toast; window.toast = () => {}; planPickStart(); window.toast = t; }); await k.snap('pick0', 900);
    const ids = [800031, 800016, 800011]; const cards = [];
    for (let i = 0; i < 3; i++) { await p.evaluate(id => { selectedIds.add(id); renderGrid(); planSelCountText(); }, ids[i]); await k.snap('pick' + (i + 1), 600); }
    for (let i = 0; i < 3; i++) await k.box('card' + (i + 1), '.recipe-card, .card', K.HH[lang].find(r => r[7] === ids[i])[0]);
    await k.box('addPlan', '#planPickAdd');
    const N = K.HH[lang], nm = id => N.find(r => r[7] === id)[0];
    const B = { 800031: [['w', 25, T('Stuff and roll the leaves', 'ממלאים ומגלגלים'), ''], ['q', 65, T('Simmer', 'בישול על אש קטנה'), 'stove']], 800016: [['w', 15, T('Season and sear', 'תיבול וצריבה'), 'stove'], ['q', 75, T('Roast', 'צלייה בתנור'), 'oven'], ['w', 10, T('Slice', 'פריסה'), '']], 800011: [['w', 15, T('Pack the jar', 'ממלאים את הצנצנת'), '']] };
    await p.evaluate(({ ids, B, names }) => { if (selectMode) { _planPicking = false; cancelSelectMode(); }
      window.planRead = async () => {}; window.planReadMissing = () => {};
      _plan.items = ids.map((id, i) => { const r = recipes.find(x => x.id === id); return { id: 'p' + i, kind: 'recipe', name: names[i], rid: planRidOf(r), key: planKey(r), from: '', blocks: [], guess: false, pin: false, done: false }; });
      _plan.at = Date.now(); try { localStorage.setItem('mkn_planner', JSON.stringify(planOut())); } catch (e) {} }, { ids, B, names: ids.map(nm) });
    await p.evaluate(() => openPlanner()); await k.snap('read0'); await k.box('add2', '#planBody .pl-add');
    // a dish of one's own, not from the list: its name and its time
    await p.evaluate(() => planAddMenu()); await k.snap('addMenu2'); await k.box('byHand', '#planAddBody .pl-choice:nth-child(2)');
    await p.evaluate(() => planManualForm()); await k.snap('man0'); await k.box('manName', '#planManName'); await k.box('manTime', '#planManTime'); await k.box('manAdd', '#planAddBody .pl-go');
    await p.evaluate(t => { document.getElementById('planManName').value = t; }, T('Green salad', 'סלט ירוק')); await k.snap('man1');
    await p.evaluate(() => { document.getElementById('planManTime').value = '15'; }); await k.snap('man2');
    await p.evaluate(async () => { await planManualAdd(); }); await k.snap('read1');
    await p.evaluate(({ B, ids }) => { ids.forEach((id, i) => { _plan.items[i].blocks = planBlocks(B[id].map(b => ({ k: b[0], m: b[1], s: b[2], r: b[3] }))); }); _plan.res = planResClean({ n: { stove: 4, oven: 1, microwave: 1 }, custom: [], asked: true, no: [] }); planRender(); }, { B, ids }); await k.snap('plan1');
    await k.box('rows', '#planBody .pl-rows'); await k.box('bar1', '#planBody .pl-row .pl-bar'); await k.box('total1', '#planBody .pl-total'); await k.box('propose', '#planBody .pl-acts .pl-go');
    await p.evaluate(async () => { await planPropose(); }); await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); }); await k.snap('plan2', 700); await k.box('total2', '#planBody .pl-total'); await k.box('rows2', '#planBody .pl-rows'); await k.box('run', '#planBody .pl-runbtn');
    await p.evaluate(() => { planRunOpen(); planRunStartSet('18:00'); document.getElementById('planRunStart').value = '18:00'; }); await k.snap('run1'); await k.box('runBody', '#planRunBody');
    await p.evaluate(() => { const c = document.querySelector('#planRunBody input[type=checkbox]'); c.checked = true; planRunTick(c); }); await k.snap('run2');
    all[16] = await k.done(); }
  console.log(lang, 'English left:', JSON.stringify(all, null, 1));
})().catch(e => { console.error(lang, e); process.exit(1); });
