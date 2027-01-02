#!/usr/bin/env node
/**
 * Windows that must fit a phone (v38.84). Run it against a local static server:
 *
 *     python3 -m http.server 8137 &
 *     node tests/phone-fit.js --port 8137
 *
 * Tony, 23 Oct 2026, two screenshots from his iPhone: "They are messy and do not fit the screen. Please adjust them
 * to a mobile use as well as the PC one. On the PC it looks very good." 👥 Family Access put six things on one line —
 * the name shrank to nothing, 💬 Chat was drawn over it, ✕ and the role menu stood outside the card; and the owner's
 * 📊 Households took the whole page sideways (its tabs ran off the screen) with a ten-column table squeezed into it.
 * Both only go wrong below about 600–700 px, where the self-test suite never looks — so this drives a real 390×844
 * phone (and 360, a small one), with stand-in people and households, and measures: nothing may stick out of its card,
 * a name must have room, and the page must not scroll sideways. A computer's width is checked too (1280): the PC look
 * Tony likes must not change, and the row of someone asking to add recipes did not fit there either.
 *
 * v39.24 — Tony, 2 Nov 2026: "the opened modals (like a recipe) do not match the screen's size. They often open too big,
 * or to the side … All modals should auto-adjust their sizes to the screen when opened." So, with a signed-in kitchen and
 * recipes with long names: on 320 px (an iPhone with Display Zoom — the header made the page 49 px wider than that) and on
 * 390 px, and on 390 px zoomed in as a phone does after a tap in a small text box, every window and menu checked here
 * must open inside what the screen shows, and the page must not be wider than the screen.
 */
function loadPlaywright() {
  for (const m of ['playwright', '/opt/node22/lib/node_modules/playwright']) {
    try { return require(m); } catch (e) { /* try the next one */ }
  }
  console.error('Could not require("playwright").');
  process.exit(2);
}
const { chromium } = loadPlaywright();
const fs = require('fs'), path = require('path');
const PORT = (function () {
  const i = process.argv.indexOf('--port');
  return (i > -1 && process.argv[i + 1]) ? process.argv[i + 1] : '8137';
})();

// v41.14 — the devices of one part are looked at side by side (each its own page), and what each prints stays together
const { AsyncLocalStorage } = require('async_hooks');
const lines = new AsyncLocalStorage(), print = console.log.bind(console);
console.log = (...a) => { const kept = lines.getStore(); if (kept) kept.push(a.join(' ')); else print(...a); };
const sideBySide = (list, look) => Promise.all(list.map(item => lines.run([], async () => { try { await look(item); } finally { print(lines.getStore().join('\n')); } })));

let failures = [];
function expect(name, cond, detail) {
  if (cond) console.log(`  ok   ${name}`);
  else { failures.push(`${name}: ${detail}`); console.log(`  FAIL ${name} — ${detail}`); }
}

