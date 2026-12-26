// The instructional clip "Every witch needs a good recipe" (Script A, v2): the sketch page — Bella's narration (eleven_v3), our own
// drawings (the witch, the cat, the lab, the kitchen), the app's real screens (wshots.js), on the first clip's engine.  node wbuild.js
const fs = require('fs'), path = require('path');
const W = __dirname, REPO = '/home/user/tonys-recipes';
// node wbuild.js      -> the English clip (witch-clip-sketch.html)
// node wbuild.js he   -> the Hebrew clip (witch-clip-hebrew.html): Tony's approved Hebrew, the app's Hebrew screens, right to left
const HE = require.main === module && process.argv[2] === 'he';
const tx = (en, he) => HE ? he : en;
const HAND = HE ? "'Gveret Levin', cursive" : 'Caveat, cursive', SERIF = HE ? "'Frank Ruhl Libre', serif" : "'Playfair Display', Georgia, serif",
  SANS = HE ? "Heebo, sans-serif" : "'DM Sans', system-ui, sans-serif";
const uri = f => 'data:' + (/\.png$/.test(f) ? 'image/png' : 'image/jpeg') + ';base64,' + fs.readFileSync(f).toString('base64');
const ICON = uri(REPO + '/icons/icon-192.png'), ICONBIG = uri(REPO + '/icons/icon-512.png');

// ── colours of the drawings ──
const C = { skin: '#d9a07e', hair: '#6a2f5a', robe: '#3f2b63', robe2: '#2f2050', hat: '#1d1826', hat2: '#2b2338', band: '#c1440e',
  cat: '#141218', eye1: '#f2c230', eye2: '#59d36b', straw: '#e2bd6b', straw2: '#c99e4f', straw3: '#ecc978' };

// ── the witch: feet at 0,0, the hat's tip near -500; faces left (toward what she works on) ──
function witch(o) {
  const robe = o.robe || C.robe, robe2 = o.robe2 || C.robe2, band = o.band || C.band;
  const far = `<path d="M30 -250 C46 -220 54 -196 52 -170 L34 -168 C34 -192 28 -214 18 -236 Z" fill="${robe2}"/><circle cx="44" cy="-166" r="11" fill="${C.skin}"/>`;
  const arms = {
    stir: `<g class="stir"><path d="M-30 -250 C-70 -232 -110 -205 -132 -178 L-112 -162 C-90 -186 -62 -205 -26 -218 Z" fill="${robe}"/><circle cx="-126" cy="-168" r="13" fill="${C.skin}"/><path d="M-134 -172 L-228 -92" stroke="#8a5a36" stroke-width="10" stroke-linecap="round"/><ellipse cx="-232" cy="-86" rx="20" ry="10" fill="#8a5a36"/></g>`,
    phone: `<path d="M-30 -250 C-70 -262 -110 -282 -138 -300 L-128 -318 C-94 -300 -60 -286 -24 -270 Z" fill="${robe}"/><circle cx="-138" cy="-312" r="13" fill="${C.skin}"/><g transform="rotate(-16 -150 -332)"><rect x="-174" y="-376" width="46" height="84" rx="9" fill="#2a211c"/><rect x="-169" y="-370" width="36" height="70" rx="5" fill="#bfe1ff"/></g>`,
    write: `<path d="M-30 -250 C-60 -224 -80 -196 -92 -170 L-72 -160 C-62 -186 -48 -206 -22 -224 Z" fill="${robe}"/><rect x="-142" y="-176" width="58" height="44" rx="4" fill="#f3e6c4" stroke="#c8b48a" stroke-width="2"/><path d="M-134 -164 h40 M-134 -154 h34 M-134 -144 h38" stroke="#9a8a6a" stroke-width="2"/><circle cx="-84" cy="-160" r="12" fill="${C.skin}"/><g class="scribble"><path d="M-86 -160 L-112 -206" stroke="#f3eadb" stroke-width="5" stroke-linecap="round"/><path d="M-112 -206 C-128 -226 -120 -240 -104 -232 C-104 -220 -108 -212 -112 -206 Z" fill="#e6dccb"/></g>`,
    idle: `<path d="M-30 -250 C-40 -220 -36 -196 -14 -184 L-2 -198 C-16 -210 -20 -228 -14 -246 Z" fill="${robe}"/><circle cx="-6" cy="-190" r="12" fill="${C.skin}"/>`,
    cup: `<path d="M-30 -250 C-56 -230 -70 -206 -78 -186 L-58 -176 C-52 -196 -42 -214 -22 -228 Z" fill="${robe}"/><g class="sip"><path d="M-104 -206 h40 l-5 30 h-30 Z" fill="#f3e6c4" stroke="#c8b48a" stroke-width="2"/><path d="M-64 -200 q14 2 10 14 q-4 8 -12 6" stroke="#c8b48a" stroke-width="4" fill="none"/></g><circle cx="-70" cy="-180" r="12" fill="${C.skin}"/>`
  };
  const pointy = `<g class="hat-p"${o.hatMark ? ` data-mark="${o.hatMark}"` : ''}><path d="M-52 -324 C-44 -390 -24 -440 6 -478 C24 -500 56 -500 78 -484 C52 -478 34 -460 30 -430 C26 -400 40 -360 52 -324 Z" fill="${C.hat2}"/><path d="M-26 -424 l24 -6 l6 24 l-24 6 Z" fill="#5a4a6e"/><path d="M-24 -420 l20 -5 M-21 -410 l20 -5" stroke="#c9c0d8" stroke-width="2" stroke-dasharray="4 3"/><ellipse cx="0" cy="-320" rx="104" ry="22" fill="${C.hat}"/><path d="M-52 -326 L52 -326 L49 -350 L-49 -350 Z" fill="${band}"/><rect x="-10" y="-350" width="20" height="24" rx="3" fill="none" stroke="#ddb354" stroke-width="4"/></g>`;
  const straw = `<g class="hat-s"${o.hatMark ? ` data-mark="${o.hatMark}" data-off=".35"` : ''}><ellipse cx="0" cy="-318" rx="122" ry="24" fill="${C.straw}"/><path d="M-112 -318 h224 M-96 -327 h192" stroke="${C.straw2}" stroke-width="2" opacity=".7"/><path d="M-52 -322 C-50 -372 -30 -386 0 -386 C30 -386 50 -372 52 -322 Z" fill="${C.straw3}"/><path d="M-40 -360 h80 M-46 -344 h92" stroke="${C.straw2}" stroke-width="2" opacity=".6"/><path d="M-52 -330 L52 -330 L51 -347 L-51 -347 Z" fill="${C.band}"/><circle cx="38" cy="-339" r="9" fill="#fffaf0"/><circle cx="38" cy="-339" r="4" fill="#ddb354"/></g>`;
  const hats = o.hat === 'straw' ? straw : o.hat === 'swap' ? pointy + straw : pointy;
  return `<g transform="translate(${o.x} ${o.y}) scale(${o.flip ? -(o.s || 1) : (o.s || 1)} ${o.s || 1})"><g class="${o.cls || ''}"${o.mark ? ` data-mark="${o.mark}"` : ''}>
    <ellipse cx="0" cy="2" rx="96" ry="12" fill="#000" opacity=".18"/>
    ${far}
    <path d="M-100 0 C-92 -90 -70 -190 -46 -262 L46 -262 C70 -190 92 -90 100 0 Z" fill="${robe}"/>
    <path d="M-100 0 Q0 18 100 0 L99 -14 Q0 4 -99 -14 Z" fill="${robe2}"/>
    <rect x="-12" y="-284" width="24" height="28" fill="${C.skin}"/>
    <path d="M-56 -258 Q0 -232 56 -258 L50 -238 Q0 -214 -50 -238 Z" fill="${robe2}"/>
    <rect x="-58" y="-172" width="116" height="16" rx="5" fill="${robe2}"/><rect x="-11" y="-175" width="22" height="22" rx="4" fill="none" stroke="#ddb354" stroke-width="5"/>
    <path d="M-44 -312 C-62 -270 -60 -238 -40 -222 C-36 -250 -34 -280 -26 -306 Z M44 -312 C62 -270 60 -238 40 -222 C36 -250 34 -280 26 -306 Z" fill="${C.hair}"/>
    <ellipse cx="0" cy="-300" rx="30" ry="34" fill="${C.skin}"/>
    <path d="M-3 -301 q-7 7 1 9" stroke="#b97a5a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M-11 -284 Q0 -276 11 -284" stroke="#8a3b2e" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    ${hats}
    ${arms[o.pose || 'idle']}
  </g></g>`;
}

