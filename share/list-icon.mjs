// 🛒 The page an iPhone's icon of the shopping list is made from, finished on the server (v41.52): <site>/my-list?k=<the list's address>, and the
// description of that icon, <site>/my-list-app?k=<the same>. Used by functions/my-list.js and functions/my-list-app.js (Cloudflare Pages).
//
// Tony's iPhone, iOS 27 (28 Dec 2026): the icon opened the app's main address and its welcome. Until then the page (shopping-list.html) had a
// description that left the address out, for Safari to take the page's own: iOS 18 and 26 do (seen in Apple's simulator), the newest does not.
// Nothing is left out here: the address that opens the list (/?shop=…), an identity of its own, so that no phone takes it for the app that is
// already installed from the same site, its name and its pictures. All of it is in the page as it arrives; no script writes or changes it.
//
// The address is a key to one shopping list: it is answered, never stored, never logged, and no other site hears of it (Referrer-Policy).
const NAMES = {"en": "Shopping", "he": "קניות", "ar": "مشتريات", "de": "Einkauf", "es": "Compra", "fr": "Courses", "hu": "Bevásárlás", "it": "Spesa", "ja": "買い物", "pt": "Compras", "ru": "Покупки", "zh": "购物"};
const KEY = /^[a-z0-9]{40}$/;
const PRIVATE = { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff' };
function langOf(request) {
  for (const part of String(request.headers.get('Accept-Language') || '').toLowerCase().split(',')) { const l = part.trim().slice(0, 2).replace('iw', 'he'); if (NAMES[l]) return l; }
  return 'en';
}
const page = async (request, env) => { const r = await env.ASSETS.fetch(new URL('/shopping-list', request.url)); return r.ok ? await r.text() : ''; };
const isTest = html => /<meta name="apple-mobile-web-app-title" content="[^"]* TEST">/.test(html);

export async function listPage(request, env) {
  const url = new URL(request.url), k = url.searchParams.get('k') || '', html = await page(request, env);
  if (!html) return new Response('Not available', { status: 503, headers: PRIVATE });
  const link = '<link rel="manifest" href="manifest-list.json">';
  const out = KEY.test(k) && html.includes(link) ? html.replace(link, () => '<link rel="manifest" href="my-list-app?k=' + k + '">') : html;
  return new Response(out, { headers: { ...PRIVATE, 'Content-Type': 'text/html; charset=utf-8' } });
}
export async function listApp(request, env) {
  const k = new URL(request.url).searchParams.get('k') || '';
  if (!KEY.test(k)) return new Response('{}', { status: 404, headers: { ...PRIVATE, 'Content-Type': 'application/manifest+json' } });
  const name = NAMES[langOf(request)] + (isTest(await page(request, env)) ? ' TEST' : ''), icon = n => ({ src: '/icons/shop-' + n + '.png', sizes: n + 'x' + n, type: 'image/png', purpose: 'any' });
  return new Response(JSON.stringify({ id: '/my-list', name, short_name: name, start_url: '/?shop=' + k, scope: '/', display: 'standalone', theme_color: '#5C3D2E', background_color: '#FAF7F2', icons: [icon(192), icon(512)] }),
    { headers: { ...PRIVATE, 'Content-Type': 'application/manifest+json' } });
}