async function familyAccess(page) {
  await page.evaluate(() => {
    const l = document.getElementById('loginScreen'); if (l) l.style.display = 'none';
    window._fbUser = { uid: 'uMe', email: 'owner.longname@example.com', displayName: 'Owner Longname' };
    window._household = { hid: 'hH', role: 'owner', name: 'Admin Kitchen Notes', code: 'MKN-J5DM-F9BX', ownerUid: 'uMe', ownerName: 'Owner Longname',
      ownerEmail: 'owner.longname@example.com', links: [{ hid: 'hL', name: 'Tester’s Kitchen Notes', code: 'MKN-QPMV-F5VB', at: 1 }], asking: [] };
    window.cloudLayout = () => 'households'; window.householdOf = () => null; window.householdCanManage = () => true;
    localStorage.setItem(ACCESS_STORAGE_KEY, JSON.stringify([
      { email: 'person.one@example.com', name: 'Person Schvekher-Longname', role: 'write', hhRole: 'editor', uid: 'u1' },
      { email: 'michal.d@example.com', name: 'Michal Dlongname', role: 'read', hhRole: 'viewer', uid: 'u2', asks: true },
      { email: 'gal.someone@example.com', name: '', role: 'read', hhRole: 'viewer', pending: true }]));
    openAccessControl();
  });
  await page.waitForTimeout(300);
  return page.evaluate(() => {
    const out = [];
    document.querySelectorAll('#accessOverlay .access-row').forEach(row => {
      if (!row.offsetParent) return;
      const rr = row.getBoundingClientRect(), what = row.textContent.trim().replace(/\s+/g, ' ').slice(0, 30);
      Array.from(row.children).forEach(c => {
        const r = c.getBoundingClientRect();
        if (r.width && (r.right > rr.right + 1 || r.left < rr.left - 1)) out.push(`“${what}”: ${(c.className || c.tagName)} sticks out by ${Math.round(Math.max(r.right - rr.right, rr.left - r.left))}px`);
      });
      const info = row.querySelector(':scope > .access-info');
      if (info && info.getBoundingClientRect().width < 120) out.push(`“${what}”: the name has ${Math.round(info.getBoundingClientRect().width)}px`);
      // nothing drawn over the name
      const name = row.querySelector('.access-name');
      if (name) Array.from(row.querySelectorAll('button, select')).forEach(b => {
        const a = name.getBoundingClientRect(), c = b.getBoundingClientRect();
        if (c.width && a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom) out.push(`“${what}”: ${b.textContent.trim().slice(0, 12)} is drawn over the name`);
      });
    });
    return { out, sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
}

async function households(page) {
  await page.evaluate(async () => {
    window.isAppOwner = () => true; window.feedbackInboxHere = () => true;
    const realFetch = window.fetch;
    window.fetch = async (u, o) => (String(u) === WORKER_ENDPOINT ? new Response(JSON.stringify({ notes: [], errors: [] }), { status: 200 }) : realFetch(u, o));
    await loadManagement();
    mknManage.reload = async () => true;
    await mknManage.open();
    const S = mknManage._state, now = Date.now();
    const mk = (hid, name, copy, owner, n, usd, links) => ({ key: copy + ':' + hid, hid, name, code: 'MKN-AAAA-2222', copy, remote: copy !== 'beta', owner,
      members: Array.from({ length: n }, (_, i) => ({ email: i ? 'member' + i + '@example.com' : owner, role: i ? 'viewer' : 'owner', uid: hid + i, lastSeen: now })),
      cap: 10, capSet: false, month: usd, months: [{ month: '2026-10', usd, calls: 3 }, { month: '2026-09', usd: 0, calls: 0 }],
      links: links.map(x => ({ name: x, code: 'MKN-XXXX-1111' })), referred: 1, lastSeen: now, asked: [], asking: [], left: [],
      createdAt: now, note: '', features: {}, project: 'p', reportAt: now, capped: true });
    S.rows = [mk('hA', 'Admin Kitchen Notes', 'beta', 'owner.longname@example.com', 3, 1.2, ['Tester’s Kitchen Notes']),
      mk('hF', 'Admin Kitchen Notes', 'family', 'owner.longname@example.com', 2, 0, []),
      mk('hT', 'Tester’s Kitchen Notes', 'beta', 'tester1.longname@proton.example', 1, 0.3, ['Admin Kitchen Notes'])];
    S.meter = { defaults: { cap: 2, firstMonth: 4 }, months: ['2026-10', '2026-09'], capped: true };
    S.founding = false; S.notes = []; S.errors = [];
    mknManage._render();
  });
  await page.waitForTimeout(300);
  const res = {};
  // v39.88 — one line per household; 'line' opens one (every value under it), 'all' opens every one
  for (const step of ['households', 'line', 'all', 'details', 'feedback', 'errors', 'use', 'survey']) {
    await page.evaluate(step => {
      if (step === 'line') mknManage.lineTap('beta:hA');
      else if (step === 'all') mknManage.expandAll(true);
      else if (step === 'details') mknManage.show('beta:hA'); else if (step !== 'households') mknManage.tabTo(step);
    }, step);
    await page.waitForTimeout(200);
    res[step] = await page.evaluate(() => {
      const ov = document.getElementById('manageOverlay'), vw = ov.clientWidth, wide = [];
      ov.querySelectorAll('*').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && r.right > vw + 1 && !el.closest('.mg-scroll:not(.mg-hhwrap)')) wide.push((el.className || el.tagName) + ' ' + Math.round(r.right)); });
      return { sideways: ov.scrollWidth - ov.clientWidth, wide: wide.slice(0, 4) };
    });
  }
  return res;
}