// ── the cat: round and black, one gold eye and one green, a white-tipped question-mark tail, a silver star on its collar ──
const star = (x, y, r, fill, stroke) => { let p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; p.push((x + rr * Math.cos(a)).toFixed(1) + ',' + (y + rr * Math.sin(a)).toFixed(1)); } return `<polygon points="${p.join(' ')}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="2"` : ''}/>`; };
function eye(cx, cy, col, lidCls, extra) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="10.5" ry="12.5" fill="${col}"/><ellipse cx="${cx + 2}" cy="${cy}" rx="3.2" ry="9" fill="#0b0a0d"/><circle cx="${cx - 3}" cy="${cy - 5}" r="2.6" fill="#fff"/>`
    + `<ellipse class="lid ${lidCls}" ${extra || ''} cx="${cx}" cy="${cy}" rx="12" ry="14" fill="${C.cat}"/>`;
}
function cat(o) {
  const B = C.cat, wk = o.wink ? `data-mark="${o.wink}"` : '';
  let body;
  if (o.pose === 'front') {
    body = `<g class="tail tailR"><path d="M40 -22 C100 -30 112 -118 76 -146 C56 -162 34 -152 40 -132" stroke="${B}" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="40" cy="-132" r="9" fill="#fff"/></g>
      <ellipse cx="0" cy="-52" rx="56" ry="54" fill="${B}"/><ellipse cx="-22" cy="-4" rx="17" ry="8" fill="${B}"/><ellipse cx="22" cy="-4" rx="17" ry="8" fill="${B}"/>
      <g class="chead"><path d="M-42 -150 L-36 -198 L-8 -172 Z M42 -150 L36 -198 L8 -172 Z" fill="${B}"/><path d="M-34 -160 L-31 -188 L-15 -172 Z M34 -160 L31 -188 L15 -172 Z" fill="#5c2f3e"/>
      <circle cx="0" cy="-132" r="46" fill="${B}"/>
      ${eye(-17, -136, C.eye1, '')}${eye(17, -136, C.eye2, 'lid2' + (o.wink ? ' wk' : ''), wk)}
      <path d="M-5 -116 h10 l-5 6 z" fill="#e58fa0"/><path d="M0 -110 q-6 7 -12 2 M0 -110 q6 7 12 2" stroke="#8d8996" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M18 -114 l38 -6 M18 -109 l38 5 M-18 -114 l-38 -6 M-18 -109 l-38 5" stroke="#8d8996" stroke-width="2"/></g>
      <path d="M-32 -92 Q0 -78 32 -92" stroke="#a8b1bb" stroke-width="6" fill="none"/>${star(0, -76, 11, '#e6ebef', '#9aa3ad')}`;
  } else if (o.pose === 'walk') {
    body = `<g class="tail tailW"><path d="M-56 -70 C-100 -86 -110 -150 -74 -170 C-52 -182 -30 -168 -38 -150" stroke="${B}" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="-38" cy="-150" r="8.5" fill="#fff"/></g>
      <g class="legA"><rect x="-46" y="-50" width="15" height="50" rx="7" fill="${B}"/><rect x="26" y="-50" width="15" height="50" rx="7" fill="${B}"/></g>
      <g class="legB"><rect x="-28" y="-50" width="15" height="50" rx="7" fill="${B}"/><rect x="42" y="-50" width="15" height="50" rx="7" fill="${B}"/></g>
      <ellipse cx="0" cy="-62" rx="66" ry="32" fill="${B}"/>
      <g><path d="M44 -112 L50 -146 L70 -122 Z M78 -124 L96 -146 L98 -112 Z" fill="${B}"/><circle cx="72" cy="-96" r="32" fill="${B}"/>
      ${eye(62, -100, C.eye1, '')}${eye(88, -100, C.eye2, 'lid2')}<path d="M98 -86 l7 0 l-3.5 4 z" fill="#e58fa0"/>
      <path d="M96 -82 l30 -4 M96 -78 l30 4" stroke="#8d8996" stroke-width="2"/></g>
      <path d="M48 -72 Q66 -62 86 -70" stroke="#a8b1bb" stroke-width="5" fill="none"/>${star(68, -60, 9, '#e6ebef', '#9aa3ad')}`;
  } else {   // sitting, side on, facing right
    body = `<g class="tail tailS"><path d="M-40 -20 C-104 -24 -116 -112 -80 -142 C-60 -158 -36 -150 -40 -128" stroke="${B}" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="-40" cy="-128" r="9" fill="#fff"/></g>
      <path d="M-58 0 C-66 -50 -50 -100 -10 -112 C30 -116 52 -80 54 -40 C56 -16 48 0 40 0 Z" fill="${B}"/><ellipse cx="26" cy="-4" rx="18" ry="8" fill="${B}"/>
      <g class="chead ${o.headCls || ''}"${o.headMark ? ` data-mark="${o.headMark}"` : ''}><path d="M-12 -160 L-6 -198 L18 -172 Z M30 -174 L52 -200 L58 -160 Z" fill="${B}"/><path d="M-6 -168 L-3 -188 L10 -174 Z M36 -174 L49 -190 L52 -168 Z" fill="#5c2f3e"/>
      <circle cx="20" cy="-136" r="40" fill="${B}"/>
      ${eye(6, -140, C.eye1, '')}${eye(36, -140, C.eye2, 'lid2')}
      <path d="M18 -122 l8 0 l-4 5 z" fill="#e58fa0"/><path d="M32 -118 l34 -6 M32 -114 l34 4 M10 -118 l-34 -6 M10 -114 l-34 4" stroke="#8d8996" stroke-width="2"/></g>
      <path d="M-10 -104 Q20 -94 50 -104" stroke="#a8b1bb" stroke-width="6" fill="none"/>${star(20, -90, 10, '#e6ebef', '#9aa3ad')}
      ${o.paw ? `<g class="paw"${o.pawMark ? ` data-mark="${o.pawMark}"` : ''}><path d="M30 -60 C48 -76 66 -96 78 -112" stroke="${B}" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="80" cy="-114" r="10" fill="${B}"/></g>` : ''}
      ${o.notes ? `<g><rect x="44" y="-74" width="44" height="54" rx="4" fill="#f3e6c4" stroke="#c8b48a" stroke-width="2"/><path d="M50 -60 h30 M50 -50 h26 M50 -40 h30" stroke="#9a8a6a" stroke-width="2"/><g class="scribble"><path d="M40 -36 L76 -66" stroke="#ddb354" stroke-width="5" stroke-linecap="round"/></g></g>` : ''}`;
  }
  return `<g transform="translate(${o.x} ${o.y}) scale(${o.flip ? -(o.s || 1) : (o.s || 1)} ${o.s || 1})"><g class="${o.cls || ''}"${o.mark ? ` data-mark="${o.mark}"` : ''}${o.off ? ` data-off="${o.off}"` : ''}>${body}</g></g>`;
}

