// The clips' shared kit, in Hebrew (15 Dec 2026; from clipkit/common.js): the app in Hebrew, the kitchen's names in Hebrew.
// The clips' shared kit (10 Dec 2026): the made-up kitchen with Tony's own photos, a phone (or a computer) on the local
// app, and the helpers every clip's screens use.  const K = require('../clipkit/common.js'); const k = await K.start(opts)
const { chromium } = require('/opt/node22/lib/node_modules/playwright'); const fs = require('fs');
const PH = __dirname + '/../clip3/photos';
const photo = n => 'data:image/jpeg;base64,' + fs.readFileSync(`${PH}/p${n}.jpg`).toString('base64');
const R = [ // name, category, photo, time, servings, ingredients, steps, id, source — the made-up kitchen in Hebrew
  ['גלילי כרוב ממולאים', 'Dinner', 6, 'שעה וחצי', 6, [['1', 'כרוב לבן'], ['500 גרם', 'בשר טחון']], ['מגלגלים ומבשלים.'], 800031, 'https://videos.example/watch/stuffed-cabbage-rolls'],
  ['רטטוי קיץ', 'Dinner', 5, 'שעה', 4, [['2', 'חצילים'], ['2', 'קישואים']], ['פורסים, מסדרים ואופים.'], 800030, 'https://summer-kitchen.example/ratatouille'],
  ['פלפלים ממולאים', 'Dinner', 1, 'שעה ורבע', 6, [['6', 'פלפלים'], ['300 גרם', 'בשר טחון'], ['1 כוס', 'אורז']], ['ממלאים את הפלפלים.', 'מבשלים על אש קטנה כשעה.'], 800019],
  ['רוסטביף', 'Dinner', 3, 'שעתיים', 8, [['1.5 ק״ג', 'סינטה']], ['צורבים, צולים ומניחים לנוח.'], 800016],
  ['כרוב אדום כבוש', 'Snack', 2, '20 דק׳', 10, [['1', 'כרוב אדום'], ['2 כפות', 'מלח']], ['פורסים, ממליחים ודוחסים.'], 800017],
  ['מלפפונים כבושים', 'Snack', 7, '15 דק׳', 12, [['1 ק״ג', 'מלפפונים קטנים'], ['3 כפות', 'מלח']], ['ממלאים את הצנצנת.', 'מחכים חמישה ימים.'], 800011],
];
const LINK = 'https://posts.example/maya/romanesco-in-cashew-bechamel';
const ROM = { name: 'Romanesco in cashew béchamel', category: 'Dinner', time: '50m', servings: '4', difficulty: 'Easy', source: LINK,
  ingredients: [{ a: '1', n: 'romanesco' }, { a: '1 cup', n: 'cashews, soaked' }, { a: '1 cup', n: 'water' }, { a: '2 tbsp', n: 'olive oil' },
    { a: '1 clove', n: 'garlic' }, { a: '', n: 'nutmeg, salt and pepper' }],
  steps: ['Cut the romanesco into florets and steam for 5 minutes.', 'Blend the cashews, water, oil and garlic until smooth; season with nutmeg.',
    'Pour the sauce over the florets and bake at 200 °C for 20 minutes.'] };
