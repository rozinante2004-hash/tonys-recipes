import { createRequire } from 'node:module'; import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createHash } from 'node:crypto';
const require = createRequire(import.meta.url); export const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const rut = require('@firebase/rules-unit-testing'), fs = require('firebase/firestore');
export const EMU = { host: '127.0.0.1', firestorePort: 8085, authPort: 9099, projectId: 'demo-tonys' };
const S = path.dirname(new URL(import.meta.url).pathname), site = S + '/site';
export const sha = s => createHash('sha256').update(s).digest('hex');
const q = l => l.map(e => '"' + e + '"').join(', '), OWNER = 'owner@e2e.example';
const rules = readFileSync('/home/user/tonys-recipes/firestore.rules', 'utf8').replace(/\{\{APP_ADMINS\}\}/g, '"' + OWNER + '"').replace(/\{\{(READ|WRITE|ADMIN)\}\}/g, q([OWNER]));
export const env = await rut.initializeTestEnvironment({ projectId: EMU.projectId, firestore: { rules, host: EMU.host, port: EMU.firestorePort } });
export async function seed(invited) { await env.clearFirestore(); await env.withSecurityRulesDisabled(async c => { const db = c.firestore();
  await fs.setDoc(fs.doc(db, 'config/founding'), { open: false, at: Date.now(), by: 'owner' });
  for (const a of invited) await fs.setDoc(fs.doc(db, 'testerInvites/' + sha(a)), { at: Date.now(), by: 'owner' }); }); }
export async function codes() { const r = await fetch(`http://127.0.0.1:9099/emulator/v1/projects/${EMU.projectId}/oobCodes`); return (await r.json()).oobCodes || []; }
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };
export const bytes = {};
const server = http.createServer((req, res) => { let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p === '/') p = '/index.html'; const f = path.join(site, path.normalize(p)); if (!f.startsWith(site) || !existsSync(f)) { res.writeHead(404); res.end(); return; }
  let b; try { b = readFileSync(f); } catch (e) { res.writeHead(404); res.end(); return; }
  if (p === '/index.html') b = b.toString('utf8').replace(/(<meta http-equiv="Content-Security-Policy" content="[^"]*?connect-src )/, `$1http://127.0.0.1:9099 http://127.0.0.1:8085 `);
  res.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(b); });
await new Promise(r => server.listen(0, '127.0.0.1', r)); export const PORT = server.address().port; export const stop = () => server.close();
export const UA = { iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  android: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36' };
export async function open(browser, { kind = 'iphone', lang = 'en', query = '', out, worker }) {
  const phone = kind !== 'computer'; mkdirSync(out, { recursive: true });
  const ctx = await browser.newContext({ serviceWorkers: 'block', colorScheme: 'light', timezoneId: 'Asia/Jerusalem', locale: lang === 'he' ? 'he-IL' : 'en-GB', ...(phone ? { viewport: { width: 390, height: 720 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, userAgent: UA[kind] } : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 }) });
  const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message.slice(0, 200)));
  await ctx.route(/accounts\.google\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' })); await ctx.route(/apis\.google\.com|firebaseapp\.com/, r => r.abort());
  await ctx.route(/workers\.dev/, r => worker ? worker(r) : r.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"none"}' }));
  await ctx.addInitScript(emu => { window.__FIREBASE_EMULATOR__ = emu; window._setupWizTest = true; }, EMU);
  const w = { page, ctx, errors, taps: 0, typed: 0, steps: [], n: 0, t0: Date.now() };
  // what is in front of the person now: the top window's words, and what can be tapped
  w.look = () => page.evaluate(() => { const vis = e => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
    const ids = ['tourOverlay', 'askOverlay', 'termsGate', 'setupWiz', 'testerWelcomeOverlay', 'inviteDone']; let top = ids.map(i => document.getElementById(i)).filter(vis);
    let el = top.sort((a, b) => (+getComputedStyle(b).zIndex || 0) - (+getComputedStyle(a).zIndex || 0))[0] || [...document.querySelectorAll('.modal-overlay.open')].filter(vis).pop();
    const ls = document.getElementById('loginScreen'); let name = el ? (el.id || el.className) : (vis(ls) && getComputedStyle(ls).display !== 'none') ? 'loginScreen' : 'app'; if (!el) el = name === 'loginScreen' ? ls : document.body;
    const btn = [...el.querySelectorAll('button, a[href], input:not([type=hidden]), [role=button]')].filter(vis).map(b => (b.tagName === 'INPUT' ? '[' + b.type + (b.checked ? ' ✓' : '') + '] ' + (b.placeholder || b.id) : b.innerText.trim().replace(/\s+/g, ' '))).filter(Boolean);
    const t = document.getElementById('toast'), words = (el.innerText || '').trim().split(/\s+/).length;
    return { name, words, text: (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, name === 'app' ? 200 : 900), buttons: name === 'app' ? btn.length : btn, toast: vis(t) && t.classList.contains('show') ? t.innerText.trim() : '' }; });
  w.shot = async (label, wait = 700) => { await page.waitForTimeout(wait); const l = await w.look(); w.n++; const f = `${out}/${String(w.n).padStart(2, '0')}-${label}.png`; await page.screenshot({ path: f }); w.steps.push({ n: w.n, label, taps: w.taps, typed: w.typed, sec: Math.round((Date.now() - w.t0) / 100) / 10, ...l });
    console.log(`  ${w.n}. ${label} [${l.name}] taps ${w.taps}, ${l.words} words${l.toast ? ' · toast: ' + l.toast.slice(0, 120) : ''}\n     ${l.name === 'app' ? '' : l.text.slice(0, 330)}\n     → ${JSON.stringify(l.buttons).slice(0, 330)}`); return l; };
  w.tap = async (sel, text) => { const L = page.locator(sel, text ? { hasText: text } : undefined).filter({ visible: true }).first(); await L.waitFor({ timeout: 15000 }); await L.click({ timeout: 10000 }); w.taps++; };
  w.type = async (sel, v) => { await page.fill(sel, v); w.typed += v.length; };
  w.until = (fn, arg, ms = 30000) => page.waitForFunction(fn, arg, { timeout: ms });
  w.done = async () => { writeFileSync(out + '/steps.json', JSON.stringify({ errors, steps: w.steps }, null, 1)); await ctx.close(); };
  await page.goto(`http://127.0.0.1:${PORT}/${query}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window._fbAuth && window._fbEmulated === true, null, { timeout: 20000 }); return w; }
