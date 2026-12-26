#!/usr/bin/env node
/**
 * Translates the app's NEW phrases into every published language — what
 * "🔄 Update all supported languages" does in the family app, done by GitHub
 * right after a release reaches `main` (v38.14). Tony: "Is there a way you could
 * run Update all supported languages in the family app once it is updated
 * instead of every time asking me to do it? … it is delaying the publication of
 * the new translation to when I'm available to do it."
 *
 *     FIREBASE_RULES_KEY='<service account JSON>' node tools/translate-new.mjs   (in GitHub: Anthropic by
 *       Workload Identity Federation — ANTHROPIC_FEDERATION_RULE_ID/_ORGANIZATION_ID/_SERVICE_ACCOUNT_ID
 *       [/_WORKSPACE_ID] and the job's id-token — or else ANTHROPIC_API_KEY)
 *     node tools/translate-new.mjs --dry-run      what each language lacks; no AI, nothing written
 *
 * The app does the work itself. A hidden Chromium opens this checkout's
 * index.html; the app collects every phrase (i18nHarvest: each panel, signed in
 * and signed out, and the messages in its own source), finds what each language
 * lacks (i18nGapList) and translates exactly that with its own prompt, batches
 * and checks (i18nTranslateAll). Only its `aiCall` is answered from here —
 * straight from Anthropic, with ANTHROPIC_API_KEY, on the model the app names.
 *
 * v39.05 — a language in the app's own list (I18N_LANGS) that is not published yet is translated IN FULL and
 * published with the rest (Tony, 27 Oct: "Please add all the translated languages to the app's built in
 * languages"): Portuguese was in the list but never translated, so a Portuguese device was never offered it.
 *
 * The new phrases are then ADDED to the central translations (the family
 * project's i18n/<lang>, read afresh just before and written only if unchanged
 * since — nothing an admin changed meanwhile is lost; nothing already there is
 * replaced) with the service account in FIREBASE_RULES_KEY, which needs the
 * "Cloud Datastore User" role on recipes-f379d. publish-languages.yml then
 * publishes them into i18n/*.json, as after a run in the app.
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { retiredKey } from './i18n-junk.mjs';
import { readFixes, withFixes } from './i18n-fixes.mjs';
const require = createRequire(import.meta.url);      // finds the packages beside the checkout, or on NODE_PATH

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const DRY = argv.includes('--dry-run');
const MAX_NEW = 600;              // more than this at once means something is wrong (a broken harvest): stop
const MAX_FRESH = 2, MAX_FULL = 6000;   // v39.05 — languages translated in full in one run, and phrases in each

const html = fs.readFileSync(path.join(repo, 'index.html'), 'utf8');
const version = (/var APP_VERSION = '([^']+)'/.exec(html) || [])[1] || '?';
const src = /languageSource:\s*Object\.freeze\(\{([\s\S]*?)\}\)/.exec(html);
const field = n => (new RegExp(n + ":\\s*'([^']+)'").exec(src ? src[1] : '') || [])[1];
const projectId = field('projectId'), prefix = field('prefix'), indexPath = field('index');
if (!projectId || !prefix || !indexPath) { console.error('index.html has no complete languageSource'); process.exit(1); }
const DOCS = process.env.LANG_SOURCE_BASE || `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/`;
const AI_URL = process.env.ANTHROPIC_URL || 'https://api.anthropic.com/v1/messages';
const TOKEN_URL = process.env.ANTHROPIC_TOKEN_URL || 'https://api.anthropic.com/v1/oauth/token';

// ── Anthropic: Workload Identity Federation (preferred), or an API key ─────────
// Tony, creating the key: Anthropic suggested Workload Identity Federation. With it
// no key is stored anywhere: this run asks GitHub for its own signed identity
// (repo + branch), and Anthropic, checking it against the federation rule Tony set
// up (this repository's `main` only), hands back a token that lasts ten minutes.
const WIF = { rule: process.env.ANTHROPIC_FEDERATION_RULE_ID, org: process.env.ANTHROPIC_ORGANIZATION_ID,
  sa: process.env.ANTHROPIC_SERVICE_ACCOUNT_ID, ws: process.env.ANTHROPIC_WORKSPACE_ID };
const API_KEY = (process.env.ANTHROPIC_API_KEY || '').trim();
const wifReady = () => !!(WIF.rule && WIF.org && WIF.sa && process.env.ACTIONS_ID_TOKEN_REQUEST_URL && process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN);
let _ant = { token: '', until: 0 };
async function anthropicAuth() {
  if (wifReady()) {
    if (_ant.token && Date.now() < _ant.until - 60000) return { authorization: 'Bearer ' + _ant.token };
    const gh = await fetch(process.env.ACTIONS_ID_TOKEN_REQUEST_URL + '&audience=' + encodeURIComponent('https://api.anthropic.com'),
      { headers: { Authorization: 'Bearer ' + process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN } });
    const jwt = gh.ok ? (await gh.json()).value : '';
    if (!jwt) throw new Error('GitHub gave this run no identity token (' + gh.status + ') — the workflow needs "id-token: write"');
    const ex = { grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt,
      federation_rule_id: WIF.rule, organization_id: WIF.org, service_account_id: WIF.sa };
    if (WIF.ws) ex.workspace_id = WIF.ws;
    const r = await fetch(TOKEN_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(ex) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.access_token) throw new Error('Anthropic did not accept this run\'s identity (' + r.status + ') — the reason is on Claude Console → Settings → Workload identity → History');
    _ant = { token: d.access_token, until: Date.now() + (d.expires_in || 600) * 1000 };
    return { authorization: 'Bearer ' + _ant.token };
  }
  if (API_KEY) return { 'x-api-key': API_KEY };
  throw new Error('no way to reach Anthropic: neither Workload Identity Federation (ANTHROPIC_FEDERATION_RULE_ID, …) nor ANTHROPIC_API_KEY');
}

// ── Firestore, by REST (reading needs nothing: the rules let anyone read them) ──
function val(v) {
  if (!v || typeof v !== 'object') return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return Date.parse(v.timestampValue);
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(val);
  if ('mapValue' in v) { const o = {}; for (const [k, x] of Object.entries(v.mapValue.fields || {})) o[k] = val(x); return o; }
  return null;
}
async function readDoc(docPath) {
  const r = await fetch(DOCS + docPath);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(docPath + ': HTTP ' + r.status);
  const j = await r.json();
  return { data: val({ mapValue: { fields: j.fields || {} } }), updateTime: j.updateTime };
}
let _authed = null;
async function authHeaders() {
  if (_authed) return _authed;
  const key = process.env.FIREBASE_RULES_KEY || '';
  if (process.env.LANG_SOURCE_BASE && key === 'stand-in') return (_authed = { 'Content-Type': 'application/json' });   // the script's own check
  let credentials = null; try { credentials = JSON.parse(key.trim()); } catch (e) {}
  if (!credentials || credentials.type !== 'service_account') throw new Error('FIREBASE_RULES_KEY is not a service account key');
  const { GoogleAuth } = require('google-auth-library');
  const client = await new GoogleAuth({ credentials, scopes: ['https://www.googleapis.com/auth/datastore'] }).getClient();
  const t = await client.getAccessToken();
  _authed = { Authorization: 'Bearer ' + (t.token || t), 'Content-Type': 'application/json' };
  return _authed;
}
const fsString = s => ({ stringValue: String(s) });
const fsInt = n => ({ integerValue: String(Math.round(n)) });
// Only the fields named are written (the rest of the document stays), and only if
// the document is still what was read (updateTime): otherwise read again and merge.
async function patchDoc(docPath, fields, updateTime, paths) {
  const mask = (paths || Object.keys(fields)).map(f => 'updateMask.fieldPaths=' + encodeURIComponent(f)).join('&');
  // updateTime false: the document must not exist yet (a language translated for the first time).
  const pre = updateTime === false ? '&currentDocument.exists=false'
    : updateTime ? '&currentDocument.updateTime=' + encodeURIComponent(updateTime) : '';
  const r = await fetch(DOCS + docPath + '?' + mask + pre, { method: 'PATCH', headers: await authHeaders(), body: JSON.stringify({ fields }) });
  if (r.ok) return 'ok';
  const t = await r.text();
  if ((r.status === 400 && /FAILED_PRECONDITION|precondition/i.test(t)) || r.status === 409) return 'changed';
  if (r.status === 403) throw new Error('the service account may not write the translations (403) — give it the "Cloud Datastore User" role on ' + projectId + ': ' + t.slice(0, 200));
  throw new Error(docPath + ': HTTP ' + r.status + ' ' + t.slice(0, 300));
}

// ── the app, served from this checkout ─────────────────────────────────────────
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(repo, p);
  if (!f.startsWith(repo) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

let browser, exitCode = 0;
try {
  const { chromium } = require('playwright');
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on('pageerror', e => console.log('  (page: ' + String(e.message).slice(0, 160) + ')'));
  await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(3000);

  // 1. Every phrase the app shows, as the app collects it.
  const catalogue = await page.evaluate(async () => { await i18nHarvest(); return Array.from(new Set(i18nFullCatalogue())); });
  const model = await page.evaluate(() => (typeof AI_MODEL !== 'undefined' ? AI_MODEL : ''));
  console.log(`the app (${version}) shows ${catalogue.length} phrases; translations by ${model}`);

  // 2. The published languages, as they are NOW in the central store.
  const idx = await readDoc(indexPath);
  const langs = Object.keys((idx && idx.data && idx.data.langs) || {}).filter(c => /^[a-z]{2,3}$/.test(c) && c !== 'en').sort();
  // 2b. v39.05 — the app's own languages that nobody has translated yet: translated in full, a few at a time.
  // The list as written in index.html, not as the page holds it: the page adds whatever it finds published.
  const own = [...(/var I18N_LANGS = \{([\s\S]*?)\n\};/.exec(html) || ['', ''])[1].matchAll(/^\s*([a-z]{2,3}):/gm)].map(m => m[1]);
  const fresh = own.filter(c => /^[a-z]{2,3}$/.test(c) && c !== 'en' && !langs.includes(c)).sort();
  if (fresh.length) console.log('not translated yet: ' + fresh.join(', ') + (fresh.length > MAX_FRESH ? ` — the first ${MAX_FRESH} this time` : ''));
  if (!langs.length && !fresh.length) { console.log('no languages in ' + indexPath + ' — nothing to do'); process.exit(0); }

  // 2a. v38.26 — no e-mail address belongs in the translations. Members' addresses
  // got in through the ✉️ Notify button's tooltip ("Send <address> a note about the
  // app"), and the translations are published as files in a PUBLIC repository. The
  // app no longer collects such text (i18nTranslatable); this takes out what is
  // already there, in every language, the same way the new phrases go in: the whole
  // map written back only if nothing changed meanwhile. Counts only in the log.
  const ADDRESS = /[^\s@<>()"'`]+@[^\s@<>()"'`]+\.[A-Za-z]{2,}/;
  // v38.90 — nor a person's name. The header's status line said "☁️ <the signed-in person's name>" and "✓ Synced —
  // Shared · <name>", and the translator filed each as a phrase. The app keeps names out of phrases now; these go:
  // a status-line shape whose tail the translation kept word for word (a name is not translated), and which the app
  // no longer shows (not in the catalogue) — so "☁️ Syncing…" and "☁️ Google Cloud" stay.
  const inApp = new Set(catalogue);
  const STATUS_NAME = /^(?:\u2601\ufe0f |\u2713 Synced \u2014 )(?:Shared \u00b7 )?([^{}]+)$/;
  const named = (k, v) => { const m = STATUS_NAME.exec(k); return !!m && !inApp.has(k) && String(v).includes(m[1].trim()); };
  const scrubbed = [];
  for (const lang of langs) {
    for (let attempt = 1; attempt <= 4; attempt++) {
      const d = await readDoc(prefix + lang);
      const strings = (d && d.data && d.data.strings) || null;
      if (!strings) break;
      // v39.45 — nor a date or a time: a browser's date printed into a line ("🔄 synced Nov {1}, {2}, {3} PM · …") made a
      // new key every month. v39.47 — nor anything else the app's own rule would no longer collect (i18nKeepable: a
      // date, code, or data — a credit, a recipe's line, another script's words), nor an old key holding a plain number
      // whose {1} form is in the same language (it can never be shown: the app turns every number into {n}), nor a name
      // or stray line on tools/i18n-retired.json. v39.54 — nor a line a translated template of the same language answers
      // whole ("🖼️ “Mushrooms” now uses Seasoned Mushrooms’s photo" beside "🖼️ “{1}” now uses {2}’s photo": the app shows
      // it through the template, so the copy is never read). Only ever for what the app no longer asks for.
      const notAsked = Object.keys(strings).filter(k => !inApp.has(k));
      const dated = new Set(await page.evaluate(([ks, dict]) => {
        if (typeof i18nKeepable !== 'function') return ks.filter(k => typeof i18nLooksLikeDate === 'function' && i18nLooksLikeDate(k));
        const have = new Set(Object.keys(dict));
        return ks.filter(k => {
          if (!i18nKeepable(k)) return true;
          if (typeof i18nTemplateCovers === 'function' && i18nTemplateCovers(k, dict)) return true;
          if (/\{\d+\}/.test(k) || !/\d/.test(k) || typeof i18nDeriveKey !== 'function') return false;
          const d = i18nDeriveKey(k, []).key;
          return d !== k && have.has(d);
        });
      }, [notAsked, strings]));
      notAsked.forEach(k => { if (retiredKey(k)) dated.add(k); });
      const bad = Object.keys(strings).filter(k => ADDRESS.test(k) || ADDRESS.test(String(strings[k])) || named(k, strings[k]) || dated.has(k));
      if (!bad.length) break;
      if (DRY) { scrubbed.push(lang + ' ' + bad.length + ' (dry run: kept)'); break; }
      const kept = Object.assign({}, strings);
      bad.forEach(k => { delete kept[k]; });
      const at = Date.now();
      const fields = { strings: { mapValue: { fields: Object.fromEntries(Object.entries(kept).map(([k, v]) => [k, fsString(v)])) } },
        count: fsInt(Object.keys(kept).length), updatedAt: fsInt(at), by: fsString('GitHub, after ' + version + ' (addresses, names, dates and data taken out)') };
      const w = await patchDoc(prefix + lang, fields, d.updateTime);
      if (w === 'changed') { console.log(`  ${lang}: changed meanwhile — reading it again`); continue; }
      await patchDoc(indexPath, { langs: { mapValue: { fields: { [lang]: { mapValue: { fields: { at: fsInt(at), count: fsInt(Object.keys(kept).length) } } } } } } }, null, ['langs.' + lang]);
      scrubbed.push(lang + ' ' + bad.length);
      break;
    }
  }
  if (scrubbed.length) console.log('::notice::Languages: entries holding an e-mail address, a name, a date or other data (not phrases of the app) taken out — ' + scrubbed.join(', '));

  // 2c. v41.36 — reviewed corrections to what is already there (tools/i18n-fixes.json), before anything new is added.
  const fixes = readFixes(), fixed = [];
  for (const lang of langs.filter(l => fixes[l])) {
    for (let attempt = 1; attempt <= 4; attempt++) {
      const d = await readDoc(prefix + lang), had = (d && d.data && d.data.strings) || null;
      const f = had ? withFixes(had, fixes[lang]) : { keys: [] };
      if (!f.keys.length) break;
      if (DRY) { fixed.push(lang + ' ' + f.keys.length + ' (dry run: not written)'); break; }
      const at = Date.now(), n = Object.keys(f.strings).length;
      const w = await patchDoc(prefix + lang, { strings: { mapValue: { fields: Object.fromEntries(Object.entries(f.strings).map(([k, v]) => [k, fsString(v)])) } },
        count: fsInt(n), updatedAt: fsInt(at), by: fsString('GitHub, after ' + version + ' (reviewed corrections)') }, d.updateTime);
      if (w === 'changed') { console.log(`  ${lang}: changed meanwhile — reading it again`); continue; }
      await patchDoc(indexPath, { langs: { mapValue: { fields: { [lang]: { mapValue: { fields: { at: fsInt(at), count: fsInt(n) } } } } } } }, null, ['langs.' + lang]);
      fixed.push(lang + ' ' + f.keys.length); break;
    }
  }
  if (fixed.length) console.log('::notice::Languages: reviewed corrections — ' + fixed.join(', '));

  const plan = [];
  for (const lang of langs) {
    const d = await readDoc(prefix + lang);
    const strings = (d && d.data && d.data.strings) || null;
    if (!strings) { console.log(`  ${lang}: no document — skipped`); continue; }
    const gaps = await page.evaluate(([dict, cat]) => i18nGapList(dict, [], cat), [strings, catalogue]);
    plan.push({ lang, gaps, strings });
    console.log(`  ${lang}: ${gaps.length ? gaps.length + ' new phrase' + (gaps.length === 1 ? '' : 's') : 'up to date'}`);
  }
  for (const lang of fresh.slice(0, MAX_FRESH)) {
    if (await readDoc(prefix + lang)) { console.log(`  ${lang}: a document but not in the index — left for the app`); continue; }
    const gaps = await page.evaluate(cat => i18nGapList({}, [], cat), catalogue);
    plan.push({ lang, gaps, fresh: true, strings: {} });
    console.log(`  ${lang}: all ${gaps.length} phrases (a new language)`);
  }
  // v39.65 — a phrase translated BY HAND in this release is taken as it is, not asked of the AI. A hand translation
  // lives in the checkout's i18n/<lang>.json (which the publish job otherwise only ever writes FROM the central
  // translations, so a phrase there that the central ones lack was put there on purpose, with the code that shows
  // it). Before v39.65 the AI translated such a phrase again and the publish then replaced the reviewed words —
  // in Hebrew a plural instruction came back singular ("📨 שלח את הבקשה", 10 Nov).
  for (const p of plan) {
    let file = {};
    try { file = JSON.parse(fs.readFileSync(path.join(repo, 'i18n', p.lang + '.json'), 'utf8')).strings || {}; } catch (e) {}
    p.hand = {};
    p.gaps = p.gaps.filter(g => { const v = file[g]; if (typeof v === 'string' && v.trim()) { p.hand[g] = v; return false; } return true; });
    const n = Object.keys(p.hand).length;
    if (n) console.log(`  ${p.lang}: ${n} translated by hand in the repository — taken as they are`);
    // v41.39 — translated by hand, but the app's own collection does not find the phrase (it is only put together by code): it is never
    // added to the shared translations, and the next publish takes it out of the files. Said here, before a release, not found after one.
    const lost = Object.keys(file).filter(k => !(k in p.strings) && !inApp.has(k) && !retiredKey(k));
    if (lost.length) console.log(`::warning::${p.lang}: ${lost.length} translated by hand that will be LOST at the release: the app does not list them (I18N_EXTRA) — ` + lost.slice(0, 5).map(k => JSON.stringify(k.slice(0, 60))).join(', '));
  }
  const handTotal = plan.reduce((n, p) => n + Object.keys(p.hand || {}).length, 0);
  const total = plan.reduce((n, p) => n + p.gaps.length, 0);
  if (!total && !handTotal) { console.log('every language is up to date'); process.exit(0); }
  if (DRY) {
    plan.filter(p => p.gaps.length).forEach(p => console.log(`  ${p.lang}: ` + p.gaps.slice(0, 8).map(g => JSON.stringify(g.slice(0, 60))).join(', ') + (p.gaps.length > 8 ? ' …' : '')));
    console.log('(dry run — nothing translated, nothing written)');
    process.exit(0);
  }
  if (plan.some(p => p.gaps.length > (p.fresh ? MAX_FULL : MAX_NEW))) {
    console.log(`::error::${total} phrases to translate at once — more than a release ever adds. Nothing was translated: run "🔄 Update all supported languages" in the family app, or this job with a reason to trust it.`);
    process.exit(1);
  }

  // 3. Translated by the app's own code; its AI calls answered from here.
  if (total && !wifReady() && !API_KEY) { console.log('::error::no way to reach Anthropic (Workload Identity Federation or ANTHROPIC_API_KEY) — nothing translated'); process.exit(1); }
  console.log('Anthropic by ' + (wifReady() ? 'Workload Identity Federation (no key stored)' : 'API key'));
  let calls = 0, inTok = 0, outTok = 0, aiError = '';
  // The app's own code catches a failed AI call and carries on; the reason is kept
  // here, so a run that translated nothing says why instead of looking fine.
  await page.exposeFunction('__ciAI', (prompt, maxTokens, mdl, system) => askAnthropic(prompt, maxTokens, mdl, system)
    .catch(e => { aiError = (e && e.message) || String(e); throw e; }));
  async function askAnthropic(prompt, maxTokens, mdl, system) {
    const body = { model: mdl || model, max_tokens: maxTokens || 2000, messages: [{ role: 'user', content: prompt }] };
    if (system) body.system = system;
    for (let attempt = 1; ; attempt++) {
      const r = await fetch(AI_URL, { method: 'POST', headers: Object.assign({ 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, await anthropicAuth()), body: JSON.stringify(body) });
      const d = await r.json().catch(() => ({}));
      if (r.ok) {
        calls++; inTok += (d.usage && d.usage.input_tokens) || 0; outTok += (d.usage && d.usage.output_tokens) || 0;
        return (d.content || []).map(b => b.text || '').join('\n');
      }
      if ((r.status === 429 || r.status >= 500) && attempt < 5) { await new Promise(s => setTimeout(s, 4000 * attempt)); continue; }
      throw new Error('Anthropic answered ' + r.status + ': ' + JSON.stringify(d).slice(0, 300));
    }
  }
  await page.evaluate(() => { window.aiCall = function (prompt, maxTokens, tools, model, system) { return window.__ciAI(prompt, maxTokens, model || null, system || null); }; });
  const results = [];
  for (const p of plan.filter(x => x.gaps.length)) {
    const got = await page.evaluate(async ([lang, gaps]) => {
      const res = await i18nTranslateAll(lang, gaps, function () {}, {}, I18N_LANES);
      const out = {};
      gaps.forEach(g => { if (res.dict[g]) out[g] = res.dict[g]; });
      return { filled: out, missing: (res.missing || []).length };
    }, [p.lang, p.gaps]);
    results.push({ lang: p.lang, filled: got.filled, missing: got.missing, fresh: !!p.fresh });
  }
  console.log(`AI: ${calls} call${calls === 1 ? '' : 's'}, ${inTok} tokens in, ${outTok} out`);
  // v39.65 — and the hand translations with them (above).
  for (const p of plan) {
    if (!p.hand || !Object.keys(p.hand).length) continue;
    let r = results.find(x => x.lang === p.lang);
    if (!r) { r = { lang: p.lang, filled: {}, missing: 0, fresh: !!p.fresh }; results.push(r); }
    Object.assign(r.filled, p.hand);
  }

  // 4. Added to the central translations — to what is there NOW, never over it.
  const now = Date.now();
  let wrote = 0;
  for (const r of results) {
    const n = Object.keys(r.filled).length;
    if (!n) { console.log(`  ${r.lang}: nothing came back` + (r.missing ? ` (${r.missing} still missing)` : '')); continue; }
    for (let attempt = 1; attempt <= 4; attempt++) {
      const d = await readDoc(prefix + r.lang);
      const strings = Object.assign({}, (d && d.data && d.data.strings) || {});
      let added = 0;
      for (const [k, v] of Object.entries(r.filled)) if (!strings[k]) { strings[k] = v; added++; }
      if (!added) { console.log(`  ${r.lang}: already there`); break; }
      const fields = { strings: { mapValue: { fields: Object.fromEntries(Object.entries(strings).map(([k, v]) => [k, fsString(v)])) } },
        count: fsInt(Object.keys(strings).length), updatedAt: fsInt(now), by: fsString('GitHub, after ' + version) };
      if (!d) fields.lang = fsString(r.lang);
      const w = await patchDoc(prefix + r.lang, fields, d ? d.updateTime : false);
      if (w === 'changed') { console.log(`  ${r.lang}: changed meanwhile — reading it again`); continue; }
      await patchDoc(indexPath, { langs: { mapValue: { fields: { [r.lang]: { mapValue: { fields: { at: fsInt(now), count: fsInt(Object.keys(strings).length) } } } } } } }, null, ['langs.' + r.lang]);
      console.log(`  ${r.lang}: +${added}` + (r.fresh ? ' (a new language)' : '') + (r.missing ? ` (${r.missing} could not be translated)` : ''));
      wrote += added;
      break;
    }
  }
  if (aiError && !wrote) throw new Error('nothing was translated — ' + aiError);
  if (aiError) console.log('::warning::some phrases were not translated — ' + aiError);
  console.log(wrote ? '::notice::Languages: the new phrases are in the shared translations — publish-languages puts them in i18n/*.json.'
    : 'Languages: nothing new to add.');
} catch (e) {
  console.log('::error::' + (e && e.message || e));
  exitCode = 1;
} finally {
  try { if (browser) await browser.close(); } catch (e) {}
  server.close();
}
process.exit(exitCode);