// ── places ──
function candle(x, y, h) {
  return `<g transform="translate(${x} ${y})"><circle cx="0" cy="${-h - 14}" r="34" fill="url(#glow)" class="glow"/><rect x="-9" y="${-h}" width="18" height="${h}" rx="3" fill="#efe3c8"/><path d="M-9 ${-h + 6} q4 10 0 18" stroke="#e2d2ae" stroke-width="5" fill="none"/>
    <g class="flick"><path d="M0 ${-h - 30} C9 ${-h - 18} 8 ${-h - 6} 0 ${-h - 2} C-8 ${-h - 6} -9 ${-h - 18} 0 ${-h - 30} Z" fill="#ffcf5a"/><path d="M0 ${-h - 20} C4 ${-h - 13} 4 ${-h - 7} 0 ${-h - 5} C-4 ${-h - 7} -4 ${-h - 13} 0 ${-h - 20} Z" fill="#fff3b0"/></g></g>`;
}
function jar(x, label, fill, lines) {
  const t = lines.map((l, i) => `<text x="${x}" y="${197 + i * 15 - (lines.length - 1) * 7}" text-anchor="middle" font-family="${HAND}" font-size="${HE ? 19 : 17}" font-weight="${HE ? 400 : 700}" fill="#4a3220">${l}</text>`).join('');
  return `<g><rect x="${x - 38}" y="150" width="76" height="86" rx="16" fill="${fill}" opacity=".88"/><rect x="${x - 26}" y="138" width="52" height="16" rx="4" fill="#a7774c"/><rect x="${x - 32}" y="${178 - (lines.length - 1) * 7}" width="64" height="${24 + (lines.length - 1) * 15}" rx="4" fill="#f3e6c4"/>${t}<path d="M${x - 26} 162 q-6 30 0 60" stroke="#fff" stroke-width="4" opacity=".35" fill="none"/></g>`;
}
function lab(cls, mark, off) {
  let st = ''; const cols = ['#3a3346', '#352f40', '#3f3850', '#373045']; let k = 0;
  for (let r = 0; r < 12; r++) { const y = r * 64 - 12, off = (r % 2) * 60; for (let x = -120 + off; x < 1000; x += 120) st += `<rect x="${x + 3}" y="${y + 3}" width="114" height="58" rx="12" fill="${cols[(k++) % 4]}"/>`; }
  return `<g class="${cls || ''}"${mark ? ` data-mark="${mark}"` : ''}${off ? ` data-off="${off}"` : ''}>
    <rect width="1000" height="870" fill="#2a2433"/>${st}
    <path d="M90 300 V150 A85 85 0 0 1 260 150 V300 Z" fill="#17254a"/><circle cx="208" cy="150" r="28" fill="#f6eab8"/><circle cx="130" cy="120" r="3" fill="#f6eab8"/><circle cx="160" cy="200" r="2.5" fill="#f6eab8"/><circle cx="230" cy="240" r="2" fill="#f6eab8"/>
    <path d="M146 300 V80 M204 300 V68" stroke="#2a2236" stroke-width="7"/><path d="M90 300 V150 A85 85 0 0 1 260 150 V300 Z" fill="none" stroke="#4a4157" stroke-width="10"/>
    <path d="M95 300 L262 300 L520 735 L250 735 Z" fill="#f6eab8" opacity=".06"/>
    <rect y="730" width="1000" height="140" fill="#211c28"/><path d="M0 772 H1000 M0 818 H1000 M180 730 v42 M520 772 v46 M820 730 v42" stroke="#1a1620" stroke-width="3"/>
    <rect x="590" y="236" width="390" height="16" rx="4" fill="#6b4a33"/><path d="M620 252 v34 h14 v-34 Z M940 252 v34 h14 v-34 Z" fill="#4e3524"/>
    <g><circle cx="640" cy="200" r="34" fill="#f2a65a" opacity=".9"/><rect x="629" y="146" width="22" height="30" fill="#f2a65a" opacity=".9"/><rect x="625" y="138" width="30" height="12" rx="3" fill="#a7774c"/><rect x="618" y="180" width="44" height="40" rx="6" fill="#f3e6c4"/><image href="${ICON}" x="622" y="182" width="36" height="36" class="labelicon"/></g>
    ${jar(730, 'eye', '#7fd1a6', tx(['Eye of newt'], ['עין', 'טריטון']))}${jar(822, 'dragon', '#e88a4a', tx(['Dragon', 'pepper'], ['פלפל', 'דרקון']))}${jar(914, 'glitter', '#c49be8', tx(['Definitely', 'not glitter'], ['לא', 'נצנצים']))}
    <circle cx="900" cy="170" r="3" fill="#fff" class="twinkle"/><circle cx="925" cy="200" r="2.5" fill="#fff" class="twinkle t2"/>
    <path d="M1000 0 L890 0 M1000 0 L1000 110 M1000 0 L912 88 M932 0 Q952 34 1000 44 M966 0 Q974 44 1000 66" stroke="#8d86a0" stroke-width="2" fill="none" opacity=".5"/>
    ${candle(575, 236, 46)}${candle(950, 730, 70)}${candle(46, 730, 54)}
  </g>`;
}
function kitchen(cls, mark) {
  let tiles = ''; for (let y = 470; y < 640; y += 34) for (let x = (y / 34) % 2 ? -25 : 0; x < 1000; x += 50) tiles += `<rect x="${x + 2}" y="${y + 2}" width="46" height="30" rx="3" fill="#fffdf8" stroke="#efe3d1"/>`;
  return `<g class="${cls || ''}"${mark ? ` data-mark="${mark}"` : ''}>
    <rect width="1000" height="870" fill="#f7efe1"/>
    <rect x="96" y="70" width="300" height="250" rx="10" fill="#cdeaf7"/><circle cx="320" cy="140" r="34" fill="#ffd36b"/><path d="M320 92 v-14 M320 202 v-10 M268 140 h-12 M372 140 h12" stroke="#ffd36b" stroke-width="5" stroke-linecap="round"/>
    <path d="M110 260 q50 -40 100 0 q40 -30 80 0 v40 h-180 Z" fill="#9fd08e"/><rect x="96" y="70" width="300" height="250" rx="10" fill="none" stroke="#fffaf3" stroke-width="14"/><path d="M246 70 V320 M96 195 H396" stroke="#fffaf3" stroke-width="9"/>
    <path d="M80 56 C110 120 104 220 130 330 L70 330 L70 56 Z M412 56 C382 120 388 220 362 330 L422 330 L422 56 Z" fill="#e9b49a"/><rect x="60" y="48" width="372" height="12" rx="6" fill="#b9875a"/>
    ${tiles}
    <rect x="600" y="220" width="320" height="14" rx="4" fill="#c99566"/>
    <g><rect x="620" y="170" width="44" height="50" rx="8" fill="#e8d5b7"/><path d="M642 170 C620 130 640 110 642 140 C650 104 676 130 650 170 Z" fill="#6aa56b"/></g>
    <g><rect x="700" y="176" width="34" height="44" rx="6" fill="#c1440e" opacity=".85"/><rect x="750" y="160" width="38" height="60" rx="6" fill="#ddb354" opacity=".85"/><rect x="806" y="172" width="30" height="48" rx="6" fill="#7fb37f" opacity=".85"/></g>
    <path d="M860 100 v60 M890 100 v50 M920 100 v66" stroke="#9a7a5a" stroke-width="4"/><circle cx="860" cy="168" r="10" fill="#9a7a5a"/><rect x="882" y="150" width="16" height="22" rx="4" fill="#9a7a5a"/><path d="M912 166 h16 l-8 18 z" fill="#9a7a5a"/>
    <rect y="640" width="1000" height="34" fill="#c99566"/><rect y="674" width="1000" height="196" fill="#ead9bf"/>
    <path d="M20 690 h220 v166 h-220 Z M260 690 h220 v166 h-220 Z M500 690 h220 v166 h-220 Z M740 690 h240 v166 h-240 Z" fill="none" stroke="#d9c3a3" stroke-width="4"/><circle cx="220" cy="770" r="7" fill="#b9875a"/><circle cx="280" cy="770" r="7" fill="#b9875a"/><circle cx="700" cy="770" r="7" fill="#b9875a"/><circle cx="760" cy="770" r="7" fill="#b9875a"/>
  </g>`;
}
function cauldron(x, y, s, cls, mark) {
  let bubs = ''; [[-50, 0], [10, .7], [52, 1.3], [-14, 1.9], [30, 2.4]].forEach(([bx, d], i) => { bubs += `<circle class="bub" style="animation-delay:${d}s" cx="${bx}" cy="-6" r="${10 + (i % 3) * 3}" fill="#a6f590" stroke="#5cc94c" stroke-width="3"/>`; });
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls || ''}"${mark ? ` data-mark="${mark}"` : ''}>
    <g class="flick f2"><path d="M-60 150 C-50 100 -30 120 -20 80 C-10 120 10 100 20 70 C30 110 50 100 60 150 Z" fill="#ff8a3d"/><path d="M-30 150 C-24 120 -10 130 0 100 C10 130 22 120 30 150 Z" fill="#ffd36b"/></g>
    <rect x="-90" y="140" width="180" height="16" rx="8" fill="#5a3b26"/>
    <path d="M-98 96 l-14 50 h22 l8 -40 Z M98 96 l14 50 h-22 l-8 -40 Z" fill="#1c1a21"/>
    <path d="M-122 0 C-134 110 -60 132 0 132 C60 132 134 110 122 0 Z" fill="#1c1a21"/><path d="M-100 20 C-104 80 -70 108 -30 116" stroke="#34313d" stroke-width="10" fill="none" stroke-linecap="round"/>
    <ellipse cx="0" cy="0" rx="128" ry="25" fill="#2a2730"/><ellipse cx="0" cy="-2" rx="110" ry="17" fill="#7be36a"/><ellipse cx="-30" cy="-6" rx="40" ry="6" fill="#c3f7b0" opacity=".7"/>
    ${bubs}
    <path class="wisp" d="M-20 -30 C-40 -60 0 -80 -20 -120" stroke="#cdf5c2" stroke-width="10" fill="none" opacity=".4" stroke-linecap="round"/><path class="wisp w2" d="M30 -30 C10 -60 50 -80 30 -120" stroke="#cdf5c2" stroke-width="8" fill="none" opacity=".35" stroke-linecap="round"/>
  </g></g>`;
}
function pot(x, y, s, cls, mark) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls || ''}"${mark ? ` data-mark="${mark}"` : ''}>
    <path d="M-118 -10 h-26 a10 10 0 0 0 0 20 h26 M118 -10 h26 a10 10 0 0 1 0 20 h-26" fill="#a9390b"/>
    <path d="M-112 -20 L-104 96 C-100 116 100 116 104 96 L112 -20 Z" fill="#c1440e"/><path d="M-96 0 L-90 80" stroke="#e46a32" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="0" cy="-20" rx="116" ry="20" fill="#a9390b"/><ellipse cx="0" cy="-22" rx="102" ry="14" fill="#c98a3e"/><ellipse cx="-20" cy="-25" rx="40" ry="5" fill="#e8b46a"/>
    <path class="wisp" d="M-20 -40 C-40 -70 0 -90 -20 -130" stroke="#fff" stroke-width="10" fill="none" opacity=".55" stroke-linecap="round"/><path class="wisp w2" d="M30 -40 C10 -70 50 -90 30 -130" stroke="#fff" stroke-width="8" fill="none" opacity=".45" stroke-linecap="round"/>
  </g></g>`;
}
function bowl(x, y, s, cls, mark, off) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls || ''}"${mark ? ` data-mark="${mark}"` : ''}${off ? ` data-off="${off}"` : ''}>
    <ellipse cx="0" cy="62" rx="96" ry="12" fill="#000" opacity=".12"/>
    <path d="M-100 0 C-96 60 -50 74 0 74 C50 74 96 60 100 0 Z" fill="#f3e6c4"/><path d="M-100 0 C-96 60 -50 74 0 74" stroke="#d9c49a" stroke-width="6" fill="none"/>
    <ellipse cx="0" cy="0" rx="100" ry="20" fill="#e6d3ad"/><ellipse cx="0" cy="0" rx="88" ry="15" fill="#b9732e"/>
    <path d="M-50 -4 C-30 -18 30 -18 54 -4 C40 6 -40 8 -50 -4 Z" fill="#f2d48a"/><rect x="-20" y="-12" width="14" height="10" rx="2" fill="#d9a35a"/><rect x="12" y="-8" width="12" height="9" rx="2" fill="#d9a35a"/>
    <path class="wisp" d="M-20 -24 C-40 -50 0 -70 -20 -106" stroke="#fff" stroke-width="9" fill="none" opacity=".6" stroke-linecap="round"/><path class="wisp w2" d="M26 -24 C6 -50 46 -70 26 -106" stroke="#fff" stroke-width="7" fill="none" opacity=".5" stroke-linecap="round"/>
  </g></g>`;
}
const smoke = (x, y, mark, off) => `<g transform="translate(${x} ${y})"><g class="puff"${mark ? ` data-mark="${mark}"` : ''}${off ? ` data-off="${off}"` : ''}>${[[0, 0, 90], [-90, 30, 70], [90, 26, 74], [-50, -70, 64], [60, -66, 70], [0, 70, 66]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#8b6bd1"/>`).join('')}${[[-30, -20, 40], [40, 10, 36]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#b49cf0"/>`).join('')}</g></g>`;
const flash = mark => `<rect class="flash" data-mark="${mark}" width="1000" height="870" fill="#fff"/>`;
const tapAt = (l, t, mark, off) => `<span class="tap" data-mark="${mark}"${off ? ` data-off="${off}"` : ''} style="left:${l}%;top:${t}%"></span>`;

// the drawings, for the recipes' photos (photos.js)
if (require.main !== module) { module.exports = { witch, cat, cauldron, pot, bowl, star, C }; return; }

// ── the app's screen, on the right (HTML): the buttons with their real names ──
const appTop = `<div class="top"><img src="${ICON}" alt="">My Kitchen Notes</div>`;
const menu = (hit, mark) => `<div class="menu">${['✏️ Fill in manually', '✍️ Paste free-hand text', '🔗 Import from URL', '📷 Scan recipe (camera/photo)'].map(t => `<div class="mi${hit.includes(t) ? ' hitme' : ''}"${hit.includes(t) ? ` data-mark="${mark[hit.indexOf(t)]}"` : ''}>${t}${hit.includes(t) ? `<span class="tap" data-mark="${mark[hit.indexOf(t)]}"></span>` : ''}</div>`).join('')}</div>`;
const recipeCard = (title, lines, mark, off, note) => `<div class="card pop" data-mark="${mark}"${off ? ` data-off="${off}"` : ''}><div class="rt">${title}</div>${lines.map((l, i) => `<div class="rl in" data-mark="${mark}" data-off="${(+(off || 0) + .35 + i * .22).toFixed(2)}">${l}</div>`).join('')}${note ? `<div class="ok in" data-mark="${mark}" data-off="${(+(off || 0) + .4 + lines.length * .22).toFixed(2)}">${note}</div>` : ''}</div>`;

// ── the app's real screens (wshots.js: "The Witch's Kitchen" photographed on a phone and a computer) ──
const SHOTS = W + (HE ? '/shots-he' : '/shots'), RECTS = JSON.parse(fs.readFileSync(SHOTS + '/rects.json', 'utf8'));
const shot = n => uri(SHOTS + '/' + n + '.jpg');
// the first screen shows from the scene's start, each other one from its word; a tap where the finger goes
const screens = (items, cls) => `<div class="app real${cls ? ' ' + cls : ''}"><div class="shots">${items.map(it => it.tap
  ? `<span class="tap" data-mark="${it.mark}"${it.off ? ` data-off="${it.off}"` : ''} style="left:${RECTS[it.tap].x}%;top:${RECTS[it.tap].y}%"></span>`
  : `<img class="shot${it.mark ? ' swapin' : ''}" src="${shot(it.n)}"${it.mark ? ` data-mark="${it.mark}"${it.off ? ` data-off="${it.off}"` : ''}` : ''} alt="">`).join('')}</div></div>`;
const ring = (r, mark, off) => `<span class="ring pop" data-mark="${mark}"${off ? ` data-off="${off}"` : ''} style="left:${RECTS[r].x - RECTS[r].w / 2}%;top:${RECTS[r].y - RECTS[r].h / 2}%;width:${RECTS[r].w}%;height:${RECTS[r].h}%"></span>`;

// ── the scenes ──
const S = {};
S.s1 = `<svg class="art" viewBox="0 0 1000 870" aria-hidden="true"><g class="fade" style="--d:.55s">${lab()}${cauldron(420, 600, 1, '')}
  <g class="qpuffw" transform="translate(420 470)"><g class="qpuff" data-mark="problem" data-off=".1"><circle cx="0" cy="0" r="62" fill="#5d4a80" opacity=".85"/><circle cx="-50" cy="24" r="40" fill="#5d4a80" opacity=".85"/><circle cx="52" cy="22" r="42" fill="#5d4a80" opacity=".85"/><text x="0" y="34" text-anchor="middle" font-family="'Playfair Display', Georgia, serif" font-weight="700" font-size="104" fill="#c9f7b8">?</text></g></g>
  <g transform="translate(150 735)"><rect x="-80" y="-24" width="160" height="24" rx="4" fill="#7b3f2a"/><rect x="-70" y="-46" width="140" height="22" rx="4" fill="#3f5a7a"/><rect x="-76" y="-68" width="150" height="22" rx="4" fill="#6b4a33"/></g>
  ${cat({ x: 150, y: 667, s: .95, cls: 'duck', mark: 'problem' })}
  ${witch({ x: 650, y: 735, s: 1, pose: 'stir' })}</g></svg>
  <img class="logo open" src="${ICONBIG}" alt="">`;
S.s2 = `<svg class="art" viewBox="0 0 1000 870" aria-hidden="true">${lab()}
  <g transform="translate(300 700)"><g class="thump" data-mark="book" data-off="-.35"><path d="M-170 0 L-150 -120 C-80 -138 -20 -128 0 -112 C20 -128 80 -138 150 -120 L170 0 C90 -14 30 -8 0 8 C-30 -8 -90 -14 -170 0 Z" fill="#6b3b26"/>
    <path d="M-156 -10 L-138 -112 C-76 -126 -22 -118 -4 -104 L-4 -6 C-30 -18 -90 -24 -156 -10 Z" fill="#f3e6c4"/><path d="M156 -10 L138 -112 C76 -126 22 -118 4 -104 L4 -6 C30 -18 90 -24 156 -10 Z" fill="#efdfb8"/>
    <path d="M-128 -90 q30 -6 100 2 M-130 -70 q40 -6 98 2 M-132 -50 q40 -4 96 2 M-134 -30 q40 -4 94 2 M30 -86 q40 -8 96 -2 M28 -66 q40 -6 98 -2 M26 -46 q40 -6 100 -2" stroke="#7a5a3a" stroke-width="3" fill="none" opacity=".75"/>
    <circle cx="80" cy="-30" r="14" fill="none" stroke="#7a5a3a" stroke-width="3" opacity=".7"/>${star(80, -30, 10, 'none', '#7a5a3a')}<path d="M-6 -112 v130" stroke="#c1440e" stroke-width="6"/></g></g>
  <g transform="translate(300 600)"><g class="dust" data-mark="book" data-off=".1">${[[-60, 0, 26], [-10, -20, 30], [50, -6, 24], [10, 20, 22]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#b8ad9c"/>`).join('')}</g></g>
  ${cat({ x: 90, y: 735, s: .9, headCls: 'sneeze', headMark: 'book' })}
  <text class="achoo" data-mark="book" data-off=".55" x="150" y="520" font-family="${HAND}" font-weight="${HE ? 400 : 700}" font-size="${HE ? 44 : 40}" fill="#f6eab8">${tx('achoo!', "אפצ'י!")}</text>
  ${witch({ x: 560, y: 735, s: .95, pose: 'phone' })}
  ${flash('photo')}</svg>
  ${screens([{ n: 's2-menu' }, { tap: 'scan', mark: 'scan' }, { n: 's2-choice', mark: 'scan', off: '.45' }, { tap: 'takePhoto', mark: 'scan', off: '.85' }, { n: 's2-view', mark: 'scan', off: '1.3' }])}
