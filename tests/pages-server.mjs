#!/usr/bin/env node
// A built copy served as Cloudflare Pages serves it, on this machine: name.html answers with a redirect to name, and the shopping list's icon has
// its page and its description from the server (functions/my-list*.js). For the simulator's test (ios-list-icon.yml) and tests/list-icon.test.mjs.
//   node tests/pages-server.mjs <folder> <port>
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listPage, listApp } from '../share/list-icon.mjs';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
export function pagesServer(root) {
  const asset = async u => {
    let p = decodeURIComponent(new URL(u).pathname); const search = new URL(u).search;
    if (p.endsWith('/index.html')) return new Response(null, { status: 308, headers: { Location: p.slice(0, -10) + search } });
    if (p.endsWith('.html')) return new Response(null, { status: 308, headers: { Location: p.slice(0, -5) + search } });
    if (p.endsWith('/')) p += 'index.html'; else if (!path.extname(p)) p += '.html';
    const f = path.join(root, path.normalize(p));
    try { if (!f.startsWith(root) || !(await stat(f)).isFile()) throw 0; return new Response(await readFile(f), { headers: { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'public, max-age=0, must-revalidate' } }); }
    catch { return new Response(await readFile(path.join(root, 'index.html')), { headers: { 'Content-Type': TYPES['.html'] } }); }   // as Pages does for an address it does not know
  };
  const env = { ASSETS: { fetch: asset } };
  return http.createServer(async (req, res) => {
    const url = 'http://' + (req.headers.host || 'localhost') + req.url, request = new Request(url, { headers: Object.entries(req.headers).filter(([k]) => /^accept-language$/.test(k)) }), p = new URL(url).pathname;
    const r = p === '/my-list' ? await listPage(request, env) : p === '/my-list-app' ? await listApp(request, env) : await asset(url);
    res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer()));
  });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const [, , root, port] = process.argv; pagesServer(path.resolve(root)).listen(+port, '127.0.0.1', () => console.log('serving ' + root + ' at http://localhost:' + port + '/')); }