async function windowsFit(page) {
  await page.evaluate(() => {
    const l = document.getElementById('loginScreen'); if (l) l.style.display = 'none';
    window._fbUser = { uid: 'uMe', email: 'owner.longname@example.com', displayName: 'Owner Longname', emailVerified: true, providerData: [{ providerId: 'google.com' }] };
    window._household = { hid: 'hH', role: 'owner', name: 'Admin Kitchen Notes', code: 'MKN-J5DM-F9BX', ownerUid: 'uMe', ownerName: 'Owner Longname',
      links: [{ hid: 'hL', name: 'Tester’s Kitchen Notes', code: 'MKN-QPMV-F5VB', at: 1 }], asking: [] };
    recipes.length = 0;
    ['Slow-roasted lamb shoulder with pomegranate molasses, za’atar and charred lemon', 'מרק עגבניות קלויות עם בצל, שום וטימין', 'Shakshuka'].forEach((n, i) =>
      recipes.push(normalizeRecipe({ id: 9000 + i, uid: 'u' + i, name: n, category: 'Soups', emoji: '🍲', time: '1h 30m', servings: 4, difficulty: 'Medium', tags: ['family', 'holiday'],
        ingredients: [{ a: '2 tbsp', n: 'olive oil, extra-virgin, the good one from the market' }], steps: ['Heat the oil in a heavy, wide, ovenproof pot until shimmering.'],
        source: 'https://www.example.com/a/very/long/path/to/a/recipe/page/that/goes/on', updatedAt: Date.now() })));
    try { renderFilters(); renderGrid(); householdBrand(); } catch (e) {}
  });
  await page.waitForTimeout(300);
  const measure = sel => page.evaluate(sel => {
    const vv = window.visualViewport, de = document.documentElement;
    const scr = vv ? { l: vv.offsetLeft, t: vv.offsetTop, r: vv.offsetLeft + vv.width, b: vv.offsetTop + vv.height } : { l: 0, t: 0, r: innerWidth, b: innerHeight };
    const out = { page: de.scrollWidth - de.clientWidth };
    if (!sel) return out;
    const ov = document.querySelector(sel); if (!ov) return Object.assign(out, { problem: 'did not open' });
    const card = ov.matches('.drop-menu') ? ov : Array.from(ov.children).find(c => getComputedStyle(c).display !== 'none' && c.getBoundingClientRect().height > 40) || ov;
    const r = card.getBoundingClientRect();
    if (r.left < scr.l - 1 || r.top < scr.t - 1 || r.right > scr.r + 1 || r.bottom > scr.b + 1)
      out.problem = `outside the screen: ${[r.left, r.top, r.right, r.bottom].map(Math.round).join(',')} on ${[scr.l, scr.t, scr.r, scr.b].map(Math.round).join(',')}`;
    return out;
  }, sel);
  const res = { main: await measure(null) };
  const wins = [
    ['a recipe', 'openView(9000)', '#viewOverlay', 'closeView()'],
    ['a recipe in Hebrew', 'openView(9001)', '#viewOverlay', 'closeView()'],
    ['the recipe editor', 'openAddModal(9000)', '#editOverlay', "document.getElementById('editOverlay').classList.remove('open')"],
    ['··· More', "toggleDrop('moreDrop')", '#moreDrop', "closeDrop('moreDrop')"],
    ['⚙️ Settings', "toggleDrop('settingsDrop')", '#settingsDrop', "closeDrop('settingsDrop')"],
    ['Help', 'openHelp()', '#helpOverlay', "document.getElementById('helpOverlay').classList.remove('open')"],
    ['the player', 'openTourClip()', '#playerOverlay', "closeM('playerOverlay')"],   // v39.72
    // v39.74 — a recipe's source in the player: a tall clip (a reel) and a wide film, each with its "open outside" row (a stand-in address: nothing is fetched)
    ['the player, a tall clip from a video site', "openPlayer({ title: '\u{1F3AC} Cook One\u2019s shakshuka with a rather long name', titleIsData: true, embed: 'about:blank#fit', aspect: '9 / 16', outside: 'https://example.com/v/1' })", '#playerOverlay', "closeM('playerOverlay')"],
    ['the player, a wide film from a video site', "openPlayer({ title: '\u{1F3AC} Cook One\u2019s soup', titleIsData: true, embed: 'about:blank#fit', aspect: '16 / 9', outside: 'https://example.com/v/2' })", '#playerOverlay', "closeM('playerOverlay')"],
    ['👥 Family Access', 'openAccessControl()', '#accessOverlay', "document.getElementById('accessOverlay').classList.remove('open')"],
    ['📤 Share', 'toggleShare(9000)', '#shareRecipeOverlay', "document.getElementById('shareRecipeOverlay').classList.remove('open')"],
    ['a question', "askConfirm({ icon: '🔑', title: 'Reset their password?', message: 'Sends someone.with.a.long.address@example.com an e-mail.', okLabel: 'Send the e-mail' })", '#askOverlay', "document.getElementById('askOverlay').remove()"],
    ['a Service Error', "showServiceError('PERMISSION: test\\n\\nhttps://console.firebase.google.com/u/0/project/my-kitchen-notes-beta/firestore/databases/-default-/security/rules')", '#serviceErrorOverlay', "document.getElementById('serviceErrorOverlay').remove()"],
  ];
  // v39.25 — a finger a little off a small button still lands on it (an invisible margin round the header's round
  // buttons and a card's ❤️, which are drawn 24–28 px)
  res['a tap just beside a small button'] = await page.evaluate(() => {
    const out = { page: 0 }, miss = [];
    if (!matchMedia('(pointer: coarse)').matches) return out;
    [['the header\u2019s ⚙️', '#settingsBtn'], ['a card\u2019s ❤️', '#recipeGrid .fav-btn']].forEach(([what, sel]) => {
      const el = document.querySelector(sel); if (!el) { miss.push(what + ' is not there'); return; }
      if (el.getBoundingClientRect().bottom > innerHeight) el.scrollIntoView({ block: 'center' });   // below the fold on 320 px
      const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top - 6;
      if (y < 0) return;
      const hit = document.elementFromPoint(x, y);
      if (!hit || !(hit === el || el.contains(hit))) miss.push(`a tap 6 px above ${what} landed on ${hit ? (hit.id || hit.className || hit.tagName) : 'nothing'}`);
    });
    window.scrollTo(0, 0);
    if (miss.length) out.problem = miss.join('; ');
    return out;
  });
  // v39.25 — a notice with a button: its words beside or above the button, not one word to a line (the backup reminder,
  // centred with left:50%, had half the screen to lay out in)
  res['a notice with a button'] = await page.evaluate(async () => {
    toastAction('💾 No backup has been taken yet', 'Back up now', function () {}, 9000);
    await new Promise(r => setTimeout(r, 450));
    const t = document.getElementById('toast'), span = t.querySelector('span'), vv = window.visualViewport;
    const r = t.getBoundingClientRect(), sr = span.getBoundingClientRect(), out = { page: 0 };
    const lines = span.getClientRects().length;   // one box per line of an inline element
    // (a notice is not a window: on a page zoomed in it is not fitted to the screen — checked at the normal zoom only)
    if (vv && Math.abs(vv.scale - 1) > 0.01) { toastHide(t); return out; }
    if (sr.width < 100 || lines > 2) out.problem = `its words are ${Math.round(sr.width)} px wide over ${lines} lines`;
    if (r.left < -1 || r.right > document.documentElement.clientWidth + 1) out.problem = 'it sticks out of the screen';
    toastHide(t);
    return out;
  });
  // v41.57 (the audit of 29 Dec 2026, looked at on 320 px) — a short notice of many words ("✅ Backup saved! 10 recipes, 0 photos, 11 languages") was
  // kept on one line and ran off the screen; and in the shopping list's 📝 Details nothing was left of the amount between − and +
  res['a short notice'] = await page.evaluate(async () => {
    toast('✅ Backup saved! 10 recipes, 0 photos, 11 languages'); await new Promise(r => setTimeout(r, 450));
    const t = document.getElementById('toast'), r = t.getBoundingClientRect(), vv = window.visualViewport, out = { page: 0 };
    if (!(vv && Math.abs(vv.scale - 1) > 0.01) && (r.left < -1 || r.right > document.documentElement.clientWidth + 1)) out.problem = `it runs from ${Math.round(r.left)} to ${Math.round(r.right)} px`;
    toastHide(t); return out;
  });
  res['🛒 the amount in 📝 Details'] = await page.evaluate(async () => {
    openShop(); shopAddMany([{ n: 'Milk', a: '1000 ml' }]); shopChange(shopIdOf('Milk')); await new Promise(r => setTimeout(r, 350));
    const i = document.getElementById('shopCA'), out = { page: 0 };
    if (i.scrollWidth > i.clientWidth) out.problem = `1000 does not fit its box of ${i.clientWidth} px`;
    closeM('shopChangeOverlay'); closeM('shopOverlay'); return out;
  });
  for (const [label, open, sel, close] of wins) {
    // `void`: a question's window answers only when someone presses a button — not waited for here
    try { await page.evaluate('void (' + open + ')'); } catch (e) { res[label] = { problem: 'could not open: ' + String(e.message || e).slice(0, 80) }; continue; }
    await page.waitForTimeout(450);
    res[label] = await measure(sel);
    try { await page.evaluate(close); } catch (e) { /* closed already */ }
    await page.waitForTimeout(120);
  }
  return res;
}

