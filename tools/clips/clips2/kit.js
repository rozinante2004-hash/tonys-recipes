// The new clips' shared kit (23 Dec 2026; from clipkit/common.js and clipkit-he/common.js): the app in English or Hebrew,
// a made-up kitchen, family, linked kitchen, messages and sent recipes, all kept in the page (no server is asked).
const { chromium } = require('/opt/node22/lib/node_modules/playwright'); const fs = require('fs');
const PH = __dirname + '/../clip3/photos', PORT = process.env.PORT || 8168;
const photo = n => 'data:image/jpeg;base64,' + fs.readFileSync(`${PH}/p${n}.jpg`).toString('base64');
const HH = { en: require('../clipkit/common.js').R, he: require('../clipkit-he/common.js').R };
const W = {   // the made-up people and kitchens, and what they write
  en: { me: 'Cook One', kitchen: 'Our Kitchen', p1: 'Dana', p2: 'Noam', other: 'Maya’s Kitchen', other2: 'The Green Kitchen' },
  he: { me: 'טבחית אחת', kitchen: 'המטבח שלנו', p1: 'דנה', p2: 'נועם', other: 'המטבח של מאיה', other2: 'המטבח הירוק' } };
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const FIX = ({ recs, w }) => {
  const l = document.getElementById('loginScreen'); if (l) l.style.display = 'none';
  // a stand-in for the database: collections as lists of { id, …fields }
  window.__store = window.__store || {};
  const snap = (id, d) => ({ id, exists: !!d, data: () => d, ref: { id, delete: async () => {}, update: async () => {} } });
  const query = (n, f) => ({ where: (a, op, v) => query(n, x => (!f || f(x)) && x[a] === v), orderBy: () => query(n, f), limit: () => query(n, f), startAfter: () => query(n, f),
    get: async () => { const L = (window.__store[n] || []).filter(x => !f || f(x)).map(x => snap(x.id, x)); L.docs = L; L.size = L.length; L.empty = !L.length; return L; },
    onSnapshot: (cb) => { const L = (window.__store[n] || []).filter(x => !f || f(x)).map(x => snap(x.id, x)); L.docs = L; L.docChanges = () => []; L.size = L.length; if (typeof cb === 'function') setTimeout(() => { try { cb(L); } catch (e) {} }, 0); return () => {}; } });
  const coll = n => Object.assign(query(n), { add: async d => snap('new', d), doc: id => { id = id || 'new' + Math.random().toString(36).slice(2, 8); const it = () => (window.__store[n] || []).find(x => x.id === id);
    return { id, path: n + '/' + id, get: async () => snap(id, it()), set: async d => {}, update: async () => {}, delete: async () => {}, collection: m => coll(n + '/' + id + '/' + m), onSnapshot: cb => { setTimeout(() => { try { cb(snap(id, it())); } catch (e) {} }, 0); return () => {}; } }; } });
  window._fbDb = { collection: coll, batch: () => ({ set() {}, update() {}, delete() {}, commit: async () => {} }), runTransaction: async f => f({ get: async r => r.get(), set() {}, update() {}, delete() {} }) };
  window._fbUser = { uid: 'uMe', email: 'cook.one@example.com', displayName: w.me, emailVerified: true, providerData: [{ providerId: 'google.com' }], getIdToken: async () => 'tok', getIdTokenResult: async () => ({ signInProvider: 'google.com', authTime: new Date().toISOString() }) };
  window._household = { hid: 'hH', role: 'owner', name: w.kitchen, code: 'MKN-J5DM-F9BX', ownerUid: 'uMe', ownerName: w.me, links: [], asking: [] };
  window.cloudLayout = () => 'households'; try { _cloudLayout = 'households'; _cloudHid = 'hH'; } catch (e) {}
  window.saveData = () => {}; try { window.chimePlay = () => {}; } catch (e) {}
  try { localStorage.removeItem('recent_views'); localStorage.removeItem('recent_views_at'); } catch (e) {}
  recipes.length = 0;
  recs.forEach((r, i) => recipes.push(normalizeRecipe({ id: r[7], uid: 'u' + r[7], name: r[0], category: r[1], photo: r[2], time: r[3], prep: r[3], servings: r[4], difficulty: 'Medium',
    ingredients: r[5].map(x => ({ a: x[0], n: x[1] })), steps: r[6], notes: '', source: r[8] || '', updatedAt: Date.now() - i * 1000, createdAt: Date.now() - i * 3600e3 })));
  try { if (typeof setView === 'function') setView('grid'); renderFilters(); renderGrid(); householdBrand(); } catch (e) {}
  window.__tidy = () => {
    try { const d = document.getElementById('dsText'); if (d && d.parentElement) d.parentElement.style.visibility = 'hidden'; const sb = document.getElementById('saveStatusBar'); if (sb) sb.textContent = ''; } catch (e) {}
    document.querySelectorAll('.recent-box, #recentRow, #pwaIosBanner, #pwaInstallBanner, #feedbackFab, #appVersionBadge, #offlineBanner, #refreshBanner').forEach(e => e.style.display = 'none');
    [...document.querySelectorAll('header *, .header *')].filter(x => x.children.length === 0 && /^v\d+\.\d+$/.test(x.textContent.trim())).forEach(x => x.style.visibility = 'hidden');
  }; window.__tidy();
};
async function start({ lang, out, computer }) {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--lang=' + (lang === 'he' ? 'he' : 'en-GB')], env: Object.assign({}, process.env, { LANGUAGE: lang === 'he' ? 'he' : 'en_GB' }) }), rects = {}, w = W[lang];
  const recs = HH[lang].map(r => { const c = r.slice(), own = `${r[2]}-${lang}`; c[2] = photo(fs.existsSync(`${PH}/p${own}.jpg`) ? own : r[2]); return c; });   // (tools/clips/photos29.py)
  const c = await b.newContext(computer
    ? { viewport: { width: computer.width || 1280, height: computer.height || 800 }, deviceScaleFactor: computer.dpr || 1, colorScheme: 'light', locale: lang === 'he' ? 'he-IL' : 'en-GB', timezoneId: 'Asia/Jerusalem' }
    : { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: 'light', locale: lang === 'he' ? 'he-IL' : 'en-GB', timezoneId: 'Asia/Jerusalem', userAgent: IPHONE });
  if (!computer) await c.addInitScript(() => { try { Object.defineProperty(navigator, 'standalone', { configurable: true, get: () => true }); } catch (e) {} });
  const p = await c.newPage(); p.on('pageerror', e => console.log(lang, 'page error:', e.message.slice(0, 160)));
  await p.route(/firebasejs|gstatic|googleapis|workers\.dev|accounts\.google/, r => r.fulfill({ status: 503, body: '' }));
  if (lang === 'he') {   // the reviewed wording (tools/he-plural-overrides.json), before the live Hebrew has it: the app reads the file, past a device's copy
    const at = f => fetch(`http://127.0.0.1:${PORT}/${f}`).then(r => r.json()), d = await at('i18n/he.json'), o = await at('tools/he-plural-overrides.json');
    for (const t in o) if (d.strings[t] === o[t].from) d.strings[t] = o[t].to;
    d.updatedAt = Date.now(); await p.route(/\/i18n\/he\.json/, r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(d) }));
  }
  const go = () => p.waitForFunction(() => typeof openView === 'function' && typeof normalizeRecipe === 'function', null, { timeout: 30000 });
  await p.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'domcontentloaded' }); await go();
  if (lang === 'he') {
    await p.evaluate(async () => { const d = await (await fetch('i18n/he.json', { cache: 'no-store' })).json();
      localStorage.setItem('tonys_i18n_he', JSON.stringify({ strings: d.strings, updatedAt: Date.now() })); localStorage.setItem('tonys_ui_lang', 'he'); });
    await p.reload({ waitUntil: 'domcontentloaded' }); await go();
  }
  await p.waitForTimeout(2500);
  await p.evaluate(() => { document.querySelectorAll('#askOverlay, #tourOverlay, #setupWiz, #deviceOfferOverlay').forEach(e => e.remove()); });
  const closeAll = () => p.evaluate(() => { document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open')); document.querySelectorAll('#askOverlay').forEach(o => o.remove());
    document.querySelectorAll('.drop-menu.open, .drop-menu.show').forEach(m => m.classList.remove('open', 'show')); const t = document.getElementById('toast'); if (t) { t.classList.remove('show'); t.style.display = ''; } });
  const kitchen = async () => { await closeAll(); await p.evaluate(FIX, { recs, w }); await p.waitForTimeout(900); await p.evaluate(() => { window.scrollTo(0, 0); __tidy(); }); };
  const english = {};   // English left on a Hebrew screen
  const left = async n => { if (lang !== 'he') return; const t = await p.evaluate(() => {
      const top = [...document.querySelectorAll('.modal-overlay.open, #askOverlay, .drop-menu.open, .drop-menu.show')].filter(e => e.offsetParent !== null || getComputedStyle(e).position === 'fixed');
      const roots = top.length ? top : [document.body]; const out = new Set();
      roots.forEach(r => { const tw = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let x; while ((x = tw.nextNode())) { const e = x.parentElement; if (!e || e.closest('[data-no-i18n], script, style') || !e.getClientRects().length) continue; const s = x.textContent.trim(); if (/[A-Za-z]{3,}/.test(s) && !/[\u0590-\u05FF]/.test(s)) out.add(s.slice(0, 120)); }
        r.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(i => { if (i.getClientRects().length && /[A-Za-z]{3,}/.test(i.placeholder) && !/[\u0590-\u05FF]/.test(i.placeholder)) out.add('placeholder: ' + i.placeholder.slice(0, 120)); }); });
      return [...out]; }); if (t.length) english[n] = t; };
  const snap = async (n, wait) => { await p.waitForTimeout(wait == null ? 450 : wait); await p.evaluate(() => { __tidy(); const tt = document.getElementById('toast'); if (tt && !window.__keepToast) tt.style.display = 'none'; else if (tt) tt.style.display = ''; if (!window.__keepFocus && document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); }); await p.waitForTimeout(60); await p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 86 }); await left(n); };
  const rect = (sel, text) => p.evaluate(([sel, text]) => { const e = [...document.querySelectorAll(sel)].find(x => x.getClientRects().length && x.getBoundingClientRect().width && (!text || x.textContent.trim().includes(text))); if (!e) return null;
    const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); }, [sel, text]);
  // the box of an element, named; a missing one is said at once
  const box = async (name, sel, text) => { const r = await rect(sel, text); if (!r) { console.log(lang, 'NOT FOUND', name, sel, text || ''); return null; } if (r[1] + r[3] > 850 || r[1] < 0) console.log(lang, 'off the screen', name, r); 
    const t = await p.evaluate(([sel, text]) => { const e = [...document.querySelectorAll(sel)].find(x => x.getClientRects().length && x.getBoundingClientRect().width && (!text || x.textContent.trim().includes(text))); const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let x, b = null;
      while ((x = tw.nextNode())) { if (!x.textContent.trim()) continue; const g = document.createRange(); g.selectNodeContents(x); for (const q of g.getClientRects()) { if (!q.width) continue; b = b ? [Math.min(b[0], q.left), Math.min(b[1], q.top), Math.max(b[2], q.right), Math.max(b[3], q.bottom)] : [q.left, q.top, q.right, q.bottom]; } }
      return b && [b[0], b[1], b[2] - b[0], b[3] - b[1]].map(Math.round); }, [sel, text]); if (t) rects[name + '_t'] = t;
    return (rects[name] = r); };
  const scrollTo = (sel, top) => p.evaluate(([sel, top]) => { const e = document.querySelector(sel); if (!e) return null; let m = e.parentElement; while (m && !(m.scrollHeight > m.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(m).overflowY))) m = m.parentElement; (m || document.scrollingElement).scrollTop += e.getBoundingClientRect().top - top; return 1; }, [sel, top]);
  // ··· More → a heading → an item: the three pictures every one of these clips begins with
  const menu = async (sec, item, name) => {
    await kitchen(); await snap('grid0'); await box('more', '.drop-group > button[onclick*="moreDrop"]');
    await p.evaluate(() => { document.querySelectorAll('#moreDrop .set-group').forEach(g => g.classList.remove('open')); toggleDrop('moreDrop'); }); await snap('more1'); await box('sec', `#moreDrop [data-sec="${sec}"] .set-head`);
    await p.evaluate(s => moreGroup(s), sec); await snap('more2'); await box('item', '#moreDrop ' + item); await p.evaluate(() => closeDrop('moreDrop'));
  };
  const done = async () => { fs.writeFileSync(`${out}/rects.json`, JSON.stringify(rects, null, 1)); await b.close(); return english; };
  return { b, c, p, w, rects, recs, photo, kitchen, menu, snap, rect, box, scrollTo, closeAll, done, lang };
}
module.exports = { start, photo, W, HH };
