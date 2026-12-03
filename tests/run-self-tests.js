#!/usr/bin/env node
/**
 * Tony's Recipes — headless runner for the in-app Self Test suite (5.6).
 *
 * The suite itself lives in index.html as SELF_TESTS and is the real source of
 * truth; this only drives it. Run it against a local static server:
 *
 *     python3 -m http.server 8137 &
 *     node tests/run-self-tests.js --port 8137
 *     node tests/run-self-tests.js --port 8137 --lang he     # translated interface
 *     node tests/run-self-tests.js --port 8137 --phone       # as an iPhone runs it, the installed app (v40.40)
 *     node tests/run-self-tests.js --port 8137 --times 40    # and the 40 slowest tests (v40.40)
 *
 * Three things about it are deliberate and easy to get wrong:
 *
 * 1. It opens #selfTestOverlay before running anything. Some checks interact
 *    with modals, and "the topmost dialog" means something different when the
 *    Self Test screen is itself open. A runner that skipped this once let
 *    a11y_basics close the suite out from under itself in the real app while
 *    reporting a clean pass here — the bug reached Tony before it reached CI.
 *
 * 2. net_* and stor_firebase are expected to fail without network and a
 *    signed-in Firebase session, so they are skipped by default rather than
 *    quietly tolerated. --include-network runs them and holds them to the same
 *    standard, for use somewhere they can actually pass.
 *
 * 3. It raises window._selfTestRunning around the loop, because the app's own
 *    runSelfTests() does. This runner calls each t.test() DIRECTLY rather than
 *    going through that function, so anything the app does differently while
 *    tests are running is invisible here otherwise. That is not hypothetical:
 *    v36.3 made syncLog mark the events a test run causes so the log analyser
 *    stops reporting staged failures ("boom", "network down") as real problems,
 *    and without this line the marking worked in Tony's browser and not in CI.
 */
const path = require('path');

function loadPlaywright() {
  for (const p of ['playwright', '/opt/node22/lib/node_modules/playwright']) {
    try { return require(p); } catch (e) { /* try the next one */ }
  }
  console.error('Could not require("playwright").');
  console.error('Note: `npx playwright install` downloads the browsers but does NOT');
  console.error('make the package resolvable here. Install it too:');
  console.error('  npm install playwright@1.56.1 && npx playwright install chromium');
  process.exit(2);
}

const argv = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = argv.indexOf('--' + name);
  return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : fallback;
};
const PORT = arg('port', '8137');
// v40.40 — --phone: as an iPhone runs it, the installed app (Tony, 3 Dec 2026: on his iPhone two share tests opened
// WhatsApp for real and one stood waiting for a tap — the phone's way was never taken here). The screen, the touch, the
// browser's name, the share menu and navigator.standalone of an iPhone; the app's Self Test fence must hold there too.
const PHONE = argv.includes('--phone');
// v40.40 — --times N: the N slowest tests and how long the run took (the suite's audit, Tony: "reduce the time")
const TIMES = +arg('times', '0') || 0;
const INCLUDE_NETWORK = argv.includes('--include-network');
// These need real network and a signed-in Firebase session. They cannot pass in
// a sandbox or in CI, and pretending otherwise would make the suite meaningless.
const NETWORK_DEPENDENT = id => /^net_/.test(id) || id === 'stor_firebase';

