// The witch's recipes' photos — drawn, as the rest of the clip (no one's photo is used). node photos.js -> photos/*.jpg (640 × 480)
const { chromium } = require('playwright'); const fs = require('fs');
const D = require('./wbuild.js'); const W = __dirname; fs.mkdirSync(W + '/photos', { recursive: true });
const sp = (n, x0, y0, w, h, col, r) => { let o = '', seed = n * 97; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) o += D.star(x0 + rnd() * w, y0 + rnd() * h, (r || 6) * (.5 + rnd()), col); return o; };
const table = (c1, c2) => `<rect width="640" height="480" fill="${c1}"/><rect y="330" width="640" height="150" fill="${c2}"/><path d="M0 330 H640" stroke="#000" stroke-opacity=".12" stroke-width="4"/>`;
const P = {
  moon: `${table('#1d2547', '#5a3b2a')}<circle cx="520" cy="100" r="46" fill="#f6eab8"/><circle cx="540" cy="88" r="44" fill="#1d2547"/>${sp(14, 20, 20, 600, 260, '#f6eab8', 5)}
    <ellipse cx="320" cy="400" rx="120" ry="18" fill="#000" opacity=".25"/><circle cx="320" cy="290" r="112" fill="#bfe1ff" opacity=".35"/><circle cx="320" cy="290" r="100" fill="#cfe9ff"/>
    <path d="M222 300 Q320 330 418 300 A100 100 0 0 1 222 300 Z" fill="#9ccaf0"/><rect x="290" y="150" width="60" height="50" fill="#cfe9ff"/><rect x="284" y="126" width="72" height="30" rx="8" fill="#a7774c"/>
    <path d="M262 240 q-14 40 6 80" stroke="#fff" stroke-width="10" opacity=".55" fill="none" stroke-linecap="round"/><circle cx="345" cy="285" r="26" fill="#fffbe6"/><circle cx="356" cy="279" r="24" fill="#cfe9ff"/>${sp(6, 250, 230, 140, 110, '#fff', 5)}`,
  brew: `${table('#2b1d3d', '#6b4a33')}${sp(16, 10, 10, 620, 250, '#e9dcff', 5)}<ellipse cx="320" cy="410" rx="150" ry="20" fill="#000" opacity=".25"/>
    <path d="M200 210 h240 l-16 190 q-4 14 -18 14 h-172 q-14 0 -18 -14 Z" fill="#efe6d8"/><path d="M440 250 q60 0 60 50 q0 50 -66 56" stroke="#efe6d8" stroke-width="22" fill="none"/>
    <ellipse cx="320" cy="212" rx="120" ry="20" fill="#d9cdbb"/><ellipse cx="320" cy="214" rx="108" ry="15" fill="#7d4fc4"/><path d="M262 214 q30 -10 60 0 q30 10 52 -2" stroke="#c9a8ff" stroke-width="6" fill="none"/>
    <path d="M280 186 C260 150 300 130 280 90" stroke="#fff" stroke-width="10" fill="none" opacity=".5" stroke-linecap="round"/><path d="M350 186 C330 150 370 130 350 96" stroke="#fff" stroke-width="8" fill="none" opacity=".4" stroke-linecap="round"/>${sp(5, 220, 260, 200, 120, '#ddb354', 9)}`,
  bat: `${table('#3a2f46', '#4e3524')}<g transform="translate(320 290) scale(1.05)">${D.cauldron(0, 0, 1, '').replace(/class="bub"/g, 'class="b"')}</g>
    ${[[-60, 280], [44, 278], [-6, 292]].map(([x, y]) => `<path transform="translate(${320 + x} ${y}) scale(1.5)" d="M0 0 q-12 -12 -28 -6 q8 4 6 12 q10 -6 22 6 q12 -12 22 -6 q-2 -8 6 -12 q-16 -6 -28 6 Z" fill="#241810"/>`).join('')}`,
  pie: `${table('#f2c58f', '#b9875a')}<ellipse cx="320" cy="400" rx="190" ry="26" fill="#000" opacity=".18"/><ellipse cx="320" cy="350" rx="180" ry="60" fill="#e8d5b7"/>
    <path d="M150 340 Q320 270 490 340 L470 380 Q320 420 170 380 Z" fill="#d07a2c"/><ellipse cx="320" cy="335" rx="160" ry="48" fill="#e8913a"/>
    ${[-100, -50, 0, 50, 100].map(x => `<path d="M${320 + x} 292 L${320 + x - 12} 380" stroke="#f3cf8a" stroke-width="12" stroke-linecap="round"/>`).join('')}${[310, 335, 360].map(y => `<path d="M175 ${y} Q320 ${y - 20} 465 ${y}" stroke="#f3cf8a" stroke-width="11" fill="none" stroke-linecap="round"/>`).join('')}
    <g transform="translate(520 260)"><ellipse cx="0" cy="40" rx="62" ry="50" fill="#e8762c"/><path d="M-30 0 Q-40 40 -30 80 M30 0 Q40 40 30 80 M0 -6 V86" stroke="#c65a1a" stroke-width="5" fill="none"/><rect x="-6" y="-24" width="12" height="22" rx="4" fill="#6a8a3a"/></g>`,
  dream: `${table('#d9ccef', '#a98b6a')}${sp(10, 20, 20, 600, 220, '#fff', 6)}<ellipse cx="320" cy="415" rx="180" ry="22" fill="#000" opacity=".15"/><ellipse cx="320" cy="400" rx="190" ry="28" fill="#fffaf0"/>
    <path d="M190 240 L450 240 L450 390 L190 390 Z" fill="#f6efe3"/><path d="M190 290 H450 M190 340 H450" stroke="#b79be0" stroke-width="16"/><path d="M190 240 h260 v18 h-260 Z" fill="#cdb6f2"/>
    <path d="M200 240 q10 30 20 0 q10 40 24 0 q10 26 22 0 q12 36 26 0 q10 28 22 0 q12 40 26 0 q10 26 22 0 q12 34 24 0 q10 24 20 0 q12 30 24 0" fill="#ddb354" opacity=".9"/>
    <g transform="translate(470 230)">${[0, 1, 2].map(i => `<path d="M${i * 14} 0 q-8 -60 ${10 - i * 8} -120" stroke="#6a8a5a" stroke-width="4" fill="none"/>${[0, 1, 2, 3, 4].map(j => `<ellipse cx="${i * 14 + (10 - i * 8) * j / 5 - 2}" cy="${-30 - j * 18}" rx="7" ry="10" fill="#9b7fd6"/>`).join('')}`).join('')}</g>`,
  tea: `${table('#2e4a4f', '#7a5a3e')}<ellipse cx="320" cy="390" rx="170" ry="30" fill="#f3e6c4"/><ellipse cx="320" cy="384" rx="120" ry="18" fill="#e3d2a8"/>
    <path d="M210 260 h220 q-6 110 -110 120 q-104 -10 -110 -120 Z" fill="#f3e6c4"/><path d="M430 280 q50 0 46 40 q-4 34 -56 34" stroke="#f3e6c4" stroke-width="16" fill="none"/>
    <ellipse cx="320" cy="262" rx="110" ry="18" fill="#c8b48a"/><ellipse cx="320" cy="264" rx="98" ry="13" fill="#6b3f8f"/><path d="M286 262 q20 -8 40 0" stroke="#a77fd0" stroke-width="5" fill="none"/>
    <path d="M300 236 C280 200 320 180 300 140" stroke="#d9c6ff" stroke-width="9" fill="none" opacity=".55" stroke-linecap="round"/><path d="M350 236 C330 204 370 184 350 150" stroke="#d9c6ff" stroke-width="7" fill="none" opacity=".45" stroke-linecap="round"/>
    <path d="M470 410 q40 -40 80 -10 q-40 40 -80 10 Z" fill="#3f8f5a"/><path d="M470 410 q40 -14 80 -10" stroke="#2c6a40" stroke-width="3" fill="none"/>`,
  salad: `${table('#cfe3c0', '#b9875a')}<ellipse cx="320" cy="400" rx="190" ry="24" fill="#000" opacity=".15"/><path d="M130 300 C140 390 220 420 320 420 C420 420 500 390 510 300 Z" fill="#fffaf0"/><ellipse cx="320" cy="300" rx="190" ry="36" fill="#f3ead8"/>
    ${[[-120, 280, 50], [-60, 266, 56], [10, 262, 60], [80, 268, 54], [130, 282, 46], [-20, 290, 50], [60, 292, 46]].map(([x, y, r], i) => `<ellipse cx="${320 + x}" cy="${y}" rx="${r}" ry="${r * .55}" fill="${['#6aa84f', '#8cc265', '#5a9a43', '#79b85a'][i % 4]}"/>`).join('')}
    ${[[-70, 270], [20, 262], [100, 276], [-10, 290], [-120, 282]].map(([x, y]) => `<circle cx="${320 + x}" cy="${y}" r="17" fill="#f2f5e8"/><circle cx="${322 + x}" cy="${y}" r="8" fill="#2f5a2a"/><circle cx="${319 + x}" cy="${y - 3}" r="2.5" fill="#fff"/>`).join('')}`,
  tart: `${table('#e8d5b7', '#8a6a4a')}<ellipse cx="320" cy="400" rx="200" ry="24" fill="#000" opacity=".16"/><ellipse cx="320" cy="350" rx="190" ry="62" fill="#d9a35a"/><ellipse cx="320" cy="340" rx="166" ry="50" fill="#f3e6c4"/>
    ${[[-100, 330], [-30, 318], [50, 322], [110, 340], [-60, 352], [20, 356]].map(([x, y]) => `<g transform="translate(${320 + x} ${y})"><rect x="-8" y="-4" width="16" height="22" rx="5" fill="#fffaf0"/><path d="M-30 0 C-28 -30 28 -30 30 0 Z" fill="#d9302a"/><circle cx="-12" cy="-12" r="4" fill="#fff"/><circle cx="8" cy="-16" r="3.5" fill="#fff"/><circle cx="16" cy="-6" r="3" fill="#fff"/></g>`).join('')}
    <path d="M200 300 q10 -8 20 0 M420 300 q10 -8 20 0" stroke="#3f8f5a" stroke-width="5" fill="none"/>`,
  soup: `<rect width="640" height="480" fill="#f7efe1"/><g opacity=".5">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${i * 80}" y="300" width="40" height="180" fill="#e9b49a"/><rect y="${300 + i * 40}" width="640" height="20" fill="#e9b49a" opacity=".6"/>`).join('')}</g>
    <g transform="translate(320 285) scale(1.9)">${D.bowl(0, 0, 1, '')}</g>`,
  chili: `${table('#7a2a1a', '#4e3524')}<g transform="translate(320 330) scale(1.3)">${D.pot(0, 0, 1, '').replace('#c98a3e', '#a32a14').replace('#e8b46a', '#d9452a')}</g>
    ${[[110, 400, -20], [520, 396, 18], [560, 420, -8]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-40 0 q40 -24 80 -6 q-20 22 -80 6 Z" fill="#d9302a"/><path d="M40 -6 q12 -4 16 -16" stroke="#3f7a3a" stroke-width="6" fill="none" stroke-linecap="round"/></g>`).join('')}`
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 640, height: 480 } });
  for (const [k, svg] of Object.entries(P)) {
    await p.setContent(`<body style="margin:0"><svg viewBox="0 0 640 480" width="640" height="480"><defs><radialGradient id="glow"><stop offset="0" stop-color="#ffd36b" stop-opacity=".6"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient></defs>${svg}</svg></body>`);
    await p.waitForTimeout(100); await p.screenshot({ path: `${W}/photos/${k}.jpg`, type: 'jpeg', quality: 88 });
  }
  await b.close(); console.log(Object.keys(P).join(' '));
})();
