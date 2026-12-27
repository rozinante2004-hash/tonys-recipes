#!/usr/bin/env node
/**
 * Draw the 🛒 shopping list's own icon (v41.42): icons/shop-192.png and shop-512.png, and the same with the TEST band in
 * icons/test/ (tools/build.js puts those in place for the test copy, as it does the app's own).
 *
 *     node tools/make-shop-icons.mjs        (needs Playwright; run by hand, once)
 *
 * The app's brown and gold, so the two icons are one family; a basket with something green in it, so nobody opens the wrong one.
 * Full to the edges, the drawing inside the middle 80%: a phone may cut the corners round.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const svg = band => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192" width="100%" height="100%">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${band ? '#2A8690' : '#D9591F'}"/><stop offset="1" stop-color="${band ? '#1A5F67' : '#A93F10'}"/></linearGradient></defs>
<rect width="192" height="192" fill="url(#g)"/>
<g stroke-linecap="round" stroke-linejoin="round">
<path d="M58 78 Q52 40 74 34 Q90 32 88 78Z" fill="#7BC46A"/><path d="M70 74 Q70 52 74 40" fill="none" stroke="#3F8A35" stroke-width="4"/>
<circle cx="106" cy="66" r="19" fill="#F3C24B"/><path d="M118 80 L142 36 L152 42 L136 82Z" fill="#E9A15B"/>
<path d="M30 78 H162 L150 150 Q148 160 138 160 H54 Q44 160 42 150Z" fill="#FFF8EC"/>
<path d="M26 78 H166" stroke="#5C3D2E" stroke-width="11"/><g stroke="#5C3D2E" stroke-width="7"><path d="M66 98 L70 140"/><path d="M96 98 V140"/><path d="M126 98 L122 140"/></g></g>
${band ? '<rect y="126" width="192" height="38" fill="#B54708"/><text x="96" y="155" text-anchor="middle" font-family="DM Sans,Arial,sans-serif" font-size="30" font-weight="800" fill="#fff" letter-spacing="3">TEST</text>' : ''}</svg>`;
const b = await chromium.launch();
for (const size of [192, 512]) for (const band of [false, true]) {
  const p = await b.newPage({ viewport: { width: size, height: size } });
  await p.setContent('<body style="margin:0">' + svg(band)); await p.screenshot({ path: path.join(repo, 'icons', band ? 'test' : '', `shop-${size}.png`) }); await p.close();
}
await b.close();
console.log('icons/shop-192.png, icons/shop-512.png and the test copy’s');
