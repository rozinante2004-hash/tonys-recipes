/**
 * v41.57 (the audit of 29 Dec 2026) — a backup that was never put back is a hope, not a backup. The whole way there and back on the Firestore
 * emulator, with made-up documents only: tools/backup-firestore.mjs → the encrypted file → tools/restore-firestore.mjs → the same documents.
 *
 *     npx firebase emulators:exec --only firestore --project demo-backup "node tests/backup-restore.test.mjs"
 *
 * (Found by it: the restore wrote the documents' paths as they stand, so it stopped at the first name holding ':' and '@' — a place kept for an
 * e-mail address — and everything after it was not put back.)
 */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const HOST = process.env.FIRESTORE_EMULATOR_HOST; if (!HOST) { console.error('run it inside firebase emulators:exec'); process.exit(2); }
const TOOLS = process.env.TOOLS || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'tools'), FB = 'http://' + HOST + '/v1/', A = 'demo-backup', B = 'demo-backup-two', PASS = 'a made-up passphrase, 2026';
const at = (p, x) => FB + 'projects/' + p + '/databases/(default)/documents/' + x.split('/').map(encodeURIComponent).join('/'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mknb-'));
let bad = 0, n = 0; const ok = (what, yes, more) => { n++; if (!yes) bad++; console.log((yes ? 'ok   ' : 'FAIL ') + what + (yes || !more ? '' : ' — ' + String(more).slice(0, 400))); };
const put = async (p, x, fields) => { const r = await fetch(at(p, x), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }) }); if (!r.ok) throw new Error(x + ' ' + r.status + ' ' + await r.text()); };
const get = async (p, x) => { const r = await fetch(at(p, x)); return r.ok ? (await r.json()).fields || {} : null; };
const wipe = async p => { await fetch('http://' + HOST + '/emulator/v1/projects/' + p + '/databases/(default)/documents', { method: 'DELETE' }); };
const run = (tool, args, env = {}) => { const r = spawnSync(process.execPath, [path.join(TOOLS, tool), ...args], { encoding: 'utf8', env: { ...process.env, FIRESTORE_BASE: FB, FIREBASE_KEY: 'stand-in', BACKUP_PASSPHRASE: PASS, GITHUB_ACTIONS: '', ...env } }); return { code: r.status, out: r.stdout + r.stderr }; };
const same = (a, b) => JSON.stringify(sort(a)) === JSON.stringify(sort(b)), sort = v => Array.isArray(v) ? v.map(sort) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sort(v[k])])) : v;
const S = v => ({ stringValue: v }), DOCS = {
  'households/h1': { name: S('מטבח לדוגמה'), made: { timestampValue: '2026-12-29T09:43:00.123456Z' }, members: { mapValue: { fields: { u1: S('owner'), 'a.b@c': S('admin') } } } },
  'households/h1/recipes/501': { r: S(JSON.stringify({ name: 'עוגת גזר — “½ כוס”', ingredients: [{ a: '1½', n: 'סוכר' }], steps: ['ערבבו.\nאפו.'], notes: '🍰 \u0000-free' })), updatedAt: { integerValue: '9007199254740993' }, rate: { doubleValue: 4.5 }, fav: { booleanValue: true }, gone: { nullValue: null } },
  'households/h1/recipes/501/versions/1': { list: { arrayValue: { values: [S('a'), { integerValue: '2' }, { mapValue: { fields: { deep: { arrayValue: {} } } } }] } } },
  'households/h1/photos/501': { photo: S('data:image/jpeg;base64,' + 'QUJD'.repeat(60000)), raw: { bytesValue: 'AAEC/w==' }, at: { geoPointValue: { latitude: 32.08, longitude: 34.78 } } },
  'pending/h1:someone@example.com': { by: S('u1') }, 'invites/a b+c%d?e#f': { x: S('odd name') }, 'langs/עברית': { x: S('a Hebrew name') }, 'only/parent/below/one': { x: S('its parent holds nothing itself') }, 'empty/doc': {}
};
await wipe(A); await wipe(B); for (const k of Object.keys(DOCS)) await put(A, k, DOCS[k]);
for (let i = 0; i < 640; i++) await put(A, 'many/m' + i, { i: { integerValue: String(i) } });       // more than two pages of a listing
const all = Object.keys(DOCS).length + 640;