`;
S.s3 = `<svg class="art" viewBox="0 0 1000 870" aria-hidden="true">${lab()}${cauldron(300, 640, .9, '')}
  <g transform="translate(300 520)"><path d="M-150 60 L150 60 L176 92 L-176 92 Z" fill="#6f7782"/><rect x="-140" y="-150" width="280" height="206" rx="12" fill="#2a2f36"/><rect x="-128" y="-138" width="256" height="182" rx="4" fill="#fbf6ee"/>
    <rect x="-128" y="-138" width="256" height="34" fill="#4b2e6e"/>${HE ? `<text x="114" y="-113" text-anchor="start" font-family="${HAND}" font-size="27" fill="#f6eab8">פינת הקלחת</text>` : `<text x="-114" y="-114" font-family="Caveat, cursive" font-weight="700" font-size="24" fill="#f6eab8">Cauldron Corner</text>`}
    ${HE ? `<text x="114" y="-76" text-anchor="start" font-family="${SERIF}" font-weight="700" font-size="21" fill="#3b2a50">שיקוי חצות</text><path d="M114 -58 h-120 M114 -44 h-104 M114 -30 h-112 M114 -16 h-90" stroke="#b9aecb" stroke-width="5" stroke-linecap="round"/>` : `<text x="-114" y="-76" font-family="'Playfair Display', Georgia, serif" font-weight="700" font-size="20" fill="#3b2a50">Midnight Brew</text><path d="M-114 -58 h120 M-114 -44 h104 M-114 -30 h112 M-114 -16 h90" stroke="#b9aecb" stroke-width="5" stroke-linecap="round"/>`}
    <circle cx="${HE ? -70 : 70}" cy="-44" r="34" fill="#c49be8"/><rect x="${HE ? -78 : 62}" y="-90" width="16" height="20" fill="#c49be8"/>
    <g class="ext" data-mark="save"><rect x="10" y="8" width="108" height="28" rx="14" fill="#c1440e"/>${HE ? `<image href="${ICON}" x="90" y="11" width="22" height="22"/><text x="84" y="27" text-anchor="start" font-family="${SANS}" font-weight="700" font-size="14" fill="#fff">שמור מתכון</text>` : `<image href="${ICON}" x="16" y="11" width="22" height="22"/><text x="44" y="27" font-family="'DM Sans', system-ui, sans-serif" font-weight="700" font-size="13" fill="#fff">Save recipe</text>`}</g>
    <g class="cursor" data-mark="save" data-off="-1.1"><path d="M0 0 L0 26 L7 19 L12 30 L17 28 L12 17 L22 17 Z" fill="#fff" stroke="#111" stroke-width="2"/></g></g>
  ${cat({ x: 95, y: 735, s: .9, paw: true, pawMark: 'import', cls: '' })}
  ${witch({ x: 560, y: 735, s: .95, pose: 'idle' })}</svg>
  ${screens([{ n: 's3-menu' }, { tap: 'importUrl', mark: 'import' }, { n: 's3-url', mark: 'import', off: '.4' }, { n: 's3-paste', mark: 'paste', off: '.1' }, { n: 's3-view', mark: 'save', off: '.65' }])}
