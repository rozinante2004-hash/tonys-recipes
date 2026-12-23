#!/usr/bin/env node
/**
 * The pictures Google Play's page needs, from the app itself (23 Dec 2026): run by hand when the app's look changes.
 *
 *     node tools/build.js beta --out /tmp/site && (cd /tmp/site && python3 -m http.server 8169) &
 *     NODE_PATH=<where playwright is> node android/store/make-pictures.cjs http://127.0.0.1:8169 <folder of p1.jpg … p7.jpg>
 *
 * A made-up kitchen (the clips' own), with Tony's photos; no account, no network. Writes beside itself:
 *   icon-512.png · feature-<en|he>.png (1024×500) · phone-1…5-<en|he>.png (1080×1920)
 * With `apple` at the end, the App Store's instead, in ios/store/: iphone-1…5-<en|he>.jpg (1320×2868), ipad-… (2064×2752)
 */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [site, photos, store] = process.argv.slice(2), root = path.resolve(__dirname, '../..'), here = store === 'apple' ? path.join(root, 'ios/store') : __dirname;
// each device: its picture, the app's screen in it, the strip above for the words, and their size
const SETS = store === 'apple'
  ? [{ name: 'iphone', w: 1320, h: 2868, shot: 1160, screen: [440, 950], top: 340, font: 84, agent: 'iPhone; CPU iPhone OS 18_7 like Mac OS X' },
     { name: 'ipad', w: 2064, h: 2752, shot: 1840, screen: [834, 1104], top: 320, font: 100, agent: 'iPad; CPU OS 18_7 like Mac OS X' }]
  : [{ name: 'phone', w: 1080, h: 1920, shot: 940, screen: [390, 676], top: 250, font: 64 }];
