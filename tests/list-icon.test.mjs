#!/usr/bin/env node
// The iPhone's icon of the shopping list as the server describes it (share/list-icon.mjs): node tests/list-icon.test.mjs
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { pagesServer } from './pages-server.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), server = pagesServer(root); await new Promise(r => server.listen(0, '127.0.0.1', r));
const site = 'http://127.0.0.1:' + server.address().port, k = 'a1b2c3d4e5'.repeat(4); let bad = 0; const ok = (what, good, more) => { console.log((good ? '  ok   ' : '  FAIL ') + what + (good ? '' : ' — ' + JSON.stringify(more))); if (!good) bad++; };
const get = (p, l) => fetch(site + p, { headers: l ? { 'Accept-Language': l } : {} });
let r = await get('/my-list?k=' + k), html = await r.text(); const links = html.match(/<link[^>]*rel="manifest"[^>]*>/g) || [];
ok('the page names one description, this list’s, as it arrives', links.length === 1 && links[0] === '<link rel="manifest" href="my-list-app?k=' + k + '">', links);
ok('…and is otherwise the page of the site', html.replace(links[0], '<link rel="manifest" href="manifest-list.json">') === await readFile(path.join(root, 'shopping-list.html'), 'utf8'));
ok('it is nobody else’s: not stored, not indexed, not passed on', /no-store/.test(r.headers.get('cache-control')) && r.headers.get('referrer-policy') === 'no-referrer' && r.headers.get('x-robots-tag') === 'noindex');
r = await get('/my-list-app?k=' + k, 'he-IL,he;q=0.9,en;q=0.8'); const m = await r.json(), main = JSON.parse(await readFile(path.join(root, 'manifest.json'), 'utf8'));
ok('the description opens the list, by itself and in full', m.start_url === '/?shop=' + k && m.scope === '/' && m.display === 'standalone' && /manifest\+json/.test(r.headers.get('content-type')), m);
ok('…it has an identity of its own, not the app’s', m.id === '/my-list' && m.id !== (main.id || '/'), m.id); ok('…its name in the phone’s language', m.short_name === 'קניות' && (await (await get('/my-list-app?k=' + k)).json()).short_name === 'Shopping', m.short_name);
for (const i of m.icons) { const p = await get(i.src); ok('its picture is there: ' + i.src, p.ok && /image\/png/.test(p.headers.get('content-type'))); }
for (const q of ['', '?k=1', '?k=' + k + 'x', '?k=' + encodeURIComponent('"><script>'), '?k=' + k.toUpperCase()]) { const h = await (await get('/my-list' + q)).text(), a = await get('/my-list-app' + q); ok('no list’s address (' + (q || 'nothing') + '): the plain page, and no description', h.includes('href="manifest-list.json"') && !h.includes('my-list-app') && a.status === 404); }
ok('the page’s own rules let the description be read', /manifest-src 'self'/.test(html));
server.close(); console.log(bad ? bad + ' failed' : 'all checks of the list’s icon passed'); process.exit(bad ? 1 : 0);