`;
S.s4 = `<svg class="art" viewBox="0 0 1000 870" aria-hidden="true">${lab()}
  <g transform="translate(320 540)"><path d="M-70 120 L70 120 L94 170 L-94 170 Z" fill="#b8902c"/><rect x="-104" y="166" width="208" height="16" rx="6" fill="#8a6a1c"/>
    <circle cx="0" cy="0" r="138" fill="url(#ball)"/><circle cx="-48" cy="-56" r="30" fill="#fff" opacity=".35"/>
    <g class="pop" style="--d:.5s"><rect x="-82" y="-54" width="164" height="104" rx="8" fill="#1d1826"/><g transform="translate(0 6) scale(.32)">${cauldron(0, 0, 1, '').replace(/<g transform="translate\(0 0\) scale\(1\)">/, '<g>')}</g>
    <path d="M-12 -30 L18 -14 L-12 2 Z" fill="#fff" opacity=".85"/><rect x="-70" y="38" width="140" height="5" rx="2" fill="#4a4157"/><rect class="prog" x="-70" y="38" width="140" height="5" rx="2" fill="#c1440e"/></g></g>
  ${cat({ x: 110, y: 735, s: .9, headCls: 'tilt' })}
  ${witch({ x: 590, y: 735, s: .95, pose: 'idle' })}</svg>
  <div class="chip fly" data-mark="link" style="left:40%;top:44%">${tx('🔗 a video’s link', '🔗 קישור לסרטון')}</div>
  ${screens([{ n: 's4-grid' }, { n: 's4-url', mark: 'link', off: '.5' }, { n: 's4-view', mark: 'link', off: '1.3' }])}
