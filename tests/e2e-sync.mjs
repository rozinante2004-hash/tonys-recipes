#!/usr/bin/env node
/**
 * End-to-end sync tests (v36.71, go-public WP-A step 2).
 *
 * The app, in real browsers, signed in, syncing through a REAL Firestore — the
 * Firebase emulator — as several devices at once. Until this file the suite had
 * never once run the app signed in: every sync test used a fake database built
 * inside the test, which checks what the code does with an answer, never
 * whether the answer is right. This checks the whole round trip, against the
 * published rules, with the same Firebase SDK version the live app loads.
 *
 *     cd <a folder with firebase-tools@13, @firebase/rules-unit-testing@5,
 *        firebase@<the version index.html loads> and playwright installed>
 *     npx firebase emulators:exec --only firestore,auth --project demo-tonys \
 *       "node <repo>/tests/e2e-sync.mjs"
 *
 * It serves the app itself, from a small local server that adds the two
 * emulator addresses to the page's Content-Security-Policy on the way out. (A
 * page rewritten by the browser test tool instead counts as coming from the
 * internet, and Chrome then refuses to let it reach 127.0.0.1 at all.)
 *
 * Nothing here can touch the family's data. The app only uses the emulator when
 * it is served from this computer's own address AND the test sets
 * __FIREBASE_EMULATOR__ before the page loads AND the project is a `demo-` one
 * (which the SDK guarantees never reaches a real backend).
 *
 * The Firebase SDK is served from node_modules in place of www.gstatic.com, so
 * the test does not depend on reaching Google's CDN — and is pinned to the
 * version the app asks for (a mismatch fails the run rather than testing a
 * different SDK from the one the family's phones load).
 */
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL, fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..');
const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf('--' + n); return i > -1 ? argv[i + 1] : d; };
let PORT = 0;                     // chosen when the local server starts
const EMU = { host: '127.0.0.1', firestorePort: 8085, authPort: 9099, projectId: 'demo-tonys' };
// v36.85 (WP-D) — `--layout households` runs the same checks with every
// household in its own space (APP_CONFIG.dataLayout = 'households', rules from
// the HOUSEHOLDS part of firestore.rules), plus the household-only ones: places kept by
// e-mail being taken up, a newcomer founding a separate household, and joining
// by invitation link. The family's household is seeded as `e2e-home`.
const LAYOUT = arg('layout', process.env.E2E_LAYOUT || 'shared');
const HH = LAYOUT === 'households';
let SERVE_HH = HH;      // the layout the served page runs in — switched mid-run by the move test
let HID = null;   // the household the owner founds at first sign-in
let SEED = null, SEED_AT = 0;
// The household the owner founded, filled as the family's will be at
// migration: its recipes, and a place kept for each member's address.
async function fillHousehold(hid) {
  await env.withSecurityRulesDisabled(async ctx => {
    const db = ctx.firestore(), h = 'households/' + hid;
    await fs.updateDoc(fs.doc(db, h), { name: 'E2E family' });
    await fs.setDoc(fs.doc(db, h + '/recipes/4000'), { r: JSON.stringify(SEED), updatedAt: SEED_AT, id: 4000 });
    await fs.setDoc(fs.doc(db, h + '/state/meta'), { nextId: 5000, ids: [4000], schema: 2, updatedAt: SEED_AT });
    await fs.setDoc(fs.doc(db, 'pending/' + hid + ':' + WRITER), { hid, email: WRITER, role: 'editor' });
    await fs.setDoc(fs.doc(db, 'pending/' + hid + ':' + READER), { hid, email: READER, role: 'viewer' });
  });
}
const uidOnPage = d => d.page.evaluate(() => window._fbUser && window._fbUser.uid);

// Dependencies come from the folder the test is run in (CI installs them there),
// then from the repo, then from this sandbox's global install.
const reqCwd = createRequire(path.join(process.cwd(), 'noop.js'));
const reqRepo = createRequire(path.join(repo, 'noop.js'));
function resolveDep(name) {
  for (const r of [reqCwd, reqRepo]) { try { return r.resolve(name); } catch (e) {} }
  const g = '/opt/node22/lib/node_modules/' + name;
  if (existsSync(g)) return g;
  throw new Error('cannot find ' + name + ' — install it in the folder you run this from');
}
const { chromium } = reqCwd(resolveDep('playwright'));
const rut = await import(pathToFileURL(resolveDep('@firebase/rules-unit-testing')).href);
const fs = await import(pathToFileURL(resolveDep('firebase/firestore')).href);
const sdkDir = path.dirname(resolveDep('firebase/package.json'));
const sdkVersion = JSON.parse(readFileSync(path.join(sdkDir, 'package.json'), 'utf8')).version;

const html = readFileSync(path.join(repo, 'index.html'), 'utf8');
// v38.29 — the app serves the SDK itself (vendor/firebase-<version>/), no longer from www.gstatic.com.
const wantSdk = (html.match(/vendor\/firebase-([\d.]+)\/firebase-app-compat\.js/) || [])[1];
if (wantSdk !== sdkVersion) {
  console.error(`the app loads Firebase ${wantSdk}, but ${sdkVersion} is installed here — install firebase@${wantSdk}`);
  process.exit(2);
}
// v38.27 — the app knows its owner only by a salted fingerprint of the address (ownerKeyOf
// in index.html), so the run uses a stand-in owner and serves the page with its fingerprint.
const OWNER  = 'owner@e2e.example';
const OWNER_KEY = 'sha256:' + createHash('sha256').update('mkn-owner|' + OWNER).digest('hex');
const OWNER_KEYS_RE = /ownerKeys:(\s*)Object\.freeze\(\[[^\]]*\]\)/;   // v38.29 — a list of fingerprints
if (!OWNER_KEYS_RE.test(html)) throw new Error('could not find the page\'s owner fingerprints');
const WRITER = 'writer@example.com';
const READER = 'reader@example.com';

// The published rules, filled in the way the app fills them.
const q = list => list.map(e => '"' + e + '"').join(', ');
const rules = readFileSync(path.join(repo, 'firestore.rules'), 'utf8')
  .replace(/\{\{APP_ADMINS\}\}/g, '"' + OWNER + '"')
  .replace(/\{\{READ\}\}/g,  q([OWNER, WRITER, READER]))
  .replace(/\{\{WRITE\}\}/g, q([OWNER, WRITER]))
  .replace(/\{\{ADMIN\}\}/g, q([OWNER]));
const env = await rut.initializeTestEnvironment({
  projectId: EMU.projectId,
  firestore: { rules, host: EMU.host, port: EMU.firestorePort }
});
await env.clearFirestore();
await env.withSecurityRulesDisabled(async ctx => {
  const db = ctx.firestore();       // ONCE: each call re-applies emulator settings, and a second one throws
  // A family cloud always has its meta record; an EMPTY cloud is a different
  // first-run path ("nothing to load"), and not the one being tested here.
  // …and at least one recipe: only a load that brings something down counts
  // as a completed sync in the app, which is right for a real family cloud.
  const t0 = Date.now() - 60000;
  const seed = { id: 4000, uid: 'e2e-seed', name: 'E2E seed stew', emoji: '🍲', category: 'Dinner', difficulty: 'Easy',
                 prep: '1 h', servings: '4', ingredients: [{ a: '1', n: 'carrot' }], steps: ['Stew.'], updatedAt: t0 };
  SEED = seed; SEED_AT = t0;
  if (HH) {
    // Filled in once the owner has founded the household (see below).
  } else {
    await fs.setDoc(fs.doc(db, 'shared/recipe_4000'), { r: JSON.stringify(seed), updatedAt: t0, id: 4000 });
    await fs.setDoc(fs.doc(db, 'shared/meta'), { nextId: 5000, ids: [4000], schema: 2, updatedAt: t0 });
    // The app's languages, where every copy reads them (v36.88).
    await fs.setDoc(fs.doc(db, 'shared/i18n_he'), { strings: { 'Save': 'שמור', 'Search recipes, ingredients…': 'חיפוש מתכונים, מרכיבים…' }, count: 2 });
    await fs.setDoc(fs.doc(db, 'shared/i18n_index'), { langs: { he: { at: t0, count: 2 } }, probed: true });
    await fs.setDoc(fs.doc(db, 'shared/access'), { members: [
      { email: WRITER, role: 'write' }, { email: READER, role: 'read' } ], updatedAt: Date.now() });
  }
});
// Reads straight from the emulator's REST API as its "owner", which bypasses
// the rules — what is REALLY in the cloud, not what any device believes.
function fromValue(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(fromValue);
  if ('mapValue' in v) { const o = {}; Object.entries(v.mapValue.fields || {}).forEach(([k, x]) => { o[k] = fromValue(x); }); return o; }
  return null;
}
async function restDoc(docPath) {
  const r = await fetch(`http://${EMU.host}:${EMU.firestorePort}/v1/projects/${EMU.projectId}/databases/(default)/documents/${docPath}`,
                        { headers: { Authorization: 'Bearer owner' } });
  if (r.status === 404) return null;
  const j = await r.json();
  return fromValue({ mapValue: { fields: j.fields || {} } });
}
// A document by its first-layout name, wherever the layout under test keeps it.
function cloudDoc(id) {
  if (!HH) return restDoc('shared/' + id);
  const h = 'households/' + HID + '/';
  if (id.startsWith('recipe_')) return restDoc(h + 'recipes/' + id.slice(7));
  if (id.startsWith('photo_'))  return restDoc(h + 'photos/' + id.slice(6));
  return restDoc(h + 'state/' + id);
}
const cloudRecipe = async id => { const d = await cloudDoc('recipe_' + id); return d && d.r ? JSON.parse(d.r) : d; };

let failures = 0;
function ok(name, cond, detail) {
  if (cond) console.log('  ok   ' + name);
  else { failures++; console.log('  FAIL ' + name + (detail ? ' — ' + detail : '')); }
}
async function until(fn, ms = 15000, step = 250) {
  const t0 = Date.now();
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() - t0 > ms) return v;
    await new Promise(r => setTimeout(r, step));
  }
}

// The app, served from the repository — with the emulator addresses added to
// its Content-Security-Policy. Only this test's copy; the published page is
// untouched.
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json',
                '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(repo, path.normalize(p));
  if (!file.startsWith(repo) || !existsSync(file)) { res.writeHead(404); res.end(); return; }
  let body = readFileSync(file);
  if (p === '/index.html') {
    body = body.toString('utf8').replace(/(<meta http-equiv="Content-Security-Policy" content="[^"]*?connect-src )/,
      `$1http://${EMU.host}:${EMU.authPort} http://${EMU.host}:${EMU.firestorePort} `);
    // v37.56 — the family's copy runs in households now, so the layout is SET
    // either way (the move test still starts in the first layout).
    if (!/dataLayout:\s*'(shared|households)'/.test(body)) throw new Error('could not find the page\'s data layout');
    body = body.replace(/dataLayout:(\s*)'(shared|households)'/, "dataLayout:$1'" + (SERVE_HH ? 'households' : 'shared') + "'");
    body = body.replace(OWNER_KEYS_RE, "ownerKeys:$1Object.freeze(['" + OWNER_KEY + "'])");
    if (SERVE_HH) {
      // v37.03 — and any address may sign in: a password, or a link by e-mail.
      const b2 = body;
      body = body.replace(/(password:\s*)false/, '$1true').replace(/(emailLink:\s*)false/, '$1true');
      if (body === b2) throw new Error('could not switch on the other ways to sign in');
    }
  }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  res.end(body);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
PORT = server.address().port;

