#!/usr/bin/env node
/**
 * The Android app, tried on a running phone or emulator: node android/check/check.mjs <file.apk> <test|beta> <out dir>
 *
 * Installs it, opens it as a person would (its icon, another app's Share menu, a link), and asks the page inside through
 * Chrome's own debugging port what it sees. Every step leaves a picture in <out dir>. Needs adb and Node 22; nothing else.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [apk, copyName, out = 'out'] = process.argv.slice(2);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const copy = JSON.parse(fs.readFileSync(path.join(root, 'tools/environments.json'), 'utf8'))[copyName];
const pkg = copy.android.package, site = copy.siteOrigin, host = new URL(site).host, CHROME = 'com.android.chrome';
fs.mkdirSync(out, { recursive: true });

const sleep = ms => new Promise(r => setTimeout(r, ms));
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
const sh = cmd => { try { return adb('shell', cmd); } catch (e) { return String(e.stdout || '') + String(e.stderr || ''); } };
// A picture, taken by the emulator from outside: the phone's own `screencap` brought the whole emulator down, more than
// once, on Android 16 and 13. A real phone (no emulator console) uses screencap. A picture that fails fails no step.
const emulated = /^emulator-/m.test(execFileSync('adb', ['devices'], { encoding: 'utf8' }));
const shot = name => {
  const to = path.resolve(out, name + '.png');
  try {
    if (!emulated) return fs.writeFileSync(to, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 28 }));
    const dir = fs.mkdtempSync('/tmp/shot-'); execFileSync('adb', ['emu', 'screenrecord', 'screenshot', dir], { timeout: 20000 });
    for (let i = 0; i < 20 && !fs.readdirSync(dir).length; i++) execFileSync('sleep', ['0.3']);
    const f = fs.readdirSync(dir)[0]; if (f) fs.copyFileSync(path.join(dir, f), to); else console.log('note no picture for ' + name);
  } catch (e) { console.log('note no picture for ' + name + ': ' + String(e.message).slice(0, 100)); }
};
const until = async (what, fn, ms = 45000) => {
  const end = Date.now() + ms; let last;
  while (Date.now() < end) { try { last = await fn(); if (last) return last; } catch (e) { last = e; } await sleep(700); }
  throw new Error('waited ' + ms / 1000 + ' s for ' + what + (last instanceof Error ? ' (' + last.message + ')' : ''));
};
// what is on the screen, as Android sees it
// (the old answer goes first: a dump that fails would otherwise be read as the screen of a minute ago)
const screen = () => { sh('rm -f /sdcard/ui.xml; uiautomator dump /sdcard/ui.xml'); const u = sh('cat /sdcard/ui.xml'); return /<hierarchy/.test(u) ? u : ''; };
// What a person would see, in a line: for a step that failed
const seen = () => {
  const focus = (/mCurrentFocus=.*?\s(\S+)\}/.exec(sh('dumpsys window')) || [])[1] || '?', u = screen();
  const words = [...u.matchAll(/text="([^"]{2,60})"/g)].map(m => m[1]).slice(0, 8).join(' | ');
  return 'in front: ' + focus + '; on the screen: ' + (u ? words || '(no words)' : '(could not be read)') + (/url_bar|location_bar/.test(u) ? '; WITH an address bar' : '');
};
const tapText = async re => {
  const m = [...screen().matchAll(/<node [^>]*?text="([^"]*)"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/g)].find(x => re.test(x[1]));
  if (!m) return false;
  sh(`input tap ${(+m[2] + +m[4]) / 2} ${(+m[3] + +m[5]) / 2}`); await sleep(1200); return m[1];
};

// Why the app and Chrome last closed: Android's own record (since Android 11), and what its activity manager noted
const whyClosed = () => {
  const out = [];
  for (const p of [pkg, CHROME]) {
    const recs = sh('dumpsys activity exit-info ' + p).split(/ApplicationExitInfo #/).slice(1, 5);
    for (const x of recs) { const f = k => (new RegExp(k + '=([^\\n]*?)(?= \\w+=|\\n|$)').exec(x) || [])[1] || '';
      out.push('log  closed: ' + [f('timestamp'), f('process'), 'reason ' + f('reason'), 'sub ' + f('subreason'), 'importance ' + f('importance'), 'pss ' + f('pss'), f('description')].join(' · ').slice(0, 260)); }
  }
  const ev = sh("logcat -d -b events | grep -E 'am_(kill|crash|proc_died|anr|low_memory)|wm_(finish_activity|task_removed)' | grep -E 'chrome|mykitchennotes|low_memory' | tail -12");
  return out.concat(ev.split('\n').filter(Boolean).map(l => 'log  ' + l.slice(0, 230))).join('\n');
};

// ── The page inside ──────────────────────────────────────────────────────────
const targets = async () => (await (await fetch('http://127.0.0.1:9222/json')).json()).filter(t => t.type === 'page');
async function inPage(target, expression, gesture = false) {
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('no debugging connection')); });
  try {
    return await new Promise((ok, no) => {
      const t = setTimeout(() => no(new Error('the page did not answer')), 20000);
      ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id !== 1) return; clearTimeout(t);
        const r = d.result || {}; r.exceptionDetails ? no(new Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text)) : ok((r.result || {}).value); };
      ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true, userGesture: gesture } }));
    });
  } finally { ws.close(); }
}
const appPage = async () => (await targets()).find(t => t.url.startsWith(site) && !/\/__\/|\/privacy/.test(t.url));   // the app itself, not a window it opened
const ask = async (js, gesture) => inPage(await until('the app’s page', appPage), js, gesture);
const ready = () => until('the app to be ready', () => ask('typeof APP_VERSION === "string" && document.readyState === "complete" && APP_VERSION'), 90000);
// …and drawn: words on the screen itself, not only in the page (an emulator paints seconds after the page is ready)
const drawn = async (ms = 60000) => { const t = Date.now(); await until('the page to be drawn', () => { const u = screen(); return /class="android.webkit.WebView"/.test(u) ? (u.match(/text="[^"]{3,}"/g) || []).length > 3 : false; }, ms).catch(() => {}); return Math.round((Date.now() - t) / 100) / 10; };
const icon = () => sh(`monkey -p ${pkg} -c android.intent.category.LAUNCHER 1`);
const front = () => (/(?:mResumedActivity|topResumedActivity|ResumedActivity)[^\n]*?\s([\w.]+\/[\w.$]+)/.exec(sh('dumpsys activity activities')) || [])[1] || '';
// Both closed, and really gone before anything is opened: a close still under way took the next window with it (Android 16,
// 23 Dec 2026: the link opened, and the phone fell back to its home screen, with no crash anywhere)
const fresh = async () => {
  sh(`am force-stop ${pkg}`); sh(`am force-stop ${CHROME}`); sh('input keyevent KEYCODE_HOME');
  await until('the app and Chrome to close', () => !sh(`pidof ${pkg} ${CHROME}`).trim(), 20000).catch(() => {}); await sleep(3000);
};

// Chrome shows its address bar until it has checked the site against the app: a moment on a phone, longer here. It must go.
const noBar = async () => {
  const t = Date.now(); let last = '';
  await until('Chrome to show the app without its address bar', () => { const u = screen(); last = !u ? 'the screen could not be read' : /url_bar|location_bar/.test(u) ? 'the address bar is there' : /class="android.webkit.WebView"/.test(u) ? '' : 'something else is in front'; return !last; }, 60000)
    .catch(e => { throw new Error(last + ' after 60 s'); });
  return Math.round((Date.now() - t) / 1000);
};

// ── The steps ────────────────────────────────────────────────────────────────
const results = [];
let gone = false;      // the phone itself went away: said once, instead of every later step waiting for it
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY, 'i') : null, TIMES = +process.env.TIMES || 1;   // ONLY=notify TIMES=8: one step, again and again
async function step(name, fn) {
  if (ONLY && !ONLY.test(name)) return;
  for (let k = 1; k <= TIMES; k++) {
    if (TIMES > 1 && k > 1) { try { adb('uninstall', pkg); } catch (e) {} adb('install', apk); }      // asked afresh: a new install has no answer yet
    await once(TIMES > 1 ? name + ' [' + k + ' of ' + TIMES + ']' : name, fn);
  }
}
async function once(name, fn, again) {
  const t = Date.now();
  if (!gone && !/ok/.test(sh('echo ok'))) { gone = true; console.log('note the phone no longer answers — the steps below were not tried'); }
  if (gone) { results.push({ ok: false, name, r: 'not tried: the phone went away' }); console.log('FAIL ' + name + ' — not tried'); return; }
  try { const r = await fn(); results.push({ ok: true, name, r: String(r || '') }); }
  catch (e) { let what = ''; try { what = ' — ' + seen(); } catch (x) {} results.push({ ok: false, name, r: e.message + what });
    const why = whyClosed(); console.log(why);
    // Google Play services restarted, and Android closed Chrome with it: the phone's doing, not the app's — tried once more
    if (!again && /com\.android\.chrome · reason 12/.test(why.split('\n').slice(0, 8).join('\n'))) { results.pop(); console.log('note Android closed Chrome because Google Play services restarted; once more: ' + name); return once(name, fn, true); } shot('failed-' + results.length); }
  const l = results[results.length - 1]; console.log((l.ok ? 'ok   ' : 'FAIL ') + l.name + ' — ' + l.r + ' (' + Math.round((Date.now() - t) / 100) / 10 + ' s)');
}
const must = (ok, why) => { if (!ok) throw new Error(why); };

console.log('Android ' + sh('getprop ro.build.version.release').trim() + ', Chrome ' + (/versionName=(\S+)/.exec(sh('dumpsys package ' + CHROME)) || [])[1]);
// a Chrome never opened before asks its own first questions; here it is one that was
fs.writeFileSync('/tmp/chrome-command-line', '_ --disable-fre --no-default-browser-check --no-first-run');
adb('push', '/tmp/chrome-command-line', '/data/local/tmp/chrome-command-line');
sh('am set-debug-app --persistent ' + CHROME);
sh('settings put global hide_error_dialogs 1');      // "… isn't responding", on a machine this slow, would cover the app
try { adb('uninstall', pkg); } catch (e) {}
adb('install', apk);
adb('forward', 'tcp:9222', 'localabstract:chrome_devtools_remote');

await step('opens from its icon, full screen, on ' + host, async () => {
  icon();
  const t0 = Date.now(), v = await ready(); await drawn(); const took = Math.round((Date.now() - t0) / 100) / 10; shot('1-open');
  const s = await ask(`({ origin: location.origin, alone: matchMedia('(display-mode: standalone)').matches, from: document.referrer, h: innerHeight, sh: screen.height })`);
  must(s.origin === site, 'opened ' + s.origin);
  must(s.alone, 'not full screen: the page is in a browser tab (does the site name this build’s key?)');
  await noBar();
  must(s.from === 'android-app://' + pkg + '/', 'the page does not know it is in the app: "' + s.from + '"');
  return v + ', no address bar, page ' + s.h + ' of ' + s.sh + ' px, drawn after ' + took + ' s, from ' + s.from;
});

await step('is in other apps’ Share menu, and a shared link reaches the import window', async () => {
  must(sh('cmd package query-activities --brief -a android.intent.action.SEND -t text/plain').includes(pkg), 'not listed for shared text');
  await fresh();
  sh(`am start -a android.intent.action.SEND -t text/plain --es android.intent.extra.SUBJECT 'Lentil soup' --es android.intent.extra.TEXT 'https://example.com/recipes/lentil-soup' -n ${pkg}/com.google.androidbrowserhelper.trusted.LauncherActivity`);
  await ready();
  const got = await until('the shared link', () => ask(`(document.getElementById('urlImportInput') || {}).value`));
  await drawn(); await sleep(1500); shot('2-shared');
  must(got === 'https://example.com/recipes/lentil-soup', 'the import window holds "' + got + '"');
  return got;
});

await step('a link to the site opens in the app', async () => {
  // Android asks Google’s servers whether the site names the app: given a minute, then said as it is
  const state = await until('Android’s own check of the site', () => (/: (verified|1024|[a-z_]+)/.exec(sh('pm get-app-links ' + pkg).split(host)[1] || '') || [])[1], 60000).catch(() => 'no answer');
  // (Google keeps the site's answer for a while: a build whose key was only just named there is "legacy_failure" at first)
  if (state !== 'verified') console.log('note Android has not verified the site yet (' + state + '): the link is allowed by hand, as a person can in the phone’s settings');
  if (state !== 'verified') sh(`pm set-app-links --package ${pkg} 1 ${host}`);
  await fresh();
  sh(`am start -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d '${site}/privacy.html'`);
  const t = await until('the privacy page', async () => (await targets()).find(x => x.url.startsWith(site + '/privacy')));
  await drawn(); const wait = await noBar(); shot('3-link');
  const from = await inPage(t, 'document.referrer');
  must(from.startsWith('android-app://' + pkg), 'opened outside the app: "' + from + '"');
  return 'Android’s check of the site: ' + state + '; no address bar (after ' + wait + ' s)';
});

await step('asks to notify under its own name, and a notification carries it', async () => {
  await fresh(); icon(); await ready(); await sleep(2500);
  ask('void Notification.requestPermission().then(r => { window.__asked = r; })', true).catch(() => {});
  await until('Android’s question', () => /text="(Allow|אישור)"/.test(screen()), 40000).catch(() => {}); shot('4-notify-ask');
  const pressed = await tapText(/^(allow|אישור)$/i);
  const p = await until('the answer', () => ask('window.__asked'), 15000).catch(() => null) || await ask('Notification.permission');
  must(p === 'granted', 'permission: ' + p + (pressed ? '' : ' (no Allow button on the screen)'));
  await ask(`navigator.serviceWorker.ready.then(r => r.showNotification('My Kitchen Notes', { body: 'A trial notification', tag: 'trial' }))`);
  const n = await until('the notification', () => { const m = /NotificationRecord\([^\n]*?pkg=(\S+)[^\n]*/g; let x; const d = sh('dumpsys notification --noredact'); while ((x = m.exec(d))) if (x[1] === pkg || (x[1] === CHROME && /trial/.test(x[0]))) return x[1]; }, 15000);
  sh('cmd statusbar expand-notifications'); await sleep(1500); shot('5-notification'); sh('cmd statusbar collapse');
  must(n === pkg, 'shown by ' + n);
  return 'shown by ' + n;
});