`;
S.s5 = `<svg class="art" viewBox="0 0 1000 870" aria-hidden="true">${lab()}${cauldron(300, 640, .8, '')}
  ${cat({ x: 120, y: 735, s: .9 })}
  ${witch({ x: 520, y: 735, s: .95, pose: 'phone' })}</svg>
  <div class="app chat"><div class="top tchat">${tx('🧙 Coven chat', "🧙 צ'אט המכשפות")}</div>
    <div class="bub in" style="--d:.3s"><b>${tx('Friend', 'חברה')}</b><br>${tx('Try this one!', 'נסי את זה!')}<br><span class="lnk" dir="ltr">🔗 cauldron-corner…/${tx('elixir', 'pie')}</span><span class="shbtn">${tx('⤴ Share', '⤴ שיתוף')}<span class="tap" data-mark="share"></span></span></div>
    <div class="share sheetup" data-mark="share"><div class="sh">${tx('Share', 'שיתוף')}</div><div class="row"><div class="si mkn"><img src="${ICON}" alt=""><span>${tx('Save to My Kitchen Notes', 'My Kitchen Notes')}</span><span class="tap" data-mark="mkn"></span></div><div class="si"><i></i><span>…</span></div><div class="si"><i></i><span>…</span></div></div></div>
    <img class="shot full swapin" data-mark="mkn" data-off=".7" src="${shot('s5-view')}" alt=""></div>
