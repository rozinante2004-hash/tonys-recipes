// Clips 29 and 30: the screens (🛒 Shopping list, and its icon on the Home Screen).  node shots-shop.js <lang>
const K = require('./kit.js'); const lang = process.argv[2] || 'en', he = lang === 'he', T = (e, h) => he ? h : e;
const SET = pantry => { Object.keys(localStorage).filter(x => /^mkn_shop/.test(x)).forEach(x => localStorage.removeItem(x)); window.shopDb = () => null; window.planCloud = () => false; window.shopSound = () => {}; localStorage.setItem('tonys_pantry', JSON.stringify(pantry)); };
const PANTRY = T(['salt', 'olive oil', 'rice', 'black pepper'], ['מלח', 'שמן זית', 'אורז', 'פלפל שחור']), FIRST = T('Milk, 2 kg flour, eggs, tomatoes', 'חלב, 2 ק״ג קמח, ביצים, עגבניות');
async function list() { const k = await K.start({ lang, out: `29/${lang}/shots` }), { p } = k; await k.kitchen(); await p.evaluate(SET, PANTRY);
  const snap = async (n, w) => { await p.evaluate(() => { const b = document.getElementById('shopBar'); if (b) b.hidden = true; try { _shopNew = {}; } catch (e) {} document.querySelectorAll('.sh-new').forEach(x => x.classList.remove('sh-new')); }); await k.snap(n, w); };
  const tile = n => p.evaluate(n => shopIdOf(n), n), milk = T('Milk', 'חלב'), egg = T('Eggs', 'ביצים');
  // last week's shopping, in 🕘 History
  await p.evaluate(t => { openShop(); shopAddMany(t.map(n => ({ n }))); t.forEach((n, i) => { _shop[shopIdOf(n)].t = Date.now() - (5 + (i > 3 ? 3 : 0)) * 864e5 - i * 1000; }); shopKeep(); closeShop(); }, T(['Butter', 'Apples', 'Coffee', 'Rice', 'Yogurt', 'Onions'], ['חמאה', 'תפוחים', 'קפה', 'אורז', 'יוגורט', 'בצל']));
  await k.snap('grid0'); await k.box('cart', '#hdrShopBtn');
  await p.evaluate(() => openShop()); await snap('empty', 700); await k.box('q', '#shopQ'); await k.box('plus', '#shopOverlay .sh-plus');
  await p.evaluate(t => { document.getElementById('shopQ').value = t; }, FIRST); await snap('typed', 300); await p.evaluate(() => shopAdd()); await snap('list1', 900); await k.box('dep', '#shopBody .sh-dep[data-dep="dairy"]'); await k.box('milk', '#shopBody .sh-tile', milk); await k.box('pics', '#shopBody .sh-dep[data-dep="dairy"] .sh-grid');
  // 📝 the details of the milk
  await p.evaluate(id => shopChange(id), await tile(milk)); await snap('det0', 700); await k.box('many', '#shopChangeOverlay .sh-count'); await k.box('kind', '#shopCY'); await k.box('note', '#shopCM'); await k.box('save', '#shopChangeOverlay .pl-go');
  await p.evaluate(() => { shopDetStep(1); shopDetStep(1); }); await snap('det1', 300); await p.evaluate(t => { document.getElementById('shopCY').value = t; shopDetDraw(); }, '3%'); await snap('det2', 300); await k.box('kind', '#shopCY'); await p.evaluate(t => { document.getElementById('shopCM').value = t; shopDetDraw(); }, T('the one with the blue cap', 'עם הפקק הכחול')); await snap('det3', 300); await k.box('note', '#shopCM'); await k.box('save', '#shopChangeOverlay .pl-go');
  await p.evaluate(() => shopChangeSave()); await snap('list2', 700); await k.box('milk2', '#shopBody .sh-tile', milk);
  // somebody at home adds two things; in the store the milk is tapped
  await p.evaluate(t => shopAddMany(t.map(n => ({ n }))), T(['Bread', 'Bananas'], ['לחם', 'בננות'])); await snap('list3', 700); await k.box('bread', '#shopBody .sh-tile', T('Bread', 'לחם')); await k.box('red', '#shopBody .sh-tile', T('Bananas', 'בננות')); await k.scrollTo('#shopBody .sh-dep[data-dep="dairy"]', 300); await k.box('milk3', '#shopBody .sh-tile', milk);
  await snap('list3b', 200); await k.box('milk3', '#shopBody .sh-tile', milk); await k.box('count', '#shopOverlay .sh-foot button, #shopOverlay .sh-tabs button');
  await p.evaluate(id => { const b = document.querySelector('.sh-tile[data-id="' + id + '"]'); b.classList.add('sh-down'); }, await tile(milk)); await snap('press', 60);
  await p.evaluate(id => { _shopNoTap = 0; shopTap(id); }, await tile(milk)); await p.waitForTimeout(2600); await snap('list4', 300); await k.box('undo', '#shopUndo');
  await p.evaluate(() => shopUndo()); await snap('list5', 700);
  await p.evaluate(async ids => { for (const id of ids) { _shopNoTap = 0; shopTap(id); } }, [await tile(egg)]); await p.waitForTimeout(2600); await snap('list6', 200); await k.box('hist', '#shopOverlay button[onclick*="shopShow(\'past\')"]');
  await p.evaluate(() => shopShow('past')); await snap('past', 600); await k.box('old', '#shopBody .sh-tile', T('Butter', 'חמאה')); await p.evaluate(id => { _shopNoTap = 0; shopTap(id); }, await tile(T('Butter', 'חמאה'))); await p.waitForTimeout(2600); await snap('past2', 200);
  // from a recipe
  await p.evaluate(() => { closeShop(); openView(800019); }); await k.snap('view', 900); await k.scrollTo('#viewOverlay button[onclick*="shopFromRecipe"]', 480); await k.snap('view', 300); await k.box('shopBtn', '#viewOverlay button[onclick*="shopFromRecipe"]');
  await p.evaluate(() => { window.mealCombine = async () => null; shopFromRecipe(800019); }); await k.snap('pick', 800); await k.box('rows', '#shopPickList'); await k.box('put', '#shopPickOverlay .pl-go');
  await p.evaluate(() => { shopPickAdd(); closeM('viewOverlay'); openShop(); }); await snap('list7', 900);
  const e = await k.done(); console.log(lang, 29, 'English left:', JSON.stringify(e)); }
list().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