const browser = await chromium.launch({ args: ['--disable-renderer-backgrounding',
  '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
const devices = [];

// One device: its own browser profile (so its own localStorage and IndexedDB,
// exactly like a second phone), signed in as `email`.
// v41.46 — a phone with the shopping list's own icon: the page at its address, and nobody signs in
async function iconPhone(address) {
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(String(e.message)));
  await ctx.route(/www\.gstatic\.com\/firebasejs\/[\d.]+\/(firebase-[a-z-]+\.js)$/, r => r.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: readFileSync(path.join(sdkDir, r.request().url().split('/').pop())) }));
  await ctx.route(/workers\.dev|accounts\.google\.com/, r => r.fulfill({ status: 503, body: '' }));
  await ctx.addInitScript(emu => { window.__FIREBASE_EMULATOR__ = emu; }, EMU);
  await page.goto(`http://127.0.0.1:${PORT}/${address}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!document.getElementById('shopOverlay'), null, { timeout: 20000 });
  return { ctx, page, errors, label: 'P (icon)' };
}
async function device(label, email, opts = {}) {
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1100, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message)));
  if (process.env.E2E_DEBUG) {
    page.on('requestfailed', r => console.log('    [' + label + '] request failed: ' + r.url().slice(0, 90) + ' — ' + (r.failure() && r.failure().errorText)));
    page.on('console', m => { if (/error|refused|CSP|Content Security/i.test(m.text())) console.log('    [' + label + '] console: ' + m.text().slice(0, 160)); });
  }
  await ctx.route(/www\.gstatic\.com\/firebasejs\/[\d.]+\/(firebase-[a-z-]+\.js)$/, (route) => {
    const file = route.request().url().split('/').pop();
    // As www.gstatic.com does: the page loads these with crossorigin (v36.98).
    route.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: readFileSync(path.join(sdkDir, file)) });
  });
  await ctx.route(/accounts\.google\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
  await ctx.route(/workers\.dev/, r => r.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"no Worker in the e2e run"}' }));
  await ctx.addInitScript(emu => { window.__FIREBASE_EMULATOR__ = emu; }, EMU);
  await page.goto(`http://127.0.0.1:${PORT}/index.html${opts.query || ''}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window._fbAuth && window._fbEmulated === true, null, { timeout: 20000 });
  if (opts.signIn) await opts.signIn(page);   // v37.03 — another way than Google
  else await page.evaluate(async (who) => {
    window._justSignedIn = true;               // the app's "just signed in", not an auto-login
    const cred = firebase.auth.GoogleAuthProvider.credential(
      JSON.stringify({ sub: 'uid-' + who.replace(/\W/g, ''), email: who, email_verified: true }));
    await window._fbAuth.signInWithCredential(cred);
  }, email);
  // v37.83 — the kitchen rules, the first time: agreed to as a person would
  // (tick "I agree", then "Let's get cookin'!"); a second sign-in goes straight on.
  await page.waitForFunction(() => window._legalState === 'shown' || window._legalState === 'ok', null, { timeout: 30000 });
  if (await page.evaluate(() => window._legalState === 'shown')) {
    await page.waitForSelector('#termsGate #tgAgree', { timeout: 10000 });
    if (!(await page.isDisabled('#termsGate #tgGo'))) throw new Error(label + ': "Let\'s get cookin\'!" works before agreeing');
    await page.check('#termsGate #tgAgree');
    await page.click('#termsGate #tgGo');
    await page.waitForFunction(() => window._legalState === 'ok' && !document.getElementById('termsGate'), null, { timeout: 10000 });
  }
  // v37.00 — someone new is welcomed and ASKED: their own collection, or an invitation pasted in.
  if (opts.welcome) {
    await page.waitForSelector('#askOverlay #askChoices button[data-i]', { timeout: 30000 });
    await page.click('#askOverlay #askChoices button[data-i="' + (opts.welcome === 'own' ? 0 : 1) + '"]');
    if (opts.welcome !== 'own') {                                // v41.14 — "own" opens it at once, under the suggested name
      await page.waitForSelector('#askOverlay #askInput', { timeout: 10000 });
      await page.fill('#askOverlay #askInput', opts.welcome);
      await page.click('#askOverlay #askOk');
    }
  }
  // Signed in, and the first load from the cloud has finished.
  try {
    if (opts.ready === 'household')        // a brand-new household has nothing to load yet
      await page.waitForFunction(() => window._fbUser && typeof householdOf === 'function' && householdOf(), null, { timeout: 30000 });
    else
      await page.waitForFunction(() => window._driveMode && window._fbUser && window._lastSyncOkAt, null, { timeout: 30000 });
  } catch (e) {
    const st = await page.evaluate(() => ({ drive: !!window._driveMode, user: window._fbUser && window._fbUser.email,
      lastSync: window._lastSyncOkAt, status: (document.getElementById('dsText') || {}).textContent,
      recent: (typeof recentErrors === 'function' ? recentErrors() : []).slice(-3).map(x => x.message),
      layout: typeof cloudLayout === 'function' ? cloudLayout() : '?',
      household: typeof householdOf === 'function' ? householdOf() : '?',
      log: (() => { try { return JSON.parse(localStorage.getItem('tonys_sync_log') || '[]').slice(-6).map(e => e.k + ': ' + e.m + (e.d ? ' ' + JSON.stringify(e.d).slice(0, 120) : '')); } catch (e) { return []; } })() }));
    throw new Error(label + ' never finished its first sync: ' + JSON.stringify(st) + ' — ' + errors.slice(0, 2).join(' | '));
  }
  const d = { label, email, page, ctx, errors };
  devices.push(d);
  return d;
}
const inPage = (d, fn, arg) => d.page.evaluate(fn, arg);
// What a person on that device does: waits for "🔄 New changes available",
// then taps it. The app does not apply another device's changes behind your
// back — it offers them (onSnapshot on shared/meta → the banner).
async function tapRefreshWhenOffered(d, ms = 15000) {
  const shown = await until(() => inPage(d, () => {
    const b = document.getElementById('refreshBanner');
    return !!(b && getComputedStyle(b).display !== 'none');
  }), ms);
  if (!shown) return false;
  await d.page.click('#refreshBanner');
  return true;
}
const names = d => inPage(d, () => recipes.map(r => r.name));

try {
  console.log('Signing in');
  let A;
  if (HH) {
    A = await device('A (owner)', OWNER, { ready: 'household', welcome: 'own' });
    const h = await inPage(A, () => householdOf());
    ok('the owner, signing in for the first time, founds a household', h && h.role === 'owner', JSON.stringify(h));
    // v37.98 — the page says a household is open here (the store extension 1.7.1 reads it on the family app).
    let marked = false;
    for (let i = 0; i < 20 && !marked; i++) { marked = await inPage(A, () => document.documentElement.getAttribute('data-mkn-member') === '1'); if (!marked) await new Promise(r => setTimeout(r, 250)); }
    ok('…and the page says a household is open (data-mkn-member)', marked);
    HID = h.hid;
    await fillHousehold(HID);
    await A.page.reload({ waitUntil: 'domcontentloaded' });
    await A.page.waitForFunction(() => window._driveMode && window._fbUser && window._lastSyncOkAt, null, { timeout: 30000 });
  } else {
    A = await device('A (owner)', OWNER);
    // v36.97 — the translations were seeded where the first layout kept them
    // (shared/i18n_*); the owner's sign-in copies them to i18n/… (both layouts).
    const moved = await inPage(A, () => { try { localStorage.removeItem('tonys_langs_moved'); } catch (e) {} return i18nMoveToAppWide(); });
    const movedHe = await restDoc('i18n/he'), movedIdx = await restDoc('i18n/_index'), oldHe = await restDoc('shared/i18n_he');
    ok('the owner\'s sign-in moves the translations to their app-wide place (v36.97)',
      movedHe && movedHe.strings && movedHe.strings.Save === 'שמור', JSON.stringify({ moved, movedHe }));
    ok('…the language list last', movedIdx && movedIdx.langs && movedIdx.langs.he && movedIdx.movedFrom === 'shared', JSON.stringify(movedIdx));
    ok('…and the old copy is left as it was', oldHe && oldHe.strings && oldHe.strings.Save === 'שמור', JSON.stringify(oldHe));
    {
      // v36.88 — every translated language, for everyone, without signing in.
      console.log('Languages for everyone');
      const ctx0 = await browser.newContext({ serviceWorkers: 'block' });
      const p0 = await ctx0.newPage();
      await ctx0.route(/www\.gstatic\.com\/firebasejs\/[\d.]+\/(firebase-[a-z-]+\.js)$/, (route) =>
        route.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: readFileSync(path.join(sdkDir, route.request().url().split('/').pop())) }));
      await ctx0.route(/accounts\.google\.com|workers\.dev/, r => r.fulfill({ status: 503, body: '' }));
      await ctx0.addInitScript(emu => { window.__FIREBASE_EMULATOR__ = emu; }, EMU);
      await p0.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'domcontentloaded' });
      await p0.waitForFunction(() => window._fbEmulated === true, null, { timeout: 20000 });
      const known = await p0.evaluate(async () => { await i18nCentralIndex(true); return i18nKnownLangs(); });
      ok('a visitor who has not signed in sees every translated language', known.includes('he'), JSON.stringify(known));
      const heSave = await p0.evaluate(async () => { const d = await i18nLoadDict('he'); return d && d['Save']; });
      ok('…and can switch to one, straight from the central copy', heSave === 'שמור', JSON.stringify(heSave));
      await ctx0.close();
    }
  }
  ok('the owner signs in and syncs against the emulator', true);
  const B = await device('B (writer)', WRITER);
  ok('a writer signs in on a second device', true);

  console.log('A recipe travels');
  const id = await inPage(A, () => {
    const id = nextId++;
    recipes.push(normalizeRecipe({ id, name: 'E2E soup', ingredients: [{ a: '1', n: 'onion' }], steps: ['Simmer.'], updatedAt: Date.now() }));
    saveData(); renderGrid();
    return id;
  });
  const up = await until(() => cloudRecipe(id));
  ok('a recipe added on A reaches the cloud', up && up.name === 'E2E soup', JSON.stringify(up));
  ok('B is offered the change ("New changes available")', await tapRefreshWhenOffered(B));
  const seen = await until(async () => (await names(B)).includes('E2E soup'));
  ok('…and after the tap, B has it', seen, JSON.stringify(await names(B)));

  await inPage(A, (id) => {
    const r = recipes.find(x => x.id === id); r.name = 'E2E soup, renamed'; r.updatedAt = Date.now(); saveData();
  }, id);
  // (B may still be finishing its last load: the banner of that one is tapped, and the rename has one of its own)
  let renamed = false;
  for (let i = 0; i < 3 && !renamed; i++) { await tapRefreshWhenOffered(B, 8000); renamed = await until(async () => (await names(B)).includes('E2E soup, renamed'), 5000); }
  ok('a rename on A reaches B', renamed, JSON.stringify(await names(B)));

  if (SERVE_HH) {
    // v41.21 — a change saved while another device is still loading: the listener's first answer already carried it, and was
    // skipped as "what was just read". (This test failed now and then without saying why: A's rename came in B's load.)
    await inPage(B, () => { window.__rcp = window.readChangedPhotoDocs; window.readChangedPhotoDocs = async (...a) => { await new Promise(r => setTimeout(r, 3500)); return window.__rcp(...a); }; });
    const setNotes = (d, t) => inPage(d, ([id, t]) => { const r = recipes.find(x => x.id === id); r.notes = t; r.updatedAt = Date.now(); saveData(); }, [id, t]);
    const notesOn = (d, t) => inPage(d, ([id, t]) => (recipes.find(x => x.id === id) || {}).notes === t, [id, t]);
    // v41.30 — looked at only once the load is over, and without a tap meanwhile: a tap during it reads everything again and
    // hid the second fault (the change handed over from the browser's own memory, and passed over)
    const loaded = d => until(() => inPage(d, () => !document.getElementById('sectionLabel').classList.contains('syncing')), 20000, 50);
    await loaded(B); await setNotes(A, 'first'); await tapRefreshWhenOffered(B); await until(() => notesOn(B, 'first'), 15000, 40);
    await setNotes(A, 'second'); await until(async () => ((await cloudRecipe(id)) || {}).notes === 'second', 15000, 60);
    const during = await inPage(B, () => document.getElementById('sectionLabel').classList.contains('syncing')); await loaded(B);
    ok('a change lands while B is still loading (what the next line is about)', during);
    const told = await tapRefreshWhenOffered(B, 8000), late = await until(() => notesOn(B, 'second'), 9000);
    ok('…is offered to it once it has loaded, and arrives', told && late, JSON.stringify({ told, late }));
    await inPage(B, () => { window.readChangedPhotoDocs = window.__rcp; });
    await until(() => inPage(B, () => !document.getElementById('sectionLabel').classList.contains('syncing')));
  }
  console.log('Both ways');
  await inPage(B, (id) => {
    const r = recipes.find(x => x.id === id); r.notes = 'B was here'; r.updatedAt = Date.now(); saveData();
  }, id);
  ok('an edit on the WRITER\'s device reaches the cloud',
     await until(async () => ((await cloudRecipe(id)) || {}).notes === 'B was here'), JSON.stringify(await cloudRecipe(id)));
  ok('A is offered it', await tapRefreshWhenOffered(A));
  ok('…and has it', await until(() => inPage(A, (id) => (recipes.find(x => x.id === id) || {}).notes === 'B was here', id)));

  console.log('Two devices change the same recipe');
  // Both hold the same version. B saves first; A, which has NOT taken B's
  // change, saves second. A's save must be refused — never an overwrite.
  await inPage(B, (id) => {
    const r = recipes.find(x => x.id === id); r.name = 'Changed on B'; r.updatedAt = Date.now(); saveData();
  }, id);
  await until(async () => ((await cloudRecipe(id)) || {}).name === 'Changed on B');
  await inPage(A, (id) => {
    const r = recipes.find(x => x.id === id); r.name = 'Changed on A, unaware'; r.updatedAt = Date.now(); saveData();
  }, id);
  const refused = await until(() => inPage(A, () => {
    const o = document.getElementById('serviceErrorOverlay');
    return !!(o && /EDITED_ELSEWHERE|changed on another device/i.test(o.textContent));
  }));
  ok('A is told its save was refused, and why', refused);
  await new Promise(r => setTimeout(r, 2500));
  ok('the cloud still holds B\'s version — nothing was overwritten', ((await cloudRecipe(id)) || {}).name === 'Changed on B',
     JSON.stringify(((await cloudRecipe(id)) || {}).name));
  ok('A\'s own version is still on A — nothing was lost either',
     await inPage(A, (id) => (recipes.find(x => x.id === id) || {}).name === 'Changed on A, unaware', id));
  await inPage(A, () => { const o = document.getElementById('serviceErrorOverlay'); if (o) o.remove(); });

  console.log('Deleting');
  const doomed = await inPage(A, () => {
    const id = nextId++;
    recipes.push(normalizeRecipe({ id, name: 'E2E to delete', ingredients: [], steps: ['x'], updatedAt: Date.now() }));
    saveData(); return id;
  });
  await until(() => cloudRecipe(doomed));
  await tapRefreshWhenOffered(B);
  await until(async () => (await names(B)).includes('E2E to delete'));
  if (SERVE_HH) {
    // v39.55 — in a household a WRITER is not offered deleting at all: 🗑️ asks the owner and admins instead. Nothing is
    // deleted — not in the cloud, not on the writer's device — the writer is told the request went, and it waits in the
    // household for its admins.
    await inPage(B, (id) => { window.askConfirm = async () => true; return deleteRecipe(id); }, doomed);
    await new Promise(r => setTimeout(r, 2500));
    ok('a writer\'s 🗑️ asks an admin instead — the recipe is still in the cloud', !!(await cloudRecipe(doomed)));
    ok('…and on the writer\'s device', (await names(B)).includes('E2E to delete'), JSON.stringify(await names(B)));
    ok('…and the writer is told the request was sent', await inPage(B, () => /Sent/.test((document.getElementById('toast') || {}).textContent || '')));
    const ask = await restDoc('households/' + HID + '/deleteAsks/' + await uidOnPage(B) + '_' + doomed);
    ok('…which waits in the household for its owner and admins', !!(ask && ask.what === 'recipe' && ask.title === 'E2E to delete'), JSON.stringify(ask));
  } else {
    // A WRITER's delete: the rules refuse it, the recipe stays in the cloud,
    // and the writer is told rather than left thinking it worked.
    await inPage(B, (id) => { window.askConfirm = async () => true; return deleteRecipe(id); }, doomed);
    await new Promise(r => setTimeout(r, 4000));
    ok('a writer\'s delete is refused — the recipe is still in the cloud', !!(await cloudRecipe(doomed)));
    ok('…and the writer is told', await inPage(B, () => {
      const o = document.getElementById('serviceErrorOverlay');
      return !!(o && /DELETE|admin|only/i.test(o.textContent));
    }));
    await inPage(B, () => { const o = document.getElementById('serviceErrorOverlay'); if (o) o.remove(); });
  }
  // The OWNER's delete goes through, and reaches the other device.
  await inPage(A, (id) => { window.askConfirm = async () => true; return deleteRecipe(id); }, doomed);
  ok('the owner\'s delete removes it from the cloud', await until(async () => !(await cloudRecipe(doomed))));
  await tapRefreshWhenOffered(B);
  ok('…and from the other device', await until(async () => !(await names(B)).includes('E2E to delete')), JSON.stringify(await names(B)));

  if (SERVE_HH) {
    // v41.19 — Tony, 25 Dec 2026, a new Android: "for some recipes the photos are missing" — and his computer shows them.
    // Two photos the cloud lost sight of (their documents taken away behind the app's back; the owner's device still has
    // them recorded as sent), and a new device that signs in without them.
    console.log('Photos that never reached the cloud');
    const PX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const ph = await inPage(A, (px) => ['E2E photo one', 'E2E photo two'].map((name) => {
      const id = nextId++;
      recipes.push(normalizeRecipe({ id, name, photo: px + '#' + id, ingredients: [{ a: '1', n: 'leek' }], steps: ['cook'], updatedAt: Date.now() }));
      saveData(); return id;
    }), PX);
    const photoUp = async id => ((await cloudDoc('photo_' + id)) || {}).photo === PX + '#' + id;
    const photoOn = (d, id) => inPage(d, ([id, p]) => (recipes.find(x => x.id === id) || {}).photo === p, [id, PX + '#' + id]);
    ok('two photos added on A reach the cloud', await until(async () => await photoUp(ph[0]) && await photoUp(ph[1])));
    await env.withSecurityRulesDisabled(async ctx => { const db = ctx.firestore();
      for (const id of ph) await fs.deleteDoc(fs.doc(db, 'households/' + HID + '/photos/' + id)); });
    await inPage(A, () => { window.photosAfterLoad = () => Promise.resolve(null); });   // A does not answer yet
    const C = await device('C (the writer\'s new phone)', WRITER);
    ok('a new device has the recipes, without the two photos',
       (await names(C)).includes('E2E photo one') && !(await photoOn(C, ph[0])) && !(await photoOn(C, ph[1])));
    ok('…and asks the household\'s other devices for them', await until(async () => {
      const m = await cloudDoc('meta'); return ph.every(id => (m.photoWanted || []).map(String).includes(String(id)));
    }), JSON.stringify(await cloudDoc('meta')));
    await inPage(C, (id) => { const r = recipes.find(x => x.id === id); r.fav = true; r.updatedAt = Date.now(); saveData(); }, ph[0]);
    ok('a ❤️ on the new device reaches the cloud', await until(async () => ((await cloudRecipe(ph[0])) || {}).fav === true));
    ok('…and does not tell the cloud the recipe has no photo', ((await cloudRecipe(ph[0])) || {})._ph === 1, JSON.stringify(await cloudRecipe(ph[0])));
    // (A still shows the conflict from "Two devices change the same recipe" above — read and closed)
    await inPage(A, () => { const o = document.getElementById('serviceErrorOverlay'); if (o) o.remove(); });
    await tapRefreshWhenOffered(A);
    ok('A takes the ❤️', await until(() => inPage(A, (id) => (recipes.find(x => x.id === id) || {}).fav === true, ph[0])));
    ok('…and keeps its photo — the only copy', await photoOn(A, ph[0]));
    ok('…which it sends', await until(() => photoUp(ph[0])));
    ok('the new device is offered it, though no recipe changed', await tapRefreshWhenOffered(C));
    ok('…and has it', await until(() => photoOn(C, ph[0])));
    await A.page.reload({ waitUntil: 'domcontentloaded' });
    await A.page.waitForFunction(() => window._driveMode && window._fbUser && window._lastSyncOkAt, null, { timeout: 30000 });
    ok('A, opened again, sends the other one it is asked for', await until(() => photoUp(ph[1])));
    let got = false;   // (the offer on the screen may still be the one before: tapped until it is here)
    for (let i = 0; i < 4 && !got; i++) { await tapRefreshWhenOffered(C, 6000); got = await until(() => photoOn(C, ph[1]), 4000); }
    ok('…the new device has that too', got);
    ok('…and nothing is asked for any more', await until(async () => !((await cloudDoc('meta')).photoWanted || []).length), JSON.stringify(await cloudDoc('meta')));
    // v41.21 — Tony, with v41.20 on both devices: "Still missing". A phone set up BEFORE the fix had dropped the mark, and the
    // recipe was last saved by an older app (its fields differ), so the phone did not know that it was waiting; and the
    // computer had the photo recorded as sent. After the update each reads everything once.
    console.log('…on devices set up before the fix');
    const forget = (d, id) => inPage(d, async (id) => {   // as an app from before v41.19 left it: no photo, no mark, another digest
      const r = recipes.find(x => x.id === id); r.photo = ''; delete r._ph; _photoAwaited = {}; delete _cloudPhotoSums[id]; delete _cloudPhotoStamps[id]; delete _cloudPhotoIds[id];
      _cloudRecipeStamp[id] = 'older'; await idbDelete(id); delete _idbPhotoStamps[id]; saveLocal(); saveCloudBase(); localStorage.removeItem('mkn_photos_rechecked_' + _cloudHid); }, id);
    const gone = id => env.withSecurityRulesDisabled(async ctx => { await fs.deleteDoc(fs.doc(ctx.firestore(), 'households/' + HID + '/photos/' + id)); });
    const reopen = async d => { await d.page.reload({ waitUntil: 'domcontentloaded' }); await d.page.waitForFunction(() => window._driveMode && window._fbUser && window._lastSyncOkAt, null, { timeout: 30000 }); };
    await gone(ph[1]); await forget(C, ph[1]);
    await reopen(C);
    ok('the phone, updated, learns that it is waiting for the photo, and asks', await until(async () => ((await cloudDoc('meta')).photoWanted || []).map(String).includes(String(ph[1])) || await photoUp(ph[1])),
       JSON.stringify(await cloudDoc('meta')));
    ok('…the computer, open all along, sends it by itself', await until(() => photoUp(ph[1])));
    got = false;
    for (let i = 0; i < 4 && !got; i++) { await tapRefreshWhenOffered(C, 6000); got = await until(() => photoOn(C, ph[1]), 4000); }
    ok('…and the phone has it', got);
    await gone(ph[0]); await inPage(A, () => localStorage.removeItem('mkn_photos_rechecked_' + _cloudHid));
    await reopen(A);
    ok('the computer, updated, finds by itself a photo it had recorded as sent, and sends it — nobody asked', await until(() => photoUp(ph[0])));
    ok('…and still has it', await photoOn(A, ph[0]));
    ok('…once: opened again, it does not read every photo again', await (async () => { await reopen(A); return inPage(A, () => !photoRecheckDue()); })());
    await C.ctx.close(); devices.splice(devices.indexOf(C), 1);
    if (C.errors.length) console.log('  page errors on C: ' + C.errors.slice(0, 3).join(' | '));

    // v39.58 — Tony, 10 Nov 2026: a writer who may not delete still creates collections; the recipes gathered into one
    // leave as a MOVE (read+write), not a deletion — and so does the way back (✂️ Split them up).
    console.log('A writer gathers recipes into a collection');
    const pair = await inPage(B, () => {
      const a = nextId++, b = nextId++;
      // v41.80 — the first was scanned from a page, by an app of before: its scan is on this device only, under the recipe's number
      const c = document.createElement('canvas'); c.width = 300; c.height = 400; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 300, 400); x.fillStyle = '#123'; x.fillRect(40, 60, 200, 12);
      recipes.push(normalizeRecipe({ id: a, name: 'E2E gather one', originalPhoto: c.toDataURL('image/jpeg', 0.8), ingredients: [{ a: '1', n: 'leek' }], steps: ['cook'], updatedAt: Date.now() }));
      recipes.push(normalizeRecipe({ id: b, name: 'E2E gather two', ingredients: [{ a: '2', n: 'onions' }], steps: ['fry'], updatedAt: Date.now() }));
      saveData(); return [a, b];
    });
    ok('the writer\'s two recipes reach the cloud', await until(async () => !!(await cloudRecipe(pair[0])) && !!(await cloudRecipe(pair[1]))));
    const collId = await inPage(B, async (ids) => {
      window.askConfirm = async () => true; window.askPrompt = async () => 'E2E gathered';
      window.chooseCollectionPhoto = async () => {};
      selectedIds.clear(); ids.forEach(id => selectedIds.add(id));
      await collectSelectedInto(null);
      const c = recipes.find(r => r.name === 'E2E gathered'); return c ? c.id : null;
    }, pair);
    ok('the collection is made on the writer\'s device', !!collId);
    ok('…and reaches the cloud, with both recipes in it', await until(async () => {
      const c = await cloudRecipe(collId); return !!(c && Array.isArray(c.parts) && c.parts.length === 2);
    }));
    // v41.80 — Tony, 1 Jan 2027: "the source photo was not included and has disappeared"
    const scanName = ((await cloudRecipe(collId)) || { parts: [] }).parts.map(p => p.scan).filter(Boolean)[0];
    const cloudScan = async () => scanName ? restDoc('households/' + HID + '/scans/' + scanName) : null;
    ok('the scan of the first went into the collection with it', !!scanName);
    ok('…and the picture itself is in the cloud, by itself', await until(async () => !!(await cloudScan())));
    ok('the two recipes leave the cloud — moved, not refused', await until(async () => !(await cloudRecipe(pair[0])) && !(await cloudRecipe(pair[1]))),
       JSON.stringify([!!(await cloudRecipe(pair[0])), !!(await cloudRecipe(pair[1]))]));
    ok('…and nobody is told off (no "not permitted")', await inPage(B, () => !document.getElementById('serviceErrorOverlay')));
    // (the owner's device still shows the conflict from "Two devices change the same recipe" above — read and closed)
    await inPage(A, () => { const o = document.getElementById('serviceErrorOverlay'); if (o) o.remove(); });
    await tapRefreshWhenOffered(A);
    ok('the owner\'s device has the collection, not the two on their own', await until(async () => {
      const n = await names(A); return n.includes('E2E gathered') && !n.includes('E2E gather one') && !n.includes('E2E gather two');
    }), JSON.stringify(await names(A)));
    ok('…and can show the page it was scanned from, which was never on this device', await until(() => inPage(A, async (n) => {
      const c = recipes.find(r => r.name === 'E2E gathered'), p = c && c.parts.find(x => x.scan === n); return !!p && /^data:image\/jpeg/.test(await scanGet(p.scan).catch(() => ''));
    }, scanName)));
    console.log('…and splits it up again');
    await inPage(B, async (id) => { window.askConfirm = async () => true; await splitCollection(id); }, collId);
    ok('the collection leaves the cloud — moved into its recipes, not refused', await until(async () => !(await cloudRecipe(collId))));
    ok('…and nobody is told off', await inPage(B, () => !document.getElementById('serviceErrorOverlay')));
    await tapRefreshWhenOffered(A);
    ok('the owner\'s device has the two recipes again, and no collection', await until(async () => {
      const n = await names(A); return !n.includes('E2E gathered') && n.includes('E2E gather one') && n.includes('E2E gather two');
    }), JSON.stringify(await names(A)));
    ok('…and the first still has its scan, in the recipe and in the cloud', (await inPage(A, () => (recipes.find(r => r.name === 'E2E gather one') || {}).scan)) === scanName && !!(await cloudScan()));
  }

  console.log('A read-only member');
  const C = await device('C (reader)', READER);
  ok('a reader signs in and sees the recipes', (await names(C)).includes('E2E seed stew'), JSON.stringify(await names(C)));
  const before = JSON.stringify(await cloudRecipe(4000));
  await inPage(C, () => { const r = recipes.find(x => x.id === 4000); r.name = 'Reader was here'; r.updatedAt = Date.now(); saveData(); });
  await new Promise(r => setTimeout(r, 4000));
  ok('a reader\'s edit does not reach the cloud', JSON.stringify(await cloudRecipe(4000)) === before);

  console.log('Offline, then back');
  await B.ctx.setOffline(true);
  await inPage(B, () => window.dispatchEvent(new Event('offline')));
  await inPage(B, () => { const r = recipes.find(x => x.id === 4000); r.notes = 'written offline'; r.updatedAt = Date.now(); saveData(); });
  await new Promise(r => setTimeout(r, 2500));
  ok('while offline, nothing reaches the cloud (and nothing breaks)', ((await cloudRecipe(4000)) || {}).notes !== 'written offline');
  await B.ctx.setOffline(false);
  await inPage(B, () => window.dispatchEvent(new Event('online')));
  ok('back online, the offline edit goes up by itself', await until(async () => ((await cloudRecipe(4000)) || {}).notes === 'written offline', 20000),
     JSON.stringify(((await cloudRecipe(4000)) || {}).notes));

  if (HH) {
    console.log('Households');
    const wm = await restDoc('households/' + HID + '/members/' + await uidOnPage(B));
    ok('the writer took up the place kept for them, as an editor', wm && wm.role === 'editor', JSON.stringify(wm));
    ok('…and the kept place is gone', !(await restDoc('pending/' + HID + ':' + WRITER)));
    const rm = await restDoc('households/' + HID + '/members/' + await uidOnPage(C));
    ok('the reader is a viewer', rm && rm.role === 'viewer', JSON.stringify(rm));
    ok('the owner is in the family household, as owner',
       await inPage(A, () => { const h = householdOf(); return h && h.role === 'owner' && h.name === 'E2E family'; }));

    // v41.37 — 📅 one week, planned by several people at once: each change is merged by its dish, so nobody's is lost
    console.log('The weekly meal plan');
    const plan = (d, id, n) => inPage(d, ([i, t]) => { mealApply({ [i]: { d: mealToday(), n: t, o: Date.now() } }); }, [id, n]);
    const day = d => inPage(d, () => mealOn(mealToday()).map(x => x.n).sort().join('|'));
    await Promise.all([A, C].map(d => inPage(d, () => { openMeals(); })));
    await Promise.all([plan(A, 'me2e0a', 'Owner soup'), plan(C, 'me2e0c', 'Reader salad')]);
    const both = 'Owner soup|Reader salad';
    ok('the owner and a reader plan a dish at the same moment, and both devices show both', await until(async () => await day(A) === both && await day(C) === both), JSON.stringify([await day(A), await day(C)]));
    const kept = await restDoc('households/' + HID + '/planner/meals');
    ok('…both are in the household\'s plan', kept && Object.keys(kept.items || {}).sort().join() === 'me2e0a,me2e0c', JSON.stringify(kept));
    await inPage(C, () => { mealRemove('me2e0a'); });
    ok('…one taken out goes from the other device too, and the other one stays', await until(async () => await day(A) === 'Reader salad'), await day(A));
    await C.ctx.setOffline(true); await plan(C, 'me2e0o', 'Planned offline');
    ok('…planned without a connection: on that device at once, and not yet on the other', (await day(C)) === 'Planned offline|Reader salad' && (await day(A)) === 'Reader salad', JSON.stringify([await day(C), await day(A)]));
    await C.ctx.setOffline(false); await inPage(C, () => window.dispatchEvent(new Event('online')));
    ok('…and back online, on the other as well', await until(async () => await day(A) === 'Planned offline|Reader salad', 30000), await day(A));
    // v41.40 — 🗑️ cleared on one device: empty on the other too, and in its 🕘 History
    await inPage(C, () => { mealClear(); }); await until(() => inPage(C, () => !!document.getElementById('askOk'))); await inPage(C, () => { document.getElementById('askOk').click(); });
    ok('a list cleared on one device is empty on the other, and kept in its history', await until(async () => await day(A) === '' && await inPage(A, () => mealHistory().map(g => g.list.map(x => x.n).sort().join('|')).join('/')) === 'Planned offline|Reader salad'), JSON.stringify([await day(A), await inPage(A, () => mealHistory())]));
    await Promise.all([A, C].map(d => inPage(d, () => { closeMeals(); })));

    // v41.42 — 🛒 one shopping list: someone at home writes while someone else is in the shop
    console.log('The shopping list');
    const theKey = async () => ((await restDoc('households/' + HID + '/planner/shop')) || {}).key, theList = async () => restDoc('shopLists/' + (await theKey()));
    const buy = d => inPage(d, () => shopOn().map(x => (x.a ? x.a + ' ' : '') + x.n).sort().join('|'));
    await Promise.all([A, C].map(d => inPage(d, () => { openShop(); })));
    await inPage(A, () => { document.getElementById('shopQ').value = 'milk, 2 kg flour, bread'; shopAdd(); });
    ok('what the owner writes is on a reader\'s phone', await until(async () => await buy(C) === '2 kg Flour|Bread|Milk'), await buy(C));
    await Promise.all([inPage(C, () => { shopTap(shopIdOf('Milk')); }), inPage(A, () => { shopAddMany([{ n: 'Eggs', a: '12' }]); })]);
    ok('…bought in the shop while eggs are added at home: both are right on both', await until(async () => await buy(A) === '12 Eggs|2 kg Flour|Bread' && await buy(C) === '12 Eggs|2 kg Flour|Bread'), JSON.stringify([await buy(A), await buy(C)]));
    ok('…and the milk is in the history at home', await inPage(A, () => shopPast().map(x => x.n).join() === 'Milk'));
    await C.ctx.setOffline(true); await inPage(C, () => { _shopNoTap = 0; shopTap(shopIdOf('Bread')); }); await inPage(A, () => { const l = shopDepOrder().filter(k => k !== 'dry'); l.splice(l.indexOf('produce'), 0, 'dry'); shopSetDeps(l); });
    ok('…without reception it is ticked on that phone, and not yet at home', (await buy(C)) === '12 Eggs|2 kg Flour' && /Bread/.test(await buy(A)), JSON.stringify([await buy(C), await buy(A)]));
    // Merged in Firestore's way, an empty `items` sent with the new order empties the whole list
    ok('…a department moved at home leaves the list as it is, in the cloud too', await until(async () => (((await theList()) || {}).deps || []).length) && Object.keys((await theList()).items).length === 4, JSON.stringify(await theList()));
    await C.ctx.setOffline(false); await inPage(C, () => window.dispatchEvent(new Event('online')));
    ok('…and back in reception, at home as well', await until(async () => await buy(A) === '12 Eggs|2 kg Flour', 30000), await buy(A));
    // v41.44 — a photo of the thing, taken at home, seen in the shop
    const pid = await inPage(A, async () => { const c = document.createElement('canvas'); c.width = 900; c.height = 700; const x = c.getContext('2d'); x.fillStyle = '#2C7A33'; x.fillRect(0, 0, 900, 700); x.fillStyle = '#fff'; x.fillRect(200, 200, 400, 200);
      const b = await new Promise(r => c.toBlob(r, 'image/jpeg')); shopChange(shopIdOf('Eggs')); shopLook(); const p = await shopLookFile({ files: [b], value: '' }); shopChangeSave(); return p; });
    ok('…a photo of the eggs, taken at home, is on the button in the shop', await until(() => inPage(C, () => { const i = [...document.querySelectorAll('#shopBody .sh-tile')].find(t => /Eggs/.test(t.textContent))?.querySelector('img.sh-photo'); return !!(i && i.complete && i.naturalWidth === 600); }), 20000), pid);
    ok('…a document of its own, the list only names it', !!((await restDoc('shopLists/' + (await theKey()) + '/photos/' + pid)) || {}).d && !/base64/.test(JSON.stringify(await theList())));
    await inPage(C, () => { shopChange(shopIdOf('Eggs')); shopLook(); shopLookDrop(); shopChangeSave(); }); ok('…taken away in the shop: gone at home', await until(() => inPage(A, () => !document.querySelector('#shopBody img.sh-photo'))));
    await inPage(C, () => { closeShop(); openShop(); }); ok('…and from the cloud, once the list is closed', await until(async () => !(await restDoc('shopLists/' + (await theKey()) + '/photos/' + pid)), 20000));
    ok('…the order of the departments is the same for everyone', await until(async () => await inPage(C, () => shopDepOrder()[0]) === 'dry', 30000), await inPage(C, () => shopDepOrder().slice(0, 3)));
    // v41.46 — a phone on which nobody ever signed in: the icon's address opens the list, and only the list
    console.log('The shopping list from its own icon, nobody signed in');
    ok('one list for the kitchen, wherever it was opened first', /^[a-z0-9]{40}$/.test(await theKey() || '') && Object.keys(await restDoc('households/' + HID + '/planner/shop')).sort().join() === 'at,by,key', JSON.stringify(await restDoc('households/' + HID + '/planner/shop')));
    const door = await inPage(C, () => shopDoorMine()), again = await inPage(C, () => shopDoorMine()); ok('the reader has one address for the icon, the same each time', /^[a-z0-9]{40}$/.test(door) && door === again && door !== await theKey(), [door, again]);
    const P = await iconPhone('shopping-list.html?k=' + door), seen = () => inPage(P, () => ({ who: !!(window._fbAuth && _fbAuth.currentUser), wall: ['loginScreen', 'setupWiz', 'termsGate'].filter(i => { const e = document.getElementById(i); return e && getComputedStyle(e).display !== 'none'; }).join(), app: recipes.length }));
    ok('…the list is there, no sign-in, nothing over it', await until(async () => await buy(P) === await buy(A)), JSON.stringify([await buy(P), await buy(A)])); const s0 = await seen(); ok('…and nothing else of the family\'s', !s0.who && !s0.wall && !s0.app, JSON.stringify(s0));
    await inPage(P, () => { _shopNoTap = 0; shopTap(shopIdOf('Eggs')); shopAddMany([{ n: 'Salt' }]); }); ok('…what is bought and written there is on the others\'', await until(async () => await buy(A) === '2 kg Flour|Salt' && await buy(C) === '2 kg Flour|Salt'), JSON.stringify([await buy(A), await buy(C)]));
    ok('…it cannot read a recipe or the members', await inPage(P, async h => { const no = async p => { try { await p.get(); return false; } catch (e) { return e.code === 'permission-denied'; } }; const k = _fbDb.collection('households').doc(h); return await no(k.collection('recipes')) && await no(k.collection('members')) && await no(k.collection('planner').doc('shop')) && await no(_fbDb.collection('shopDoors')) && await no(_fbDb.collection('shopLists')); }, HID));
    // v41.56 — several lists: the hardware store's beside the supermarket's, on every phone, the icon's too
    console.log('Several shopping lists');
    const rowOf = d => inPage(d, () => [...document.querySelectorAll('#shopLists [data-list]')].map(b => b.querySelector('.sh-lname').textContent + ':' + b.querySelector('.sh-n').textContent + (b.classList.contains('on') ? '*' : '')).join(' '));
    const lid = await inPage(A, () => { shopListEdit(''); shopListIdea(0); return shopListSave(); }), keyOf = async () => ((((await theList()) || {}).lists || {})[lid] || {}).k;
    ok('the owner makes a second list: it is on the reader\'s phone and on the icon\'s', await until(async () => await rowOf(C) === 'Supermarket:2* Hardware store:0' && await rowOf(P) === await rowOf(C)), JSON.stringify([await rowOf(A), await rowOf(C), await rowOf(P)]));
    await inPage(A, () => { shopAddMany([{ n: 'Screws', a: '20' }]); }); await inPage(P, l => { shopSwitch(l); shopAddMany([{ n: 'Nails' }]); }, lid);
    ok('\u2026what is put on it at home and from the icon is on it, and counted on a phone that shows the other one', await until(async () => await buy(A) === '20 Screws|Nails' && await buy(P) === '20 Screws|Nails' && await rowOf(C) === 'Supermarket:2* Hardware store:2'), JSON.stringify([await buy(A), await buy(P), await rowOf(C)]));
    ok('\u2026and not on the supermarket\'s', await buy(C) === '2 kg Flour|Salt', await buy(C));
    await inPage(A, () => { shopPutOn([{ n: 'Onions', a: '2', f: 'Soup' }]); }); ok('\u2026a recipe\'s things go on the supermarket\'s, whichever was on the screen', await until(async () => await buy(C) === '2 Onions|2 kg Flour|Salt') && await buy(P) === '20 Screws|Nails', JSON.stringify([await buy(C), await buy(P)]));
    await C.ctx.setOffline(true); const lid2 = await inPage(C, () => { shopListEdit(''); document.getElementById('shopLN').value = 'IKEA'; const l = shopListSave(); shopAddMany([{ n: 'Chairs', a: '4' }]); shopSwitch('main'); return l; });
    ok('\u2026a third one made without a connection, with a thing on it: on that phone at once', /IKEA:1/.test(await rowOf(C)) && !/IKEA/.test(await rowOf(A)), JSON.stringify([await rowOf(C), await rowOf(A)]));
    await C.ctx.setOffline(false); await inPage(C, () => window.dispatchEvent(new Event('online'))); ok('\u2026and back in reception, with everyone', await until(async () => /IKEA:1/.test(await rowOf(A)) && /IKEA:1/.test(await rowOf(P)), 30000), JSON.stringify([await rowOf(A), await rowOf(P)]));
    await inPage(A, () => { shopTap(shopIdOf('Onions')); }); await until(async () => await buy(C) === '2 kg Flour|Salt');
    // removed by the owner, at the request of whoever holds the icon; asked twice, it waits once
    const say = async (d, f, arg) => { const p = inPage(d, f, arg); await until(() => inPage(d, () => !!document.getElementById('askOk'))); await inPage(d, () => { document.getElementById('askOk').click(); }); return p; };
    ok('from the icon the reader asks for IKEA to be removed', await say(P, l => shopListRemove(l), lid2) === true); ok('\u2026a second time it is not sent again', await say(P, l => shopListRemove(l), lid2) === false);
    const waits = async () => inPage(A, async () => { await openDeleteAsks(); return [...document.querySelectorAll('#delAsksOverlay .da-row')].map(r => r.textContent); }), rows1 = (await waits()).filter(r => /IKEA/.test(r));
    ok('\u2026the owner finds it among the requests, by its name and with the reader\'s', rows1.length === 1 && /A shopping list/.test(rows1[0]) && /asked by \S+@|asked by \p{L}/u.test(rows1[0]), JSON.stringify(rows1));
    const k3 = (await theList()).lists[lid2].k; await inPage(P, l => { shopSwitch(l); }, lid2); await say(A, () => { const i = _delAsks.list.findIndex(a => a.d.what === 'list'); return delAskAct(i, 'delete'); });
    ok('\u2026and with one tap and a yes it is gone everywhere; who was on it is on the supermarket\'s', await until(async () => !/IKEA/.test(await rowOf(C)) && !/IKEA/.test(await rowOf(P)) && await buy(P) === await buy(C)) && !(await restDoc('shopLists/' + k3)), JSON.stringify([await rowOf(C), await rowOf(P), await buy(P)])); await inPage(A, () => { const o = document.getElementById('delAsksOverlay'); if (o) o.remove(); });
    ok('\u2026a reader cannot remove one, not even by hand', await inPage(C, async ([m, l]) => { try { await shopRef(m).set({ lists: { [l]: firebase.firestore.FieldValue.delete() }, at: Date.now() }, { merge: true }); return false; } catch (e) { return e.code === 'permission-denied'; } }, [await theKey(), lid]));
    // v41.73 — a department of the kitchen's own, made by whoever holds the list, for everyone
    const deps = d => inPage(d, () => shopOwnIds().map(k => _shopOwn[k].n + ' ' + _shopOwn[k].e).join() + ' / ' + shopOn().filter(x => _shopOwn[x.d]).map(x => x.n).join());
    const dep = await inPage(C, () => { shopOwnEdit('', shopIdOf('Flour')); document.getElementById('shopON').value = 'Cheese counter'; shopOwnName(); return shopOwnSave(); });
    ok('a reader makes a department, with a thing in it: it is on the owner\'s phone and on the icon\'s', await until(async () => await deps(A) === 'Cheese counter \u{1F9C0} / Flour' && await deps(P) === 'Cheese counter \u{1F9C0} / Flour'), JSON.stringify([await deps(C), await deps(A), await deps(P)]));
    await inPage(P, k => { shopOwnEdit(k, 'order'); document.getElementById('shopON').value = 'Delicatessen'; shopOwnPic('\u{1F96A}'); return shopOwnSave(); }, dep); ok('\u2026changed from the icon: so it is called everywhere', await until(async () => await deps(C) === 'Delicatessen \u{1F96A} / Flour'), await deps(C));
    await inPage(C, l => { shopSwitch(l); }, lid); const h1 = await keyOf();
    const k1 = await theKey(); await inPage(A, h => shopTurnKey(h), HID); const k2 = await theKey();
    ok('somebody leaves: every list has another key, and stays where it was on the screen', await until(async () => (await keyOf()) && (await keyOf()) !== h1 && await buy(C) === '20 Screws|Nails') && !(await restDoc('shopLists/' + h1)), JSON.stringify([h1 === await keyOf(), await buy(C)]));
    ok('\u2026the kitchen\'s own department went along', await until(async () => /^Delicatessen/.test(await deps(A)) && ((await theList()).own || {})[dep]), JSON.stringify([await deps(A), (await theList()).own]));
    await inPage(C, () => { shopTap(shopIdOf('Nails')); }); ok('\u2026and what is bought from it is seen by the others', await until(async () => /Hardware store:1/.test(await rowOf(P)) && /Hardware store:1/.test(await rowOf(A))), JSON.stringify([await rowOf(P), await rowOf(A)])); await Promise.all([C, P].map(d => inPage(d, () => { shopSwitch('main'); })));
    ok('somebody leaves: the list has another key, the old place is empty', /^[a-z0-9]{40}$/.test(k2) && k2 !== k1 && !(await restDoc('shopLists/' + k1)));
    await inPage(A, () => { shopAddMany([{ n: 'Tea' }]); }); ok('…and the icon goes on working, as do the others', await until(async () => await buy(P) === '2 kg Flour|Salt|Tea' && await buy(C) === '2 kg Flour|Salt|Tea'), JSON.stringify([await buy(P), await buy(C)]));
    const fresh = await inPage(C, () => shopDoorMine(true)); ok('a new address: the old icon stops at once, and keeps nothing', fresh !== door && await until(() => inPage(P, () => _shopState === 'gone' && !_shopHid && !Object.keys(_shop).length && !document.getElementById('shopBar').hidden && !Object.keys(localStorage).some(k => /^mkn_shop_[a-z0-9]{40}$/.test(k)))), await inPage(P, () => [_shopState, _shopHid, Object.keys(localStorage).filter(k => /shop/.test(k)).length]));
    ok('no error on that phone', P.errors.length === 0, P.errors.slice(0, 3)); await P.ctx.close();
    await inPage(A, k => { shopOwnRemove(k); }, dep); ok('the department is removed: what was in it is still on the list, where it was before', await until(async () => await deps(C) === ' / ' && await buy(C) === '2 kg Flour|Salt|Tea'), JSON.stringify([await deps(C), await buy(C)])); await Promise.all([A, C].map(d => inPage(d, () => closeShop())));
    // v41.73 — \u{1F692} the kitchen's own advice in the fire brigade
    console.log('The fire brigade\'s own advice');
    const advice = d => inPage(d, () => [...document.querySelectorAll('#fireOverlay .fb-win')].filter(b => window.fireTest && !fireTest.FIX[b.dataset.fix]).map(b => b.querySelector('.fb-name').textContent + ' @ ' + b.closest('.fb-floor').querySelector('.fb-sign').textContent.replace(/[^\p{L} ]/gu, '').trim()).sort().join('|'));
    const advise = (d, n, s, f, t) => inPage(d, async ([n, s, f, t]) => { if (!document.getElementById('fireOverlay')) await openFire(); fireAdd(); document.getElementById('fbN').value = n; document.getElementById('fbS').value = s; fireDep(f); if (t) document.getElementById('fbT').value = t; return fireSave(); }, [n, s, f, t || '']);
    await inPage(C, () => openFire()); const ad1 = await advise(A, 'Flat rolls', 'Toast them.\nServe them with soup.', 'new', 'Family corner');
    ok('the owner writes one, in a new department: it is in the reader\'s house', await until(async () => await advice(C) === 'Flat rolls @ Family corner'), await advice(C));
    await C.ctx.setOffline(true); const ad2 = await advise(C, 'No salt', 'Soy sauce.', 'taste'); ok('\u2026one written without a connection is on that phone at once', /^Flat rolls @ Family corner\|No salt @ The taste$/.test(await advice(C)), await advice(C));
    await C.ctx.setOffline(false); await inPage(C, () => window.dispatchEvent(new Event('online'))); ok('\u2026and back in reception, with the owner', await until(async () => await advice(A) === 'Flat rolls @ Family corner|No salt @ The taste', 30000), await advice(A));
    ok('\u2026the reader cannot take out the owner\'s', await inPage(C, k => fireRemove(k), ad1) === false); ok('\u2026the owner takes out the reader\'s, and their own with its department', await say(A, k => fireRemove(k), ad2) === true && await say(A, k => fireRemove(k), ad1) === true && await until(async () => await advice(C) === ''), await advice(C));
    ok('\u2026and nothing of it stays in the cloud', await until(async () => !Object.keys(((await restDoc('households/' + HID + '/planner/fire')) || {}).items || {}).length), JSON.stringify(await restDoc('households/' + HID + '/planner/fire'))); await Promise.all([A, C].map(d => inPage(d, () => closeM('fireOverlay'))));
    // v41.76 — \u{1F989} the kitchen's own questions of the wise owl
    console.log('The wise owl\'s own questions');
    const owns = d => inPage(d, () => [...document.querySelectorAll('#whyOverlay [data-why]')].filter(n => !whyTest.ASK[n.dataset.why]).map(n => n.querySelector('.wy-note').textContent + ' @ ' + n.closest('.wy-part').querySelector('.wy-sign').textContent.replace(/[^\p{L} ]/gu, '').trim()).sort().join('|'));
    const askOne = (d, n, s, f, t, m) => inPage(d, async ([n, s, f, t, m]) => { if (!document.getElementById('whyOverlay')) await openWhy(); whyAdd(); document.getElementById('wyN').value = n; document.getElementById('wyS').value = s; document.getElementById('wyM').value = m; whyDep(f); if (t) document.getElementById('wyT').value = t; return whySave(); }, [n, s, f, t || '', m || '']);
    await inPage(C, () => openWhy()); const wq1 = await askOne(A, 'Why candles?', 'They are pretty.', 'new', 'At the table', 'light the candles');
    ok('the owner writes one, in a new department: it is on the reader\'s fridge', await until(async () => await owns(C) === 'Why candles? @ At the table'), await owns(C));
    await C.ctx.setOffline(true); const wq2 = await askOne(C, 'Why no bell?', 'The baby sleeps.', 'meat'); ok('\u2026one written without a connection is on that phone at once', await owns(C) === 'Why candles? @ At the table|Why no bell? @ Meat and fish', await owns(C));
    await C.ctx.setOffline(false); await inPage(C, () => window.dispatchEvent(new Event('online'))); ok('\u2026and back in reception, with the owner', await until(async () => await owns(A) === 'Why candles? @ At the table|Why no bell? @ Meat and fish', 30000), await owns(A));
    // a phone that never opened the owl's window: the question is beside the step all the same
    await inPage(C, () => { closeM('whyOverlay'); whyTest.own.reset(); localStorage.removeItem('mkn_why_own_' + _household.hid); }); ok('\u2026and beside the step of a recipe, on a phone that has not opened the owl', await until(() => inPage(C, () => { const b = window._owlBox || (window._owlBox = document.body.appendChild(document.createElement('div'))); if (!b.firstChild) { b.id = 'viewModalE2e'; b.innerHTML = '<div class="modal-title">Dinner</div>' + linkedLinesHtml({ name: 'Dinner', ingredients: [{ a: '1', n: 'bread' }], steps: ['Now light the candles.'] }); } b.querySelectorAll('.wy-ask').forEach(x => x.remove()); recipeTools(b); const f = b.querySelector('.wy-ask'); return !!f && f.getAttribute('aria-label') === 'Why candles?'; }))); await inPage(C, () => { window._owlBox.remove(); return openWhy().then(() => true); });
    ok('\u2026the reader cannot take out the owner\'s', await inPage(C, k => whyRemove(k), wq1) === false); ok('\u2026the owner takes out the reader\'s, and their own with its department', await say(A, k => whyRemove(k), wq2) === true && await say(A, k => whyRemove(k), wq1) === true && await until(async () => await owns(C) === ''), await owns(C));
    ok('\u2026and nothing of it stays in the cloud', await until(async () => !Object.keys(((await restDoc('households/' + HID + '/planner/why')) || {}).items || {}).length), JSON.stringify(await restDoc('households/' + HID + '/planner/why'))); await Promise.all([A, C].map(d => inPage(d, () => closeM('whyOverlay'))));
    await inPage(A, () => openShop()); ok('the owner\u2019s list, closed and opened again, says what the others\u2019 say', await until(async () => await buy(A) === '2 kg Flour|Salt|Tea'), await buy(A));   // open for what follows: a closed list does not listen (GitHub, 31 Dec 2026: the next part waited on a closed one)
    // v41.51 — the icon's window opened in the app's first seconds, before it knows whose household it is (Tony's iPhone, 28 Dec 2026)
    await C.page.reload({ waitUntil: 'domcontentloaded' }); await C.page.waitForFunction(() => typeof shopIcon === 'function' && document.readyState === 'complete');
    const early = await inPage(C, async () => { const known = planCloud(); openShop(); shopIcon(); await new Promise(r => setTimeout(r, 50)); return { known, at: document.getElementById('shopAddr').textContent, off: document.getElementById('shopIconCopy').disabled }; });
    ok('the icon\u2019s window opened at once after a start gives no address yet', !early.known && !/http/.test(early.at) && early.off, JSON.stringify(early));
    ok('\u2026and then the household\u2019s, never one without it', await until(() => inPage(C, d => new RegExp('\\?k=' + d + '$').test(document.getElementById('shopAddr').textContent) && !document.getElementById('shopIconCopy').disabled, fresh), 20000), await inPage(C, () => document.getElementById('shopAddr').textContent.replace(/[a-z0-9]{40}/, '<40>')));
    await C.page.waitForFunction(() => window._driveMode && window._fbUser && window._lastSyncOkAt, null, { timeout: 30000 }); await inPage(C, () => closeM('shopIconOverlay'));
    // v41.52 — "I would like it to be able to work offline as well": the icon opened at home once, then twice in a shop without a connection
    {
      console.log('The shopping list from its own icon, without a connection');
      const ctx = await browser.newContext({ viewport: { width: 393, height: 760 }, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.3.1 Mobile/15E148 Safari/604.1' }), errs = [], left = '2 kg Flour|Salt|Tea';
      await ctx.addInitScript(emu => { window.__FIREBASE_EMULATOR__ = emu; Object.defineProperty(navigator, 'standalone', { get: () => true }); }, EMU);
      const start = async () => { const page = await ctx.newPage(); page.on('pageerror', e => errs.push(e.message)); await page.goto(`http://127.0.0.1:${PORT}/?shop=${fresh}`, { waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => document.getElementById('shopOverlay'), null, { timeout: 15000 }); return { page, errors: errs, label: 'O (icon)' }; };
      let O = await start(); ok('opened once with a connection', await until(async () => await buy(O) === left, 20000), await buy(O));
      ok('…the phone keeps the cloud\u2019s part of the app too, from that one time', await until(() => inPage(O, async () => { for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) if (/vendor\/firebase-[\d.]+\/firebase-firestore-compat\.js/.test(r.url)) return true; return false; }), 20000)); await O.page.close();
      await ctx.setOffline(true); O = await start(); const s = await inPage(O, () => ({ tiles: document.querySelectorAll('#shopBody .sh-tile').length, bar: document.getElementById('shopBar').hidden, on: !!(e => e && e.closest('#shopOverlay'))(document.elementFromPoint(190, 400)) }));
      ok('without one: the list is there, nothing over it', await buy(O) === left && s.tiles === 3 && s.bar && s.on, [await buy(O), s]);
      await inPage(O, () => { _shopNoTap = 0; shopTap(shopIdOf('Tea')); shopAddMany([{ n: 'Rice' }]); }); await O.page.waitForTimeout(600); await O.page.close(); O = await start();
      ok('…what is bought and written stays, also closed and opened again', await buy(O) === '2 kg Flour|Rice|Salt' && await buy(A) === left, [await buy(O), await buy(A)]);
      await ctx.setOffline(false); await inPage(O, () => window.dispatchEvent(new Event('online')));
      ok('…and goes to the others by itself when there is a connection, the list left open', await until(async () => await buy(A) === '2 kg Flour|Rice|Salt', 30000), await buy(A)); ok('no error on that phone either', !errs.length, errs.slice(0, 3)); await ctx.close();
    }
    await Promise.all([A, C].map(d => inPage(d, () => { closeShop(); })));

    const N = await device('N (newcomer)', 'newcomer@example.com', { ready: 'household', welcome: 'own' });
    const nh = await inPage(N, () => householdOf());
    ok('a newcomer founds a household of their own', nh && nh.hid !== HID && nh.role === 'owner', JSON.stringify(nh));
    ok('…named after them', /Newcomer.s Kitchen Notes/.test(nh && nh.name || ''), nh && nh.name);
    ok('…and the app carries that name', await until(() => inPage(N, () => /Newcomer.s Kitchen Notes/.test(document.querySelector('.header .logo').textContent)
       && /Newcomer.s Kitchen Notes/.test(document.title))),
       JSON.stringify(await inPage(N, () => [(document.querySelector('.header .logo') || {}).textContent, document.title])));
    ok('…and sees none of the family\'s recipes', !(await names(N)).includes('E2E seed stew'), JSON.stringify(await names(N)));

    // v39.10 — a recipe sent to a kitchen that has recipes of its own, saved with the pop-up's button: every one it had
    // stays — on the screen, in the cloud, and after the page is opened again (Tony, 29 Oct, the test copy: "all other
    // existing recipes in Tester2's DB were deleted and only the new one remained").
    console.log('A recipe sent to another kitchen');
    const G = await device('G (gift)', 'gift@example.com', { ready: 'household', welcome: 'own' });
    const gh = await inPage(G, () => householdOf());
    // v41.14 — nothing opens by itself in a new kitchen; it holds its examples (uid sample-…), which are not its own recipes
    ok('a new kitchen has its examples, and no window over them', await until(() => inPage(G, () => recipes.length >= 3 && !document.querySelector('#askOverlay, #tourOverlay, #testerWelcomeOverlay')), 15000),
      JSON.stringify(await names(G)));
    const gIds = await inPage(G, () => {
      const ids = [1, 2].map(i => { const id = nextId++;
        recipes.push(normalizeRecipe({ id, name: 'G own ' + i, ingredients: [{ a: '1', n: 'egg' }], steps: ['Boil.'], updatedAt: Date.now() }));
        return id; });
      saveData(); renderGrid();
      return ids;
    });
    const gDocs = async () => { const r = await fetch(`http://${EMU.host}:${EMU.firestorePort}/v1/projects/${EMU.projectId}/databases/(default)/documents/households/${gh.hid}/recipes?pageSize=50`,
      { headers: { Authorization: 'Bearer owner' } }); const j = await r.json(); return (j.documents || []).map(x => JSON.parse((x.fields.r || {}).stringValue || '{}')).filter(r => !/^sample-/.test(r.uid || '')).map(r => r.name); };
    const own = d => inPage(d, () => recipes.filter(r => !/^sample-/.test(r.uid || '')).map(r => r.name));
    ok('the new kitchen\'s own two recipes reach the cloud', await until(async () => (await gDocs()).length === 2), JSON.stringify(await gDocs()));
    const sent = await inPage(A, async (to) => {
      const r = recipes.find(x => x.name === 'E2E seed stew') || recipes[0];
      try { return await giftSend(r, { via: 'app', to: to.hid, toCode: to.code }); } catch (e) { return { error: String(e && e.message) }; }
    }, { hid: gh.hid, code: gh.code });
    ok('the family sends one of its recipes to that kitchen', sent && sent.id && !sent.error, JSON.stringify(sent));
    const asked = await until(() => inPage(G, () => { const o = document.getElementById('askOverlay');
      return !!(o && /A recipe for you/.test(o.textContent) && o.querySelector('#askChoices button[data-i="0"]')); }), 20000);
    ok('that kitchen is asked (the pop-up)', asked, JSON.stringify(await inPage(G, () => ({ gifts: (_gifts.list || []).length, hid: _gifts.hid, listening: !!_gifts.unsub,
      asking: _gifts.asking, overlays: ['askOverlay', 'setupWiz', 'termsGate', 'tourOverlay'].filter(id => document.getElementById(id)),
      ask: (document.getElementById('askOverlay') || {}).textContent, seen: localStorage.getItem('mkn_gift_seen_' + (householdOf() || {}).hid) }))));
    if (asked) await G.page.click('#askOverlay #askChoices button[data-i="0"]');
    const want = ['G own 1', 'G own 2', sent && sent.name].sort().join('|');
    const shown = await until(async () => (await own(G)).slice().sort().join('|') === want);
    ok('…Save: the sent recipe is added, and the kitchen\'s own two are still there', shown, JSON.stringify(await own(G)));
    ok('…on the screen too', await until(() => inPage(G, (n) => { renderGrid(); const t = document.getElementById('recipeGrid').textContent;
      return n.every(x => t.indexOf(x) > -1); }, ['G own 1', 'G own 2', sent && sent.name])));
    ok('…and in the cloud: all three', await until(async () => (await gDocs()).sort().join('|') === want), JSON.stringify(await gDocs()));
    const gs = await restDoc('recipeGifts/' + (sent && sent.id));
    ok('…and the sent recipe is marked saved', !!(gs && 'savedAt' in gs), JSON.stringify(gs && Object.keys(gs)));
    await G.page.reload({ waitUntil: 'domcontentloaded' });
    await G.page.waitForFunction(() => window._driveMode && window._fbUser && window._lastSyncOkAt, null, { timeout: 30000 });
    const after = await until(async () => (await own(G)).slice().sort().join('|') === want);
    ok('…and opened again, the kitchen still has all three', after, JSON.stringify(await own(G)));

    const url = await inPage(A, async () => {
      window.askConfirm = async () => true;                 // v37.13 — a link is Read only, no role to pick
      window.askChoice = async () => null;                  // …and the way to send it: none (copied below)
      try { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); } catch (e) {}
      try { navigator.clipboard.writeText = async () => {}; } catch (e) {}
      return householdInvite();
    });
    const code = (/[?&]join=([A-Za-z0-9_-]+)/.exec(url || '') || [])[1];
    ok('the owner makes an invitation link', !!code, url);
    const J = await device('J (invited)', 'invited@example.com', { query: '?join=' + code });
    ok('someone with the link joins the family household', await inPage(J, () => (householdOf() || {}).name === 'E2E family'));
    ok('…with Read only (a link can be passed on — v37.13), and sees the recipes', (await restDoc('households/' + HID + '/members/' + await uidOnPage(J)) || {}).role === 'viewer'
       && (await names(J)).includes('E2E seed stew'), JSON.stringify(await names(J)));
    ok('…and the code is gone from the address', await inPage(J, () => !/join=/.test(location.href)));
    // v37.00 — the same link, pasted into the welcome instead of opened.
    const W = await device('W (welcomed)', 'welcomed@example.com', { ready: 'household', welcome: url });
    ok('someone new pastes the invitation into the welcome and joins', await inPage(W, () => (householdOf() || {}).name === 'E2E family'));
    // v41.34 — a kitchen of one's own, for someone who joined another's first; the place in the other stays, and both open
    const uidW = await uidOnPage(W), whereW = () => inPage(W, () => householdOf()).catch(() => null);
    await inPage(W, () => { window.askConfirm = async () => true; householdStartOwn(); });
    ok('…and later starts a kitchen of their own', await until(async () => ((await whereW()) || {}).role === 'owner', 40000), JSON.stringify(await whereW()));
    const ownW = ((await whereW()) || {}).hid;
    ok('…still a member of the family household', ownW !== HID && ((await restDoc('households/' + HID + '/members/' + uidW)) || {}).role === 'viewer'
       && ((await restDoc('households/' + ownW + '/members/' + uidW)) || {}).role === 'owner');
    ok('…with its own three examples, and none of the family\'s recipes', await until(() => inPage(W, () => recipes.length === exampleRecipesNow().length && recipes.every(r => /^sample-/.test(String(r.uid)))).catch(() => false), 40000), JSON.stringify(await names(W).catch(String)));
    ok('…not offered another one', await inPage(W, () => { openAccessControl(); return !document.getElementById('hhStartOwn') && /householdSwitch/.test(document.getElementById('householdBar').innerHTML); }));
    await until(() => inPage(W, () => !householdUnsent()).catch(() => false), 15000);
    await inPage(W, () => { window.askChoice = async () => 0; householdSwitch(); });
    ok('…and 🔁 Switch household opens the family\'s again, with its recipes', await until(async () => ((await whereW()) || {}).hid === HID && (await names(W)).includes('E2E seed stew'), 40000), JSON.stringify(await whereW()));
    // v37.03 — any address: a password …
    // Pressed the way a person does it — the buttons on the sign-in screen.
    const PW = await device('P (password)', 'pw@example.com', { ready: 'household', welcome: 'own', signIn: async page => {
      await page.waitForSelector('#loginScreen #emailSignInToggle', { state: 'visible', timeout: 20000 });
      await page.click('#emailSignInToggle');
      await page.fill('#emailSignInEmail', 'pw@example.com');
      await page.fill('#emailSignInPassword', 'correct horse battery');
      await page.click('#emailSignInForm button:has-text("Create an account")');
    } });
    ok('…and the sign-in screen gets out of the way', await inPage(PW, () => getComputedStyle(document.getElementById('loginScreen')).display === 'none'),
       JSON.stringify(await inPage(PW, () => [getComputedStyle(document.getElementById('loginScreen')).display, (document.getElementById('loginError') || {}).textContent])));
    ok('someone signs up with any address and a password, and starts a collection',
       await inPage(PW, () => { const u = firebase.auth().currentUser; return u && u.providerData[0].providerId === 'password' && !!householdOf(); }));
    ok('…and is not yet confirmed, so no place kept for that address would open', await inPage(PW, () => firebase.auth().currentUser.emailVerified === false));
    // … or a link sent to it, opened on the same device.
    const LK = await device('L (link)', 'link@example.com', { ready: 'household', welcome: 'own', signIn: async page => {
      await page.evaluate(async () => { toggleEmailSignIn(); document.getElementById('emailSignInEmail').value = 'link@example.com'; return emailSendLink(); });
      const codes = await (await fetch(`http://${EMU.host}:${EMU.authPort}/emulator/v1/projects/${EMU.projectId}/oobCodes`)).json();
      const c = (codes.oobCodes || []).filter(x => x.email === 'link@example.com' && x.requestType === 'EMAIL_SIGNIN').pop();
      const q = new URL(c.oobLink).searchParams;
      await page.goto(`http://127.0.0.1:${PORT}/index.html?mode=signIn&oobCode=${q.get('oobCode')}&apiKey=${q.get('apiKey')}`, { waitUntil: 'domcontentloaded' });
    } });
    ok('someone signs in with a link sent to their address', await inPage(LK, () => {
      const u = firebase.auth().currentUser; return u && u.email === 'link@example.com' && u.emailVerified === true && !!householdOf(); }));
    ok('…and the link is gone from the address bar', await inPage(LK, () => !/oobCode/.test(location.href)));
    // v37.10 — someone who started a collection of their own FIRST is still
    // taken into a household that adds their address later, and it opens.
    const K = await device('K (added later)', 'later@example.com', { ready: 'household', welcome: 'own' });
    const kOwn = await inPage(K, () => (householdOf() || {}).hid);
    await inPage(A, () => { householdAddMember('later@example.com', 'write'); });
    await until(async () => !!(await restDoc('pending/' + HID + ':later@example.com')), 15000);
    await K.page.reload({ waitUntil: 'domcontentloaded' });
    ok('someone added AFTER starting their own collection is taken into the household, and it opens',
       await until(async () => (await inPage(K, () => (householdOf() || {}).hid)) === HID, 30000)
       && ((await restDoc('households/' + HID + '/members/' + await uidOnPage(K))) || {}).role === 'editor'
       && !!(await restDoc('households/' + kOwn)),
       JSON.stringify(await inPage(K, () => householdOf())));
    // v37.12 — joining another household later, with a link pasted into Family Access.
    const url2 = await inPage(A, async () => { window.askConfirm = async () => true; window.askChoice = async () => null; return householdInvite(); });
    await inPage(LK, (u) => { window.askConfirm = async () => u; householdJoinPasted(); }, url2);
    ok('someone already in a household of their own joins another with a pasted invitation, and it opens',
       await until(async () => { try { return (await inPage(LK, () => (householdOf() || {}).hid)) === HID; } catch (e) { return false; } }, 30000),
       JSON.stringify(await inPage(LK, () => householdOf()).catch(e => String(e))));
    // v37.11 — Tony: added to a household before confirming the address —
    // told so, and offered the e-mail; once confirmed, the place opens.
    const UC = await device('U (unconfirmed)', 'unconf@example.com', { ready: 'household', welcome: 'own', signIn: async page => {
      await page.evaluate(async () => { toggleEmailSignIn(); document.getElementById('emailSignInEmail').value = 'unconf@example.com';
        document.getElementById('emailSignInPassword').value = 'correct horse battery'; return emailSignIn('up'); });
    } });
    await inPage(A, () => { householdAddMember('unconf@example.com', 'write'); });
    ok('adding an unconfirmed address leaves a word for it (no household named)',
       await until(async () => { const n = await restDoc('pendingNotice/unconf@example.com'); return !!(n && n.hid === HID); }, 15000));
    await UC.page.reload({ waitUntil: 'domcontentloaded' });
    const told = await until(() => inPage(UC, () => /added to a recipe collection/.test((document.getElementById('askOverlay') || {}).textContent || '')), 30000);
    ok('…who is told at their next visit, and offered the confirmation e-mail', told
       && await inPage(UC, () => /confirmation/i.test((document.getElementById('askOk') || {}).textContent || '')),
       JSON.stringify(await inPage(UC, () => (document.getElementById('askOverlay') || {}).textContent)));
    if (told) await UC.page.click('#askOverlay #askCancel');
    ok('…and not yet taken in', (await inPage(UC, () => (householdOf() || {}).hid)) !== HID);
    const ucUid = await uidOnPage(UC);
    await fetch(`http://${EMU.host}:${EMU.authPort}/identitytoolkit.googleapis.com/v1/projects/${EMU.projectId}/accounts:update`,
      { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer owner' },
        body: JSON.stringify({ localId: ucUid, emailVerified: true }) });
    await UC.page.reload({ waitUntil: 'domcontentloaded' });
    ok('once the address is confirmed, the next visit opens the household that kept the place',
       await until(async () => (await inPage(UC, () => (householdOf() || {}).hid)) === HID, 30000)
       && ((await restDoc('households/' + HID + '/members/' + ucUid)) || {}).role === 'editor',
       JSON.stringify(await inPage(UC, () => [householdOf(), firebase.auth().currentUser.emailVerified,
         JSON.parse(localStorage.getItem('tonys_sync_log') || '[]').slice(-8).map(e => e.m + ' ' + JSON.stringify(e.d || '').slice(0, 140))])));
    ok('…and the word left for it is gone', await until(async () => !(await restDoc('pendingNotice/unconf@example.com')), 15000));
    // v40.73 — Tony, 14 Dec 2026: "I think we should provide them with some good recipes to awaken their taste buds."
    // A new kitchen's owner now finds the examples in it (Tony's three) (from v37.00 to v40.72 it started empty) — noted in the
    // kitchen's state/setup in a transaction first (the rules let its owner write there), so they are given once, ever.
    const nHidEx = await inPage(N, () => (householdOf() || {}).hid);
    ok('…and a new household finds the 3 examples in it, with their photos, given once (v40.73)',
       await until(() => inPage(N, () => recipes.length === exampleRecipesNow().length && recipes.every(r => /^sample-/.test(String(r.uid)) && (r.photo || r._ph))), 40000)
       && !!((await restDoc('households/' + nHidEx + '/state/setup')) || {}).examplesAt,
       JSON.stringify([await inPage(N, () => recipes.map(r => r.name)), await restDoc('households/' + nHidEx + '/state/setup')]));

    console.log('Family Access, household layout');
    await inPage(A, async () => {
      openAccessControl();
      document.getElementById('accessEmailInput').value = 'Aunt@Example.com';
      addAccessMember();
    });
    ok('adding an address keeps a place for it, at once, with Read only (v37.13)',
       await until(async () => ((await restDoc('pending/' + HID + ':aunt@example.com')) || {}).role === 'viewer'));
    const auntIdx = await until(() => inPage(A, () => { const i = getAccessMembers().findIndex(m => m.email === 'aunt@example.com'); return i >= 0 ? i + 1 : 0; }));
    await inPage(A, (i) => changeAccessRole(i - 1, 'write'), auntIdx);
    ok('writing is given explicitly: changing the role changes the kept place',
       await until(async () => ((await restDoc('pending/' + HID + ':aunt@example.com')) || {}).role === 'editor'));
    const readerIdx = await inPage(A, (e) => getAccessMembers().findIndex(m => m.email === e), READER);
    await inPage(A, (i) => changeAccessRole(i, 'write'), readerIdx);
    ok('…and a member\'s role, in the household itself',
       await until(async () => ((await restDoc('households/' + HID + '/members/' + await uidOnPage(C))) || {}).role === 'editor'));
    const auntNow = await inPage(A, () => getAccessMembers().findIndex(m => m.email === 'aunt@example.com'));
    await inPage(A, (i) => removeAccessMember(i), auntNow);
    ok('removing takes the kept place away', await until(async () => !(await restDoc('pending/' + HID + ':aunt@example.com'))));
    ok('a member cannot manage the household', await inPage(B, () => {
      openAccessControl(); const bar = document.getElementById('householdBar').textContent;
      return !/Invitation link|Rename/.test(bar) && /Leave this household/.test(bar);
    }));
    // v37.12 — Tony: it did not say who is signed in, and offered "Add Member".
    ok('…sees who is signed in, and is not offered "Add Member"', await inPage(B, (me) => {
      const you = document.getElementById('householdYouRow');
      return !!you && you.textContent.includes(me) && getComputedStyle(document.getElementById('accessAddForm')).display === 'none'
        && !document.querySelector('#accessMembersList select');
    }, WRITER), JSON.stringify(await inPage(B, () => [(document.getElementById('householdYouRow') || {}).textContent,
        getComputedStyle(document.getElementById('accessAddForm')).display])));

    // v37.13 — Tony: writing is asked for, and given explicitly.
    console.log('Asking to write');
    await inPage(J, async () => { await householdLoadMembers(); openAccessControl(); });
    ok('someone with Read only is offered to ask for writing', await until(() => inPage(J, () => /Ask to add and change recipes/.test(document.getElementById('householdBar').textContent))));
    await inPage(J, () => householdAskToWrite());
    const jUid = await uidOnPage(J);
    ok('…asks', !!(await restDoc('households/' + HID + '/requests/' + jUid)));
    ok('…and is told it is asked', await until(() => inPage(J, () => /You asked/.test(document.getElementById('householdBar').textContent))));
    const jAt = await until(() => inPage(A, async (u) => { await householdLoadMembers(); renderAccessMembers();
      const i = getAccessMembers().findIndex(m => m.uid === u && m.asks); return i >= 0 ? i + 1 : 0; }, jUid), 15000);
    ok('the owner sees who asks, with Allow and Decline', !!jAt && await inPage(A, () => /asks to add and change recipes/.test(document.getElementById('accessMembersList').textContent)
       && !!document.querySelector('#accessMembersList button[onclick^="householdAnswerAsk"]')));
    if (jAt) await inPage(A, (i) => householdAnswerAsk(i - 1, true), jAt);
    ok('…allows it: the person can now add and change recipes, and the request is gone',
       await until(async () => ((await restDoc('households/' + HID + '/members/' + jUid)) || {}).role === 'editor')
       && !(await restDoc('households/' + HID + '/requests/' + jUid)));

    // v36.99 — handing over, deleting a household, deleting an account.
    console.log('Handing over and leaving for good');
    const aUid = await uidOnPage(A), bUid = await uidOnPage(B);
    await inPage(A, async (to) => { window.askChoice = async () => to; window.askConfirm = async () => true; return householdTransfer(); }, bUid);
    const hdoc = await restDoc('households/' + HID);
    ok('the owner hands the household to a member', hdoc && hdoc.ownerUid === bUid
       && ((await restDoc('households/' + HID + '/members/' + bUid)) || {}).role === 'owner', JSON.stringify(hdoc));
    ok('…and stays in it, with full access', ((await restDoc('households/' + HID + '/members/' + aUid)) || {}).role === 'admin');
    await inPage(B, async (to) => { await householdLoadMembers(); window.askChoice = async () => to; window.askConfirm = async () => true; return householdTransfer(); }, aUid);
    ok('…and the new owner can hand it back', ((await restDoc('households/' + HID)) || {}).ownerUid === aUid
       && ((await restDoc('households/' + HID + '/members/' + bUid)) || {}).role === 'admin');
    const nHid = nh.hid, nUid = await uidOnPage(N);
    // v38.28 — the account's own small records (its home pointer, its settings), made while it is still
    // in its household (the rules allow a home only there), must be gone once the account is.
    await inPage(N, async (a) => { await hhDb().collection('users').doc(a.u).collection('prefs').doc('ui').set({ theme: 'dark' });
      await hhDb().collection('homes').doc(a.u).set({ hid: a.h }); }, { u: nUid, h: nHid });
    const hadOwn = !!(await restDoc('homes/' + nUid)) && !!(await restDoc('users/' + nUid + '/prefs/ui'));
    const gone = await inPage(N, async () => { window.backupSave = async () => {}; return householdDelete({ yes: true, noReopen: true }); });
    ok('an owner deletes their household, with everything in it', gone > 0 && !(await restDoc('households/' + nHid))
       && !(await restDoc('households/' + nHid + '/members/' + nUid)), JSON.stringify(gone));
    const acc = await inPage(N, () => accountDelete({ yes: true, noReload: true }));
    ok('…and then their account', acc === true && await inPage(N, () => !firebase.auth().currentUser), JSON.stringify(acc));
    ok('…with its own records: which household it opened, and its settings (v38.28)', hadOwn
       && !(await restDoc('homes/' + nUid)) && !(await restDoc('users/' + nUid + '/prefs/ui')), String(hadOwn));
    // v37.06 — Tony's case: an UNCONFIRMED password account deletes itself,
    // its own household with it (the search for kept places stopped it).
    const pwHid = await inPage(PW, () => (householdOf() || {}).hid), pwUid = await uidOnPage(PW);
    // v37.10 — confirmed by an e-mailed link, not the password nobody remembers.
    await inPage(PW, async () => { window.backupSave = async () => {}; window.askChoice = async () => 'link'; window.askConfirm = async () => true;
      return accountDelete({ yes: true, forceReauth: true, quiet: true }); });
    ok('deleting a password account can be confirmed by an e-mailed link — nothing deleted before it is opened',
       !!(await restDoc('households/' + pwHid)));
    const codes2 = await (await fetch(`http://${EMU.host}:${EMU.authPort}/emulator/v1/projects/${EMU.projectId}/oobCodes`)).json();
    const c2 = (codes2.oobCodes || []).filter(x => x.email === 'pw@example.com' && x.requestType === 'EMAIL_SIGNIN').pop();
    const q2 = new URL(c2.oobLink).searchParams;
    await PW.page.goto(`http://127.0.0.1:${PORT}/index.html?mode=signIn&oobCode=${q2.get('oobCode')}&apiKey=${q2.get('apiKey')}`, { waitUntil: 'domcontentloaded' });
    await PW.page.waitForSelector('#askOverlay #askOk', { timeout: 30000 });          // "Delete your account now?"
    await PW.page.click('#askOverlay #askOk');
    await PW.page.waitForFunction(() => /account is deleted/.test((document.querySelector('#askOverlay') || {}).textContent || ''), null, { timeout: 30000 });
    const pwAcc = true;   // the page said so; the list of users below is the proof
    // …and gone from Firebase's own list of users, not just signed out here.
    const users = await (await fetch(`http://${EMU.host}:${EMU.authPort}/identitytoolkit.googleapis.com/v1/projects/${EMU.projectId}/accounts:query`,
      { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer owner' }, body: '{}' })).json();
    const left = (users.userInfo || []).map(u => u.email);
    ok('…and both accounts are gone from Firebase\'s list of users', !left.includes('pw@example.com') && !left.includes('newcomer@example.com') && left.includes(OWNER),
       JSON.stringify(left));
    ok('an account that is not yet confirmed can delete itself, household and all', pwAcc === true
       && !(await restDoc('households/' + pwHid)) && !(await restDoc('households/' + pwHid + '/members/' + pwUid))
       ,
       JSON.stringify({ pwAcc, log: await inPage(PW, () => JSON.parse(localStorage.getItem('tonys_sync_log') || '[]').slice(-3).map(e => e.m + ' ' + (e.d || ''))) }));
  }

  if (!HH) {
    // v36.86 — the owner's one-time move from `shared` into a household,
    // and then the app switched over, exactly as it will be done for real.
    console.log('Moving the family into a household');
    const rep = await inPage(A, async () => {
      window.backupSave = async () => {};                       // no download dialogs in a test
      return householdMoveIn({ yes: true, name: 'E2E moved family' });
    });
    ok('the move copies the collection', rep && rep.copied && rep.copied.recipes >= 2, JSON.stringify(rep));
    ok('…and every copy reads back identical', rep && rep.verified > 0 && !rep.mismatched.length, JSON.stringify(rep && rep.mismatched));
    ok('…and keeps places for the family\'s members', rep && rep.kept.some(k => k.startsWith(WRITER + ' (editor')) && rep.kept.some(k => k.startsWith(READER + ' (viewer')),
       JSON.stringify(rep && rep.kept));
    HID = rep && rep.hid;
    const copiedRecipe = await restDoc('households/' + HID + '/recipes/4000');
    ok('a recipe is in the household', copiedRecipe && JSON.parse(copiedRecipe.r).name, JSON.stringify(copiedRecipe));
    ok('…and the original is untouched', !!(await restDoc('shared/recipe_4000')));
    const rep2 = await inPage(A, () => householdMoveIn({ yes: true, name: 'ignored' }));
    ok('running it again tops up the SAME household', rep2 && rep2.hid === HID, JSON.stringify(rep2 && rep2.hid));

    SERVE_HH = true;                                              // the app switched over
    await A.page.reload({ waitUntil: 'domcontentloaded' });
    await A.page.waitForFunction(() => window._driveMode && window._fbUser && window._lastSyncOkAt, null, { timeout: 30000 });
    const ah = await inPage(A, () => householdOf());
    ok('after the switch the owner is in the moved household', ah && ah.hid === HID && ah.role === 'owner', JSON.stringify(ah));
    ok('…with every recipe', (await names(A)).includes('E2E seed stew'), JSON.stringify(await names(A)));
    const W = await device('W (writer, after the move)', WRITER);
    ok('a family member signs in and takes up their kept place',
       await inPage(W, () => (householdOf() || {}).role === 'editor') && (await names(W)).includes('E2E seed stew'), JSON.stringify(await names(W)));
  }

} catch (e) {
  failures++;
  console.log('  FAIL the run stopped: ' + (e && e.stack || e));
} finally {
  for (const d of devices) {
    if (d.errors.length) console.log('  page errors on ' + d.label + ': ' + d.errors.slice(0, 3).join(' | '));
  }
  await browser.close();
  await env.cleanup();
  server.close();
}
console.log(failures ? `\n${failures} end-to-end check(s) failed` : '\nall end-to-end sync checks passed');
process.exit(failures ? 1 : 0);