`;
S.s6 = `<svg class="art" viewBox="0 0 1000 870" aria-hidden="true">${lab()}
  <g transform="translate(320 470)"><rect x="-180" y="-150" width="360" height="230" rx="12" fill="#2a2f36"/><rect x="-166" y="-136" width="332" height="200" rx="4" fill="#e9eef3"/>
    <rect x="-36" y="80" width="72" height="44" fill="#4a5059"/><rect x="-90" y="122" width="180" height="14" rx="6" fill="#4a5059"/>
    <g class="pop" data-mark="computer"><path d="M-40 -90 h56 l24 24 v86 h-80 Z" fill="#fff" stroke="#9aa3ad" stroke-width="3"/><path d="M16 -90 v24 h24" fill="#e6ebef" stroke="#9aa3ad" stroke-width="3"/><rect x="-30" y="-20" width="58" height="22" rx="4" fill="#c1440e"/><text x="-1" y="-4" text-anchor="middle" font-family="'DM Sans', system-ui, sans-serif" font-weight="700" font-size="14" fill="#fff">PDF</text>
      <text x="0" y="46" text-anchor="middle" font-family="${SANS}" font-size="15" fill="#3b4250">${tx('ancient-scroll.pdf', 'מגילה-עתיקה.pdf')}</text></g></g>
  <g transform="translate(110 690)"><g class="roll" data-mark="scroll" data-off="-.3"><rect x="0" y="-30" width="420" height="60" fill="#f1dfb2"/><path d="M20 -12 h200 M20 2 h260 M20 16 h180" stroke="#8a6a4a" stroke-width="3" opacity=".7"/><rect x="410" y="-36" width="18" height="72" rx="9" fill="#d9bf86"/></g><rect x="-10" y="-36" width="18" height="72" rx="9" fill="#d9bf86"/></g>
  ${cat({ x: 0, y: 735, s: .8, pose: 'walk', cls: 'chase', mark: 'scroll', off: '.2' })}
  ${witch({ x: 600, y: 735, s: .9, pose: 'idle' })}</svg>
  ${screens([{ n: 's6-grid' }, { tap: 'files', mark: 'computer', off: '.2' }, { n: 's6-files', mark: 'computer', off: '.5' }, { tap: 'fromFile', mark: 'file' }, { n: 's6-view', mark: 'file', off: '.85' }])}
`;
S.s7 = `<svg class="art" viewBox="0 0 1000 870" aria-hidden="true">${lab()}
  <g transform="translate(330 600)"><ellipse cx="0" cy="0" rx="150" ry="26" fill="#6b4a33"/><rect x="-14" y="10" width="28" height="126" fill="#4e3524"/><rect x="-70" y="128" width="140" height="10" rx="5" fill="#4e3524"/>
    <path d="M-90 -36 h40 l-5 30 h-30 Z" fill="#f3e6c4" stroke="#c8b48a" stroke-width="2"/><path class="wisp" d="M-72 -44 C-84 -64 -60 -76 -72 -98" stroke="#d9c6ff" stroke-width="6" fill="none" opacity=".5"/></g>
  ${cat({ x: 360, y: 588, s: .62, notes: true })}
  ${witch({ x: 140, y: 735, s: .92, pose: 'cup', robe: '#2e4f5a', robe2: '#22414b', band: '#3f8f5a', flip: true, cls: 'lean', mark: 'whisper' })}
  <g class="pop" data-mark="whisper" data-off=".2"><path d="M220 290 h120 a20 20 0 0 1 20 20 v40 a20 20 0 0 1 -20 20 h-80 l-24 22 l4 -22 h-20 a20 20 0 0 1 -20 -20 v-40 a20 20 0 0 1 20 -20 Z" fill="#fbf6ee"/><text x="280" y="340" text-anchor="middle" font-family="${HAND}" font-weight="${HE ? 400 : 700}" font-size="${HE ? 34 : 30}" fill="#4b2e6e">${tx('psst…', 'פססט…')}</text></g>
  ${witch({ x: 560, y: 735, s: .95, pose: 'write' })}</svg>
  ${screens([{ n: 's7-menu' }, { tap: 'manual', mark: 'hand', off: '-.75' }, { n: 's7-form0', mark: 'hand', off: '-.45' }, { n: 's7-form1', mark: 'hand', off: '.05' }, { n: 's7-form2', mark: 'hand', off: '.6' },
    { n: 's7-form3', mark: 'hand', off: '.95' }, { n: 's7-form4', mark: 'hand', off: '1.3' }, { tap: 'save', mark: 'never', off: '-.2' }, { n: 's7-view', mark: 'never', off: '.3' }])}`;
S.s8 = `<svg class="art" viewBox="0 0 1000 870" aria-hidden="true">${lab('out', 'not', '.25')}${kitchen('swapin', 'not')}
  ${cauldron(360, 600, 1, 'out', 'not')}${pot(360, 610, 1, 'swapin', 'not')}
  ${witch({ x: 640, y: 735, s: 1, pose: 'stir', hat: 'swap', hatMark: 'hats' })}
  ${bowl(230, 420, .9, 'pop', 'soup', '.1')}
  ${smoke(560, 420, 'not', '-.05')}</svg>
  <div class="pill in" data-mark="soup" data-off=".5" style="left:11%;top:58%">${tx('French onion soup', 'מרק בצל צרפתי')}</div>
  <div class="chips">${['📷', '🔗', '✍️', '🧩', '🎬', '📤', '📁', '✏️'].map((e, i) => `<span class="chip2 pop" data-mark="same" data-off="${(i * .14).toFixed(2)}">${e}</span>`).join('')}</div>`;
S.s9 = `<svg class="art" viewBox="0 0 1000 870" aria-hidden="true">${kitchen()}${pot(880, 610, .6, '')}</svg>
  <div class="mon in" style="--d:.2s"><div class="scr real"><img src="${shot('s9-pc')}" alt="">${ring('soupPc', 'computer')}</div><div class="stand"></div></div>
  <div class="app real dev in" style="--d:.5s"><div class="shots"><img class="shot" src="${shot('s9-phone')}" alt="">${ring('soupPhone', 'phone')}</div></div>
