// The language-publishing job (tools/publish-languages.mjs, v36.91), run
// against the Firestore emulator with the real rules: it must read the
// translations signed out (they are public), write one file per language and
// an index, do nothing when nothing changed, and publish again when the app
// asks (shared/i18n_publish) or a language changes.
//
//   npx firebase emulators:exec --only firestore --project demo-langs "node tests/publish-languages.test.mjs"
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc } from 'firebase/firestore';

const repo = process.env.REPO ? path.resolve(process.env.REPO) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rules = fs.readFileSync(path.join(repo, 'firestore.rules'), 'utf8')
  .replaceAll('{{READ}}', "'a@b.c'").replaceAll('{{WRITE}}', "'a@b.c'").replaceAll('{{ADMIN}}', "'a@b.c'").replaceAll('{{APP_ADMINS}}', "'a@b.c'");
const env = await initializeTestEnvironment({ projectId: 'demo-langs', firestore: { rules, host: '127.0.0.1', port: 8085 } });
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'langs-'));
const run = (...extra) => execFileSync('node', [path.join(repo, 'tools/publish-languages.mjs'), '--out', out, ...extra], {
  env: { ...process.env, LANG_SOURCE_BASE: 'http://127.0.0.1:8085/v1/projects/demo-langs/databases/(default)/documents/' }, encoding: 'utf8' });
async function seed(fn) { await env.withSecurityRulesDisabled(async ctx => { await fn(ctx.firestore()); }); }
let failures = 0;
const ok = (name, cond, detail) => { if (cond) console.log('  ok   ' + name); else { failures++; console.log('  FAIL ' + name + (detail ? ' — ' + detail : '')); } };
const read = f => { try { return JSON.parse(fs.readFileSync(path.join(out, f), 'utf8')); } catch (e) { return null; } };

await seed(async db => {
  await setDoc(doc(db, 'shared/recipe_1'), { r: '{"name":"secret"}' });
});
// Before anything is there: no list, so nothing is written — and nothing deleted.
fs.writeFileSync(path.join(out, 'keep.json'), '{}');
fs.writeFileSync(path.join(out, 'fr.json'), '{"lang":"fr","strings":{"a":"b"}}');
let log = run();
ok('with no language list yet it changes nothing (v36.97)', /nothing changed/.test(log) && fs.existsSync(path.join(out, 'fr.json')), log);
fs.unlinkSync(path.join(out, 'keep.json')); fs.unlinkSync(path.join(out, 'fr.json'));
await seed(async db => {
  await setDoc(doc(db, 'i18n/he'), { strings: { Save: 'שמור', Delete: 'מחק', n: 5 }, count: 2, updatedAt: 100 });
  await setDoc(doc(db, 'i18n/ru'), { strings: { Save: 'Сохранить' }, count: 1, updatedAt: 200 });
  await setDoc(doc(db, 'i18n/_index'), { langs: { he: { at: 100, count: 2 }, ru: { at: 200, count: 1 } }, probed: true });
});
log = run();
const he = read('he.json'), idx = read('index.json');
ok('it reads the central languages signed out, and writes one file each', he && he.strings.Save === 'שמור' && read('ru.json'), log);
ok('…only the words (a non-text value is dropped)', he && he.strings.n === undefined && he.count === 2, JSON.stringify(he));
ok('…keys sorted, so a change is a one-line difference', he && Object.keys(he.strings).join() === 'Delete,Save');
ok('…with an index of what it published', idx && idx.langs.he && idx.langs.ru && idx.publishedAt > 0, JSON.stringify(idx));
const arch = () => read('archive/index.json') || { langs: {} };
ok('each language is also KEPT, with a list of kept versions (v36.93)', arch().langs.he && arch().langs.he.length === 1
  && (read('archive/' + arch().langs.he[0].file) || { strings: {} }).strings.Save === 'שמור', JSON.stringify(arch()));
ok('nothing else of the family\'s is ever read', !fs.readdirSync(out).some(f => /recipe/.test(f)));
const before = fs.readFileSync(path.join(out, 'index.json'), 'utf8');
log = run();
ok('when nothing changed it writes nothing', /nothing changed/.test(log) && fs.readFileSync(path.join(out, 'index.json'), 'utf8') === before, log);
await seed(async db => { await setDoc(doc(db, 'i18n/publish'), { requestedAt: Date.now() + 1000, by: 'tony@example.com' }); });
log = run();
ok('"Publish languages now" in the app makes it publish again', /published 2 languages \(requested in the app\)/.test(log), log);
ok('…without keeping a second, identical copy', arch().langs.he.length === 1 && arch().langs.ru.length === 1, JSON.stringify(arch()));
await seed(async db => {
  await setDoc(doc(db, 'i18n/he'), { strings: { Save: 'שמירה', Delete: 'מחק' }, count: 2, updatedAt: 300 });
  await setDoc(doc(db, 'i18n/_index'), { langs: { he: { at: 300, count: 2 } }, probed: true });
});
log = run();
ok('a changed language is published by itself', (read('he.json') || {}).strings.Save === 'שמירה', log);
ok('…and one no longer in the cloud is removed', !fs.existsSync(path.join(out, 'ru.json')), fs.readdirSync(out).join());
ok('the changed language now has two versions kept, newest first, in two files', arch().langs.he.length === 2
  && arch().langs.he[0].file !== arch().langs.he[1].file
  && (read('archive/' + arch().langs.he[0].file) || { strings: {} }).strings.Save === 'שמירה'
  && (read('archive/' + arch().langs.he[1].file) || { strings: {} }).strings.Save === 'שמור', JSON.stringify(arch().langs.he));
ok('a removed language\'s kept versions stay, so it can be put back', arch().langs.ru && arch().langs.ru.length === 1
  && fs.existsSync(path.join(out, 'archive', arch().langs.ru[0].file)));