let r = run('backup-firestore.mjs', ['--project', A, '--out', dir]); ok('a backup is made', r.code === 0 && new RegExp(': ' + all + ' documents').test(r.out), r.out);
const file = path.join(dir, fs.readdirSync(dir).find(f => f.endsWith('.mknb'))), buf = fs.readFileSync(file);
ok('nothing of it can be read in the file', !buf.includes('example.com') && !buf.includes('households') && !buf.includes(Buffer.from('עוגת')));
ok('the job’s own words name nobody', !/example\.com|עוגת/.test(r.out));
r = run('backup-firestore.mjs', ['--project', A, '--out', path.join(dir, 'short')], { BACKUP_PASSPHRASE: 'short' }); ok('no backup without a real passphrase', r.code === 1 && !fs.existsSync(path.join(dir, 'short')), r.out);
r = run('restore-firestore.mjs', [file, '--list'], { BACKUP_PASSPHRASE: 'another passphrase 123' }); ok('another passphrase does not open it', r.code === 1 && /passphrase is wrong/.test(r.out), r.out);
const hurt = Buffer.from(buf); hurt[hurt.length - 9] ^= 1; fs.writeFileSync(path.join(dir, 'hurt.mknb'), hurt); r = run('restore-firestore.mjs', [path.join(dir, 'hurt.mknb'), '--list']); ok('a changed byte is refused, not restored', r.code === 1, r.out);
r = run('restore-firestore.mjs', [file, '--list']); ok('--list counts what is in it', r.code === 0 && /many: 640/.test(r.out) && /households\/recipes\/versions: 1/.test(r.out), r.out);

await put(A, 'households/h1', { name: S('changed since') }); await put(A, 'households/new', { name: S('made after the backup') });
r = run('restore-firestore.mjs', [file, '--restore']); ok('without --write nothing is written', r.code === 0 && same(await get(A, 'households/h1'), { name: S('changed since') }), r.out);
r = run('restore-firestore.mjs', [file, '--restore', '--only', 'households/h1/recipes', '--write']); ok('--only puts back that part alone', r.code === 0 && /restored 2 documents/.test(r.out) && same(await get(A, 'households/h1'), { name: S('changed since') }), r.out);
r = run('restore-firestore.mjs', [file, '--restore', '--write']); ok('the whole backup goes back', r.code === 0 && new RegExp('restored ' + all + ' documents').test(r.out), r.out);
let off = []; for (const k of Object.keys(DOCS)) if (!same(await get(A, k), DOCS[k])) off.push(k); ok('every document is as it was, whatever its name and fields', !off.length, off.join(', '));
ok('what was made after the backup is left alone', !!(await get(A, 'households/new')));

r = run('restore-firestore.mjs', [file, '--restore', '--into', B, '--write']); off = []; for (const k of [...Object.keys(DOCS), 'many/m0', 'many/m639']) if (!same(await get(B, k), DOCS[k] || { i: { integerValue: k.slice(6) } })) off.push(k);
ok('--into another project (a lost one, or a rehearsal): complete there', r.code === 0 && !off.length, off.join(', ') + ' ' + r.out);
r = run('backup-firestore.mjs', ['--project', B, '--out', path.join(dir, 'b')]); ok('a backup of the restored one holds as many documents', new RegExp(': ' + all + ' documents').test(r.out), r.out);
r = run('restore-firestore.mjs', [file, '--restore', '--write', '--only', 'nothing/here']); ok('a part that is not in the backup is said, not “restored 0”', r.code === 1, r.out);
fs.rmSync(dir, { recursive: true, force: true }); await wipe(A); await wipe(B);
console.log(bad ? bad + ' of ' + n + ' failed' : 'all ' + n + ' ok'); process.exit(bad ? 1 : 0);