(async () => {
  const { chromium, devices } = loadPlaywright();
  const browser = await chromium.launch();
  // v37.87 — A LIVED-IN BROWSER. CI's was bare: nothing on the clipboard, no
  // extension, no remembered folder. Tony's has all three, and two tests that
  // passed here failed on his Chrome. The clipboard may be read, so it can hold
  // something; see LIVED_IN below for the rest.
  const context = await browser.newContext(Object.assign({}, PHONE ? devices['iPhone 13'] : {}, { permissions: ['clipboard-read', 'clipboard-write'] }));
  const page = await context.newPage();
  if (PHONE) {
    await page.addInitScript(() => {
      try {
        if (!('share' in navigator)) {
          navigator.share = async function(){ return undefined; };
          navigator.canShare = function(){ return true; };
        }
        Object.defineProperty(navigator, 'standalone', { configurable: true, get: function(){ return true; } });
        // v40.41 — and an iPhone's platform and touch points (the emulation kept Linux's: the app took it for a computer)
        Object.defineProperty(navigator, 'platform', { configurable: true, get: function(){ return 'iPhone'; } });
        Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, get: function(){ return 5; } });
      } catch (e) {}
    });
    console.log('as an iPhone: its screen, touch, browser name, share menu and the installed app');
  }

  const pageErrors = [];
  page.on('pageerror', e => pageErrors.push(String(e.message)));

  // --prefs '{"tonys_view_unit":"imperial"}' — start with a DEVICE's saved
  // settings rather than a factory-fresh browser (v36.54). Four times now a
  // test has failed on Tony's phone and passed here, because something he had
  // chosen (signed in, a recipe with history, a fully illustrated library, and
  // then Imperial units) was simply never true in CI. Written once, before the
  // first load, so a test that changes a setting and puts it back is not
  // second-guessed on a later navigation.
  const PREFS = arg('prefs', '');
  if (PREFS) {
    let prefs;
    try { prefs = JSON.parse(PREFS); } catch (e) { console.error('--prefs is not JSON: ' + e.message); process.exit(2); }
    await page.addInitScript(p => {
      try {
        if (sessionStorage.getItem('__prefsSeeded')) return;
        Object.keys(p).forEach(k => localStorage.setItem(k, p[k]));
        sessionStorage.setItem('__prefsSeeded', '1');
      } catch (e) {}
    }, prefs);
    console.log('starting with device preferences: ' + PREFS);
  }

  const url = `http://127.0.0.1:${PORT}/index.html`;

  // --lang he — start the app in a TRANSLATED interface, as Tony's phone does
  // (v36.63, audit R1). A stand-in dictionary is built from the app's own
  // catalogue — every answer is "ע<n>", with no English in it, so a test that
  // finds a button by its English words can only pass if the suite really did
  // put the interface back into English first — and saved as the device's
  // cached copy, so the app restores it at startup exactly as it would its own.
  const LANG = arg('lang', '');
  if (LANG) {
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForTimeout(2500);
      const n = await page.evaluate(async (lang) => {
        if (typeof window.i18nHarvest === 'function') { try { await window.i18nHarvest(); } catch (e) {} }
        const keys = window.i18nFullCatalogue().concat(window.I18N_EXTRA || []);
        const strings = {};
        keys.forEach((k, i) => {
          const slots = (k.match(/\{\d+\}/g) || []).join(' ');
          strings[k] = '\u05e2' + i + (slots ? ' ' + slots : '');
        });
        localStorage.setItem('tonys_i18n_' + lang, JSON.stringify({ strings, updatedAt: Date.now() }));
        localStorage.setItem('tonys_ui_lang', lang);
        return Object.keys(strings).length;
      }, LANG);
      console.log('starting with a stand-in "' + LANG + '" interface (' + n + ' strings)');
    } catch (e) {
      console.error('Could not prepare the --lang interface: ' + e.message);
      await browser.close();
      process.exit(2);
    }
  }
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  } catch (e) {
    console.error(`Could not load ${url} — is the static server running?`);
    await browser.close();
    process.exit(2);
  }
  await page.waitForTimeout(2500);

  // v36.15 — the suite is a separate file, fetched on demand. CI has to ask for
  // it; the app deliberately does not load it on its own.
  try {
    await page.evaluate(() => window.loadSelfTests());
    await page.waitForFunction(() => window._selfTestsLoaded === true, null, { timeout: 20000 });
  } catch (e) {
    console.error('Could not load self-tests.js: ' + e.message);
    console.error('It must sit next to index.html and be served by the same server.');
    await browser.close();
    process.exit(2);
  }

  // v38.53 — an error while the app LOADS means part of it never started (ASK_BACK, used in an earlier script than
  // its definition, stopped a whole block: APP_VERSION undefined). Counted here, before any test can raise one on purpose.
  const loadErrors = pageErrors.slice();
  const ready = await page.evaluate(() => Array.isArray(window.SELF_TESTS) && window.SELF_TESTS.length > 0);
  if (!ready) {
    // A single-file app fails silently and completely on a syntax error, so this
    // is the most likely reason and worth saying out loud.
    console.error('SELF_TESTS is empty — self-tests.js loaded but defined nothing, or index.html threw first.');
    pageErrors.slice(0, 5).forEach(e => console.error('  ' + e));
    await browser.close();
    process.exit(2);
  }

  if (LANG) {
    const now = await page.evaluate(() => (typeof window.i18nLang === 'function') ? window.i18nLang() : 'en');
    if (now !== LANG) {
      console.error('--lang ' + LANG + ': the app started in "' + now + '" — this profile would test nothing.');
      await browser.close();
      process.exit(2);
    }
  }

  const results = await page.evaluate(async (includeNetwork) => {
    const overlay = document.getElementById('selfTestOverlay');
    if (overlay) overlay.classList.add('open');   // see note 1 in the header
    // v36.63 (audit R1) — the SAME parking the app's own Self Test does:
    // English interface, metric units, the sync state, the backup record, and
    // cloud writes held back. Before this the runner parked nothing.
    const langBefore = (typeof window.i18nLang === 'function') ? window.i18nLang() : 'en';
    // LIVED_IN: what a real person's browser has before the Self Test starts —
    // something copied, the extension installed (it marks the page), and the
    // folder the extension was unzipped into. The suite must run as on a bare
    // browser regardless, and hand all of it back untouched.
    const tag = (typeof window.extTag === 'function') ? window.extTag() : 'live';
    const LIVED_IN = {
      clip: 'Copied earlier by the person running this: not a link, and well over forty characters long.',
      marks: { ['data-mkn-extension-' + tag]: '1.6.1', ['data-mkn-extension-' + tag + '-from']: 'store' },
      folder: { where: 'Documents › My Kitchen Notes extension', handle: null, at: 1 }
    };
    let clipSet = false;
    try { await navigator.clipboard.writeText(LIVED_IN.clip); clipSet = true; } catch (e) {}
    Object.keys(LIVED_IN.marks).forEach(k => document.documentElement.setAttribute(k, LIVED_IN.marks[k]));
    window._extFolder = LIVED_IN.folder;
    const parked = (typeof window._selfTestPark === 'function') ? await window._selfTestPark() : null;
    // see note 3 — the app raises this flag around its own run, and anything
    // that behaves differently while tests are running is invisible here unless
    // this runner raises it too.
    const hasFlag = typeof window._selfTestRunning !== 'undefined';
    if (hasFlag) window._selfTestRunning = true;
    // v40.40 — the app's own fence: nothing leaves the app, nothing waits for a tap (see selfTestFenceUp)
    const fence = typeof window.selfTestFenceUp === 'function';
    if (fence) window.selfTestFenceUp();
    const out = [];
    for (const t of window.SELF_TESTS) {
      const skip = !includeNetwork && (/^net_/.test(t.id) || t.id === 'stor_firebase');
      if (skip) { out.push({ id: t.id, group: t.group, name: t.name, skipped: true }); continue; }
      const started = Date.now();
      // v36.55 — A TEST MUST LEAVE THE SYNC STATE AS IT FOUND IT. Eleven did
      // not, and Tony's Sync Health report showed their fixtures as a damaged
      // cloud document and two phantom cloud recipes. runSelfTests() now
      // restores the whole lot around a run, so his session is safe either way
      // — this is what keeps each test honest, by failing the one that leaks.
      const fp = typeof window._cloudFingerprintForTest === 'function' ? window._cloudFingerprintForTest : null;
      const before = fp ? fp() : null;
      const snap = typeof window._cloudSnapshotForTest === 'function' ? window._cloudSnapshotForTest() : null;
      // v36.57 — A TEST MUST NOT CHANGE A REAL RECIPE. crud_fav and feat_cook
      // used recipes[0] — on Tony's machine his chestnut collection — and left
      // it stamped modified (and "last cooked" at the time of the run), so the
      // next save wrote it to the family's cloud every time. Fixtures (ids at
      // or above TEST_ID_MIN) are exempt; everything else must come out exactly
      // as it went in.
      // `recipes`, not `window.recipes`: it is a top-level `let`, which is NOT
      // a property of window. Reading window.recipes compared nothing with
      // nothing and passed the old, guilty tests — found by running them.
      // eslint-disable-next-line no-undef
      const realOf = () => JSON.stringify(((typeof recipes !== 'undefined') ? recipes : [])
        .filter(r => !(typeof window.isTestFixture === 'function' && window.isTestFixture(r)))
        .map(r => typeof window.slimRecipeForCloud === 'function' ? window.slimRecipeForCloud(r) : r));
      const realBefore = realOf();
      // v36.61 — A TEST MUST NOT CLAIM A BACKUP WAS TAKEN. Three tests pressed
      // Back up now against a fake folder and left the real device's "last
      // backup" at the moment of the run, which then silenced the reminder.
      const bk = typeof window._backupRecordForTest === 'function' ? window._backupRecordForTest : null;
      const bkBefore = bk ? bk() : null;
      // v36.67 — A TEST MUST CLOSE WHAT IT OPENS, checked after EVERY test. It
      // used to be checked once, at the end, so a dialog one test left open
      // and a later test happened to close was invisible here — and sat over
      // the Self Test on Tony's phone for a minute ("Unsaved changes").
      const openNow = () => Array.from(document.querySelectorAll('[id$="Overlay"].open, [id$="Modal"].open, #askOverlay'))
        .map(e => e.id).filter(id => id && id !== 'selfTestOverlay');
      const openBefore = openNow();
      if (fence) window.selfTestEscapesTake();
      try {
        // v40.43 — within the app's own time limit (selfTestWithin): a test that never finishes fails, and the run goes on
        if (typeof window.selfTestWithin === 'function') await window.selfTestWithin(() => t.test(), window.SELF_TEST_LIMIT_MS || 60000);
        else await t.test();
        if (realOf() !== realBefore)
          throw new Error('changed a REAL recipe (not a fixture) and did not put it back exactly — '
            + 'on a signed-in device that change is written to the family cloud. Use a fixture id ≥ TEST_ID_MIN.');
        const stranded = openNow().filter(id => openBefore.indexOf(id) === -1);
        if (stranded.length) {
          stranded.forEach(id => { const el = document.getElementById(id); if (el) { el.classList.remove('open'); if (id === 'askOverlay') el.remove(); } });
          throw new Error('left a dialog open: ' + stranded.join(', ') + ' — close it in finally (a dirty edit form needs _editFormSnapshot=null first)');
        }
        if (bk && JSON.stringify(bk()) !== JSON.stringify(bkBefore)) {
          const z = bk();
          const what = Object.keys(z).filter(k => z[k] !== bkBefore[k]);
          throw new Error('left the backup record altered (' + what.join(', ') + ') — the device would '
            + 'believe a backup was taken. Wrap it in _backupRecordForTest() / _backupRecordRestoreForTest()');
        }
        const escaped = fence ? window.selfTestEscapesTake() : [];
        if (escaped.length) throw new Error('would have left the app or waited for a tap — ' + escaped.slice(0, 3).join('; '));
        const after = fp ? fp() : null;
        if (fp && before !== after) {
          const a = JSON.parse(before), z = JSON.parse(after);
          const what = Object.keys(z).filter(k => JSON.stringify(a[k]) !== JSON.stringify(z[k]));
          throw new Error('left the sync state altered (' + what.join(', ') + ') — '
            + 'wrap it in _cloudSnapshotForTest() / _cloudRestoreForTest()');
        }
        out.push({ id: t.id, group: t.group, name: t.name, ok: true, ms: Date.now() - started });
      } catch (e) {
        // Put it back regardless, so one leaking test does not make every test
        // after it look like it leaked too.
        if (snap && fp && fp() !== before) window._cloudRestoreForTest(snap);
        if (bk) window._backupRecordRestoreForTest(bkBefore);
        out.push({ id: t.id, group: t.group, name: t.name, ok: false, ms: Date.now() - started,
                   err: String((e && e.message) || e) });
      }
    }
    if (fence) window.selfTestFenceDown();
    if (hasFlag) window._selfTestRunning = false;
    if (parked) window._selfTestUnpark(parked);
    const livedInLost = [];
    Object.keys(LIVED_IN.marks).forEach(k => { if (document.documentElement.getAttribute(k) !== LIVED_IN.marks[k]) livedInLost.push('the extension\'s mark ' + k); });
    if (window._extFolder !== LIVED_IN.folder) livedInLost.push('the remembered extension folder');
    if (clipSet) { let c = null; try { c = await navigator.clipboard.readText(); } catch (e) {} if (c !== LIVED_IN.clip) livedInLost.push('what was on the clipboard'); }
    Object.keys(LIVED_IN.marks).forEach(k => document.documentElement.removeAttribute(k));
    const langAfter = (typeof window.i18nLang === 'function') ? window.i18nLang() : 'en';
    return {
      langBefore, langAfter,
      tests: out,
      sawSelfTestFlag: hasFlag, livedInLost, clipSet,
      suiteStillOpen: !!(overlay && overlay.classList.contains('open')),
      leftOpen: Array.from(document.querySelectorAll('.open')).map(e => e.id).filter(Boolean)
    };
  }, INCLUDE_NETWORK);

  const tests   = results.tests;
  const passed  = tests.filter(t => t.ok).length;
  const failed  = tests.filter(t => t.ok === false);
  const skipped = tests.filter(t => t.skipped);

  console.log(`\n${passed} passed, ${failed.length} failed, ${skipped.length} skipped (network/Firebase)\n`);
  if (TIMES) {
    const ran = tests.filter(t => typeof t.ms === 'number');
    const total = ran.reduce((a, t) => a + t.ms, 0);
    console.log(`TIMES — ${ran.length} tests, ${(total / 1000).toFixed(1)} s in the tests themselves; the ${TIMES} slowest:`);
    ran.slice().sort((a, b) => b.ms - a.ms).slice(0, TIMES).forEach(t => console.log(`  ${String(t.ms).padStart(6)} ms  ${t.id}`));
    console.log('');
  }

  if (failed.length) {
    console.log('FAILURES');
    for (const f of failed) console.log(`  ✗ [${f.group}] ${f.id} — ${f.name}\n      ${f.err}`);
    console.log('');
    // v38.80 — in CI, each failure also as an annotation: the job's log cannot be read from where the work is done
    // (21 Oct 2026: Self Tests on main failed, and nothing said which test). Test names and fixture messages only.
    if (process.env.GITHUB_ACTIONS === 'true')
      failed.slice(0, 10).forEach(f => console.log('::error title=Self test failed: ' + String(f.id).replace(/[\r\n:,]/g, ' ') + '::'
        + String(f.err || '').replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A').slice(0, 900)));
  }

  // A test that closes the suite, or strands a dialog, is a real defect even
  // when every assertion passed — it makes every later test run blind.
  let hygiene = 0;
  // (v38.80 — each also as a CI annotation, like the failures above)
  const say = (line) => { console.log(line); if (process.env.GITHUB_ACTIONS === 'true') console.log('::error title=Self test run::' + line.replace(/%/g, '%25').replace(/\n/g, '%0A').slice(0, 900)); };
  if (!results.suiteStillOpen) {
    say('✗ HYGIENE: a test closed #selfTestOverlay — everything after it ran blind.');
    hygiene++;
  }
  // …and one that leaves the interface in a different language from the one
  // it started in. On Tony's phone that is the whole app in English afterwards.
  if (results.langAfter !== results.langBefore) {
    say(`✗ HYGIENE: the interface started in "${results.langBefore}" and was left in "${results.langAfter}".`);
    hygiene++;
  }
  // …and one that does not hand back the person's own browser state.
  if (results.livedInLost.length) {
    say(`✗ HYGIENE: the run did not give back ${results.livedInLost.join(', ')}.`);
    hygiene++;
  }
  if (!results.clipSet) console.log('(the clipboard could not be filled here — the clipboard part of the lived-in browser was skipped)');
  const stranded = results.leftOpen.filter(id => id !== 'selfTestOverlay');
  if (stranded.length) {
    say(`✗ HYGIENE: dialogs left open: ${stranded.join(', ')} — close them in finally, not try.`);
    hygiene++;
  }

  if (pageErrors.length) {
    console.log(`\nUncaught page errors (${pageErrors.length}):`);
    pageErrors.slice(0, 5).forEach(e => console.log('  ' + e));
  }
  if (loadErrors.length) {
    console.log(`\n✗ THE APP THREW WHILE LOADING (${loadErrors.length}) — part of it never started:`);
    loadErrors.slice(0, 5).forEach(e => say('✗ THE APP THREW WHILE LOADING: ' + e));
  }

  await browser.close();
  process.exit(failed.length || hygiene || loadErrors.length ? 1 : 0);
})();