// Only the newest KEEP versions stay.
for (let i = 0; i < 13; i++) {
  await seed(async db => {
    await setDoc(doc(db, 'i18n/he'), { strings: { Save: 'שמור ' + i }, count: 1, updatedAt: 400 + i });
    await setDoc(doc(db, 'i18n/_index'), { langs: { he: { at: 400 + i, count: 1 } }, probed: true });
  });
  run();                                                   // quick runs: names must still differ
}
const kept = fs.readdirSync(path.join(out, 'archive', 'he'));
ok('at most 12 versions are kept, and the oldest files are deleted', arch().langs.he.length === 12 && kept.length === 12
  && (read('archive/' + arch().langs.he[0].file) || { strings: {} }).strings.Save === 'שמור 12', kept.length + ' files');

// v38.26 — an e-mail address never reaches a published file, nor a kept version.
const oldest = arch().langs.he[0];                       // still kept after the next run (the oldest would just be deleted)
const oldDoc = read('archive/' + oldest.file);
oldDoc.strings['Send member@example.com a note about the app'] = 'x'; oldDoc.strings['member@example.com'] = 'member@example.com';
fs.writeFileSync(path.join(out, 'archive', oldest.file), JSON.stringify(oldDoc));
await seed(async db => {
  await setDoc(doc(db, 'i18n/he'), { strings: { Save: 'שמור', 'Send member@example.com a note about the app': 'שלחו ל-member@example.com הערה', 'their@gmail.com': 'their@gmail.com' }, count: 3, updatedAt: 500 });
  await setDoc(doc(db, 'i18n/_index'), { langs: { he: { at: 500, count: 3 } }, probed: true });
});
log = run();
const heNow = read('he.json') || { strings: {} };
ok('an entry holding an e-mail address is left out of the file', heNow.strings.Save === 'שמור' && !JSON.stringify(heNow).includes('@') && heNow.count === 1, JSON.stringify(heNow));
ok('…and out of the newest kept version', !JSON.stringify(read('archive/' + arch().langs.he[0].file)).includes('@'));
ok('…and taken out of a version kept before', !fs.readdirSync(path.join(out, 'archive', 'he')).some(f => fs.readFileSync(path.join(out, 'archive', 'he', f), 'utf8').includes('@')), log);

// v39.47 — nor a name, a credit or another script's words held as a phrase (tools/i18n-junk.mjs): out of the file and
// out of every kept version, whatever the database holds. The listed name is one kept in tools/i18n-retired.json only
// as a hash, so the check covers that path too.
const JUNK = ['\u00a9 Some Photographer', 'Chef \u05d2\u05d9\u05d0 \u00b7 serves {1}', 'Wikimedia Commons', 'A retired name for the publishing test'];
const old2 = read('archive/' + arch().langs.he[0].file);
JUNK.forEach(k => { old2.strings[k] = 'x'; });
fs.writeFileSync(path.join(out, 'archive', arch().langs.he[0].file), JSON.stringify(old2));
await seed(async db => {
  await setDoc(doc(db, 'i18n/he'), { strings: Object.assign({ Save: 'שמור', 'Photo:': 'תמונה:' }, Object.fromEntries(JUNK.map(k => [k, 'x']))), count: 6, updatedAt: 600 });
  await setDoc(doc(db, 'i18n/_index'), { langs: { he: { at: 600, count: 6 } }, probed: true });
});
log = run();
const heJ = read('he.json') || { strings: {} };
ok('a credit, another script\'s words, a listed line and a listed name are left out of the file (v39.47)',
  JUNK.every(k => !(k in heJ.strings)) && heJ.strings.Save === 'שמור' && heJ.strings['Photo:'] === 'תמונה:' && heJ.count === 2, JSON.stringify(heJ));
ok('…and out of every kept version', !fs.readdirSync(path.join(out, 'archive', 'he')).some(f => {
  const s = (JSON.parse(fs.readFileSync(path.join(out, 'archive', 'he', f), 'utf8')).strings) || {};
  return JUNK.some(k => k in s); }), log);

// v41.36 — reviewed corrections to what the shared translations already hold (tools/i18n-fixes.mjs, put in by translate-new.mjs).
{
  const { readFixes, withFixes } = await import('file://' + path.join(repo, 'tools', 'i18n-fixes.mjs'));
  const f = { Hello: { was: 'Holla', now: 'Hola' }, Gone: { was: 'x', now: 'y' }, Same: { was: 'z', now: 'z' }, Changed: { was: 'old', now: 'new' } };
  const r = withFixes({ Hello: 'Holla', Same: 'z', Changed: 'somebody wrote this', Other: 'o' }, f);
  ok('a correction goes in only where the words are still the ones it corrects (v41.36)', JSON.stringify(r) === JSON.stringify({ strings: { Hello: 'Hola', Same: 'z', Changed: 'somebody wrote this', Other: 'o' }, keys: ['Hello'] }), JSON.stringify(r));
  const all = readFixes(), bad = [];
  for (const [l, m] of Object.entries(all)) for (const [k, x] of Object.entries(m)) {
    if (k.includes('My Kitchen Notes') && !x.now.includes('My Kitchen Notes')) bad.push(l + ': the name is lost in ' + k);
    for (const h of k.match(/\{\d+\}/g) || []) if (!x.now.includes(h)) bad.push(l + ': ' + h + ' is lost in ' + k);
  }
  ok('every correction on the list keeps the app\'s name and its numbers', Object.keys(all).length >= 10 && !bad.length, bad.join('; '));
}

await env.cleanup();
console.log(failures ? failures + ' publishing check(s) FAILED' : 'all publishing checks passed');
process.exit(failures ? 1 : 0);