await step('Google sign-in’s window opens over the app and can answer it', async () => {
  // The app signs in through a window of its own; here one opens the same way, speaks to the page that opened it, and closes.
  await ask(`(() => { window.__said = null; addEventListener('message', e => { if (e.data && e.data.trial) window.__said = e.data.trial; }); window.__w = window.open('${site}/privacy.html', 'trialSignIn', 'width=500,height=600'); return !!window.__w; })()`, true).then(ok => must(ok, 'the window was refused'));
  const w = await until('the window', async () => (await targets()).find(x => x.url.startsWith(site + '/privacy')));
  await sleep(2500); await drawn(20000); shot('6-window');
  await inPage(w, `opener ? (opener.postMessage({ trial: 'hello' }, '${site}'), true) : false`).then(ok => must(ok, 'the window does not know what opened it: sign-in could not answer'));
  await until('its answer', () => ask('window.__said'), 10000);
  await inPage(w, 'void setTimeout(close, 50)'); await sleep(2000); shot('7-back');
  must(!(await targets()).some(x => x.id === w.id), 'the window did not close by itself');
  return 'it answers and closes';
});

await step('Google’s own sign-in page opens (not refused as an embedded page)', async () => {
  const r = await ask(`(async () => { if (!window.firebase || !firebase.auth) return 'no firebase'; firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e => { window.__si = e.code; }); return 'asked'; })()`, true);
  must(r === 'asked', r);
  const g = await until('Google’s page', async () => (await targets()).find(x => /^https:\/\/accounts\.google\.com\//.test(x.url)), 40000);
  await sleep(3500); shot('8-google');
  const text = await inPage(g, 'document.body.innerText.slice(0, 400)');
  must(!/disallowed_useragent|access blocked|error 40\d/i.test(text), 'Google refused it: ' + text);
  sh('input keyevent KEYCODE_BACK'); await sleep(1500);
  return text.replace(/\s+/g, ' ').slice(0, 90);
});

await step('opens with no internet', async () => {
  await fresh(); sh('cmd connectivity airplane-mode enable'); await sleep(3000);
  try { icon(); const v = await ready();
    await drawn(); shot('9-offline'); must(await ask('!navigator.onLine'), 'the phone was still online'); return v + ' from the phone’s own copy'; }
  finally { sh('cmd connectivity airplane-mode disable'); await sleep(4000); }
});

await step('the Back button leaves it, and it comes back where it was', async () => {
  await fresh(); icon(); await ready(); await sleep(2000);
  await ask(`void (window.__mark = 'here')`);
  sh('input keyevent KEYCODE_HOME'); await sleep(1500); icon(); await sleep(2500);
  must(await ask('window.__mark') === 'here', 'it started again instead of coming back');
  await drawn(); await noBar(); shot('10-return'); return 'front: ' + front();
});

const bad = results.filter(r => !r.ok).length;
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, results.map(r => (r.ok ? '✅ ' : '❌ ') + r.name + ' — ' + r.r.replace(/\n/g, ' ')).join('\n\n') + '\n');
console.log(results.length - bad + ' passed, ' + bad + ' failed');
process.exit(bad ? 1 : 0);