fs.mkdirSync(here, { recursive: true });
const jpg = n => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(photos, 'p' + n + '.jpg')).toString('base64');
const logo = fs.readFileSync(path.join(root, 'logo.svg'), 'utf8');
const T = {
  en: { dir: 'ltr', name: 'My Kitchen Notes', line: 'Your family’s recipes, in one kitchen', kitchen: 'Our Kitchen',
    heads: ['All your recipes, together', 'Everything a dish needs', 'Save them from anywhere', 'Steps with timers that ring', 'Your family cooks along'],
    recs: [['Summer ratatouille', 5, '1h', 4], ['Stuffed cabbage rolls', 6, '1h 30m', 6], ['Stuffed peppers', 1, '1h 15m', 6], ['Roast beef', 3, '2h', 8], ['Pickled red cabbage', 2, '20m', 10], ['Pickled cucumbers', 7, '15m', 12]],
    ing: [['2', 'aubergines'], ['2', 'courgettes'], ['4', 'ripe tomatoes'], ['1', 'red pepper'], ['3 cloves', 'garlic'], ['4 tbsp', 'olive oil'], ['1 tsp', 'thyme']],
    steps: ['Slice the vegetables into thin rounds.', 'Cook the garlic, pepper and two of the tomatoes into a sauce.', 'Spread the sauce in a dish and stand the slices in it, in circles.', 'Drizzle with oil, cover and bake at 180 °C for 40 minutes.'],
    chat: [['uR', 'Ruth', 'The ratatouille came out wonderful 😋'], ['uMe', '', 'Did you add the thyme?'], ['uR', 'Ruth', 'A little more than you wrote.'], ['uD', 'Dan', 'Save me some!'], ['uMe', '', 'Friday dinner at ours, then ❤️']] },
  he: { dir: 'rtl', name: 'My Kitchen Notes', line: 'המתכונים של המשפחה, במטבח אחד', kitchen: 'המטבח שלנו',
    heads: ['כל המתכונים שלכם, ביחד', 'כל מה שהמנה צריכה', 'שומרים מתכונים מכל מקום', 'שלבים עם טיימרים שמצלצלים', 'כל המשפחה מבשלת יחד'],
    recs: [['רטטוי קיץ', 5, 'שעה', 4], ['גלילי כרוב ממולאים', 6, 'שעה וחצי', 6], ['פלפלים ממולאים', 1, 'שעה ורבע', 6], ['רוסטביף', 3, 'שעתיים', 8], ['כרוב אדום כבוש', 2, '20 דק׳', 10], ['מלפפונים כבושים', 7, '15 דק׳', 12]],
    ing: [['2', 'חצילים'], ['2', 'קישואים'], ['4', 'עגבניות בשלות'], ['1', 'פלפל אדום'], ['3 שיני', 'שום'], ['4 כפות', 'שמן זית'], ['1 כפית', 'טימין']],
    steps: ['פורסים את הירקות לעיגולים דקים.', 'מבשלים רוטב מהשום, הפלפל ושתיים מהעגבניות.', 'מורחים את הרוטב בתבנית ומעמידים בה את הפרוסות במעגלים.', 'מזלפים שמן, מכסים ואופים ב-180 מעלות כ-40 דקות.'],
    chat: [['uR', 'רות', 'הרטטוי יצא נהדר 😋'], ['uMe', '', 'הוספת את הטימין?'], ['uR', 'רות', 'קצת יותר ממה שכתבת.'], ['uD', 'דן', 'תשמרו לי קצת!'], ['uMe', '', 'אז ארוחת שישי אצלנו ❤️']] }
};
const stage = ({ t, pics }) => {
  const l = document.getElementById('loginScreen'); if (l) l.style.display = 'none';
  document.querySelectorAll('#askOverlay, #tourOverlay, #setupWiz, #deviceOfferOverlay').forEach(e => e.remove());
  window._fbUser = { uid: 'uMe', email: 'cook@example.com', displayName: 'Noa', emailVerified: true, providerData: [], getIdToken: async () => '' };
  window._household = { hid: 'hH', role: 'owner', name: t.kitchen, code: 'MKN-J5DM-F9BX', ownerUid: 'uMe', links: [], asking: [] };
  window.cloudLayout = () => 'households'; recipes.length = 0;
  t.recs.forEach((r, i) => recipes.push(normalizeRecipe({ id: 800010 - i, uid: 'u' + i, name: r[0], category: i > 3 ? 'Snack' : 'Dinner', photo: pics[i], time: r[2], servings: r[3], difficulty: 'Medium',
    ingredients: t.ing.map(x => ({ a: x[0], n: x[1] })), steps: t.steps, notes: '', updatedAt: Date.now() - i * 1000, createdAt: Date.now() - i * 36e5, addedAt: Date.now() - i * 36e5 })));
  try { setView('grid'); } catch (e) {} renderFilters(); renderGrid(); householdBrand();
  document.querySelectorAll('.recent-box, #recentRow, #pwaIosBanner, #pwaInstallBanner, #feedbackFab, #appVersionBadge, #envRibbon').forEach(e => { e.style.display = 'none'; });
  document.body.classList.remove('banner-shown');
  window.toast = window.toastAction = () => {}; const st = document.createElement('style'); st.textContent = '.toast,#toast,#backupNudge,[id*="oast"]{display:none!important}'; document.head.appendChild(st);
  const d = document.getElementById('dsText'); if (d && d.parentElement) d.parentElement.style.visibility = 'hidden'; const sb = document.getElementById('saveStatusBar'); if (sb) sb.textContent = '';
};
const shut = () => { document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open')); document.querySelectorAll('.drop-menu.open, .drop-menu.show').forEach(m => m.classList.remove('open', 'show')); window.scrollTo(0, 0); };
(async () => {
  const b = await chromium.launch(), fonts = '"DM Sans","Heebo","Noto Sans Hebrew",system-ui,sans-serif';
  const page = async (w, h, html, file) => { const p = await b.newPage({ viewport: { width: w, height: h } }); await p.setContent('<body style="margin:0;font-family:' + fonts.replace(/"/g, "'") + '">' + html + '</body>'); await p.waitForTimeout(400); await p.screenshot({ path: path.join(here, file), ...(/jpg$/.test(file) ? { type: 'jpeg', quality: 90 } : {}) }); await p.close(); console.log(file); };
  if (store !== 'apple') await page(512, 512, '<div style="width:512px;height:512px;background:#5C3D2E;display:flex"><div style="width:470px;height:470px;margin:auto">' + logo.replace('<svg ', '<svg width="470" height="470" ') + '</div></div>', 'icon-512.png');
  await Promise.all(Object.keys(T).flatMap(lang => SETS.map(async set => {
    const t = T[lang], pics = t.recs.map(r => jpg(r[1]));
    const c = await b.newContext({ viewport: { width: set.screen[0], height: set.screen[1] }, isMobile: true, hasTouch: true, deviceScaleFactor: Math.ceil(set.shot / set.screen[0] * 10) / 10, colorScheme: 'light', locale: lang === 'he' ? 'he-IL' : 'en-US', userAgent: set.agent ? 'Mozilla/5.0 (' + set.agent + ') AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' : 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36' });
    if (set.agent) await c.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));     // the app, not a browser: no offer to install it
    const p = await c.newPage(); p.on('pageerror', e => console.log('page error:', e.message.slice(0, 160)));
    await p.route(/firebasejs|gstatic|googleapis|workers\.dev|accounts\.google/, r => r.fulfill({ status: 503, body: '' }));
    const go = async () => { await p.goto(site + '/index.html', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => typeof openView === 'function' && typeof normalizeRecipe === 'function', null, { timeout: 30000 }); await p.waitForTimeout(2200); };
    await go();
    if (lang !== 'en') { await p.evaluate(async l => { const d = await (await fetch('i18n/' + l + '.json')).json(); localStorage.setItem('tonys_i18n_' + l, JSON.stringify({ strings: d.strings, updatedAt: Date.now() })); localStorage.setItem('tonys_ui_lang', l); }, lang); await go(); }
    await p.evaluate(stage, { t, pics }); await p.waitForTimeout(1200);
    const shots = [], snap = async () => { await p.waitForTimeout(700); await p.evaluate(() => { const a = document.activeElement; if (a && a !== document.body) a.blur(); }); shots.push('data:image/png;base64,' + (await p.screenshot()).toString('base64')); };
    await snap();
    const to = (re, top) => p.evaluate(([re, top]) => { const o = document.getElementById('viewOverlay'), e = [...o.querySelectorAll('*')].find(x => x.children.length === 0 && x.offsetParent && new RegExp(re, 'i').test(x.textContent.trim())); if (!e) return 'not found: ' + re;
      const m = [...o.querySelectorAll('*'), o].find(x => x.scrollHeight > x.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(x).overflowY)) || o; m.scrollTop += e.getBoundingClientRect().top - top; return e.textContent.trim(); }, [re, top]);
    await p.evaluate(() => { openView(800010); }); await p.waitForTimeout(500); console.log(lang, await to('^' + t.ing[0][1] + '$', 330)); await snap();
    await p.evaluate(shut); await p.evaluate(() => toggleDrop('addDrop')); await snap();
    await p.evaluate(shut); await p.evaluate(() => { openView(800010); }); await p.waitForTimeout(500); console.log(lang, await to('^' + t.steps[0].slice(0, 12), 150)); await snap();
    await p.evaluate(shut); await p.evaluate(({ t }) => { document.querySelectorAll('#cookOverlay').forEach(o => o.classList.remove('open')); const now = Date.now();
      _fam.standIn = [{ uid: 'uR', name: t.chat[0][1] }, { uid: 'uD', name: t.chat[3][1] }]; _fam.local = {}; t.chat.forEach((m, i) => { _fam.local['m' + i] = { id: 'm' + i, by: m[0], name: m[1], text: m[2], at: now - (9 - i) * 6e4, to: 'all' }; }); window.famLiveStart = () => false; openFamilyChat('all'); }, { t }); await snap();
    await c.close();
    for (let i = 0; i < shots.length; i++) await page(set.w, set.h, `<div dir="${t.dir}" style="width:${set.w}px;height:${set.h}px;background:#5C3D2E;overflow:hidden;text-align:center"><div style="height:${set.top}px;display:flex;align-items:center;justify-content:center;color:#FAF7F2;font-size:${set.font}px;font-weight:700;padding:0 60px">${t.heads[i]}</div><div style="width:${set.shot}px;margin:0 auto;border-radius:${set.shot / 21}px;overflow:hidden;box-shadow:0 0 0 ${set.w / 108}px #3E281D"><img src="${shots[i]}" style="width:${set.shot}px;display:block"></div></div>`, `${set.name}-${i + 1}-${lang}.${set.agent ? 'jpg' : 'png'}`);
    if (store !== 'apple') await page(1024, 500, `<div dir="${t.dir}" style="width:1024px;height:500px;background:#5C3D2E;display:flex;overflow:hidden"><div style="width:560px;display:flex;flex-direction:column;justify-content:center;padding:0 48px;box-sizing:border-box;color:#FAF7F2"><div style="width:120px;height:120px;margin-bottom:20px">${logo.replace('<svg ', '<svg width="120" height="120" ')}</div><div dir="ltr" style="font-size:50px;font-weight:700;line-height:1.1;text-align:${t.dir === 'rtl' ? 'right' : 'left'}">${t.name}</div><div style="font-size:27px;margin-top:14px;color:#E9D9BE;line-height:1.3">${t.line}</div></div><div style="flex:1;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:6px">${[5, 1, 3, 7].map(n => `<div style="background:url(${jpg(n)}) center/cover"></div>`).join('')}</div></div>`, `feature-${lang}.png`);
  })));
  await b.close();
})();