(async () => {
  const browser = await chromium.launch();
  // v39.24 — every window opens inside what the screen shows: a small screen, a usual one, and one zoomed in
  await sideBySide([[320, 690, 1, 'an iPhone with Display Zoom'], [390, 844, 1, 'iPhone'], [390, 844, 1.25, 'iPhone, zoomed in after a tap in a text box']], async ([w, h, zoom, label]) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const crashes = [];
    page.on('pageerror', e => crashes.push(String(e && e.message || e)));
    await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => typeof i18nAsk === 'function' && typeof openView === 'function', null, { timeout: 60000 });   // every script of the page in: a busy machine calls the network idle before that
    if (zoom !== 1) { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: zoom }); await page.waitForTimeout(300); }
    console.log(`\n${label} (${w}px${zoom !== 1 ? ', zoom ' + zoom : ''}): the windows`);
    const res = await windowsFit(page);
    Object.keys(res).forEach(k => expect(k === 'main' ? 'the page is not wider than the screen' : `${k}: opens inside the screen`,
      !res[k].problem && res[k].page <= 0, res[k].problem || `the page is ${res[k].page}px wider than the screen`));
    expect('no page errors', !crashes.length, crashes.join(' | '));
    await ctx.close();
  });
  // v39.29 — the Self Test window's ▶ Execute row on the screen (Tony's iPhone, 3 Nov 2026: "the Execute button is placed
  // too low on the screen"): Safari tabs on an iPhone 15 and an SE, a small Android, and the installed app on an
  // iPhone 15 with its notch band and home bar — env() is 0 in Chromium, so --top-safe / --bottom-safe stand in for it.
  await sideBySide([[393, 659, 'an iPhone 15, Safari tab'], [375, 548, 'an iPhone SE, Safari tab'], [360, 640, 'a small Android phone'],
                                     [393, 852, 'an iPhone 15, the installed app', { top: 83, bottom: 34 }]], async ([w, h, label, safe]) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => typeof i18nAsk === 'function' && typeof openView === 'function', null, { timeout: 60000 });   // every script of the page in: a busy machine calls the network idle before that
    if (safe) await page.addStyleTag({ content: `:root { --top-safe: ${safe.top}px; --bottom-safe: ${safe.bottom}px; }` });
    const r = await page.evaluate(async (bar) => {
      const l = document.getElementById('loginScreen'); if (l) l.style.display = 'none';
      try { setSelfTestsEnabled(true); } catch (e) {}
      await loadSelfTests(); await openSelfTest();
      await new Promise(res => setTimeout(res, 700));
      const m = document.getElementById('selfTestModal').getBoundingClientRect(), x = document.getElementById('selfTestRunBtn').getBoundingClientRect();
      const list = document.getElementById('selfTestList').getBoundingClientRect(), floor = innerHeight - bar, out = {};
      if (x.bottom > m.bottom + 0.5) out.problem = `▶ Execute ends ${Math.round(x.bottom - m.bottom)} px below the window's edge`;
      else if (x.bottom > floor + 0.5) out.problem = `▶ Execute ends ${Math.round(x.bottom - floor)} px under the home bar or off the screen`;
      else if (list.height < 90) out.problem = `the list of tests is only ${Math.round(list.height)} px tall`;
      return out;
    }, safe ? safe.bottom : 0);
    expect(`the Self Test window, ${label} (${w}×${h}): ▶ Execute on the screen`, !r.problem, r.problem);
    await ctx.close();
  });
  // v41.13 — a newcomer's own windows: every button can be reached. The beta's welcome is longer than any phone; its card
  // did not scroll, so its two buttons lay below the screen's edge, out of reach (23 Dec 2026, the audit of a first visit).
  await sideBySide([[390, 664, 'en'], [375, 553, 'en'], [390, 664, 'he'], [360, 640, 'de'], [390, 844, 'en'], [844, 390, 'en'], [1280, 720, 'en']], async ([w, h, lang]) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900 });
    const page = await ctx.newPage();
    await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => typeof i18nAsk === 'function' && typeof openView === 'function', null, { timeout: 60000 });   // every script of the page in: a busy machine calls the network idle before that
    if (lang !== 'en') {
      await page.evaluate(async (l) => { const d = await (await fetch('i18n/' + l + '.json')).json();
        localStorage.setItem('tonys_i18n_' + l, JSON.stringify({ strings: d.strings, updatedAt: Date.now() })); localStorage.setItem('tonys_ui_lang', l); }, lang);
      await page.reload({ waitUntil: 'networkidle' });
    }
    const out = await page.evaluate(async () => {
      const l = document.getElementById('loginScreen'), sleep = ms => new Promise(r => setTimeout(r, ms)), res = {};
      document.querySelectorAll('#askOverlay, #setupWiz').forEach(e => e.remove());
      const look = async (name, ov, block) => {
        await sleep(700); const bad = [];
        for (const b of ov.querySelectorAll('button')) {
          if (!b.getClientRects().length) continue;
          b.scrollIntoView({ block: block || 'nearest' }); if (block && innerHeight < 500) scrollBy(0, -innerHeight * .33);   // (a phone on its side: under the bar of filters)
          await sleep(30);
          // 26 Dec 2026: what only passes over the page (a window still fading out on a slow machine) gets 1.2 s to go; what stays is named
          let r, hit, ok = false;
          for (let k = 0; k < 20 && !ok; k++) { if (k) await sleep(60); r = b.getBoundingClientRect(); hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); ok = r.bottom <= innerHeight && r.top >= 0 && !!hit && (hit === b || b.contains(hit)); }
          if (!ok) bad.push(`“${b.textContent.trim()}” at ${Math.round(r.top)}–${Math.round(r.bottom)} of ${innerHeight}` + (hit && !b.contains(hit) ? `, under ${hit.id ? '#' + hit.id : hit.tagName.toLowerCase() + '.' + String(hit.className).split(' ')[0]}` : ''));
        }
        const wide = ov.scrollWidth - ov.clientWidth; if (wide > 1) bad.push(`${wide}px wider than the screen`);
        res[name] = bad; if (ov.id !== 'firstRecipeCard') ov.remove();
      };
      // v41.14 — with every way in, "by invitation" and the way back to English: the fullest the welcome can be
      window.toast = () => {};   // (a notice over the page is there for a moment; what is asked here is the page)
      _hhFoundingOpen = false; window._setupLangAuto = 'he'; ['google', 'apple', 'microsoft', 'password'].forEach(k => { window._signInOverride[k] = true; });
      localStorage.setItem('mkn_invited', JSON.stringify({ k: 'x'.repeat(32), to: 'somebody.with.a.very.long.name.indeed@a-long-company-name.example.com', at: Date.now() }));
      await look('the welcome, by the link of an invitation', setupWelcome()); localStorage.removeItem('mkn_invited');
      // v41.16 — a taste before registering
      await look('a taste first', setupTaste());
      const long = { recipe: { name: 'Slow-roasted shoulder of lamb with pomegranate molasses and buttermilk', servings: '6–8', prep: '4 h 30 min', ingredients: Array.from({ length: 14 }, (x, i) => ({ a: '250 g', n: 'ingredient number ' + i })),
        steps: Array.from({ length: 9 }, () => 'Stir, cover and leave it alone for a good while; https://a-very-long-address.example.com/without/a/single/space/in/it') }, at: Date.now() };
      const ts = setupTasteShow(long), kb = ts.querySelector('#swKeep').getBoundingClientRect(); await look('a taste first: the recipe', ts);
      if (kb.bottom > innerHeight) res['a taste first: the recipe'].push('the button waits below the screen');
      localStorage.setItem('mkn_taste', JSON.stringify(long)); await look('the welcome, a recipe waiting', setupWelcome()); localStorage.removeItem('mkn_taste'); _workerHealth = { ok: true, taste: true };
      // v41.84 — a recipe they were sent is their invitation; a code by e-mail in place of a password
      localStorage.setItem('mkn_gift_keep', JSON.stringify({ id: 'GiftDoorabcdefghijklmnop', name: long.recipe.name, open: true, at: Date.now() })); await look('the welcome, by a recipe they were sent', setupWelcome()); localStorage.removeItem('mkn_gift_keep');
      await look('a code in place of a password', setupCode('somebody.with.a.very.long.name.indeed@a-long-company-name.example.com')); _code = { email: 'somebody.with.a.very.long.name.indeed@a-long-company-name.example.com', ticket: 'T', back: setupCode }; await look('the six digits', codePage(10)); _code = null;
      await look('the first-visit welcome', setupWelcome()); await look('the account page', setupAccount(true)); if (l) l.style.display = 'none';
      await look('the beta’s welcome', testerWelcome());
      legalShowGate(null, { preview: true }); for (let i = 0; i < 40 && document.getElementById('tgAll') && document.getElementById('tgAll').hidden; i++) await sleep(50);
      const go = document.getElementById('tgGo'), gr = go.getBoundingClientRect(); go.disabled = false;
      await look('the kitchen rules, in short', document.getElementById('termsGate'));
      if (gr.bottom > innerHeight && innerHeight > 500) res['the kitchen rules, in short'].push(`the button waits below the screen, at ${Math.round(gr.bottom)} of ${innerHeight}`);
      window._firstCardPreview = true; firstRecipeCard(); await look('“Bring your first recipe”', document.getElementById('firstRecipeCard'), 'center');
      window._firstCardPreview = false; firstRecipeCard();
      // v41.85 — Help in a line above the recipes, for whoever has no card
      const was = [window._fbUser, window._household, recipes]; window._tipsUnderTest = true; localStorage.removeItem('mkn_tip_help');
      window._fbUser = window._fbUser || { uid: 'u', email: 'a@example.com', getIdToken: async () => 't' }; window._household = { hid: 'hX', name: 'K', role: 'member' }; if (!recipes.length) recipes = [normalizeRecipe({ id: 97010, uid: 'own-1', name: 'Mine', ingredients: [], steps: ['x'] })];
      if (tipHelpLine()) { scrollTo(0, 0); await look('“Ask Help” above the recipes', document.getElementById('tip_help'), innerHeight < 500 ? 'center' : 'end'); }   // (the top bar stays on the screen: a line scrolled to the middle of a small phone is under it) else res['“Ask Help” above the recipes'] = ['the line is not drawn'];
      window._tipsUnderTest = false; window._fbUser = was[0]; window._household = was[1]; recipes = was[2]; localStorage.removeItem('mkn_tip_help'); tipHelpLine();
      const kindWas = window.setupDeviceKind;
      for (const k of ['ios', 'android', 'ext']) { window.setupDeviceKind = () => k; setupDeviceStep({ uid: 'p' }, { preview: true }); await look(`this device’s Save button (${k})`, document.getElementById('setupWiz')); }
      // v41.35 — Google Play's button in a closed test, before and after the tap: the tallest this page gets
      const playWas = window.playUrl; window.playUrl = () => 'https://play.google.com/apps/testing/community.mykitchennotes.app'; window.setupDeviceKind = () => 'android';
      setupDeviceStep({ uid: 'p' }, { preview: true }); await look('this device’s Save button (Google Play)', document.getElementById('setupWiz'));
      setupDeviceStep({ uid: 'p' }, { preview: true }); document.getElementById('swDone').hidden = false; await look('this device’s Save button (Google Play, tapped)', document.getElementById('setupWiz')); window.playUrl = playWas;
      window.setupDeviceKind = kindWas; document.documentElement.classList.remove('setup-first');
      const so = document.getElementById('signOutBtn'); if (so) so.style.display = 'inline';
      setDriveStatus('synced', '☁️ Shared · ', 'somebody.with.a.long.name@example.com'); await sleep(200);   // no name set: the address
      const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      res['signed in by an e-mail address'] = wide > 0 ? [`the page is ${wide}px wider than the screen`] : [];
      const ask = (m, c, o) => { askChoice(m, c.map((x, i) => ({ value: i, label: x, primary: !i })), Object.assign({ notebook: true, noBackdrop: true }, o)); return document.getElementById('askOverlay'); };
      await look('confirm your e-mail', ask(HH_WELCOME.proof.replace('{1}', 'somebody.with.a.long.name@example.com'), ['✅ I opened the link — let me in', '📨 Send it again', '🔗 I have an invitation link'],
        { icon: '📬', title: 'One last step: confirm your e-mail', cancelLabel: '👋 Not now — sign me out' }));
      await look('start your own collection', ask(HH_WELCOME.open, ['🏠 Start my own recipe collection', '🔗 I have an invitation link'], { icon: '👋', title: 'Welcome to My Kitchen Notes', cancelLabel: '👋 Not now — sign me out' }));
      return res;
    });
    Object.keys(out).forEach(k => expect(`a first visit, ${w}×${h} ${lang}: ${k}: every button in reach`, !out[k].length, out[k].join('; ')));
    await ctx.close();
  });
  await sideBySide([[390, 844, 'iPhone'], [360, 740, 'a small phone'], [1280, 900, 'a computer']].flatMap(d => ['dark', 'light'].map(scheme => [...d, scheme])), async ([w, h, label, scheme]) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, isMobile: w < 600, hasTouch: w < 600 });
    const page = await ctx.newPage();
    const crashes = [];
    page.on('pageerror', e => crashes.push(String(e && e.message || e)));
    await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => typeof i18nAsk === 'function' && typeof openView === 'function', null, { timeout: 60000 });   // every script of the page in: a busy machine calls the network idle before that
    console.log(`\n${label} (${w}px, ${scheme})`);
    const fa = await familyAccess(page);
    expect(`👥 Family Access: every row inside its card, names with room`, !fa.out.length, fa.out.join('; '));
    expect(`👥 Family Access: the page does not scroll sideways`, fa.sideways <= 0, `${fa.sideways}px`);
    await page.evaluate(() => { const o = document.getElementById('accessOverlay'); if (o) o.classList.remove('open'); });
    const hh = await households(page);
    Object.keys(hh).forEach(k => expect(`📊 Households (${k}): fits the width`, hh[k].sideways <= 0 && !hh[k].wide.length,
      `${hh[k].sideways}px sideways; too wide: ${hh[k].wide.join(', ')}`));
    expect('no page errors', !crashes.length, crashes.join(' | '));
    await ctx.close();
  });
  // v41.17 — ··· More, 📁 Files and + Add Recipe: inside the screen in every language (Tony, 25 Dec 2026, on Android: "The
  // '+Add Recipe' button is cut off … I can drag the buttons' line right and left"); v41.47 — and 🛒 beside them, on one line at 320 px too
  console.log('\nthe header\u2019s four buttons:');
  await sideBySide(['en', ...fs.readdirSync(path.join(__dirname, '..', 'i18n')).map(f => (/^([a-z]{2})\.json$/.exec(f) || [])[1]).filter(Boolean)], async lang => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), page = await ctx.newPage();
    if (lang !== 'en') { const strings = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'i18n', lang + '.json'), 'utf8')).strings;
      await page.addInitScript(([l, s]) => { try { localStorage.setItem('tonys_ui_lang', l); localStorage.setItem('tonys_i18n_' + l, JSON.stringify({ strings: s, updatedAt: Date.now() })); } catch (e) {} }, [lang, strings]); }
    await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => typeof openView === 'function');
    if (lang !== 'en') await page.waitForFunction(() => !/More/.test(document.querySelector('.header-actions .drop-group > .btn').textContent), null, { timeout: 15000 }).catch(() => {});
    await page.evaluate(() => { document.getElementById('loginScreen').style.display = 'none'; }); const wrong = [];
    for (const w of [320, 360, 390, 412]) { await page.setViewportSize({ width: w, height: 844 }); await page.waitForTimeout(80);
      const r = await page.evaluate(() => { const b = [...document.querySelectorAll('.header-actions .drop-group > .btn, .header-actions > .hdr-shop')], R = b.map(x => x.getBoundingClientRect());
        return { n: b.length, out: R.some(x => x.right > innerWidth - 2 || x.left < 2), cut: b.some(x => x.scrollWidth > x.clientWidth + 1), lines: new Set(R.map(x => Math.round(x.top))).size, side: document.documentElement.scrollWidth - innerWidth }; });
      if (r.n !== 4 || r.out || r.cut || r.side > 0 || r.lines > 1) wrong.push(w + ' px: ' + JSON.stringify(r)); }
    expect(`${lang}: all four inside the screen, on one line`, !wrong.length, wrong.join('; '));
    // v41.83 — and while a time runs beside them (⏳ or 🥚): 🛒 stays in the row (it was pushed to a line of its own)
    await page.evaluate(() => { document.getElementById('ktmPill').style.display = ''; document.getElementById('ktmPillTime').textContent = '12:30'; }); const late = [];
    for (const w of [360, 390, 412]) { await page.setViewportSize({ width: w, height: 844 }); await page.waitForTimeout(80);
      const r = await page.evaluate(() => { headerFit(); const b = [...document.querySelectorAll('.header-actions .drop-group > .btn, .header-actions > .hdr-shop, #ktmPill')], R = b.map(x => x.getBoundingClientRect());
        return { n: b.length, out: R.some(x => x.right > innerWidth - 2 || x.left < 2), cut: b.filter(x => x.scrollWidth > x.clientWidth + 1).length, lines: new Set(R.map(x => Math.round(x.top))).size }; });
      if (r.n !== 5 || r.out || r.cut || r.lines > 1) late.push(w + ' px: ' + JSON.stringify(r)); }
    expect(`${lang}: with a running time beside them, still one line`, !late.length, late.join('; ')); await ctx.close();
  });
  // v41.23 — the welcome's title: the app's name in one piece, its wave beside it (Tony, 25 Dec 2026, in Hebrew: "My kitchen
  // notes is broken into 2 lines")
  console.log('\nthe welcome\u2019s title:');
  await sideBySide(['en', ...fs.readdirSync(path.join(__dirname, '..', 'i18n')).map(f => (/^([a-z]{2})\.json$/.exec(f) || [])[1]).filter(Boolean)], async lang => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), page = await ctx.newPage();
    if (lang !== 'en') { const strings = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'i18n', lang + '.json'), 'utf8')).strings;
      await page.addInitScript(([l, s]) => { try { localStorage.setItem('tonys_ui_lang', l); localStorage.setItem('tonys_i18n_' + l, JSON.stringify({ strings: s, updatedAt: Date.now() })); } catch (e) {} }, [lang, strings]); }
    await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => typeof setupWelcome === 'function' && typeof openView === 'function');
    if (lang !== 'en') await page.waitForFunction(() => i18nAsk('Welcome to My Kitchen Notes! \u{1F44B}') !== 'Welcome to My Kitchen Notes! \u{1F44B}', null, { timeout: 15000 }).catch(() => {});
    const wrong = [];
    for (const w of [320, 360, 390, 412]) { await page.setViewportSize({ width: w, height: 844 });
      const r = await page.evaluate(async () => { _setupPreview = true; const ov = setupWelcome(), el = ov.querySelector('#swTitle'), text = el.textContent, look = getComputedStyle(el);
        // the title's own font: the welcome adds its stylesheet as it opens (legalFonts), so `fonts.ready` can answer before the font is even known, and the stand-in is wider (GitHub, 25 Dec)
        const sheet = document.getElementById('legalFonts'); if (!sheet.sheet) await new Promise(r => { sheet.onload = sheet.onerror = r; });
        await document.fonts.load(look.fontWeight + ' ' + look.fontSize + ' ' + look.fontFamily, text); await new Promise(r => setTimeout(r, 150));
        const at = document.createRange(), box = el.getBoundingClientRect(), spot = [];
        const walk = document.createTreeWalker(el, 4); let n; while ((n = walk.nextNode())) for (let i = 0; i < n.length; i++) { at.setStart(n, i); at.setEnd(n, i + 1); const q = at.getBoundingClientRect(); spot.push(q.width ? Math.round(q.top + q.height / 2) : null); }
        const line = i => { while (i >= 0 && spot[i] === null) i--; return spot[i]; }, same = (a, b) => a === null || b === null || Math.abs(a - b) < 16;
        const k = text.indexOf('My Kitchen Notes'), wave = text.indexOf('\u{1F44B}'), before = text.slice(0, wave).trimEnd().length - 1;
        return { broken: k >= 0 && !same(line(k), line(k + 15)), alone: wave > 0 && !same(line(before), line(wave)), wide: el.scrollWidth > Math.ceil(box.width) + 1 || ov.scrollWidth > innerWidth, text }; });
      if (r.broken || r.alone || r.wide) wrong.push(w + ' px: ' + JSON.stringify(r)); }
    expect(`${lang}: the name in one piece, the wave beside it`, !wrong.length, wrong.join('; ')); await ctx.close();
  });
  await browser.close();
  if (failures.length) {
    console.log(`\n${failures.length} failure(s):`);
    failures.forEach(f => console.log('  - ' + f));
    process.exit(1);
  }
  console.log('\nevery window checked fits');
})();