`;
S.s10 = `<svg class="art" viewBox="0 0 1000 870" aria-hidden="true">${kitchen()}${bowl(730, 600, 1.1, '')}
  <g class="bloop" data-mark="probably" data-off=".55"><circle cx="730" cy="590" r="14" fill="#f2d48a" stroke="#b9732e" stroke-width="3"/></g>
  ${cat({ x: 400, y: 820, s: 1.25, pose: 'walk', cls: 'walkin' })}
  ${cat({ x: 400, y: 820, s: 1.35, pose: 'front', cls: 'turn', wink: 'probably' })}
  <g class="pop" data-mark="probably" data-off=".2">${star(454, 642, 15, '#ffe27a')}${star(482, 612, 9, '#fff3b0')}${star(430, 616, 8, '#fff3b0')}</g></svg>`;
S.s11 = `<img class="logo pop" src="${ICON}" alt="">
  <p class="name in" style="--d:.2s">My Kitchen Notes</p>
  <p class="tag in" style="--d:.6s">${tx('All your recipes. One place. For good.', 'כל המתכונים שלכם. במקום אחד. לתמיד.')}</p>
  <span class="url pop" style="--d:1.3s">mykitchennotes.community</span>
  <span class="small in" style="--d:1.9s">${tx('By invitation only. For now', 'בהזמנה בלבד. בינתיים')}</span>
  <svg class="endcat" viewBox="-80 -210 170 220" aria-hidden="true">${cat({ x: 0, y: 0, s: 1, pose: 'front' })}</svg>`;

// the sound effects: [seconds into the scene, name] or [[a word's mark, seconds after it], name]
const SFX = {
  s1: [[0.1, 'chime'], [0.9, 'bubble'], [1.6, 'bubble'], [['brew', 0.2], 'bubble'], [['problem', 0.1], 'burp']],
  s2: [[0.25, 'thud'], [['book', 0.55], 'sneeze'], [['photo', 0], 'shutter'], [['scan', 0], 'pop'], [['scan', 1.3], 'ding']],
  s3: [[['import', 0], 'pop'], [['paste', 0], 'pop'], [['save', 0], 'pop'], [['save', 0.5], 'ding']],
  s4: [[0.5, 'tick'], [['link', 0], 'whoosh'], [['link', 0.3], 'pop'], [['link', 1.6], 'ding']],
  s5: [[0.3, 'tick'], [['share', 0], 'whoosh'], [['mkn', 0], 'pop'], [['mkn', 0.7], 'ding']],
  s6: [[['scroll', -0.3], 'whoosh'], [['computer', 0], 'pop'], [['file', 0], 'pop'], [['file', 1.4], 'ding']],
  s7: [[['whisper', 0.2], 'tick'], [['hand', 0.2], 'tick'], [['hand', 0.6], 'tick'], [['hand', 0.9], 'tick'], [['hand', 1.2], 'tick'], [['never', 0.3], 'ding']],
  s8: [[['not', -0.05], 'poof'], [['soup', 0.1], 'pop'], [['hats', 0], 'whoosh'], [['hats', 0.4], 'pop'], [['same', 0], 'tick'], [['same', 0.28], 'tick'], [['same', 0.56], 'tick'], [['same', 0.84], 'tick'], [['same', 1.0], 'ding']],
  s9: [[['computer', 0], 'pop'], [['phone', 0], 'pop'], [['computer', 0.5], 'ding']],
  s10: [[0.2, 'pad'], [['probably', 0.2], 'sparkle'], [['probably', 0.55], 'bubble']],
  s11: [[0.1, 'chime'], [1.3, 'pop']]
};
const MARKS_HE = { s1: { brew: 'לרקוח', problem: 'בעיה קטנה' }, s2: { book: 'ספר הלחשים', photo: 'ומצלמת', scan: 'סריקת מתכון' },
  s3: { import: 'ייבאי', paste: 'הדביקי', save: 'הקליקי' }, s4: { link: 'גם הקישור' }, s5: { share: 'לחצי על שיתוף', mkn: 'My Kitchen Notes' },
  s6: { scroll: 'מגילה עתיקה', computer: 'במחשב', file: 'מקובץ' }, s7: { whisper: 'לוחשת', hand: 'מלאי', never: 'לעולם לא' },
  s8: { not: 'לא באמת', soup: 'מרק בצל', hats: 'החליפי כובע', same: 'בדיוק אותו' }, s9: { tidy: 'מסודר', phone: 'בטלפון', computer: 'ובמחשב' },
  s10: { probably: 'כנראה' }, s11: {} };
const MARKS = HE ? MARKS_HE : ({ s1: { brew: 'brew', problem: 'Small problem' }, s2: { book: 'spellbook', photo: 'take a photo', scan: 'Scan recipe' },
  s3: { import: 'Import it', paste: 'paste its text', save: 'click Save' }, s4: { link: 'Its link' }, s5: { share: 'Tap Share', mkn: 'My Kitchen Notes' },
  s6: { scroll: 'ancient scroll', computer: 'your computer', file: 'From File' }, s7: { whisper: 'whispers', hand: 'fill it in', never: 'never know' },
  s8: { not: 'not really', soup: 'French onion soup', hats: 'Change hats', same: 'exactly the same' }, s9: { tidy: 'tidy', phone: 'your phone', computer: 'your computer' },
  s10: { probably: 'Probably' }, s11: {} });

// the narration: each scene's sound, when each sentence starts, and when the words the pictures wait for are said
const VDIR = HE ? '/voice-he' : '/voice', NARRATOR = HE ? 'Danit' : 'Bella';
const NARR = JSON.parse(fs.readFileSync(W + '/narr26.json', 'utf8'));   // 26 Dec 2026: the lines as in the last sketch; scene 3 with "שמור מתכון"

let page = fs.readFileSync(W + '/wtemplate.html', 'utf8');
page = page.replace('<div class="cap" id="cap" aria-live="polite">Let’s say you’re a witch.</div>', () => '<div class="cap" id="cap" aria-live="polite"></div>');   // the first frame: the logo alone
if (HE) {
  const pairs = [['<title>Witch Clip Sketch</title>', '<title>Witch Clip Hebrew</title>'],
    ['family=Caveat:wght@500;700&', 'family=Caveat:wght@500;700&family=Frank+Ruhl+Libre:wght@500;700&family=Heebo:wght@400;500;700&family=Gveret+Levin&'],
    ['<div class="stage" id="stage">', '<div class="stage" id="stage" dir="rtl" lang="he">'],
    // Danit's pace: scene 6's recipe and the cat's wink after "כנראה" need a little longer
    ['var HOLD = { s4: 0.6, s5: 0.4, s6: 0.6, s7: 0.4, s10: 0.9 };', 'var HOLD = { s4: 0.6, s5: 0.4, s6: 1.0, s7: 0.4, s10: 1.2 };'],
    ['<h1>“Every witch needs a good recipe” — the sketch</h1>', '<h1>“Every witch needs a good recipe” in Hebrew — the sketch</h1>'],
    ['</style>', `/* Hebrew: right to left, Hebrew faces; the app's name and its address stay left to right */
.stage[lang="he"] { --display: 'Frank Ruhl Libre', 'Playfair Display', Georgia, serif; --body: 'Heebo', 'DM Sans', system-ui, sans-serif }
.stage[lang="he"] #s11 .name { font-family: 'Playfair Display', Georgia, serif; direction: ltr }
.stage[lang="he"] .url { direction: ltr }
.stage[lang="he"] .cap { font-size: 3.6cqw }
</style>`]];
  for (const [a, b] of pairs) { if (!page.includes(a)) throw new Error('not in the template: ' + a); page = page.split(a).join(b); }
  page = page.split('Bella').join(NARRATOR);   // Tony: "Let's go with Danit."
}
for (const k in S) { if (!page.includes('{{' + k + '}}')) throw new Error('no place for ' + k); page = page.split('{{' + k + '}}').join(S[k]); }
page = page.replace('/*NARR*/{}', () => JSON.stringify(NARR)).replace('/*SFX*/{}', () => JSON.stringify(SFX));
if (/\{\{\w+\}\}/.test(page)) throw new Error('a placeholder is left: ' + page.match(/\{\{\w+\}\}/)[0]);
fs.writeFileSync(W + (HE ? '/witch-clip-hebrew.html' : '/witch-clip-sketch.html'), page);
console.log('built', Math.round(page.length / 1024) + ' KB', 'narration', Object.values(NARR).reduce((a, n) => a + n.dur, 0).toFixed(1) + ' s');
