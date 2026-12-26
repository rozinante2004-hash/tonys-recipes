// Clip 28: the screens (📅 Weekly Meal Plan).  node shots-meals.js <lang>
const K = require('./kit.js'); const lang = process.argv[2] || 'en', he = lang === 'he', T = (e, h) => he ? h : e;
(async () => { const k = await K.start({ lang, out: `28/${lang}/shots` }), { p } = k;
  // the first day of a week in January (Sunday in Hebrew, Monday in English), so the whole week is still ahead
  await p.evaluate(d => { window._mealNow = new Date(2027, 0, d, 10).getTime(); localStorage.removeItem('mkn_meals_hH'); localStorage.setItem('tonys_pantry', JSON.stringify([/^he/.test(_i18nLang) ? 'אורז' : 'rice', /^he/.test(_i18nLang) ? 'מלח' : 'salt'])); }, he ? 10 : 11);
  await k.menu('tools', '#mealItem');
  const put = list => p.evaluate(list => { const w = mealWeekDays(0), c = mealCandidates(), o = {}; list.forEach(([d, id, s, key], i) => { const x = typeof id === 'number' ? c.find(y => y.r.id === id) : null; o['mclip' + key] = x ? Object.assign(mealMake(w[d], x.r, { rid: x.rid }), s ? { s } : {}, { o: i }) : { d: w[d], n: id, e: '✏️', o: i }; }); mealApply(o); }, list);
  await p.evaluate(() => openMeals()); await k.snap('week0', 700); await k.box('add', '#mealBody .ml-add');
  await p.evaluate(() => mealPickOpen(mealToday())); await k.snap('pick0', 600); await k.box('row', '#mealPickList .rl-pick-item', T('Stuffed cabbage', 'גלילי כרוב'));
  await p.evaluate(t => { const i = _mealPickList.findIndex(c => c.name.indexOf(t) >= 0); mealPickTap(i); }, T('Stuffed cabbage', 'גלילי כרוב')); await k.snap('pick1');
  await p.evaluate(t => { document.getElementById('mealQ').value = t; mealPickDraw(); }, T('Green salad', 'סלט ירוק')); await k.snap('own'); await k.box('ownRow', '#mealPickList .ml-own');
  await p.evaluate(() => { mealPickOwn(); closeM('mealPickOverlay'); }); await k.snap('week1', 600); await k.box('plus', '#mealBody .ml-serv .ml-st:last-child'); await k.box('serv', '#mealBody .ml-serv');
  await p.evaluate(() => { const it = mealOn(mealToday()).find(x => x.r); mealStep(it.id, 1); }); await k.snap('week2');
  await p.evaluate(() => { closeMeals(); openView(800019); }); await k.snap('view', 900); await k.scrollTo('#viewOverlay button[onclick*="mealFromRecipe"]', 480); await k.snap('view', 300); await k.box('planBtn', '#viewOverlay button[onclick*="mealFromRecipe"]');
  await p.evaluate(() => { mealFromRecipe(800019); }); await k.snap('days', 1300); await k.box('day', '#askOverlay .ask-choice, #askOverlay button', T('Wednesday', 'רביעי'));
  await p.evaluate(t => { const b = [...document.querySelectorAll('#askOverlay button')].find(x => x.textContent.includes(t)); b.click(); }, T('Wednesday', 'רביעי')); await p.evaluate(() => { window.__keepToast = true; }); await k.snap('added', 700); await p.evaluate(() => { window.__keepToast = false; });
  await k.closeAll(); await put([[1, 800011, 0, 'c1'], [3, 800016, 8, 'd1'], [5, T('Leftovers', 'שאריות'), 0, 'f1']]);
  await p.evaluate(() => openMeals()); await k.snap('week3', 700);
  await put([[1, 800030, 6, 'b1']]); await k.snap('week4', 500); await k.box('hers', '#mealBody .ml-dish', T('ratatouille', 'רטטוי')); await k.box('shopBtn', '#mealShopBtn');
  await p.evaluate(() => { window.mealCombine = async () => null; mealShopOpen(); });   // the same words are added up on the device; no AI in a picture
  await k.snap('shop', 800); await k.box('beef', '#mealShopList .bring-ing-item', T('minced beef', 'בשר טחון'));
  await k.scrollTo('#mealShopList .ml-sub', 420); await k.snap('shop2', 500); await k.box('home', '#mealShopList .ml-sub + .bring-ing-item'); await k.box('bring', '#mealShopOverlay .pl-go'); await k.box('send', '#mealShopOverlay .ml-foot .pl-btn:not(.pl-go)');
  await p.evaluate(() => { mealShopShare(); }); await k.snap('share', 900);
  const e = await k.done(); console.log(lang, 'English left:', JSON.stringify(e)); process.exit(0); })().catch(e => { console.error(e); process.exit(1); });
