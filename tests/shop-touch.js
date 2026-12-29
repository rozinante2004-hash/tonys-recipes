#!/usr/bin/env node
/**
 * 🛒 The shopping list under a real finger (v41.42): python3 -m http.server 8137 & node tests/shop-touch.js --port 8137
 *
 * The Self Tests call the functions; dragging, the long press and the swipe are made of the browser's own touch events, and of
 * what is on the screen under the finger — so here a phone is touched (Chrome's own input, not made-up events), in English and
 * in Hebrew, and the page is asked what became of it. Also: started from its own icon, as a phone does.
 */
const { chromium } = require('playwright');
const at = n => { const i = process.argv.indexOf('--' + n); return i > -1 ? process.argv[i + 1] : ''; };
const base = 'http://127.0.0.1:' + (at('port') || 8137) + '/';
let bad = 0; const ok = (what, good, more) => { console.log((good ? '  ok   ' : '  FAIL ') + what + (good || more === undefined ? '' : ' — ' + JSON.stringify(more))); if (!good) bad++; };
async function phone(b, lang, url, more) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, ...more }), p = await c.newPage();
  p.on('pageerror', e => ok('no error on the page', false, e.message.slice(0, 200)));
  await p.addInitScript(l => { try { localStorage.setItem('tonys_ui_lang', l); } catch (e) {} }, lang);
  await p.route(u => !/^http:\/\/127\.0\.0\.1/.test(u.href), r => r.abort());
  await p.goto(base + url, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => typeof openShop === 'function' && document.readyState === 'complete');
  return { c, p };
}
async function run(b, lang) {
  console.log(lang === 'he' ? 'In Hebrew (right to left)' : 'In English');
  const { c, p } = await phone(b, lang, 'index.html'); if (lang === 'he') await p.waitForFunction(() => document.documentElement.dir === 'rtl', null, { timeout: 15000 });
  await p.evaluate(() => { document.getElementById('loginScreen').style.display = 'none'; const w = document.getElementById('setupWiz'); if (w) w.remove(); openShop(); shopAddMany(['Milk', 'Eggs', 'Tomatoes', 'Cucumbers', 'Potatoes', 'Basil', 'Bread', 'Toilet paper', 'Shampoo', 'Rice', 'Pasta', 'Tuna', 'Olive oil', 'Chocolate', 'Mineral water', 'Salmon', 'Chicken breast', 'Butter', 'Yogurt', 'Bananas', 'Frozen peas'].map(n => ({ n, a: '' }))); });
  await p.waitForTimeout(1250);   // (they fall into place first)
  const cdp = await c.newCDPSession(p), T = (type, q) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q.x, y: q.y, id: 1 }] : [] });
  const mid = async s => { const r = await p.locator(s).first().boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width }; }, see = async n => { await p.locator(tile(n)).first().scrollIntoViewIfNeeded(); await p.waitForTimeout(60); return mid(tile(n)); };
  const tile = n => `#shopBody .sh-tile:has-text("${n}")`, list = () => p.evaluate(() => [...document.querySelectorAll('#shopBody .sh-dep')].map(s => s.dataset.dep + ':' + [...s.querySelectorAll('.sh-name')].map(x => x.textContent).join('+')).join(' '));
  const drag = async (from, to, hold, then) => { await T('touchStart', from); await p.waitForTimeout(hold); for (let i = 1; i <= 10; i++) { await T('touchMove', { x: from.x + (to.x - from.x) * i / 10, y: from.y + (to.y - from.y) * i / 10 }); await p.waitForTimeout(16); } if (then) await T('touchMove', await then()); await p.waitForTimeout(120); await T('touchEnd'); await p.waitForTimeout(450); };
  // a tap: down under the finger, gone when it lifts
  let q = await mid(tile('Cucumbers')); await T('touchStart', q); await p.waitForTimeout(90); ok('a button goes down under the finger', await p.locator(tile('Cucumbers')).evaluate(e => new DOMMatrix(getComputedStyle(e).transform).f > 3)); await T('touchEnd'); await p.waitForTimeout(900);
  ok('…and is gone when it lifts', !(await list()).includes('Cucumbers'), await list());
  // a swipe scrolls and buys nothing
  let was = await list(); await drag({ x: 195, y: 620 }, { x: 195, y: 260 }, 10); ok('a swipe over the buttons scrolls, and buys nothing', await p.evaluate(() => shopBody.scrollTop > 60) && was === await list(), await list()); await p.evaluate(() => { shopBody.scrollTop = 0; }); await p.waitForTimeout(100);
  // held and dragged: before the first one
  const first = await mid(tile('Tomatoes')); await drag(await mid(tile('Potatoes')), { x: first.x + (lang === 'he' ? 1 : -1) * first.w * 0.3, y: first.y }, 470); ok('held and dragged before another', (await list()).startsWith('produce:Potatoes+Tomatoes'), await list());
  // held and dropped on a department in the tray
  await drag(await mid(tile('Basil')), { x: 195, y: 480 }, 470, () => mid('#shopTray [data-drop="spice"]')); ok('dropped on a department in the tray', /spice:[^:]*Basil/.test(await list()) && !(await p.locator('#shopTray').count()), await list());
  // dropped beside a thing of another department: it belongs there now
  const milk = await mid(tile('Milk')); await drag(await mid(tile('Bananas')), { x: milk.x + (lang === 'he' ? -1 : 1) * milk.w * 0.3, y: milk.y }, 470); ok('dropped beside a thing of another department', /dairy:[^ ]*Bananas/.test(await list()), await list());
  // held and let go: it can be changed, and is not bought
  q = await see('Bread'); await T('touchStart', q); await p.waitForTimeout(520); await T('touchEnd'); await p.waitForTimeout(300); ok('held and let go: its details open, and it stays on the list', await p.locator('#shopChangeOverlay').count() === 1 && (await list()).includes('Bread'), await list());
  // v41.58 — wherever the thing stands: the finger that lifts presses nothing of what has just opened under it
  await p.evaluate(() => closeM('shopChangeOverlay')); await p.waitForTimeout(420); const pressed = [];
  for (const n of ['Tomatoes', 'Eggs', 'Rice', 'Shampoo', 'Milk', 'Toilet paper']) { await p.locator(tile(n)).first().scrollIntoViewIfNeeded(); q = await mid(tile(n)); await T('touchStart', q); await p.waitForTimeout(420); await T('touchEnd'); await p.waitForTimeout(160);
    const s = await p.evaluate(() => ({ open: !!document.getElementById('shopChangeOverlay'), pics: !!document.getElementById('shopLookOverlay'), much: (document.getElementById('shopCA') || {}).value, field: /INPUT|TEXTAREA/.test(document.activeElement.tagName) })); if (!s.open || s.pics || s.much || s.field) pressed.push([n, s]); await p.evaluate(() => ['shopLookOverlay', 'shopChangeOverlay'].forEach(i => { if (document.getElementById(i)) closeM(i); })); await p.waitForTimeout(430); }
  ok('a finger that lifts presses nothing of what opened under it', !pressed.length, pressed);
  await p.evaluate(() => { shopBody.scrollTop = 0; }); q = await see('Bread'); await T('touchStart', q); await p.waitForTimeout(450); await T('touchEnd'); await p.locator('#shopChangeOverlay').waitFor({ timeout: 3000 }); await p.waitForTimeout(300);
  // written there under a finger, and on the button afterwards
  for (let i = 0; i < 2; i++) await p.locator('#shopChangeOverlay .sh-pm').nth(1).tap(); await p.locator('#shopChangeOverlay .sh-unit[data-k="pack"]').tap(); await p.locator('#shopCY').fill('Whole wheat'); await p.locator('#shopChangeOverlay .pl-go').tap(); await p.waitForTimeout(500);
  const said = await p.locator(tile('Bread')).first().innerText(); ok('…two packs of one kind, on its button', /2/.test(said) && /Whole wheat/.test(said) && await p.locator('#shopChangeOverlay').count() === 0, said);
  q = await see('Bread'); await T('touchStart', q); await p.waitForTimeout(1150); ok('held on without letting go: the details come by themselves', await p.locator('#shopChangeOverlay').count() === 1); await T('touchEnd'); await p.waitForTimeout(500); ok('…and lifting the finger neither closes them nor buys the thing', await p.locator('#shopChangeOverlay').count() === 1 && (await list()).includes('Bread'), await list());
  // a photo of the thing itself: the picture on the button is tapped, one is chosen, and it is what the shopper sees
  await p.locator('#shopCP').tap(); ok('its picture opens the pictures, with the camera first on a phone', await p.locator('#shopLookOverlay input[capture]').count() === 1 && await p.locator('#shopLookOverlay input[type=file]').count() === 2);
  await p.locator('#shopLookOverlay input[type=file]').nth(1).setInputFiles(require('path').join(__dirname, '..', 'icons', 'shop-512.png')); await p.locator('#shopLP img.sh-big').waitFor({ timeout: 8000 }); await p.locator('#shopLookOverlay .pl-go').tap(); await p.locator('#shopChangeOverlay .pl-go').tap(); await p.waitForTimeout(400);
  ok('…the photo is on its button', await p.locator(tile('Bread')).first().locator('img.sh-photo').evaluate(i => i.complete && i.naturalWidth > 100)); q = await see('Bread'); await T('touchStart', q); await p.waitForTimeout(520); await T('touchEnd'); await p.waitForTimeout(300); ok('…held by its photo, the details open', await p.locator('#shopChangeOverlay').count() === 1);
  await p.evaluate(() => closeM('shopChangeOverlay')); await p.waitForTimeout(450); await p.locator('#shopBody .sh-more button[onclick="shopOrder()"]').tap(); await p.waitForTimeout(250); ok('from the end of the list: the order of the departments', await p.locator('#shopOrderOverlay').count() === 1); await p.evaluate(() => closeM('shopOrderOverlay')); await p.waitForTimeout(450);
  // one after the other, as in the shop: the piece one is in stays under the finger
  await p.evaluate(() => { shopBody.scrollTop = 0; }); const at = n => p.locator(tile(n)).first().evaluate(e => e.offsetLeft + ',' + e.offsetTop), where = {}; for (const n of ['Eggs', 'Butter', 'Yogurt']) where[n] = await at(n); await p.locator(tile('Milk')).first().scrollIntoViewIfNeeded(); await p.locator(tile('Milk')).first().tap(); await p.waitForTimeout(1000); let still = 0; for (const n of ['Eggs', 'Butter', 'Yogurt']) if (await at(n) === where[n]) still++; ok('milk bought: the other dairy things are where they were', still >= 2, still);
  await c.close();
}
async function icon(b) {
  console.log('From its own icon');
  const door = 'd'.repeat(40), key = 'k'.repeat(40);
  const { c, p } = await phone(b, 'en', 'index.html', { serviceWorkers: 'block' });   // (its kept copy of Firebase's files would answer in place of the network)
  await p.evaluate(([d, k]) => { const items = {}; ['Milk', 'Bread'].forEach(n => { items[shopIdOf(n)] = { n, a: '', d: '', t: 0, o: 1, k: 0, f: '' }; }); localStorage.setItem('mkn_shop_door', JSON.stringify({ door: d, key: k })); localStorage.setItem('mkn_shop_' + k, JSON.stringify({ items, q: {}, deps: [] })); }, [door, key]);
  // Nobody has signed in and nobody will; and the net does not answer for as long as this check takes: Firebase's files do not come
  await p.route(/vendor\/firebase/, r => r.abort());
  await p.goto(base + '?shop=' + door, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => document.querySelectorAll('#shopBody .sh-tile').length === 2, null, { timeout: 15000 });
  const seen = await p.evaluate(() => { const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return { top: !!(e && e.closest('#shopOverlay')), manifest: document.querySelector('link[rel=manifest]').getAttribute('href'), icon: document.querySelector('link[rel=apple-touch-icon]').getAttribute('href'), title: document.title }; });
  ok('the list is there, over everything', seen.top, seen); ok('…and the page names the list’s own manifest, icon and title', seen.manifest === 'manifest-shop.json' && seen.icon === 'icons/shop-192.png' && seen.title === 'Shopping list', seen);
  const over = () => p.evaluate(() => { const r = document.querySelector('#shopBody .sh-tile').getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e && e.closest('.sh-tile') ? '' : (e && (e.closest('[id]') || e).id) || 'nothing'; });
  await p.waitForTimeout(1500); const o1 = await over(); ok('nothing comes up over the list while the app starts', !o1, o1); if (o1) { await c.close(); return; }
  await p.locator('#shopBody .sh-tile').first().tap({ timeout: 5000 }); await p.waitForTimeout(700); ok('what is ticked without a connection waits for that list', await p.evaluate(k => Object.keys(JSON.parse(localStorage.getItem('mkn_shop_' + k)).q).length === 1, key));
  // …and when it is known that nobody is signed in: still the list. Only the way to the recipes asks who it is
  await p.unroute(/vendor\/firebase/); await p.goto(base + '?shop=' + door, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window._fbAuthSettled && document.querySelector('#shopBody .sh-tile'), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(400);
  const o2 = await over(); ok('nobody signed in: the list, no sign-in screen', !o2 && await p.locator('#shopBody .sh-tile').count() === 1 && await p.evaluate(() => getComputedStyle(document.getElementById('loginScreen')).display === 'none'), o2);
  await p.locator('#shopRecipes').tap(); await p.waitForTimeout(200); ok('📖 leads to the recipes, and there is the sign-in', await p.locator('#shopOverlay').count() === 0 && await p.evaluate(() => getComputedStyle(document.getElementById('loginScreen')).display !== 'none'));
  await c.close();
  // An iPhone's icon is made from a page of its own (shopping-list.html): there it is told what to tap; from the icon it is the list, at once
  const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
  const i = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block', userAgent: UA, locale: 'he-IL' }), ip = await i.newPage();
  ip.on('pageerror', e => ok('no error on the icon’s page', false, e.message.slice(0, 200))); await ip.route(u => !/^http:\/\/127\.0\.0\.1/.test(u.href), r => r.abort());
  await ip.goto(base + '?shop=' + door, { waitUntil: 'domcontentloaded' }); await ip.waitForURL(/\/shopping-list\.html\?k=d{40}$/, { timeout: 8000 }).catch(() => {}); await ip.waitForSelector('main:not([hidden])', { timeout: 8000 }).catch(() => {});
  const pg = await ip.evaluate(() => ({ at: location.pathname + location.search, manifests: [...document.querySelectorAll('link[rel=manifest]')].map(l => l.getAttribute('href')).join(), icon: document.querySelector('link[rel=apple-touch-icon]').href, title: document.title, dir: document.documentElement.dir, step: document.getElementById('step').textContent, side: document.documentElement.scrollWidth - innerWidth }));
  ok('an iPhone, in Hebrew: a page with the manifest that leaves the address alone; it says what to tap, and is the address the icon keeps', pg.at === '/shopping-list.html?k=' + door && pg.manifests === 'manifest-list.json' && /icons\/shop-192\.png$/.test(pg.icon) && pg.title === 'קניות' && pg.dir === 'rtl' && /הוספה למסך הבית/.test(pg.step) && pg.side <= 0, pg);
  await ip.locator('#open').tap(); await ip.waitForFunction(() => document.getElementById('shopOverlay'), null, { timeout: 15000 }).catch(() => {}); ok('…and whoever only wants to look gets the list there', /\?shop=d{40}#here$/.test(ip.url()) && await ip.locator('#shopOverlay').count() === 1, ip.url());
  await i.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true })); await i.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));   // from the Home Screen, and as for a person: the welcome comes to those only
  await ip.goto(base + 'shopping-list.html?k=' + door, { waitUntil: 'domcontentloaded' }).catch(() => {}); await ip.waitForFunction(() => document.getElementById('shopOverlay'), null, { timeout: 15000 }).catch(() => {}); await ip.waitForTimeout(3500);
  const on = await ip.evaluate(() => { const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return { at: location.search, top: !!(e && e.closest('#shopOverlay')), welcome: !!document.getElementById('setupWiz'), ways: document.querySelectorAll('#shopRecipes, #shopBar button').length }; }); ok('from its icon: the list, at once, and nothing over it', on.at === '?shop=' + door && on.top && !on.welcome, on); ok('…and nothing there leads to a sign-in (v41.51)', on.ways === 0, on);
  // an icon made without a household in its address (v41.46–v41.50, in the app's first seconds): it says what to do, and asks nobody who they are
  await ip.goto(base + 'shopping-list.html?k=1', { waitUntil: 'domcontentloaded' }).catch(() => {}); await ip.waitForFunction(() => document.getElementById('shopBar') && !document.getElementById('shopBar').hidden, null, { timeout: 20000 }).catch(() => {});
  const lost = await ip.evaluate(() => ({ at: location.search, bar: (document.getElementById('shopBar') || {}).textContent, ways: document.querySelectorAll('#shopRecipes, #shopBar button').length })); ok('an icon without a household says how to make a new one', lost.at === '?shop=1' && /📱/u.test(lost.bar) && lost.ways === 0, lost);
  await i.close();
}
(async () => { const b = await chromium.launch(); try { await Promise.all([run(b, 'en'), icon(b)]); await run(b, 'he'); } catch (e) { ok('the run itself', false, String(e && e.message || e).slice(0, 400)); } await b.close(); console.log(bad ? bad + ' failed' : 'all shopping list checks passed'); process.exit(bad ? 1 : 0); })();