const FIX = ({ recs, extra, drop }) => {
  const l = document.getElementById('loginScreen'); if (l) l.style.display = 'none';
  window._fbUser = { uid: 'uMe', email: 'cook.one@example.com', displayName: 'Cook One', emailVerified: true, providerData: [{ providerId: 'google.com' }], getIdToken: async () => 'tok' };
  window._household = { hid: 'hH', role: 'owner', name: 'המטבח שלנו', code: 'MKN-J5DM-F9BX', ownerUid: 'uMe', ownerName: 'Cook One', links: [], asking: [] };
  window.cloudLayout = () => 'households';
  try { localStorage.removeItem('recent_views'); localStorage.removeItem('recent_views_at'); } catch (e) {}
  recipes.length = 0;
  const all = (extra ? [].concat(extra) : []).concat(recs.filter(r => !(drop || []).includes(r[0])));
  all.forEach((r, i) => recipes.push(normalizeRecipe({ id: r[7], uid: 'u' + r[7], name: r[0], category: r[1], photo: r[2], time: r[3], servings: r[4], difficulty: 'Medium',
    ingredients: r[5].map(x => ({ a: x[0], n: x[1] })), steps: r[6], notes: '', source: r[8] || '', updatedAt: Date.now() - i * 1000, createdAt: Date.now() - i * 3600e3 })));
  try { if (typeof setView === 'function') setView('grid'); renderFilters(); renderGrid(); householdBrand(); } catch (e) {}
  try { const d = document.getElementById('dsText'); if (d && d.parentElement) d.parentElement.style.visibility = 'hidden'; const sb = document.getElementById('saveStatusBar'); if (sb) sb.textContent = ''; } catch (e) {}
  document.querySelectorAll('.recent-box, #recentRow, #pwaIosBanner, #pwaInstallBanner, #feedbackFab, #appVersionBadge').forEach(e => e.style.display = 'none');
  [...document.querySelectorAll('header *, .header *')].filter(x => x.children.length === 0 && /^v\d+\.\d+$/.test(x.textContent.trim())).forEach(x => x.style.visibility = 'hidden');
};

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const CHROME_PC = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
async function start({ port, out, computer, standalone = true }) {
  const b = await chromium.launch(); const rects = {};
  const recs = R.map(r => { const c = r.slice(); c[2] = photo(r[2]); return c; });
  const c = computer
    // computer: true (1280×800), or { width, height, dpr } (clip 5, 11 Dec: 1024×640 at 2×, so the laptop's screen reads)
    ? await b.newContext({ viewport: { width: computer.width || 1280, height: computer.height || 800 }, deviceScaleFactor: computer.dpr || 1, colorScheme: 'light', locale: 'he-IL', userAgent: CHROME_PC })
    : await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: 'light', locale: 'he-IL', userAgent: IPHONE });
  if (!computer && standalone) await c.addInitScript(() => { try { Object.defineProperty(navigator, 'standalone', { configurable: true, get: () => true }); } catch (e) {} });
  const p = await c.newPage(); p.on('pageerror', e => console.log('page error:', e.message.slice(0, 160)));
  await p.route(/firebasejs|gstatic|googleapis|workers\.dev|accounts\.google/, r => r.fulfill({ status: 503, body: '' }));
  await p.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof openView === 'function' && typeof normalizeRecipe === 'function', null, { timeout: 30000 });
  await p.evaluate(async () => { const d = await (await fetch('i18n/he.json', { cache: 'no-store' })).json();
    localStorage.setItem('tonys_i18n_he', JSON.stringify({ strings: d.strings, updatedAt: Date.now() })); localStorage.setItem('tonys_ui_lang', 'he'); });
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof openView === 'function' && typeof normalizeRecipe === 'function', null, { timeout: 30000 });
  await p.waitForTimeout(2500);
  await p.evaluate(() => { document.querySelectorAll('#askOverlay, #tourOverlay, #setupWiz, #deviceOfferOverlay').forEach(e => e.remove()); });
  const closeAll = () => p.evaluate(() => { document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open')); document.querySelectorAll('.drop-menu.open, .drop-menu.show').forEach(m => m.classList.remove('open', 'show')); });
  // the kitchen: Tony's photos; `extra` recipes (objects as R's rows) first; `drop` names left out
  const kitchen = async (extra, drop) => { await closeAll(); await p.evaluate(FIX, { recs, extra: extra || null, drop: drop || [] }); await p.waitForTimeout(900); await p.evaluate(() => window.scrollTo(0, 0)); };
  const snap = async (n, wait) => { await p.waitForTimeout(wait == null ? 400 : wait); await p.evaluate(() => { if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); }); await p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 86 }); };
  const rect = (sel, text) => p.evaluate(([sel, text]) => { const e = [...document.querySelectorAll(sel)].find(x => x.offsetParent && x.getBoundingClientRect().width && (!text || x.textContent.trim().startsWith(text))); if (!e) return null;
    const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); }, [sel, text]);
  // scroll a window (an overlay's modal) so that an element sits at `top`; its box after
  const scrollTo = (ov, sel, text, top) => p.evaluate(([ov, sel, text, top]) => { const o = document.getElementById(ov); const e = [...o.querySelectorAll(sel)].find(x => x.offsetParent && (!text || x.textContent.trim().startsWith(text))); if (!e) return null;
    const m = o.querySelector('.modal'); const sc = [m, o].find(x => x && x.scrollHeight > x.clientHeight + 4) || m; sc.scrollTop += e.getBoundingClientRect().top - top; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); }, [ov, sel, text, top]);
  const top0 = ov => p.evaluate(o => { const e = document.getElementById(o); e.scrollTop = 0; const m = e.querySelector('.modal'); if (m) m.scrollTop = 0; }, ov);
  const done = async () => { fs.writeFileSync(`${out}/rects.json`, JSON.stringify(rects, null, 1)); console.log(JSON.stringify(rects)); await b.close(); };
  return { b, c, p, rects, recs, photo, kitchen, snap, rect, scrollTo, top0, closeAll, done };
}
module.exports = { start, photo, R };
