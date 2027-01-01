// ─── 🐄 THE BUTCHER'S COW, 🏺 SLOW PROJECTS (v41.67) ──────────────────────────
// Tony, 30 Dec 2026: "I like #2 and 3. Please make them happen". Fetched by loadKitchenTools (index.html) the first time either is
// opened, and kept for offline (sw.js). It uses the app's own functions (waSay, mealWindow, closeM…). Its words are in I18N_EXTRA there.
(function () {
  'use strict';
  // v41.75 — in Hebrew and Arabic "50 °C" came out as "C° 50": the number and its unit are kept in one piece, left to right
  var say = function () { var t = escH(waSay.apply(null, arguments)); return document.documentElement.dir === 'rtl' ? t.replace(/\d+ \u00b0[CF]/g, '\u2066$&\u2069') : t; };
  function el(id) { return document.getElementById(id); }
  // The window's name takes the focus: on the search box a phone's keyboard would cover the cow (after dialogOpened has noted where to go back)
  function atTitle(ov) { setTimeout(function () { var t = ov.querySelector('.ask-title'); if (t && document.contains(ov) && !ov.contains(document.activeElement)) { t.setAttribute('tabindex', '-1'); focusQuietly(t); } }, 0); return ov; }
  function css(id, text) { if (el(id)) return; var s = document.createElement('style'); s.id = id; s.textContent = text; document.head.appendChild(s); }

  // ═══ 🐄 THE BUTCHER'S COW ══════════════════════════════════════════════════
  // A cow from the side, drawn in pen on the calculator's squared paper, cut by dashed lines the way a butcher's chart is; the colour of
  // a cut says how to cook it. Tapped: its number in Israel, its closest names in nine countries, a line on cooking it, the kitchen's own
  // recipes with it, and the shopping list. A name written in the box finds the cut in any of those languages.
  // WHERE THE FACTS COME FROM (30 Dec 2026): the numbers 1–19 and their names, Hebrew Wikipedia "בשר בקר", the Israeli beef council's chart
  // and four butchers' guides, which agree on them (14 is the knuckle, 15 the silverside, 16 the topside, 19 the eye of round; the English
  // names differ between guides, so these are the anatomical ones). The rest: Wikipedia "Cut of beef", the UNECE names, butchers' charts of
  // each country. No two countries cut alike: "the closest names", and the window says so.
  var LANDS = ['il', 'us', 'uk', 'ar', 'es', 'br', 'fr', 'de', 'it'];
  var LAND = { il: 'Israel', us: 'United States', uk: 'Britain', ar: 'Argentina', es: 'Spain', br: 'Brazil', fr: 'France', de: 'Germany', it: 'Italy' };
  var LANDLANG = { il: 'he', us: 'en', uk: 'en', ar: 'es', es: 'es', br: 'pt', fr: 'fr', de: 'de', it: 'it' };
  // how: g grill or pan, r oven, s slow, k smoke, m mince, d drying; the first one gives the colour
  var HOW = { g: ['\u{1F525}', 'Grill or pan'], r: ['\u2668\uFE0F', 'Oven roast'], s: ['\u{1F372}', 'Slow cooking'], k: ['\u{1F4A8}', 'Smoking'], m: ['\u{1F354}', 'Mince'], d: ['\u{1F32C}\uFE0F', 'Drying'] };
  var CUT = {
    1: { how: 'gr', say: 'Well marbled and tender. Grill or fry it hot and fast, or roast it whole.', n: ['אנטריקוט, ורד הצלע, סטייק עין', 'rib eye, prime rib', 'rib eye, fore rib', 'ojo de bife, bife ancho', 'lomo alto, entrecot', 'bife ancho, filé de costela', 'entrecôte, côte de bœuf', 'Hohe Rippe, Entrecôte', 'costata, entrecôte'] },
    2: { how: 'sm', say: 'Full of flavour, with fat and sinew between the muscles. Stew it slowly, or mince it for burgers.', n: ['צלעות, ריפען, אונטריב', 'chuck roll, chuck eye', 'chuck', 'aguja, roast beef', 'aguja', 'acém', 'basses côtes', 'Fehlrippe, Zungenstück', 'reale'] },
    3: { how: 'sk', say: 'It needs hours: braise it, smoke it, or pickle it into corned beef. Slice it across the grain.', n: ['בריסקט, חזה', 'brisket', 'brisket', 'pecho', 'pecho', 'peito', 'poitrine', 'Rinderbrust', 'punta di petto'] },
    4: { how: 's', say: 'Lean, with little sinew. A pot roast that slices neatly.', n: ['כתף מרכזי', 'shoulder clod', 'shoulder, leg of mutton cut', 'paleta', 'espaldilla', 'paleta', 'macreuse', 'Dicker Bug', 'fesa di spalla'] },
    5: { how: 'sg', say: 'A sinew runs through its middle and melts in long cooking. With the sinew taken out, it gives flat iron steaks for the grill.', n: ['צלי כתף, כתף, פלאט איירון', 'top blade, flat iron', 'feather blade', 'marucha', '', 'raquete', 'paleron', 'Schaufelstück', 'cappello del prete'] },
    6: { how: 's', say: 'It looks like a tenderloin, but it is firm. Braise it whole, or cut it into cubes for a stew.', n: ['פילה מדומה', 'chuck tender, mock tender', 'chuck tender', 'chingolo', 'pez', 'peixinho', 'jumeau', 'falsches Filet, Schulterfilet', 'fusello, girello di spalla'] },
    7: { how: 'sm', say: 'A fatty sheet that lies over the ribs. Cook it slowly, or mince it.', n: ['מכסה הצלע', 'rib cap', 'rib cap', 'tapa de asado', '', 'capa de filé', 'dessus de côtes', 'Rippendeckel', 'copertina'] },
    8: { how: 's', say: 'Full of sinew, which turns into gelatine. For soups, stews and dishes that cook all night.', n: ['שריר הזרוע, שריר קדמי', 'fore shank', 'shin', 'brazuelo, osobuco', 'morcillo delantero', 'músculo dianteiro', 'jarret avant', 'Vorderhesse', 'geretto anteriore'] },
    9: { how: 'sgk', say: 'Meat and fat on the bone. Braise them slowly, or have them cut thin across the bones for the grill.', n: ['שפונדרה, אסאדו, קשתית', 'short ribs', 'short ribs, Jacob\u2019s ladder', 'asado de tira', 'costillar', 'costela', 'plat de côtes', 'Querrippe', 'biancostato'] },
    10: { how: 'sm', say: 'Inexpensive and full of flavour. For stock, stew and mince.', n: ['צוואר', 'neck', 'neck', 'cogote', 'pescuezo', 'pescoço', 'collier', 'Rinderhals', 'collo'] },
    11: { how: 'gr', say: 'Tender, with a strip of fat along one side. For steaks and for roast beef.', n: ['סינטה', 'strip loin, New York strip', 'sirloin', 'bife de chorizo, bife angosto', 'lomo bajo', 'contrafilé', 'faux-filet, contre-filet', 'Roastbeef', 'controfiletto'] },
    12: { how: 'gr', say: 'The most tender of all, and very lean. Sear it quickly and keep it pink: it dries out fast.', n: ['פילה', 'tenderloin, filet mignon', 'fillet', 'lomo', 'solomillo', 'filé mignon', 'filet', 'Filet, Lende', 'filetto'] },
    13: { how: 'gr', say: 'Lean and tasty. For steaks, skewers and roast beef, sliced thin across the grain.', n: ['שייטל', 'top sirloin', 'rump', 'cuadril', 'cadera', 'alcatra', 'rumsteck', 'Hüfte', 'scamone'] },
    14: { how: 's', say: 'Round and lean. For pot roast and stew, or sliced thin for schnitzel.', n: ['אווזית', 'knuckle, sirloin tip', 'thick flank, top rump', 'bola de lomo', 'babilla', 'patinho', 'tranche grasse', 'Kugel, Nuss', 'noce'] },
    15: { how: 'sd', say: 'Lean and coarse. For a long pot roast, for pickling, and for drying: biltong and jerky.', n: ['ירכה, צ\u05f3אך', 'bottom round, outside round', 'silverside', 'cuadrada', 'contra', 'coxão duro', 'gîte à la noix', 'Unterschale', 'sottofesa, controfesa'] },
    16: { how: 'rd', say: 'Lean and even. For schnitzel, thin slices and roast beef, and for jerky.', n: ['כף', 'top round, inside round', 'topside', 'nalga', 'tapa', 'coxão mole', 'tende de tranche', 'Oberschale', 'fesa'] },
    17: { how: 'gs', say: 'Long fibres and a lot of flavour. Grill it hot, let it rest, and slice it thin across the grain. A whole vacío cooks slowly over low coals.', n: ['פלדה, כסלים, ואסיו', 'flank steak, flap', 'flank, bavette', 'vacío', 'falda', 'fraldinha', 'bavette, flanchet', 'Dünnung, Flanke', 'bavetta, pancia'] },
    18: { how: 's', say: 'The meatier of the two shanks. Sliced across the bone, it is osso buco.', n: ['שריר אחורי, פולי', 'hind shank', 'shin, leg', 'garrón, osobuco', 'morcillo, jarrete', 'músculo traseiro', 'jarret arrière', 'Hinterhesse', 'geretto posteriore, ossobuco'] },
    19: { how: 'rd', say: 'Lean, and shaped like a salami. Roast it pink and slice it paper thin, pickle it, or dry it.', n: ['וייסבראטן, ראש ירכה', 'eye of round', 'salmon cut, eye of silverside', 'peceto', 'redondo', 'lagarto', 'rond de gîte', 'Semerrolle, Schwanzrolle', 'magatello, girello'] },
    picanha: { how: 'gr', say: 'The cap of the rump, under a thick layer of fat. Grill it fat side first, and slice it across the grain.', n: ['פיקניה, שפיץ צ\u05f3אך', 'sirloin cap, coulotte', 'rump cap', 'tapa de cuadril', 'tapilla', 'picanha', '', 'Tafelspitz', 'codone'] },
    skirt: { how: 'g', say: 'Thin, loose and very beefy. A very hot grill, two minutes a side, then slice it across the grain.', n: ['אנטרניה', 'skirt steak', 'skirt', 'entraña', 'entraña', 'entranha', 'hampe', 'Kronfleisch', 'diaframma'] },
    hanger: { how: 'g', say: 'The one butchers used to keep for themselves: there is only one in each cow. Grill it hot and fast.', n: ['נתח קצבים', 'hanger steak', 'onglet, hanger', 'entraña gruesa', 'solomillo de pulmón', '', 'onglet', 'Nierenzapfen, Onglet', 'lombatello'] },
    cheek: { how: 's', say: 'A muscle that works all day. Three hours or more in wine or stock, and it melts.', n: ['לחי בקר', 'beef cheek', 'ox cheek', 'carrillera', 'carrillera', 'bochecha', 'joue de bœuf', 'Ochsenbacke', 'guancia'] },
    tail: { how: 's', say: 'Bones, meat and gelatine. Cook it slowly a day ahead, and lift off the fat when it is cold.', n: ['זנב שור', 'oxtail', 'oxtail', 'rabo, cola de vaca', 'rabo de toro', 'rabada', 'queue de bœuf', 'Ochsenschwanz', 'coda'] }
  };
  // ── the drawing ── points and the curves between them; each line of the chart is one curve, shared by the cuts on its two sides
  var INK = '#2f2a26';
  var BODY = 'M148 116C172 98 206 90 244 94C312 102 402 100 468 95C512 90 548 95 566 119C582 142 585 182 577 216C572 240 562 254 560 276C558 292 566 306 565 322C564 344 560 366 560 390L526 390C527 362 526 340 521 320C516 302 506 286 492 274C480 264 470 262 458 267C430 285 380 297 330 297C296 297 268 293 249 287C247 306 250 322 248 342C246 360 245 374 245 390L211 390C212 366 213 346 208 326C205 312 203 302 200 293C182 284 166 264 156 243C143 221 134 200 133 182Z';
  var P = { a: [198, 78], b: [188, 130], c: [158, 197], d: [106, 216], e: [290, 78], f: [286, 143], g: [374, 78], h: [372, 141], i: [468, 78], J: [470, 121], j: [471, 136], k: [232, 148], l: [198, 199], m: [258, 214], n: [279, 186], s: [372, 159], o: [373, 178], O: [374, 204], p: [375, 240], q: [228, 261], t: [110, 232], w: [297, 248], x: [292, 316], u: [391, 264], U: [392, 316], y: [180, 294], z: [266, 286], r: [482, 158], B: [510, 170], D: [541, 168], H: [606, 146], A: [606, 122], G: [470, 256], F: [488, 300], E: [499, 269], K: [530, 266], I: [606, 272], L: [606, 404], M: [180, 404], N: [606, 70], Q: [90, 316], R: [266, 404], T: [486, 404], V: [80, 78], W: [266, 316], X: [470, 316] };
  var ED = { ab: [192, 96, 192, 112], bc: [184, 156, 174, 180], cd: [140, 206, 124, 212], bk: [202, 142, 216, 146], kf: [250, 150, 268, 148], ef: [290, 100, 288, 122], gh: [375, 100, 374, 120], iJ: [469, 92, 469, 104], Jj: [470, 122, 470, 130], fh: [314, 146, 344, 146], hj: [404, 142, 440, 140], kl: [230, 168, 214, 188], cl: [170, 202, 184, 202], lm: [214, 208, 236, 214], fn: [287, 156, 284, 172], nm: [276, 198, 268, 206], no: [310, 188, 344, 186], hs: [372, 146, 372, 152], so: [372, 164, 372, 172], oO: [373, 186, 374, 196], Op: [374, 216, 374, 228], mq: [254, 234, 244, 248], tq: [146, 246, 190, 256], qw: [250, 250, 274, 250], wp: [324, 249, 352, 247], wx: [294, 270, 292, 292], pu: [378, 250, 384, 258], Ou: [404, 204, 414, 232], uU: [392, 280, 392, 298], yz: [206, 286, 236, 284], sr: [410, 168, 452, 166], jr: [474, 146, 478, 152], JA: [508, 132, 566, 132], rB: [492, 164, 500, 168], BD: [521, 171, 531, 170], DH: [564, 164, 588, 156], rG: [464, 190, 460, 228], GF: [474, 272, 480, 286], BE: [508, 204, 506, 238], DK: [540, 200, 538, 234], EF: [496, 280, 492, 290], EK: [508, 274, 520, 270], KI: [552, 272, 580, 276] };
  var RING = { 10: 'abcdVa', 2: 'aefkba', 1: 'eghfe', 11: 'giJjhg', 12: 'hjrsh', 6: 'bklcb', 5: 'kfnmlk', 4: 'clmqtdc', 7: 'fhsonf', 9: 'nmqwpOon', 3: 'tqwxWzyQt', 8: 'yzRMy', skirt: 'wpuUxw', hanger: 'OupO', 17: 'soOuUXGrs', picanha: 'iNAJi', 13: 'JAHDBrjJ', 14: 'rBEFGr', 16: 'BDKEB', 15: 'DHIKD', 18: 'FEKILTF' };
  var SPOT = { 10: [161, 152], 2: [240, 121], 1: [331, 121], 11: [421, 117], 12: [424, 153], 6: [196, 173], 5: [244, 182], 4: [204, 231], 7: [326, 165], 9: [318, 217], 3: [208, 276], 8: [227, 340], skirt: [342, 273], hanger: [388, 233], 17: [432, 217], picanha: [512, 110], 13: [530, 150], 14: [484, 223], 16: [519, 222], 15: [561, 186], 19: [553, 230], 18: [543, 324], cheek: [66, 129], tail: [598, 176] };
  var EYE = 'M546 206C556 198 574 202 590 214L586 236C576 250 564 254 554 252C543 246 539 222 546 206Z';
  function curve(id) { var c = ED[id], q = P[id.charAt(1)]; if (c) return 'C' + c.join(' ') + ' ' + q.join(' '); c = ED[id.charAt(1) + id.charAt(0)]; return c ? 'C' + [c[2], c[3], c[0], c[1]].join(' ') + ' ' + q.join(' ') : 'L' + q.join(' '); }
  function ring(k) { var w = RING[k], d = 'M' + P[w.charAt(0)].join(' '); for (var i = 0; i < w.length - 1; i++) d += curve(w.substr(i, 2)); return d + 'Z'; }
  function cowSvg() {
    var part = function (k, d) { return '<path class="cw-part cw-' + CUT[k].how.charAt(0) + '" data-cut="' + k + '" d="' + d + '"/>'; };
    var line = 'fill="none" stroke="' + INK + '" stroke-width="2" stroke-dasharray="6 5" stroke-linecap="round"', ln = ' stroke="' + INK + '" stroke-linejoin="round" stroke-width="';
    var s = '<svg class="cw-svg" viewBox="0 16 626 390" role="img" aria-label="' + escA(waSay('A cow from the side, divided into the butcher\u2019s cuts. Every cut is also in the list below it.')) + '"><defs><clipPath id="cwBody"><path d="' + BODY + '"/></clipPath></defs>'
      + '<path d="M262 280C264 310 260 340 260 386L288 386C290 350 294 320 292 284ZM470 262C482 290 488 320 484 386L512 386C514 350 516 310 512 270Z" fill="#cbbfae"' + ln + '2.4"/><path d="M260 376h28v14h-29zM484 376h28v14h-29z" fill="#4a403a"' + ln + '2.4"/><g clip-path="url(#cwBody)">';
    Object.keys(RING).forEach(function (k) { s += part(k, ring(k)); });
    s += part('19', EYE) + '<path class="cw-line" d="' + Object.keys(ED).map(function (id) { return 'M' + P[id.charAt(0)].join(' ') + curve(id); }).join('') + EYE + '" ' + line + '/>'
      + '<path class="cw-line" d="M120 200C150 270 200 292 260 284C330 300 430 284 470 258C500 262 540 300 540 392L620 392L620 150L590 130C596 200 570 250 540 262C500 250 470 240 440 254C380 276 300 276 240 264C200 256 160 226 140 176Z" fill="' + INK + '" opacity=".07"/>'
      + '<path class="cw-line" d="M190 376h70v20h-70zM500 376h80v20h-80z" fill="#4a403a"/></g><path class="cw-line" d="' + BODY + '" fill="none"' + ln + '3.6"/>'
      + '<g class="cw-tail">' + part('tail', 'M562 112C590 108 608 130 608 166C608 194 606 212 610 232L594 235C588 212 590 192 589 168C588 146 582 134 567 132Z') + '<path class="cw-line" d="M562 112C590 108 608 130 608 166C608 194 606 212 610 232L594 235C588 212 590 192 589 168C588 146 582 134 567 132Z" fill="none"' + ln + '2.8"/><path class="cw-line" d="M593 233C584 250 587 272 598 286C614 276 620 250 611 231Z" fill="#7a5a43"' + ln + '2.6"/></g>'
      + '<g transform="translate(98 188) scale(1.16) translate(-98 -184)"><g class="cw-line"><path d="M58 92C40 80 24 82 16 94C24 110 42 114 60 106ZM138 92C156 80 172 82 180 94C172 110 154 114 136 106Z" fill="#fbf4e6"' + ln + '2.8"/><path d="M52 96C42 90 32 90 26 95C32 102 44 104 54 101ZM144 96C154 90 164 90 170 95C164 102 152 104 142 101Z" fill="#f2b8ad"/>'
      + '<path d="M66 78C54 70 50 54 58 42C62 54 72 62 82 66ZM130 78C142 70 146 54 138 42C134 54 124 62 114 66Z" fill="#f3e6c4"' + ln + '2.6"/><path d="M58 100C58 74 76 62 98 62C120 62 138 74 138 100C138 122 134 138 131 154C128 176 116 188 98 188C80 188 68 176 65 154C62 138 58 122 58 100Z" fill="#fbf4e6"/><path d="M106 63C124 64 137 78 138 98C138 112 134 124 126 128C112 126 104 110 104 94C104 82 105 72 106 63Z" fill="#7a5a43"/></g>'
      + part('cheek', 'M59 112C68 116 84 122 86 132C87 142 74 148 65 154C62 138 59 124 59 112Z')
      + '<g class="cw-line"><path d="M59 112C68 116 84 122 86 132C87 142 74 148 65 154" ' + line + '/><path d="M58 100C58 74 76 62 98 62C120 62 138 74 138 100C138 122 134 138 131 154C128 176 116 188 98 188C80 188 68 176 65 154C62 138 58 122 58 100Z" fill="none"' + ln + '3"/><path d="M84 64C80 50 90 42 98 50C104 40 116 46 112 62C104 72 92 72 84 64Z" fill="#7a5a43"' + ln + '2.4"/>'
      + '<ellipse cx="98" cy="166" rx="34" ry="21" fill="#f2b8ad"' + ln + '2.6"/><ellipse cx="86" cy="161" rx="4.4" ry="5.6" fill="#8d4a42"/><ellipse cx="110" cy="161" rx="4.4" ry="5.6" fill="#8d4a42"/><path d="M84 175C92 182 104 182 112 175" fill="none"' + ln + '2.4" stroke-linecap="round"/>'
      + '<g class="cw-eyes"><ellipse cx="82" cy="102" rx="9" ry="11" fill="#fff"' + ln + '2.1"/><ellipse cx="116" cy="102" rx="9" ry="11" fill="#fff"' + ln + '2.1"/><g id="cwPup"><circle cx="82" cy="103" r="5" fill="' + INK + '"/><circle cx="116" cy="103" r="5" fill="' + INK + '"/><circle cx="84" cy="100.5" r="1.8" fill="#fff"/><circle cx="118" cy="100.5" r="1.8" fill="#fff"/></g></g><path d="M72 93l-5-4M76 90l-3-5M126 93l5-4M122 90l3-5" fill="none"' + ln + '2" stroke-linecap="round"/>'
      + '<path d="M126 178C138 184 146 184 154 176" fill="none" stroke="#6c9a3b" stroke-width="2.8" stroke-linecap="round"/><path d="M152 178c2-10 10-14 17-11c-3 9-9 13-17 11" fill="#8fbf4d"' + ln + '1.5"/></g></g>';
    COW_CUTS.forEach(function (c) { var p = SPOT[c[0]]; s += '<text class="cw-no" data-no="' + c[0] + '" x="' + p[0] + '" y="' + (p[1] + 8) + '"' + (/^(picanha|tail|19)$/.test(c[0]) ? ' style="font-size:26px"' : '') + '>' + c[1] + '</text>'; });
    return s + '<path class="cw-line" d="M20 396C120 388 220 400 330 394C440 388 540 400 622 393M52 394l-5-14M58 394l1-17M64 394l7-13M344 394l-5-13M350 394l1-16M356 394l7-12M590 394l-4-13M596 394l2-16M602 394l7-12" fill="none" stroke="#8fae5d" stroke-width="2.8" stroke-linecap="round"/></svg>';
  }
  var CSS = '#cowOverlay{padding:0}'
    + '#cowOverlay>.cw-card{width:100%;max-width:none;height:100%;max-height:100%!important;margin:0;border-radius:0;box-shadow:none;box-sizing:border-box;overflow-y:auto;overflow-x:hidden;color-scheme:light;color:#2f2a26;padding:0 max(14px,var(--right-safe,0px)) calc(24px + var(--bottom-safe,0px)) max(14px,var(--left-safe,0px));background-color:#fffdf6;background-image:linear-gradient(rgba(120,170,210,.28) 1px,transparent 1px),linear-gradient(90deg,rgba(120,170,210,.28) 1px,transparent 1px);background-size:20px 20px;font-family:"Patrick Hand","Varela Round","Playpen Sans Arabic",system-ui,sans-serif;text-align:start}'
    + '#cowOverlay .pl-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:8px;background:#fffdf6;border-bottom:2px solid #2f2a26;margin:0 -14px 10px;padding:max(10px,var(--top-safe,0px)) 14px 8px}'
    + '#cowOverlay .ask-title{font-family:Caveat,"Playpen Sans Hebrew","Playpen Sans Arabic",system-ui,sans-serif;font-size:30px;font-weight:700;line-height:1.1;color:#8a2e0a;margin:0}'
    + '#cowOverlay .ask-title:focus{outline:none}#cowOverlay .modal-close{background:#fff;color:#2f2a26;border:1.5px solid #2f2a26}'
    + '.cw-in{max-width:1180px;margin:0 auto}.cw-left{min-width:0}'
    + '.cw-find{display:flex;gap:8px;align-items:center;max-width:560px;margin:0 auto 6px}.cw-find input{flex:1;min-width:0;min-height:46px;box-sizing:border-box;border:2px solid #2f2a26;border-radius:14px 11px 15px 12px;background:#fff;color:#2f2a26;font:inherit;font-size:18px;padding:6px 14px}.cw-find input::placeholder{color:#6b5f55;opacity:1}'
    + '.cw-svg{display:block;width:100%;max-width:760px;margin:0 auto;height:auto;touch-action:manipulation;-webkit-user-select:none;user-select:none}'
    + '.cw-part{cursor:pointer;transition:opacity .2s;-webkit-tap-highlight-color:transparent}.cw-g{fill:#f39a83}.cw-r{fill:#f7d17c}.cw-s{fill:#a8cbd8}.cw-line{pointer-events:none}'
    + '.cw-no{font:700 30px Caveat,cursive;text-anchor:middle;fill:#2f2a26;pointer-events:none;transition:opacity .2s}'
    + '.cw-dim .cw-part:not(.on){opacity:.22}.cw-dim .cw-no:not(.on){opacity:.35}.cw-part.on{stroke:#2f2a26;stroke-width:4.5}.cw-no.on{font-size:36px}'
    + '#cwPup{transition:transform .3s}@media (prefers-reduced-motion:no-preference){.cw-tail{transform-origin:572px 120px;animation:cwTail 7s ease-in-out infinite}.cw-eyes{transform-origin:99px 102px;animation:cwBlink 5.2s infinite}}'
    + '@keyframes cwTail{0%,72%,100%{transform:rotate(0)}78%{transform:rotate(-7deg)}84%{transform:rotate(4deg)}90%{transform:rotate(-4deg)}}@keyframes cwBlink{0%,95%,100%{transform:scaleY(1)}97.5%{transform:scaleY(.08)}}'
    + '.cw-legend{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:6px 0 10px}.cw-key{min-height:40px;border:2px solid #2f2a26;border-radius:20px 17px 21px 18px;padding:4px 14px;font:inherit;font-size:16.5px;color:#2f2a26;cursor:pointer}.cw-key.cw-g{background:#f39a83}.cw-key.cw-r{background:#f7d17c}.cw-key.cw-s{background:#a8cbd8}.cw-key.on{box-shadow:0 0 0 3px #fffdf6,0 0 0 5.5px #2f2a26}'
    + '.cw-note{font-size:16px;line-height:1.45;color:#5c4a3d;margin:8px auto;max-width:640px;text-align:center}'
    + '.cw-list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.cw-item{width:100%;height:100%;min-height:52px;display:flex;align-items:center;gap:10px;text-align:start;border:2px solid #2f2a26;border-radius:12px 9px 13px 10px;background:#fff;color:#2f2a26;font:inherit;font-size:17px;line-height:1.2;padding:6px 10px;cursor:pointer}'
    + '.cw-item small{display:block;font-size:14.5px;color:#5c4a3d}.cw-item span:not(.cw-dot){min-width:0;overflow-wrap:anywhere}.cw-dot{flex:none;min-width:36px;height:36px;border-radius:50% 46% 52% 48%;border:2px solid #2f2a26;display:flex;align-items:center;justify-content:center;font:700 23px Caveat,cursive;color:#2f2a26}.cw-dot.cw-g{background:#f39a83}.cw-dot.cw-r{background:#f7d17c}.cw-dot.cw-s{background:#a8cbd8}'
    + '.cw-cut{border:2.5px solid #2f2a26;border-radius:16px 12px 18px 13px;background:#fff;padding:14px 16px 16px;margin:4px auto 14px;max-width:640px;position:relative}.cw-cut:focus{outline:none}.cw-head{display:flex;gap:14px;align-items:center}.cw-head .cw-dot{min-width:62px;height:62px;font-size:40px}'
    + '.cw-h{font-family:Caveat,"Playpen Sans Hebrew","Playpen Sans Arabic",system-ui,sans-serif;font-size:31px;font-weight:700;line-height:1.05;margin:0;color:#8a2e0a;overflow-wrap:anywhere}.cw-hsub{font-size:18px;color:#2f2a26}'
    + '.cw-hows{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 6px}.cw-how{border:1.5px solid #2f2a26;border-radius:16px;padding:2px 11px;font-size:16px;background:#fffdf6}.cw-say{font-size:18px;line-height:1.45;margin:6px 0 10px}'
    + '.cw-sub{font-family:Caveat,"Playpen Sans Hebrew","Playpen Sans Arabic",system-ui,sans-serif;font-size:24px;font-weight:700;color:#8a2e0a;margin:14px 0 4px;line-height:1.1}.cw-names{margin:0;display:grid;grid-template-columns:auto 1fr;gap:0 14px;font-size:17px}.cw-names dt{color:#5c4a3d;padding:5px 0}.cw-names dd{margin:0;padding:5px 0;font-weight:700;overflow-wrap:anywhere}.cw-names div{display:contents}.cw-names dt,.cw-names dd{border-top:1.5px dashed rgba(47,42,38,.35)}.cw-names div:first-child dt,.cw-names div:first-child dd{border-top:none}'
    + '.cw-recs{list-style:none;margin:0;padding:0}.cw-rec{width:100%;min-height:44px;display:flex;gap:10px;align-items:center;text-align:start;background:none;border:none;border-top:1.5px dashed rgba(47,42,38,.35);font:inherit;font-size:17.5px;color:#2f2a26;padding:6px 0;cursor:pointer;text-decoration:underline;text-underline-offset:3px;overflow-wrap:anywhere}.cw-recs li:first-child .cw-rec{border-top:none}'
    + '.cw-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.cw-btn{min-height:46px;border-radius:22px 18px 24px 16px;border:2px solid rgba(193,68,14,.7);background:#fffdf6;color:#a8380a;font:inherit;font-size:18px;padding:6px 18px;cursor:pointer}.cw-btn.go{background:#c1440e;border-color:#c1440e;color:#fff;box-shadow:0 3px 0 #8a2e0a}'
    + '#cowOverlay :is(button,input):focus-visible{outline:3px solid #1a5fb4;outline-offset:2px}'
    + '@media (max-width:899px){.cw-one .cw-legend{display:none}.cw-one{margin-bottom:10px}}@media (min-width:900px){.cw-in{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:28px;align-items:start}.cw-left{position:sticky;top:72px}}';

  var S = { cut: '', how: '', only: null, over: false };
  function inIsrael() { try { return i18nLang() === 'he' || /Jerusalem|Tel_Aviv/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || ''); } catch (e) { return false; } }
  function lands() {   // the reader's own country first
    var l = i18nLang() || 'en', region = (String(navigator.language || '').split('-')[1] || '').toLowerCase();
    var mine = inIsrael() ? 'il' : region === 'gb' ? 'uk' : LANDS.indexOf(region) >= 0 ? region : { es: 'es', pt: 'br', fr: 'fr', de: 'de', it: 'it' }[l] || (l === 'en' ? 'us' : 'il');
    return [mine].concat(LANDS.filter(function (x) { return x !== mine; }));
  }
  function nameIn(id, land) { return CUT[id].n[LANDS.indexOf(land)] || ''; }
  function under(id) { var l = lands()[0], n = nameIn(id, l), t = cowPlain(cowSay(id)); return n.split(', ').filter(function (x) { return cowPlain(x) !== t; }).slice(0, 2).join(', '); }
  // What is written in the box: a number, or a piece of any of the names; the ones that begin with it first
  function find(q) {
    var t = cowPlain(q).trim(); if (!t) return null;
    if (/^\d+$/.test(t)) return CUT[t] ? [{ id: t, by: '' }] : [];
    var out = [];
    COW_CUTS.forEach(function (c) {
      var best = null, look = function (name, land) { var n = cowPlain(name), at = n.indexOf(t); if (at < 0) return; var rank = n === t ? 0 : at === 0 ? 1 : /[^\p{L}\p{N}]/u.test(n.charAt(at - 1)) ? 2 : t.length > 2 ? 3 : 9; if (rank < 9 && (!best || rank < best.rank)) best = { id: c[0], by: land && cowPlain(cowSay(c[0])) !== n ? name + ' \u00b7 ' + waSay(LAND[land]) : '', rank: rank }; };
      look(cowSay(c[0]), ''); look(c[2], '');
      lands().forEach(function (l) { nameIn(c[0], l).split(', ').forEach(function (n) { if (n) look(n, l); }); });
      if (!best) c[3].split(',').forEach(function (w) { look(w.replace('?', ''), ''); });
      if (best) out.push(best);
    });
    return out.sort(function (a, b) { return a.rank - b.rank; });
  }
  function dot(id) { return '<span class="cw-dot cw-' + CUT[id].how.charAt(0) + '" aria-hidden="true">' + cowCut(id)[1] + '</span>'; }
  function shown() {   // which cuts are lit: the chosen one, what was searched for, the ones of a recipe, or one way of cooking
    var q = el('cwQ') ? el('cwQ').value : '';
    if (S.cut) return [{ id: S.cut, by: '' }];
    if (q.trim()) return find(q);
    if (S.only) return S.only.map(function (id) { return { id: id, by: '' }; });
    return COW_CUTS.filter(function (c) { return !S.how || CUT[c[0]].how.indexOf(S.how) >= 0; }).map(function (c) { return { id: c[0], by: '' }; });
  }
  function recipesWith(id) { return mealCandidates().filter(function (x) { return !isCollection(x.r) && cowCutsOf(x.r).indexOf(id) >= 0; }).slice(0, 12); }
  function cutHtml(id) {
    var c = cowCut(id), d = CUT[id], recs = recipesWith(id), number = /^\d+$/.test(c[1]);
    S.recs = recs;
    return '<section class="cw-cut" id="cwCut" tabindex="-1" aria-labelledby="cwCutH"><div class="cw-head">' + dot(id) + '<div><h3 class="cw-h" id="cwCutH" dir="auto">' + escH(cowSay(id)) + '</h3><div class="cw-hsub" dir="auto">' + escH(under(id)) + '</div></div></div>'
      + '<div class="cw-hows">' + d.how.split('').map(function (h) { return '<span class="cw-how"><span aria-hidden="true">' + HOW[h][0] + '</span> ' + say(HOW[h][1]) + '</span>'; }).join('') + '</div><p class="cw-say" dir="auto">' + say(d.say) + '</p>'
      + '<h4 class="cw-sub">' + say('At the butcher\u2019s') + '</h4><dl class="cw-names">' + lands().map(function (l) { var n = nameIn(id, l); var no = l === 'il' && number ? '<bdi>' + escH(waSay('no. {1}', c[1])) + '</bdi> \u00b7 ' : ''; return n ? '<div><dt>' + say(LAND[l]) + '</dt><dd' + (l === 'il' ? '' : ' lang="' + LANDLANG[l] + '"') + '>' + no + '<bdi>' + escH(n) + '</bdi></dd></div>' : ''; }).join('') + '</dl>'
      + '<h4 class="cw-sub">' + say('Your recipes with it') + '</h4>' + (recs.length ? '<ul class="cw-recs">' + recs.map(function (x, i) { return '<li><button type="button" class="cw-rec" onclick="cowRecipe(' + i + ')"><span aria-hidden="true">' + escH(x.emoji) + '</span><span dir="auto">' + escH(x.name) + (x.from ? ' \u00b7 ' + escH(x.from) : '') + '</span></button></li>'; }).join('') + '</ul>' : '<p class="cw-say">' + say('None of your recipes names this cut yet.') + '</p>')
      + '<div class="cw-acts"><button type="button" class="cw-btn go" onclick="cowBuy()">\u{1F6D2} ' + say('Put it on the shopping list') + '</button>' + (d.how.indexOf('d') > 0 ? '<button type="button" class="cw-btn" onclick="cowDry()">\u{1F3FA} ' + say('Dry it: start a slow project') + '</button>' : '')
      + '<button type="button" class="cw-btn" onclick="cowPick(\'\')">' + say('All the cuts') + '</button></div></section>';
  }
  function listHtml(list) {
    if (!list.length) return '<p class="cw-note">' + say('No cut has that name here. Try another language, or a number from 1 to 19.') + '</p>';
    return '<ul class="cw-list">' + list.map(function (x) { return '<li><button type="button" class="cw-item" onclick="cowPick(\'' + x.id + '\')">' + dot(x.id) + '<span><bdi>' + escH(cowSay(x.id)) + '</bdi><small><bdi>' + escH(x.by || under(x.id)) + '</bdi></small></span></button></li>'; }).join('') + '</ul>';
  }
  function cowDraw(jump) {
    var side = el('cwSide'), svg = document.querySelector('#cowOverlay .cw-svg'); if (!side || !svg) return false;
    var list = shown(), all = list.length === COW_CUTS.length, on = {};
    list.forEach(function (x) { on[x.id] = 1; });
    svg.classList.toggle('cw-dim', !all && list.length > 0);
    Array.prototype.forEach.call(svg.querySelectorAll('[data-cut],[data-no]'), function (n) { n.classList.toggle('on', !all && !!on[n.getAttribute('data-cut') || n.getAttribute('data-no')]); });
    Array.prototype.forEach.call(document.querySelectorAll('#cowOverlay .cw-key'), function (b) { var is = !S.cut && S.how === b.getAttribute('data-how'); b.classList.toggle('on', is); b.setAttribute('aria-pressed', String(is)); });
    svg.parentNode.classList.toggle('cw-one', !!S.cut);
    var p = S.cut ? SPOT[S.cut] : null, pup = el('cwPup');   // the cow looks at the part you chose
    if (pup) pup.style.transform = p ? 'translate(' + Math.max(-3, Math.min(4, (p[0] - 98) / 70)).toFixed(1) + 'px,' + Math.max(-3, Math.min(5, (p[1] - 100) / 40)).toFixed(1) + 'px)' : '';
    side.innerHTML = S.cut ? cutHtml(S.cut) : (S.only ? '<p class="cw-note">' + say('The cuts this recipe asks for:') + '</p>' : '') + listHtml(list)
      + '<p class="cw-note">' + say('The numbers are the ones butchers in Israel use; the letters are cuts without a number. Every country cuts its beef a little differently, so these are the closest names, not exact twins.') + '</p>';
    if (jump && S.cut) { var card = el('cwCut'); if (card) { focusQuietly(card); if (window.innerWidth < 900) { var box = svg.closest('.cw-card'), top = box.scrollTop + svg.getBoundingClientRect().top - box.getBoundingClientRect().top - 64; try { box.scrollTo({ top: top, behavior: 'smooth' }); } catch (e) { box.scrollTop = top; } } } }
    return true;
  }
  window.cowOpen = function (what) {
    css('cowCss', CSS); legalFonts();
    var ids = what && what.cuts ? String(what.cuts).split(' ').filter(function (id) { return CUT[id]; }) : [];
    S.cut = ids.length === 1 ? ids[0] : what && CUT[what.cut] ? what.cut : ''; S.only = ids.length > 1 ? ids : null; S.how = ''; S.over = ids.length > 0;
    var ov = mealWindow('cowOverlay', 'cw-card', mealTop('cowOverlay', '\u{1F404} The butcher\u2019s cow') + '<div class="cw-in"><div class="cw-left"><div class="cw-find"><input type="search" id="cwQ" dir="auto" autocomplete="off" enterkeyhint="search" placeholder="' + escA(waSay('A name or a number: vacío, brisket, 5…')) + '" aria-label="' + escA(waSay('Find a cut by its name in any language, or by its number')) + '"></div>'
      + cowSvg() + '<div class="cw-legend" role="group" aria-label="' + escA(waSay('How to cook it')) + '">' + ['g', 'r', 's'].map(function (h) { return '<button type="button" class="cw-key cw-' + h + '" data-how="' + h + '" aria-pressed="false" onclick="cowHow(\'' + h + '\')"><span aria-hidden="true">' + HOW[h][0] + '</span> ' + say(HOW[h][1]) + '</button>'; }).join('') + '</div></div><div id="cwSide" aria-live="polite"></div></div>', S.over ? 1250 : 0);
    var vw = el('viewOverlay');
    if (!S.over && vw && vw.parentNode) vw.parentNode.insertBefore(ov, vw); else document.body.appendChild(ov);
    ov.querySelector('.cw-svg').addEventListener('click', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-cut'); if (k) window.cowPick(k); });
    el('cwQ').addEventListener('input', function () { S.cut = ''; S.how = ''; S.only = null; cowDraw(); });
    el('cwQ').addEventListener('keydown', function (e) { if (e.key !== 'Enter') return; var f = find(this.value); if (f && f.length) { e.preventDefault(); window.cowPick(f[0].id); } });
    cowDraw(); if (typeof insightCount === 'function') insightCount('cow');
    return atTitle(ov);
  };
  window.cowPick = function (id) {
    if (id && !CUT[id]) return false;
    var same = id && S.cut === id; S.cut = same ? '' : id; S.how = '';
    if (!S.cut && !same) { S.only = null; if (el('cwQ')) el('cwQ').value = ''; }
    return cowDraw(true);
  };
  window.cowHow = function (h) { S.how = S.how === h && !S.cut ? '' : h; S.cut = ''; S.only = null; if (el('cwQ')) el('cwQ').value = ''; return cowDraw(); };
  window.cowRecipe = function (i) { var x = S.recs && S.recs[i]; if (!x) return false; if (S.over) closeM('cowOverlay'); return planOpenRid(x.rid); };
  function buyName(id) { var c = cowCut(id), n = cowSay(id), il = inIsrael() && /^\d+$/.test(c[1]); if (!inIsrael()) return n; var he = nameIn(id, 'il').split(', ')[0], more = [cowPlain(he) === cowPlain(n) ? '' : he, il ? waSay('no. {1}', c[1]) : ''].filter(Boolean); return more.length ? n + ' (' + more.join(', ') + ')' : n; }
  window.cowBuy = function () { if (!S.cut) return null; return shopPutOn([{ n: buyName(S.cut), a: '', f: '', d: 'meat' }]); };
  window.cowDry = function () { var id = S.cut; closeM('cowOverlay'); return window.slowOpen({ make: 'dry', name: cowSay(id) }); };
  window.cowFind = find; window.cowNames = nameIn; window.COW_CUT = CUT; window.cowState = S; window.cowBuyName = buyName;

  // ═══ 🏺 SLOW PROJECTS ══════════════════════════════════════════════════════
  // What takes days or weeks — pickles, biltong, a cure, a sourdough starter: each stands on a drawn pantry shelf and changes as its days
  // go by, says what to do today ("Turn it over"), and keeps a diary: notes, photos, its weight as it dries. The kitchen's own, like the
  // meal plan: one document, households/<hid>/planner/slow = { items: { <id>: … }, by, at }, every change merged in by id, so two people
  // lose nothing; what could not be sent waits on the device (`q`). Ids: p… a project, s… a step of it, e… a line of its diary. Photos are
  // documents of their own, households/<hid>/slowPhotos/<name> = { d, at }, and on the device in tonys_kv. Reminders are one phone's
  // choice: at most ten days with something to do are handed to the timers' server (bellSet, one ring), renewed whenever the app opens.
  // The app reminds; it does not know whether food is safe, and says so where a project is started.
  var KEY = 'mkn_slow_', ID = /^[pse][0-9a-z]{6,24}$/, ISO = /^\d{4}-\d\d-\d\d$/, PID = /^x[0-9a-z]{7,20}$/, KV = 'slowimg:', BELL = KEY + 'bell', SENT = KEY + 'sent', TOLD = KEY + 'told';
  var ON_MAX = 20, STEP_MAX = 8, LINE_MAX = 80, ALL_MAX = 560, FULL = 660;   // (the rules take 700 entries: past FULL only what is there is changed)
  // [emoji, name, days, weighed, goal % lost, the ready steps: words, first day, every n days (0: once)]
  var KIND = {
    pickle: ['\u{1F952}', 'Pickles', 7, 0, 0, [['See that everything is under the brine', 1, 1], ['Taste one', 4, 0]]],
    ferment: ['\u{1F96C}', 'Sauerkraut, kimchi, ferments', 21, 0, 0, [['Press it down under its liquid', 1, 1], ['Let the gas out', 2, 1], ['Taste it', 7, 7]]],
    starter: ['\u{1F35E}', 'Sourdough starter', 7, 0, 0, [['Feed it', 1, 1]]],
    dry: ['\u{1F969}', 'Dried meat: biltong, jerky', 7, 1, 40, [['Weigh it', 2, 1]]],
    cure: ['\u{1F9C2}', 'Curing in salt', 7, 1, 0, [['Turn it over', 1, 1]]],
    preserve: ['\u{1F34B}', 'Preserved lemons', 30, 0, 0, [['Turn the jar over', 2, 2], ['Taste one', 21, 0]]],
    infuse: ['\u{1F376}', 'Liqueur, vinegar, vanilla', 21, 0, 0, [['Shake the bottle', 2, 2]]],
    other: ['\u{1F3FA}', 'Something else', 7, 0, 0, []]
  };
  var M = {}, Q = {}, PH = {}, HID = null, unsub = null, open1 = '', form = null, imgs = {}, bellT = null;
  function str(x, n) { return String(x == null ? '' : x).replace(/[ \t]+/g, ' ').trim().slice(0, n); }
  function num(x, a, z) { x = Number(x); return x > a ? Math.min(z, x) : a; }
  // ── keeping it ──
  function clean1(id, x) {
    if (!x || typeof x !== 'object') return null;
    var c = id.charAt(0);
    if (c === 'p') return x.n && ISO.test(x.b) ? { n: str(x.n, 80), k: KIND[x.k] ? x.k : 'other', r: str(x.r, 200), b: x.b, l: Math.round(num(x.l, 1, 400)), g: Math.round(num(x.g, 0, 2e5)), o: Math.round(num(x.o, 0, 90)), z: ISO.test(x.z) ? x.z : '', m: str(x.m, 400), w: str(x.w, 60), at: num(x.at, 0, 9e15) } : null;
    if (!/^p[0-9a-z]{6,24}$/.test(x.p)) return null;
    if (c === 's') return x.t ? { p: x.p, t: str(x.t, 80), d: Math.round(num(x.d, 1, 400)), v: Math.round(num(x.v, 0, 60)), z: ISO.test(x.z) ? x.z : '', o: num(x.o, 0, 99) } : null;
    return /^[nwi]$/.test(x.y) && ISO.test(x.d) ? { p: x.p, y: x.y, d: x.d, o: num(x.o, 0, 9e15), t: str(x.t, 500), g: Math.round(num(x.g, 0, 2e5)), i: PID.test(x.i) ? x.i : '' } : null;
  }
  function clean(m) { var out = {}; if (m && typeof m === 'object') Object.keys(m).slice(0, 700).forEach(function (id) { var x = ID.test(id) && clean1(id, m[id]); if (x) out[id] = x; }); return out; }
  function readKept(hid) {
    var d = null, q = {}, ph = {}; try { d = JSON.parse(localStorage.getItem(KEY + (hid || 'device')) || 'null'); } catch (e) {}
    if (d && d.q) Object.keys(d.q).forEach(function (id) { var x = d.q[id] === null ? null : clean1(id, d.q[id]); if (ID.test(id) && (x || d.q[id] === null)) q[id] = x; });
    if (d && d.ph) Object.keys(d.ph).forEach(function (p) { if (PID.test(p)) ph[p] = d.ph[p] ? 1 : 0; });
    return { items: clean(d && d.items), q: q, ph: ph };
  }
  function keep() { try { localStorage.setItem(KEY + (HID || 'device'), JSON.stringify({ items: M, q: Q, ph: PH })); } catch (e) { syncLog('error', 'A slow project could not be kept on this device', String((e && e.name) || e)); } }
  function ref(hid) { return window.slowRef ? window.slowRef(hid) : hhRef(hid).collection('planner').doc('slow'); }
  function photoRef(hid, pid) { return window.slowPhotoRef ? window.slowPhotoRef(hid, pid) : hhRef(hid).collection('slowPhotos').doc(pid); }
  function load() {
    var hid = planCloud() ? _household.hid : '', d;
    if (hid === HID) return hid;
    d = readKept(hid); HID = hid; Q = d.q; PH = d.ph; M = mealOver(d.items, d.q);
    if (hid) {   // begun on this device before signing in: the kitchen's from now on
      var dev = readKept(''), ids = Object.keys(dev.items);
      if (ids.length) { ids.forEach(function (id) { if (!M[id]) M[id] = Q[id] = dev.items[id]; if (dev.items[id].i) PH[dev.items[id].i] = 1; }); try { localStorage.removeItem(KEY + 'device'); } catch (e) {} keep(); }
    }
    return hid;
  }
  function news(snap) {
    var was = M, there = {}; M = mealOver(mealSeen(snap, M, clean((snap.data() || {}).items)), Q); keep();
    Object.keys(M).forEach(function (id) { if (M[id].i) there[M[id].i] = 1; });
    Object.keys(was).forEach(function (id) { var i = was[id].i; if (i && !there[i] && !(i in PH)) kvDel(KV + i).catch(function () {}); });
    draw();
  }
  function live(hid) { return !!(hid && planCloud() && _household.hid === hid); }
  async function flush() {
    if (!live(HID)) return 'device';
    var hid = HID, sent = Object.assign({}, Q), ids = Object.keys(sent), items = {}, bad = null;
    for (var i = 0, ps = Object.keys(PH); i < ps.length; i++) await sendPhoto(hid, ps[i], PH[ps[i]]);
    if (!ids.length) return 'cloud';
    ids.forEach(function (id) { items[id] = sent[id] === null ? firebase.firestore.FieldValue.delete() : sent[id]; });
    try { await ref(hid).set({ items: items, by: _fbUser.uid, at: Date.now() }, { merge: true }); } catch (e) { bad = e; }
    if (bad) { syncLog('error', 'The slow projects could not be saved for the household', String((bad.code || bad.message) || bad).slice(0, 160)); toast(waSay('This could not be shared with your household just now. It is kept on this device and goes by itself later.'), 7000); return 'device'; }
    if (HID === hid) { ids.forEach(function (id) { if (Q[id] === sent[id]) delete Q[id]; }); keep(); }
    return 'cloud';
  }
  // ops: { id: the thing, or null to take it out }
  function apply(ops) {
    Object.keys(ops).forEach(function (id) {
      var x = ops[id] === null ? null : clean1(id, ops[id]), was = M[id];
      if (was && was.i && !x) { PH[was.i] = 0; if (!HID) { delete PH[was.i]; kvDel(KV + was.i).catch(function () {}); } }
      if (x) M[id] = x; else delete M[id];
      if (HID) Q[id] = x;
    });
    keep(); draw(); bellsSoon();
    return flush();
  }
  function listen() {
    if (unsub) { try { unsub(); } catch (e) {} } unsub = null;
    if (!live(HID)) return false;
    var hid = HID;
    try {
      unsub = ref(hid).onSnapshot(function (snap) {
        if (HID !== hid || !snap || !snap.exists) return;
        news(snap); bellsSoon();
      }, function (e) { syncLog('error', 'Could not listen to the slow projects', String((e && (e.code || e.message)) || e).slice(0, 120)); });
    } catch (e) { return false; }
    return true;
  }
  // ── photos ──
  async function sendPhoto(hid, pid, on) {
    try {
      if (on) { var d = await kvGet(KV + pid).catch(function () { return ''; }); if (SHOP_JPEG.test(d || '')) await photoRef(hid, pid).set({ d: d, at: Date.now() }); }
      else { await photoRef(hid, pid).delete(); kvDel(KV + pid).catch(function () {}); }
      if (HID === hid && PH[pid] === on) { delete PH[pid]; keep(); }
    } catch (e) { syncLog('error', 'A photo of a slow project could not be saved for the household', String((e && (e.code || e.message)) || e).slice(0, 160)); }   // it stays in the queue
  }
  function photo(pid) {
    var m = imgs[pid] || (imgs[pid] = {}), hid = HID; if (m.url || m.p) return m.p || Promise.resolve(m.url);
    return (m.p = kvGet(KV + pid).catch(function () { return ''; }).then(function (d) {
      if (SHOP_JPEG.test(d || '')) return d;
      if (!live(hid)) return '';
      return photoRef(hid, pid).get().then(function (s) { d = (s && s.exists && (s.data() || {}).d) || ''; if (!SHOP_JPEG.test(d)) return ''; kvPut(KV + pid, d).catch(function () {}); return d; });
    }).catch(function () { return ''; }).then(function (d) {
      m.p = null; if (d) m.url = shopImgUrl(d);
      Array.prototype.forEach.call(document.querySelectorAll('[data-slowimg="' + pid + '"]'), function (n) { n.innerHTML = photoHtml(pid); });
      return m.url || '';
    }));
  }
  function photoHtml(pid) { var m = imgs[pid]; return m && m.url ? shopImgTag(m.url, 'sl-photo', waSay('A photo of the project')) : '<span class="sl-nophoto">' + (m && !m.p ? say('The photo is not here yet.') : '\u2026') + '</span>'; }
  // ── days and steps ── (day 1 is the day it began)
  function of(c, pid) { return Object.keys(M).filter(function (id) { return id.charAt(0) === c && (!pid || M[id].p === pid); }).map(function (id) { return Object.assign({ id: id }, M[id]); }); }
  function between(a, b) { return Math.round((mealDate(b) - mealDate(a)) / 864e5); }
  function dayOf(p, iso) { return between(p.b, iso || mealToday()) + 1; }
  function readyOn(p) { return mealPlus(p.b, p.l); }
  function steps(pid) { return of('s', pid).sort(function (a, b) { return a.o - b.o || (a.id < b.id ? -1 : 1); }); }
  function dueOf(s, p) {   // the last day it was due, when it is not done since; else ''
    var n = dayOf(p), k; if (p.z || n < s.d) return '';
    k = s.v ? s.d + Math.floor((n - s.d) / s.v) * s.v : s.d; var iso = mealPlus(p.b, k - 1);
    return s.z >= iso ? '' : iso;
  }
  function dueAt(s, p, iso) { var n = dayOf(p, iso); return n === s.d || (s.v > 0 && n > s.d && (n - s.d) % s.v === 0); }
  function nextOf(s, p) { var n = dayOf(p); if (p.z) return ''; if (n < s.d) return mealPlus(p.b, s.d - 1); return s.v ? mealPlus(p.b, s.d + (Math.floor((n - s.d) / s.v) + 1) * s.v - 1) : ''; }
  function weights(pid) { return of('e', pid).filter(function (e) { return e.y === 'w' && e.g; }).sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : a.o - b.o; }); }
  function lost(p) { var w = weights(p.id), l = w[w.length - 1]; return p.g && l ? Math.round((p.g - l.g) / p.g * 100) : null; }
  function isReady(p) { var l = lost(p); return !p.z && (mealToday() >= readyOn(p) || (p.o > 0 && l !== null && l >= p.o)); }
  function tasks(p) { return steps(p.id).map(function (s) { return { id: s.id, t: s.t, due: dueOf(s, p) }; }).filter(function (x) { return x.due; }); }
  function active() { return of('p').filter(function (p) { return !p.z; }).sort(function (a, b) { return readyOn(a) < readyOn(b) ? -1 : readyOn(a) > readyOn(b) ? 1 : a.at - b.at; }); }
  function finished() { return of('p').filter(function (p) { return p.z; }).sort(function (a, b) { return a.z > b.z ? -1 : 1; }); }
  function newId(c) { return c + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function whenSay(iso) { var d = between(mealToday(), iso); return d === 0 ? waSay('today') : d === 1 ? waSay('tomorrow') : d === -1 ? waSay('yesterday') : Math.abs(d) < 7 ? mealDayName(iso) : mealDayShort(iso); }
  function daySay(p) { var n = dayOf(p); return n < 1 ? waSay('Starts {1}', whenSay(p.b)) : n > p.l ? waSay('Day {1}', n) : waSay('Day {1} of {2}', n, p.l); }
  function tookSay(p) { var n = Math.max(1, dayOf(p, p.z) - 1), d = mealFmt(p.z, { day: 'numeric', month: 'short', year: 'numeric' }); return n === 1 ? waSay('One day, ready on {1}', d) : waSay('{1} days, ready on {2}', n, d); }
  // ── weight ── kept in grams, written and read in the reader's own unit
  function imp() { return viewUnit === 'imperial'; }
  function unitSay(n, u) { try { return new Intl.NumberFormat(mealLocale(), { style: 'unit', unit: u, unitDisplay: 'short', maximumFractionDigits: 2 }).format(n); } catch (e) { return n + ' ' + u; } }
  function gSay(g) { return imp() ? (g >= 453.6 ? unitSay(Math.round(g / 453.592 * 100) / 100, 'pound') : unitSay(Math.round(g / 28.3495 * 10) / 10, 'ounce')) : g >= 1000 ? unitSay(Math.round(g / 10) / 100, 'kilogram') : unitSay(g, 'gram'); }
  function gRead(v) { var n = parseFloat(String(v || '').replace(',', '.')); return n > 0 ? Math.min(2e5, Math.round(imp() ? n * 28.3495 : n)) : 0; }
  function gBack(g) { return g ? String(imp() ? Math.round(g / 28.3495 * 10) / 10 : g) : ''; }
  // ── the drawings ── each kind in its own vessel, and it changes with its days (t: 0 at the start … 1 ready)
  var artN = 0;
  function mix(a, b, t) { var h = function (c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }, x = h(a), y = h(b); return 'rgb(' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * t); }).join(',') + ')'; }
  function art(kind, t) {
    t = Math.max(0, Math.min(1, t || 0)); var id = 'sla' + (++artN), S2 = ' stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"', S1 = S2.replace('2.6', '1.7'), out = '';
    var bubbles = function (n, y) { var b = '', xs = [42, 58, 74, 50, 80, 36]; for (var i = 0; i < n; i++) b += '<circle class="sl-bub" style="animation-delay:' + (-i * 0.9) + 's" cx="' + xs[i % 6] + '" cy="' + (y - (i % 3) * 13) + '" r="' + (2.2 + i % 2) + '" fill="#fff" opacity=".85"/>'; return b; };
    var jar = function (inside, lid) {
      var body = 'M33 31C25 37 22 45 22 55V115C22 123 27 127 35 127H85C93 127 98 123 98 115V55C98 45 95 37 87 31Z';
      return '<defs><clipPath id="' + id + '"><path d="' + body + '"/></clipPath></defs><path d="' + body + '" fill="#eef6f3"/><g clip-path="url(#' + id + ')">' + inside + '<path d="M29 48C27 70 27 90 30 112" fill="none" stroke="#fff" stroke-width="5" opacity=".7" stroke-linecap="round"/></g><path d="' + body + '" fill="none"' + S2 + '/>'
        + (lid || '<path d="M33 14C33 11 36 10 39 10H81C84 10 87 11 87 14V29H33Z" fill="#c99a4b"' + S2 + '/><path d="M41 15v10M50 15v10M59 15v10M68 15v10M77 15v10" fill="none"' + S1 + '/>');
    };
    var cloth = '<path d="M26 34C24 24 36 16 60 16C84 16 96 24 94 34C88 31 84 38 77 34C71 31 66 38 60 34C54 31 49 38 43 34C36 31 32 38 26 34Z" fill="#d9e4f0"' + S2 + '/><path d="M38 21l3 12M52 18l1 15M67 18l-1 15M81 21l-3 12" fill="none" stroke="#c1440e" stroke-width="1.6" opacity=".75"/><path d="M29 30C48 35 72 35 91 30" fill="none" stroke="#8a5a2b" stroke-width="3" stroke-linecap="round"/>';
    if (kind === 'pickle') {
      var g = mix('#5f9f3a', '#8d8f3a', t), cu = function (x, y, r) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ')"><path d="M-9 -25C-10 -33 10 -33 9 -25C12 -8 12 8 9 25C10 33 -10 33 -9 25C-12 8 -12 -8 -9 -25Z" fill="' + g + '"' + S1 + '/><path d="M-3 -18v6M4 -8v6M-4 2v6M3 13v6" fill="none"' + S1 + ' opacity=".5"/></g>'; };
      out = jar('<rect x="20" y="46" width="80" height="84" fill="' + mix('#d5ebbd', '#e0d58a', t) + '"/>' + cu(40, 90, -4) + cu(62, 88, 3) + cu(83, 92, -3) + cu(51, 99, 6) + cu(73, 101, -6) + '<path d="M66 52C62 66 70 74 62 88M66 58l8-6M64 64l-8-5M65 71l8-4M66 78l-8-4" fill="none" stroke="#3f7a2c" stroke-width="2" stroke-linecap="round"/><ellipse cx="36" cy="117" rx="8" ry="7" fill="#fff"' + S1 + '/>' + bubbles(3, 74));
    } else if (kind === 'ferment') {
      var c = '', cc = mix('#dfe9b4', '#ecd9a0', t); for (var i = 0; i < 16; i++) { var x = 24 + (i * 23) % 70, y = 62 + (i * 17) % 58; c += '<path d="M' + x + ' ' + y + 'q9 -8 18 0t14 4" fill="none" stroke="' + (i % 5 === 0 ? '#d9653b' : i % 2 ? '#fbfde9' : '#b9cd7e') + '" stroke-width="4" stroke-linecap="round"/>'; }
      out = jar('<rect x="20" y="50" width="80" height="80" fill="' + cc + '"/>' + c + '<ellipse cx="60" cy="54" rx="27" ry="6" fill="#d8d2c8"' + S1 + '/>' + bubbles(6, 98));
    } else if (kind === 'starter') {
      var h = 96 - 40 * Math.min(1, 0.25 + t);
      out = jar('<path d="M18 ' + h + 'C34 ' + (h - 9) + ' 46 ' + (h + 3) + ' 60 ' + (h - 5) + 'C76 ' + (h - 11) + ' 88 ' + (h + 2) + ' 102 ' + (h - 3) + 'V130H18Z" fill="#f3e3c0"' + S1 + '/>' + '<g fill="#d9bf8c">' + [[34, 112, 4], [48, 104, 3], [62, 114, 5], [78, 106, 4], [88, 117, 3], [54, 121, 3], [72, 95, 3], [40, 98, 2.5]].map(function (b) { return '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '"/>'; }).join('') + '</g>' + bubbles(4, 112) + '<path d="M22 92H98" stroke="#c1440e" stroke-width="4"/>', cloth);
    } else if (kind === 'preserve') {
      var le = function (x, y, r) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ')"><path d="M-17 0C-17 -13 -8 -16 0 -16C8 -16 17 -13 19 0C17 13 8 16 0 16C-8 16 -17 13 -17 0Z" fill="' + mix('#ffd93b', '#e8b52f', t) + '"' + S1 + '/><path d="M0 0L0 -12M0 0L11 -5M0 0L9 8M0 0L-7 9M0 0L-11 -4" fill="none" stroke="#fff6cf" stroke-width="3" stroke-linecap="round"/></g>'; };
      out = jar('<rect x="20" y="46" width="80" height="84" fill="' + mix('#fdf6cf', '#f6e29a', t) + '"/>' + le(42, 66, 10) + le(77, 73, -14) + le(46, 97, -6) + le(80, 104, 16) + le(58, 118, 4) + '<path d="M60 50c-8 8 -6 18 2 24c6 -8 6 -18 -2 -24Z" fill="#7fa65a"' + S1 + '/>');
    } else if (kind === 'infuse') {
      var bo = 'M48 24V44C48 54 30 58 30 76V117C30 124 34 127 41 127H79C86 127 90 124 90 117V76C90 58 72 54 72 44V24Z';
      out = '<defs><clipPath id="' + id + '"><path d="' + bo + '"/></clipPath></defs><path d="' + bo + '" fill="#eef6f3"/><g clip-path="url(#' + id + ')"><rect x="26" y="52" width="70" height="80" fill="' + mix('#fdf0bf', '#e29a35', t) + '"/><path d="M44 110c-6 -18 14 -20 12 -34c-2 -10 -14 -4 -8 4M76 114c8 -14 -8 -20 -4 -32c4 -9 13 0 6 6" fill="none" stroke="#f2b21f" stroke-width="6" stroke-linecap="round"/><path d="M60 120c-3 -12 4 -16 2 -26" fill="none" stroke="#7a4a22" stroke-width="3" stroke-linecap="round"/><path d="M37 74C36 90 36 100 38 114" stroke="#fff" stroke-width="5" fill="none" opacity=".7" stroke-linecap="round"/></g><path d="' + bo + '" fill="none"' + S2 + '/><path d="M51 8H69L67 24H53Z" fill="#c99a6b"' + S2 + '/><path d="M45 24H75V31H45Z" fill="#eef6f3"' + S2 + '/>';
    } else if (kind === 'dry') {
      var m = mix('#c4574a', '#6e3026', t), w = 1 - 0.38 * t, st = function (x, len, k) { return '<g class="sl-hang" style="transform-origin:' + x + 'px 27px;animation-delay:' + (-k * 0.8) + 's"><path d="M' + x + ' 21c5 0 5 7 0 7v6" fill="none"' + S1 + '/><path d="M' + (x - 9 * w) + ' 34C' + (x - 11 * w) + ' 55 ' + (x - 6 * w) + ' 70 ' + (x - 8 * w) + ' ' + len + 'C' + (x - 3) + ' ' + (len + 6) + ' ' + (x + 5) + ' ' + (len + 5) + ' ' + (x + 9 * w) + ' ' + (len - 3) + 'C' + (x + 7 * w) + ' 70 ' + (x + 11 * w) + ' 55 ' + (x + 8 * w) + ' 34C' + (x + 3) + ' 31 ' + (x - 4) + ' 31 ' + (x - 9 * w) + ' 34Z" fill="' + m + '"' + S1 + '/><path d="M' + (x - 2) + ' 44C' + (x - 4) + ' 58 ' + (x + 2) + ' 68 ' + (x - 1) + ' ' + (len - 12) + '" fill="none" stroke="#f3c9b8" stroke-width="2.4" stroke-linecap="round" opacity="' + (0.9 - 0.4 * t) + '"/></g>'; };
      out = '<path d="M12 127V17M108 127V17" fill="none" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/><path d="M12 127V17M108 127V17" fill="none" stroke="#b98a55" stroke-width="4.5" stroke-linecap="round"/>' + st(31, 104, 0) + st(51, 112, 1) + st(71, 99, 2) + st(90, 108, 3) + '<path d="M6 14H114V22H6Z" fill="#b98a55"' + S2 + '/><path d="M4 127H24M96 127H116" fill="none"' + S2 + '/>';
    } else if (kind === 'cure') {
      var salt = ''; for (var k = 0; k < 26; k++) salt += '<path d="M' + (24 + (k * 29) % 74) + ' ' + (71 + (k * 13) % 30) + 'l3 2" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>';
      out = '<ellipse cx="60" cy="113" rx="54" ry="13" fill="#d7e3ea"' + S2 + '/><path d="M6 111C8 122 30 127 60 127C90 127 112 122 114 111" fill="#c3d4dd"' + S2 + '/><path d="M17 103C10 84 24 66 46 66C64 58 92 62 102 78C110 92 104 106 92 109C66 114 34 114 17 103Z" fill="' + mix('#dd7a63', '#a8483a', t) + '"' + S2 + '/><path d="M24 90C38 78 58 88 72 78C84 72 94 76 100 84" fill="none" stroke="#f7d9cb" stroke-width="4" stroke-linecap="round"/>' + salt + '<path d="M38 47C44 30 74 28 82 44M82 44l1 -11M82 44l-11 -3" fill="none"' + S2 + '/>';
    } else {
      out = '<path d="M40 30C24 40 17 56 19 74C21 98 34 118 42 127H78C86 118 99 98 101 74C103 56 96 40 80 30Z" fill="#c9794a"' + S2 + '/><path d="M20 64C40 72 80 72 100 64M22 86C42 94 78 94 98 86" fill="none" stroke="#f2d3b0" stroke-width="4"/><path d="M22 75l8 -5 8 7 8 -6 8 7 8 -6 8 6 8 -7 8 6 8 -6" fill="none" stroke="#f2d3b0" stroke-width="3"/><path d="M22 55C6 52 8 78 21 80M98 55C114 52 112 78 99 80" fill="none"' + S2 + '/>' + '<path d="M34 30C32 20 44 14 60 14C76 14 88 20 86 30C80 28 76 34 69 31C63 28 57 34 51 31C44 28 40 34 34 30Z" fill="#f6efdf"' + S2 + '/>';
    }
    return '<svg class="sl-art" viewBox="0 0 120 130" aria-hidden="true" focusable="false">' + out + '</svg>';
  }
  function progress(p) { if (p.z) return 1; var l = lost(p); return p.o && l !== null ? Math.max(0, l / p.o) : (dayOf(p) - 1) / p.l; }
  var CSS2 = ':is(#slowOverlay,#slowOneOverlay){padding:0}'
    + ':is(#slowOverlay,#slowOneOverlay)>.sl-card{width:100%;max-width:none;height:100%;max-height:100%!important;margin:0;border-radius:0;box-shadow:none;padding:0 max(14px,var(--right-safe,0px)) calc(28px + var(--bottom-safe,0px)) max(14px,var(--left-safe,0px))}'
    + '.sl-card{box-sizing:border-box;overflow-y:auto;overflow-x:hidden;color-scheme:light;color:#2f2a26;background:#fdf6e6;font-family:"Patrick Hand","Varela Round","Playpen Sans Arabic",system-ui,sans-serif;font-size:18px;text-align:start}'
    + '#slowEditOverlay>.sl-card{width:94%;max-width:560px;max-height:92vh;padding:0 16px 0;border-radius:18px 14px 20px 15px}'
    + ':is(#slowOverlay,#slowOneOverlay,#slowEditOverlay) .pl-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:8px;background:#fdf6e6;border-bottom:2px solid #2f2a26;margin:0 -14px 12px;padding:max(10px,var(--top-safe,0px)) 14px 8px}#slowEditOverlay .sl-card .pl-top{margin:0 -16px 12px;padding:12px 16px 8px}'
    + '.sl-card .ask-title{flex:1;font-family:Caveat,"Playpen Sans Hebrew","Playpen Sans Arabic",system-ui,sans-serif;font-size:30px;font-weight:700;line-height:1.1;color:#8a2e0a;margin:0;overflow-wrap:anywhere}.sl-card .ask-title:focus{outline:none}:is(#slowOverlay,#slowOneOverlay,#slowEditOverlay) .modal-close{background:#fff;color:#2f2a26;border:1.5px solid #2f2a26}:is(#slowOverlay,#slowOneOverlay,#slowEditOverlay) :is(input,select,textarea){color-scheme:light}:is(#slowOverlay,#slowOneOverlay,#slowEditOverlay) ::placeholder{color:#6b5a4c;opacity:1}'
    + '.sl-in{max-width:980px;margin:0 auto}.sl-one{max-width:680px;margin:0 auto}.sl-h{font-family:Caveat,"Playpen Sans Hebrew","Playpen Sans Arabic",system-ui,sans-serif;font-size:25px;font-weight:700;line-height:1.1;color:#8a2e0a;margin:20px 0 6px}'
    + '.sl-paper{background:#fffdf6;border:2.2px solid #2f2a26;border-radius:14px 11px 16px 12px;padding:10px 14px;margin:0 0 16px}.sl-paper .sl-h{margin-top:0}'
    + '.sl-tasks{list-style:none;margin:0;padding:0}.sl-task{display:flex;align-items:center;gap:12px;padding:7px 0;border-top:1.5px dashed rgba(47,42,38,.35)}.sl-task:first-child{border-top:none}.sl-task>span{flex:1;min-width:0;overflow-wrap:anywhere;line-height:1.3}.sl-task small{display:block;font-size:15.5px;color:#5c4a3d}'
    + '.sl-ok{flex:none;width:46px;height:46px;border-radius:50% 46% 52% 48%;border:2.4px solid #2f2a26;background:#fff;color:#2f6b2a;font:700 24px/1 "Patrick Hand",cursive;cursor:pointer}@media(hover:hover){.sl-ok:hover{background:#e3f1da}}'
    + '.sl-shelves{overflow-x:clip;display:grid;grid-template-columns:repeat(auto-fill,minmax(156px,1fr));row-gap:22px}.sl-spot{display:flex;flex-direction:column;align-items:stretch;background:none;border:none;padding:0;font:inherit;color:#2f2a26;cursor:pointer;text-align:center;min-width:0}'
    + '.sl-stand{display:flex;justify-content:center;align-items:flex-end;height:138px;position:relative}.sl-art{display:block;width:124px;height:134px;overflow:visible}.sl-plank{height:15px;background:#b98a55;border-block:2.6px solid #2f2a26;box-shadow:0 5px 0 rgba(47,42,38,.14);background-image:repeating-linear-gradient(90deg,transparent 0 46px,rgba(47,42,38,.18) 46px 48px)}'
    + '.sl-name{font-size:19px;line-height:1.3;margin:11px 8px 0;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;padding-bottom:3px}.sl-day{font-size:16px;color:#5c4a3d;margin:1px 8px 0}.sl-tag{align-self:center;margin:5px 8px 0;background:#c1440e;color:#fff;border-radius:4px 10px 5px 9px;padding:3px 11px;font-size:16px;line-height:1.25;overflow-wrap:anywhere}.sl-tag.ok{background:#2f6b2a}'
    + '.sl-new .sl-plank{margin-inline-end:-1200px}.sl-new .sl-stand{align-items:center}.sl-plus{width:74px;height:86px;border:2.6px dashed #8a5a2b;border-radius:16px 13px 18px 14px;display:flex;align-items:center;justify-content:center;font:700 44px/1 Caveat,cursive;color:#8a2e0a;background:#fffdf6}'
    + '@media (prefers-reduced-motion:no-preference){.sl-bub{animation:slBub 3.6s ease-in infinite}.sl-hang{animation:slHang 6s ease-in-out infinite}}@keyframes slBub{0%{transform:translateY(12px);opacity:0}25%{opacity:.9}100%{transform:translateY(-26px);opacity:0}}@keyframes slHang{0%,100%{transform:rotate(-1.4deg)}50%{transform:rotate(1.4deg)}}'
    + '.sl-hello{text-align:center;max-width:560px;margin:8px auto 18px;line-height:1.45}.sl-hero{display:flex;gap:16px;align-items:flex-end;margin:4px 0 12px}.sl-hero>div{flex:1;min-width:0}.sl-hero .sl-art{width:136px;height:147px;flex:none}.sl-big{font-family:Caveat,"Playpen Sans Hebrew","Playpen Sans Arabic",system-ui,sans-serif;font-size:36px;font-weight:700;line-height:1.05}'
    + '.sl-bar{height:14px;border:2px solid #2f2a26;border-radius:9px 7px 10px 8px;background:#fff;overflow:hidden;margin:8px 0 6px}.sl-bar i{display:block;height:100%;background:#e08a4c}'
    + '.sl-btn{min-height:46px;border-radius:22px 18px 24px 16px;border:2px solid rgba(193,68,14,.7);background:#fffdf6;color:#a8380a;font:inherit;font-size:18px;padding:6px 17px;cursor:pointer}.sl-btn.go{background:#c1440e;border-color:#c1440e;color:#fff;box-shadow:0 3px 0 #8a2e0a}.sl-btn:disabled{opacity:.55;cursor:default}.sl-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}'
    + '.sl-f{display:block;margin:0 0 14px}.sl-f>span,.sl-lab{display:block;font-size:17px;color:#5c4a3d;margin:0 0 3px}:is(.sl-card) :is(input,select,textarea){box-sizing:border-box;border:2px solid #2f2a26;border-radius:12px 9px 13px 10px;background:#fff;color:#2f2a26;font:inherit;font-size:18px;min-height:46px;padding:6px 11px;max-width:100%}.sl-f :is(input,textarea){width:100%}.sl-card textarea{min-height:76px;resize:vertical}.sl-card input[type=checkbox]{width:26px;height:26px;min-height:0;flex:none;accent-color:#c1440e;margin:0}'
    + '.sl-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}.sl-kinds{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px;margin:0 0 14px}.sl-kind{border:2px solid rgba(47,42,38,.45);border-radius:13px 10px 14px 11px;background:#fffdf6;font:inherit;font-size:16px;line-height:1.15;color:#2f2a26;padding:6px 6px 8px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px}.sl-kind .sl-art{width:52px;height:56px}.sl-kind.on{border-color:#2f2a26;background:#f7d17c;box-shadow:0 0 0 1.5px #2f2a26}'
    + '.sl-step{border:2px solid rgba(47,42,38,.5);border-radius:12px 9px 13px 10px;background:#fffdf6;padding:8px;margin:0 0 8px}.sl-step input.sl-st{flex:1;min-width:0;width:0}.sl-step .sl-what{margin-top:0}.sl-step .sl-row{margin:7px 0 0;font-size:17px;gap:7px;flex-wrap:nowrap}.sl-step select{flex:1;min-width:0;width:0}.sl-step label{flex:none}.sl-step input[type=number]{width:66px}.sl-x{flex:none;margin-inline-start:auto;width:44px;height:44px;border:none;background:none;color:#a8380a;font:inherit;font-size:20px;cursor:pointer}'
    + '.sl-sug{display:flex;flex-direction:column;gap:6px;margin:-6px 0 14px}.sl-sug button{text-align:start;border:2px solid rgba(47,42,38,.4);border-radius:11px 9px 12px 10px;background:#fffdf6;font:inherit;font-size:17px;color:#2f2a26;min-height:44px;padding:4px 10px;cursor:pointer;overflow-wrap:anywhere}'
    + '.sl-task>.sl-when{flex:none;color:#5c4a3d}.sl-card #slW{width:150px}.sl-end{margin-top:18px}.sl-rec{margin-top:-6px}.sl-rec .sl-x{margin:0}.sl-more{margin-bottom:14px}'
    + '.sl-safe{font-size:16.5px;line-height:1.4;background:#fff3cf;border:2px solid #2f2a26;border-radius:11px 9px 13px 10px;padding:8px 12px;margin:4px 0 12px}.sl-check{display:flex;gap:11px;align-items:center;margin:0 0 12px;cursor:pointer}.sl-foot{position:sticky;bottom:0;margin:0 -16px;padding:10px 16px calc(12px + var(--bottom-safe,0px));background:#fdf6e6;border-top:2px solid #2f2a26}.sl-foot .sl-btn{width:100%}[data-low] .sl-foot{position:static}'
    + '.sl-log{list-style:none;margin:0;padding:0}.sl-log>li{display:flex;gap:10px;align-items:flex-start;border-top:1.5px dashed rgba(47,42,38,.35);padding:9px 0}.sl-log>li:first-child{border-top:none}.sl-log>li>div{flex:1;min-width:0;line-height:1.4;overflow-wrap:anywhere;white-space:pre-line}.sl-log small{display:block;font-size:15.5px;color:#5c4a3d}.sl-photo{display:block;max-width:100%;max-height:340px;border:2.2px solid #2f2a26;border-radius:8px 6px 9px 7px;margin-top:4px}.sl-nophoto{display:block;font-size:16px;color:#5c4a3d}'
    + '.sl-old{list-style:none;margin:0;padding:0}.sl-old button{display:flex;gap:10px;align-items:center;width:100%;min-height:58px;background:none;border:none;border-top:1.5px dashed rgba(47,42,38,.35);font:inherit;color:#2f2a26;text-align:start;cursor:pointer;padding:4px 0}.sl-old li:first-child button{border-top:none}.sl-old .sl-art{width:42px;height:46px;flex:none}.sl-old span{min-width:0;overflow-wrap:anywhere;line-height:1.25}.sl-old small{display:block;font-size:15.5px;color:#5c4a3d}'
    + '.sl-card :is(button,input,select,textarea):focus-visible{outline:3px solid #1a5fb4;outline-offset:2px}.sl-sub{color:#5c4a3d;font-size:16.5px;line-height:1.4;margin:2px 0}.sl-link{background:none;border:none;padding:6px 0;min-height:44px;font:inherit;font-size:18px;color:#a8380a;text-decoration:underline;text-underline-offset:3px;cursor:pointer;text-align:start;overflow-wrap:anywhere}';
  // ── the shelf ──
  function taskHtml(x, p, named) {
    return '<li class="sl-task"><span><bdi>' + say(x.t) + '</bdi>' + (named || x.due < mealToday() ? '<small>' + (named ? '<bdi>' + escH(p.n) + '</bdi>' : '') + escH(x.due < mealToday() ? (named ? ' \u00b7 ' : '') + waSay('since {1}', whenSay(x.due)) : '') + '</small>' : '') + '</span>'
      + '<button type="button" class="sl-ok" onclick="slowDone(\'' + x.id + '\')" aria-label="' + escA(waSay('Done') + ': ' + waSay(x.t) + ', ' + p.n) + '">\u2713</button></li>';
  }
  function spotHtml(p) {
    var t = tasks(p), tag = isReady(p) ? '<span class="sl-tag ok">' + say('It may be ready') + '</span>' : t.length ? '<span class="sl-tag" dir="auto">' + say(t[0].t) + (t.length > 1 ? ' +' + (t.length - 1) : '') + '</span>' : '';
    return '<button type="button" class="sl-spot" onclick="slowOne(\'' + p.id + '\')"><span class="sl-stand">' + art(p.k, progress(p)) + '</span><span class="sl-plank" aria-hidden="true"></span><span class="sl-name" dir="auto">' + escH(p.n) + '</span><span class="sl-day">' + escH(daySay(p)) + '</span>' + tag + '</button>';
  }
  function homeHtml() {
    var on = active(), old = finished(), due = []; on.forEach(function (p) { tasks(p).forEach(function (x) { due.push([x, p]); }); });
    return '<div class="sl-in">' + (!on.length ? '<p class="sl-hello">' + say('For what takes days or weeks: pickles, dried meat, a cure, a sourdough starter. Each one stands on this shelf, says what to do today, and keeps its notes, photos and weight.') + '</p>' : '')
      + (due.length ? '<section class="sl-paper"><h3 class="sl-h">' + say('To do today') + '</h3><ul class="sl-tasks">' + due.map(function (d) { return taskHtml(d[0], d[1], true); }).join('') + '</ul></section>' : on.length ? '<p class="sl-hello">' + say('Nothing to do today. They are doing it by themselves.') + '</p>' : '')
      + '<div class="sl-shelves">' + on.map(spotHtml).join('') + '<button type="button" class="sl-spot sl-new" onclick="slowMake()"><span class="sl-stand"><span class="sl-plus" aria-hidden="true">+</span></span><span class="sl-plank" aria-hidden="true"></span><span class="sl-name">' + say('Start a project') + '</span></button></div>'
      + (old.length ? '<h3 class="sl-h">' + say('Finished') + '</h3><ul class="sl-old">' + old.map(function (p) { return '<li><button type="button" onclick="slowOne(\'' + p.id + '\')">' + art(p.k, 1) + '<span><bdi>' + escH(p.n) + '</bdi><small>' + escH(tookSay(p)) + (p.m ? ' \u00b7 ' + escH(p.m.slice(0, 80)) : '') + '</small></span></button></li>'; }).join('') + '</ul>' : '') + '</div>';
  }
  // ── one project ──
  function bellPrefs() { var d = null; try { d = JSON.parse(localStorage.getItem(BELL) || 'null'); } catch (e) {} return { h: d && /^\d\d:\d\d$/.test(d.h) ? d.h : '09:00', on: (d && d.on) || {} }; }
  function bellKeep(d) { try { localStorage.setItem(BELL, JSON.stringify(d)); } catch (e) {} bellsSoon(); return d; }
  function bellNote() {
    var st = bellState();
    return st === 'install' ? 'On an iPhone or iPad, reminders need the app on the Home Screen: Share \u2192 Add to Home Screen, then open it from there.'
      : st === 'blocked' ? 'Notifications from this app are blocked in this device\u2019s settings, so it reminds you only when you open it.'
      : st === 'unable' || !bellServerOn() || !(window._fbUser || iosCan('timers')) ? 'On this device it reminds you when you open the app.' : '';
  }
  function bellHtml(on) {
    var b = bellPrefs(), note = bellNote();
    return '<label class="sl-check"><input type="checkbox" id="slBell"' + (on ? ' checked' : '') + ' onchange="slowBell(this.checked)"><span>' + say('Remind me on this phone or computer') + '</span></label>'
      + '<label class="sl-f" id="slHourRow"' + (on ? '' : ' hidden') + '><span>' + say('At what time') + '</span><input type="time" id="slHour" value="' + b.h + '" onchange="slowHour(this.value)"></label>' + (note ? '<p class="sl-sub" dir="auto">' + say(note) + '</p>' : '');
  }
  function lineHtml(e) {
    var p = M[e.p] || {}, l = e.y === 'w' && p.g && e.g ? Math.round((p.g - e.g) / p.g * 100) : null;
    return '<li><div><small>' + escH(waSay('Day {1}', dayOf(p, e.d)) + ' \u00b7 ' + mealFmt(e.d, { weekday: 'short', day: 'numeric', month: 'short' })) + '</small>' + (e.y === 'w' ? '\u2696\uFE0F ' + escH(gSay(e.g)) + (l !== null ? ' \u00b7 ' + say(l >= 0 ? '{1}% lighter' : '{1}% heavier', Math.abs(l)) : '') : '<bdi>' + escH(e.t) + '</bdi>')
      + (e.y === 'i' ? '<span data-slowimg="' + e.i + '">' + photoHtml(e.i) + '</span>' : '') + '</div><button type="button" class="sl-x" onclick="slowDrop(\'' + e.id + '\')" aria-label="' + escA(waSay('Take this line out')) + '">\u2715</button></li>';
  }
  function oneHtml(p) {
    var t = tasks(p), l = lost(p), w = weights(p.id), log = of('e', p.id).sort(function (a, b) { return b.d < a.d ? -1 : b.d > a.d ? 1 : b.o - a.o; }), r = p.r ? planFindRecipe(p.r) : null;
    var next = p.z ? [] : steps(p.id).map(function (s) { return { t: s.t, on: nextOf(s, p) }; }).filter(function (x) { return x.on; }).sort(function (a, b) { return a.on < b.on ? -1 : 1; }).slice(0, 4), weigh = !!p.g || KIND[p.k][3];
    return '<div class="sl-one"><div class="sl-hero">' + art(p.k, progress(p)) + '<div><div class="sl-big">' + (p.z ? say('Finished') : escH(daySay(p))) + '</div><div class="sl-sub">' + escH(p.z ? tookSay(p) : waSay('Began on {1}, should be ready on {2}', mealDayShort(p.b), mealFmt(readyOn(p), { weekday: 'long', day: 'numeric', month: 'short' }))) + '</div>'
      + '<div class="sl-bar" aria-hidden="true"><i style="width:' + Math.round(Math.min(1, Math.max(0, progress(p))) * 100) + '%"></i></div>' + (l !== null ? '<div class="sl-sub">' + escH(waSay('It weighs {1}: {2}% less than at the start', gSay(w[w.length - 1].g), l) + (p.o ? '. ' + waSay('The aim is {1}%', p.o) : '')) + '</div>' : '')
      + (r || p.r ? (r ? '<button type="button" class="sl-link" dir="auto" onclick="slowRecipe()">\u{1F4D6} ' + escH(r.name || p.n) + '</button>' : '') : '') + '</div></div>'
      + (p.m ? '<p class="sl-paper" dir="auto">' + escH(p.m) + '</p>' : '')
      + (isReady(p) ? '<section class="sl-paper"><h3 class="sl-h">' + say('It may be ready: taste it') + '</h3><div class="sl-row"><button type="button" class="sl-btn go" onclick="slowFinish()">' + say('Finish it') + '</button><button type="button" class="sl-btn" onclick="slowLonger()">' + say('Give it more days') + '</button></div></section>' : '')
      + (t.length ? '<section class="sl-paper"><h3 class="sl-h">' + say('To do today') + '</h3><ul class="sl-tasks">' + t.map(function (x) { return taskHtml(x, p, false); }).join('') + '</ul></section>' : '')
      + (next.length ? '<h3 class="sl-h">' + say('What comes next') + '</h3><ul class="sl-tasks">' + next.map(function (x) { return '<li class="sl-task"><span><bdi>' + say(x.t) + '</bdi></span><span class="sl-when">' + escH(whenSay(x.on)) + '</span></li>'; }).join('') + '</ul>' : '')
      + '<h3 class="sl-h">' + say('Diary') + '</h3>' + (p.z ? '' : (weigh ? '<div class="sl-row"><input type="text" inputmode="decimal" id="slW" placeholder="' + escA(imp() ? waSay('Ounces') : waSay('Grams')) + '" aria-label="' + escA(waSay('What it weighs now') + ' (' + (imp() ? waSay('Ounces') : waSay('Grams')) + ')') + '"><button type="button" class="sl-btn" onclick="slowWeigh()">\u2696\uFE0F ' + say('Write the weight') + '</button></div>' : '')
        + '<label class="sl-f"><textarea id="slNote" dir="auto" maxlength="500" placeholder="' + escA(waSay('What you did, how it smells, how it tastes\u2026')) + '" aria-label="' + escA(waSay('A note for the diary')) + '"></textarea></label><div class="sl-row"><button type="button" class="sl-btn" onclick="slowNote()">\u270F\uFE0F ' + say('Write it down') + '</button><button type="button" class="sl-btn" onclick="document.getElementById(\'slFile\').click()">\u{1F4F7} ' + say('Add a photo') + '</button><input type="file" id="slFile" accept="image/*" hidden onchange="slowPhoto(this)"></div>')
      + (log.length ? '<ul class="sl-log">' + log.map(lineHtml).join('') + '</ul>' : '<p class="sl-sub">' + say('Nothing written yet.') + '</p>')
      + (p.z ? '' : '<h3 class="sl-h">' + say('Reminders') + '</h3>' + bellHtml(!!bellPrefs().on[p.id]))
      + '<div class="sl-row sl-end">' + (p.z ? '<button type="button" class="sl-btn go" onclick="slowAgain()">' + say('Make it again') + '</button>' : (isReady(p) ? '' : '<button type="button" class="sl-btn" onclick="slowFinish()">' + say('Finish it') + '</button>') + '<button type="button" class="sl-btn" onclick="slowEdit()">' + say('Change the project') + '</button>')
      + '<button type="button" class="sl-btn" onclick="slowRemove()">\u{1F5D1}\uFE0F ' + say('Remove') + '</button></div></div>';
  }
  function draw() {
    var a = el('slowBody'), b = el('slowOneBody'), p = open1 && M[open1], f = document.activeElement;
    if (a) a.innerHTML = homeHtml();
    if (!b) return false;
    if (!p) { closeM('slowOneOverlay'); return false; }
    var keepId = f && b.contains(f) && f.id, note = el('slNote') && el('slNote').value, wt = el('slW') && el('slW').value;   // what is being written stays through a redraw (another phone's change)
    el('slowOneOverlayTitle').textContent = p.n; b.innerHTML = oneHtml(Object.assign({ id: open1 }, p));
    if (el('slNote') && note) el('slNote').value = note; if (el('slW') && wt) el('slW').value = wt;
    if (keepId && el(keepId)) try { el(keepId).focus({ preventScroll: true }); } catch (e) {}
    Array.prototype.forEach.call(b.querySelectorAll('[data-slowimg]'), function (n) { var id = n.getAttribute('data-slowimg'); if (!(imgs[id] && imgs[id].url)) photo(id); });
    return true;
  }
  function put(id, title, body, z) {   // under the recipe windows: a recipe opens over it (as the meal plan)
    var ov = mealWindow(id, 'sl-card', mealTop(id, title) + body, z), vw = el('viewOverlay');
    if (!z && vw && vw.parentNode) vw.parentNode.insertBefore(ov, vw); else document.body.appendChild(ov);
    return atTitle(ov);
  }
  window.slowOpen = function (what) {
    css('slowCss', CSS2); legalFonts(); load(); prune();
    if (what && what.make) return window.slowMake(what);
    put('slowOverlay', '\u{1F3FA} Slow projects', '<div id="slowBody"></div>'); draw(); listen(); flush();
    if (typeof insightCount === 'function') insightCount('slow');
    if (what && what.id && M[what.id]) window.slowOne(what.id);
    return el('slowOverlay');
  };
  window.slowOne = function (id) { if (!M[id]) return false; open1 = id; put('slowOneOverlay', '\u{1F3FA}', '<div id="slowOneBody"></div>'); return draw(); };
  window.slowRecipe = function () { var p = M[open1]; return !!(p && p.r) && planOpenRid(p.r); };
  window.slowDone = function (sid) {
    var s = M[sid], p = s && M[s.p]; if (!p) return false;
    if (s.t === 'Weigh it' && !(el('slowOneBody') && open1 === s.p)) window.slowOne(s.p);
    if (s.t === 'Weigh it') { var w = el('slW'); if (w) { if (gRead(w.value)) return window.slowWeigh(); w.focus(); toast(waSay('Write what it weighs now.'), 4000); return false; } }
    var was = Object.assign({}, s), ops = {}, back = {}; ops[sid] = Object.assign({}, s, { z: mealToday() }); back[sid] = was; apply(ops);
    toastAction(waSay('Done: {1}', waSay(s.t)), waSay('Undo'), function () { if (M[sid]) apply(back); }, 6000);
    return true;
  };
  function full(n) { if (Object.keys(M).length + n <= FULL) return false; toast(waSay('The slow projects are full. Remove a finished one to make room.'), 6000); return true; }
  function room(pid) { if (full(1)) return false; if (of('e', pid).length < LINE_MAX) return true; toast(waSay('This diary is full. Take a line out to add another.'), 6000); return false; }
  function line(o) { var ops = {}; ops[newId('e')] = Object.assign({ p: open1, d: mealToday(), o: Date.now() }, o); return ops; }
  window.slowNote = function () { var n = el('slNote'), t = n && n.value.trim(); if (!t) { if (n) n.focus(); return false; } if (!room(open1)) return false; n.value = ''; apply(line({ y: 'n', t: t })); return true; };
  window.slowWeigh = function () {
    var n = el('slW'), g = n && gRead(n.value), p = M[open1]; if (!g || !p) { if (n) n.focus(); return false; } if (!room(open1)) return false;
    n.value = ''; var ops = line({ y: 'w', g: g }); if (!p.g) ops[open1] = Object.assign({}, p, { g: g });
    steps(open1).forEach(function (s) { if (s.t === 'Weigh it' && dueOf(s, p)) { var x = Object.assign({}, M[s.id], { z: mealToday() }); ops[s.id] = x; } });
    apply(ops); return true;
  };
  window.slowPhoto = async function (inp) {
    var f = inp.files && inp.files[0], at = open1; inp.value = ''; if (!f || !room(at)) return false;
    try {
      var d = await shopPhotoMake(f), pid = 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), ops = {};
      await kvPut(KV + pid, d); imgs[pid] = { url: shopImgUrl(d) }; if (HID) PH[pid] = 1;
      ops[newId('e')] = { p: at, d: mealToday(), o: Date.now(), y: 'i', i: pid, t: '' }; apply(ops); return true;
    } catch (e) { syncLog('error', 'A photo could not be added to a slow project', String((e && e.message) || e).slice(0, 120)); toast(waSay('This photo could not be read. Try another one.'), 5000); return false; }
  };
  window.slowDrop = async function (id) {
    var e = M[id]; if (!e) return false;
    if (e.y === 'i') { if (await askConfirm({ icon: '\u{1F5D1}\uFE0F', title: waSay('Take this photo out?'), message: waSay('It is deleted for the whole kitchen.'), okLabel: waSay('Take it out'), danger: true }) !== true) return false; }
    var ops = {}, back = {}; ops[id] = null; back[id] = Object.assign({}, e); apply(ops);
    if (e.y !== 'i') toastAction(waSay('Taken out of the diary.'), waSay('Undo'), function () { apply(back); }, 6000);
    return true;
  };
  window.slowLonger = async function () {
    var p = M[open1]; if (!p) return false;
    var n = await askChoice(p.n, [{ value: '1', label: waSay('One more day') }, { value: '2', label: waSay('Two more days') }, { value: '3', label: waSay('Three more days') }, { value: '7', label: waSay('One more week') }], { icon: '\u{1F3FA}', title: waSay('How much longer?') });
    if (!n || !M[open1]) return false;
    var l = lost(Object.assign({ id: open1 }, p)), ops = {}; ops[open1] = Object.assign({}, p, { l: Math.max(1, between(p.b, mealToday()) + Number(n)), o: p.o && l !== null && l >= p.o ? 0 : p.o }); apply(ops); return true;
  };
  window.slowFinish = async function () {
    var id = open1, p = M[id]; if (!p) return false;
    var note = await askPrompt(waSay('How did it turn out? What would you do differently next time? (You may leave it empty.)'), p.m || '', { icon: '\u{1F389}', title: waSay('Finish it'), okLabel: waSay('Put it with the finished ones'), cancelLabel: waSay('Not yet') });
    if (note === null || note === false || note === undefined || !M[id]) return false;
    var ops = {}; ops[id] = Object.assign({}, M[id], { z: mealToday(), m: String(note || '').trim() }); apply(ops); toast(waSay('Enjoy it! It is kept under Finished, and can be made again with one tap.'), 6000); return true;
  };
  window.slowRemove = async function () {
    var id = open1, p = M[id]; if (!p) return false;
    if (HID && !hhMayDelete() && p.w !== (window._fbUser && _fbUser.uid)) { toast(waSay('Only the person who started it, or whoever runs the kitchen, can remove it.'), 6000); return false; }
    if (await askConfirm({ icon: '\u{1F5D1}\uFE0F', title: waSay('Remove this project?'), message: waSay('“{1}” goes for the whole kitchen, with its diary and photos. This cannot be undone.', p.n), okLabel: waSay('Remove'), danger: true }) !== true) return false;
    return wipe([id]);
  };
  function wipe(ids) { var ops = {}; Object.keys(M).forEach(function (k) { if (ids.indexOf(k) >= 0 || ids.indexOf(M[k].p) >= 0) ops[k] = null; }); if (ids.indexOf(open1) >= 0) closeM('slowOneOverlay'); apply(ops); return true; }
  function prune() { var n = Object.keys(M).length, old = finished(); while (n > ALL_MAX && old.length) { var p = old.pop(); n -= 1 + of('s', p.id).length + of('e', p.id).length; wipe([p.id]); } }   // the oldest finished ones go first
  // ── starting one, changing one ──
  function stepRow(s, i) {
    var every = [[0, 'only once'], [1, 'every day'], [2, 'every 2 days'], [3, 'every 3 days'], [7, 'every week'], [14, 'every 2 weeks']]; if (!every.some(function (x) { return x[0] === s.v; })) every.push([s.v, 'once in {1} days']);
    return '<div class="sl-step" data-i="' + i + '"><div class="sl-row sl-what"><input type="text" dir="auto" maxlength="80" class="sl-st" value="' + escA(waSay(s.t)) + '" placeholder="' + escA(waSay('What to do')) + '" aria-label="' + escA(waSay('What to do')) + '"><button type="button" class="sl-x" onclick="slowStepDrop(' + i + ')" aria-label="' + escA(waSay('Take this step out')) + '">\u2715</button></div><div class="sl-row"><label>' + say('from day') + ' <input type="number" min="1" max="400" inputmode="numeric" class="sl-sd" value="' + s.d + '"></label><select class="sl-sv" aria-label="' + escA(waSay('How often')) + '">'
      + every.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === s.v ? ' selected' : '') + '>' + say(x[1], x[0]) + '</option>'; }).join('') + '</select></div></div>';
  }
  function readForm() {   // the form's fields into `form`
    if (!form || !el('slName')) return form;
    form.n = str(el('slName').value, 80); form.b = ISO.test(el('slStart').value) ? el('slStart').value : form.b; form.l = Math.round(num(el('slDays').value, 1, 400));
    if (el('slG')) { form.g = gRead(el('slG').value); form.o = Math.round(num(el('slGoal').value, 0, 90)); }
    Array.prototype.forEach.call(document.querySelectorAll('#slowEditOverlay .sl-step'), function (n) { var s = form.steps[+n.getAttribute('data-i')], t = str(n.querySelector('.sl-st').value, 80); if (!s) return; if (t !== waSay(s.t)) s.t = t; s.d = Math.round(num(n.querySelector('.sl-sd').value, 1, 400)); s.v = Number(n.querySelector('.sl-sv').value) || 0; });
    return form;
  }
  function formDraw(focus) {
    var b = el('slowEditBody'), K = KIND[form.k], r = form.r && planFindRecipe(form.r); if (!b) return false;
    b.innerHTML = '<div class="sl-kinds" role="group" aria-label="' + escA(waSay('What is it?')) + '">' + Object.keys(KIND).map(function (k) { return '<button type="button" class="sl-kind' + (k === form.k ? ' on' : '') + '" aria-pressed="' + (k === form.k) + '" onclick="slowKind(\'' + k + '\')">' + art(k, 0.4) + '<span>' + say(KIND[k][1]) + '</span></button>'; }).join('') + '</div>'
      + '<label class="sl-f"><span>' + say('Its name') + '</span><input type="text" id="slName" dir="auto" maxlength="80" autocomplete="off" value="' + escA(form.n) + '" placeholder="' + escA(waSay('A name, or one of your recipes')) + '" oninput="slowSuggest()"></label><div class="sl-sug" id="slSug"></div>'
      + (r ? '<div class="sl-row sl-rec"><span dir="auto">\u{1F4D6} ' + escH(r.name || '') + '</span><button type="button" class="sl-x" onclick="slowUnlink()" aria-label="' + escA(waSay('Without the recipe')) + '">\u2715</button></div>' : '')
      + '<div class="sl-two"><label class="sl-f"><span>' + say('Began on') + '</span><input type="date" id="slStart" value="' + form.b + '"></label><label class="sl-f"><span>' + say('Ready after (days)') + '</span><input type="number" id="slDays" min="1" max="400" inputmode="numeric" value="' + form.l + '"></label></div>'
      + (K[3] ? '<div class="sl-two"><label class="sl-f"><span>' + say(imp() ? 'Weight at the start (ounces)' : 'Weight at the start (grams)') + '</span><input type="text" id="slG" inputmode="decimal" value="' + gBack(form.g) + '"></label><label class="sl-f"><span>' + say('Ready when it is lighter by (%)') + '</span><input type="number" id="slGoal" min="0" max="90" inputmode="numeric" value="' + (form.o || '') + '"></label></div>' : '')
      + '<div class="sl-lab">' + say('What to do along the way') + '</div>' + form.steps.map(stepRow).join('') + (form.steps.length < STEP_MAX ? '<button type="button" class="sl-btn sl-more" onclick="slowStepAdd()">' + say('+ Add a step') + '</button>' : '')
      + (form.id ? '' : bellHtml(form.bell)) + '<p class="sl-safe" dir="auto">' + say('The app counts the days and reminds you. It cannot tell whether food is safe to eat: follow a tested recipe for the salt, the temperature and the time, and when in doubt, throw it out.') + '</p>'
      + '<div class="sl-foot"><button type="button" class="sl-btn go" id="slGo" onclick="slowSave()">' + say(form.id ? 'Save the changes' : 'Put it on the shelf') + '</button></div>';
    if (focus) { var f = b.querySelector(focus); if (f) f.focus(); }
    return true;
  }
  function readySteps(k) { return KIND[k][5].map(function (s) { return { t: s[0], d: s[1], v: s[2], z: '' }; }); }
  function sameSteps(k) { var a = readySteps(k); return form.steps.length === a.length && a.every(function (s, i) { var f = form.steps[i]; return f.t === s.t && f.d === s.d && f.v === s.v; }); }
  window.slowMake = function (what) {
    what = what || {}; css('slowCss', CSS2); legalFonts(); load();
    if (!what.id && active().length >= ON_MAX) { toast(waSay('The shelf is full: {1} projects at once. Finish or remove one first.', ON_MAX), 6000); return false; }
    if (!what.id && full(1 + STEP_MAX)) return false;
    var p = what.id && M[what.id], k = p ? p.k : KIND[what.make] ? what.make : 'pickle';
    form = p && !what.again ? Object.assign({ id: what.id, steps: steps(what.id).map(function (s) { return { id: s.id, t: s.t, d: s.d, v: s.v, z: s.z }; }) }, p)
      : { id: '', k: k, n: p ? p.n : str(what.name, 80), r: p ? p.r : what.rid || '', b: mealToday(), l: p ? p.l : KIND[k][2], g: 0, o: p ? p.o : KIND[k][4], bell: true, steps: p ? steps(what.id).map(function (s) { return { t: s.t, d: s.d, v: s.v, z: '' }; }) : readySteps(k) };
    put('slowEditOverlay', form.id ? 'Change the project' : 'Start a slow project', '<div id="slowEditBody"></div>', 1250);
    return formDraw();
  };
  window.slowKind = function (k) {   // another kind brings its own days and steps, unless they were changed by hand
    if (!KIND[k] || !form) return false; readForm(); var was = form.k, days = form.l === KIND[was][2], goal = form.o === KIND[was][4], st = sameSteps(was);
    form.k = k; if (!form.id) { if (days) form.l = KIND[k][2]; if (st) form.steps = readySteps(k); } if (goal) form.o = KIND[k][4]; if (!KIND[k][3]) form.o = 0;
    return formDraw('.sl-kind.on');
  };
  window.slowStepAdd = function () { readForm(); form.steps.push({ t: '', d: 1, v: 0, z: '' }); formDraw(); var all = document.querySelectorAll('#slowEditOverlay .sl-st'); if (all.length) all[all.length - 1].focus(); return true; };
  window.slowStepDrop = function (i) { readForm(); form.steps.splice(i, 1); return formDraw(); };
  window.slowSuggest = function () {   // a name that is one of the kitchen's recipes: linked with one tap
    var box = el('slSug'), q = cowPlain(el('slName').value).trim(); if (!box) return false;
    form.sug = q.length < 2 || form.r ? [] : mealCandidates().filter(function (x) { return !isCollection(x.r) && cowPlain(x.name).indexOf(q) >= 0; }).slice(0, 4);
    box.innerHTML = form.sug.map(function (x, i) { return '<button type="button" onclick="slowLink(' + i + ')"><span aria-hidden="true">\u{1F4D6}</span> <span dir="auto">' + escH(x.name) + '</span></button>'; }).join('');
    // v41.71 — the names found are seen: over a phone's keyboard the window has room for a few lines, so its name goes up under the title
    // (and in a computer's low window, whose button would lie on them)
    var card = box.closest('.sl-card'), last = box.lastElementChild; if (card && last && last.getBoundingClientRect().bottom > Math.min(card.getBoundingClientRect().bottom, card.querySelector('.sl-foot').getBoundingClientRect().top) - 6)
      card.scrollTop += el('slName').closest('label').getBoundingClientRect().top - card.querySelector('.pl-top').getBoundingClientRect().bottom - 6;
    return true;
  };
  window.slowLink = function (i) { var x = form.sug && form.sug[i]; if (!x) return false; readForm(); form.n = str(x.name, 80); form.r = x.rid; return formDraw(); };
  window.slowUnlink = function () { readForm(); form.r = ''; return formDraw(); };
  window.slowSave = function () {
    readForm(); var f = form; if (!f) return false;
    if (!f.n) { toast(waSay('Give it a name.'), 4000); if (el('slName')) el('slName').focus(); return false; }
    var id = f.id || newId('p'), was = M[f.id] || {}, ops = {}, had = f.id ? steps(f.id).map(function (s) { return s.id; }) : [], got = [];
    ops[id] = { n: f.n, k: f.k, r: f.r, b: f.b, l: f.l, g: f.g, o: f.o, z: was.z || '', m: was.m || '', w: was.w || (window._fbUser && _fbUser.uid) || '', at: was.at || Date.now() };
    f.steps.filter(function (s) { return s.t; }).forEach(function (s, i) { var sid = s.id || newId('s') + i.toString(36); got.push(sid); ops[sid] = { p: id, t: s.t, d: s.d, v: s.v, z: s.z, o: i }; });
    had.forEach(function (sid) { if (got.indexOf(sid) < 0) ops[sid] = null; });
    if (!f.id && f.bell) { var b = bellPrefs(); b.on[id] = 1; bellKeep(b); if (bellState() === 'ask' && !bellNote()) bellAllow(); }
    form = null; closeM('slowEditOverlay'); apply(ops);
    if (!f.id) { if (typeof insightCount === 'function') insightCount('slow.start'); if (el('slowOverlay')) window.slowOne(id); else toastAction(waSay('On the shelf: {1}', f.n), waSay('Open it'), function () { ['viewOverlay', 'linkedViewOverlay'].forEach(function (o) { var w = el(o); if (w && w.classList.contains('open')) closeM(o); }); window.slowOpen({ id: id }); }, 8000); }
    return id;
  };
  window.slowEdit = function () { return window.slowMake({ id: open1 }); };
  window.slowAgain = function () { return window.slowMake({ id: open1, again: true }); };
  // ── 🔔 reminders of this device ──
  window.slowBell = function (on) {
    if (el('slHourRow')) el('slHourRow').hidden = !on;
    if (form && el('slowEditOverlay')) form.bell = !!on; else { var b = bellPrefs(); if (on) b.on[open1] = 1; else delete b.on[open1]; bellKeep(b); }
    if (on && /^(ask|off)$/.test(bellState()) && !bellNote()) return bellAllow().then(function (v) { bellsSoon(); return v; });
    return Promise.resolve(true);
  };
  window.slowHour = function (v) { if (!/^\d\d:\d\d$/.test(v)) return false; var b = bellPrefs(); b.h = v; bellKeep(b); return true; };
  function bellPlan(now) {   // the next ten days with something to do, one reminder a day for all the projects
    var b = bellPrefs(), t = mealToday(), hm = b.h.split(':'), out = [];
    for (var i = 0; i <= 30 && out.length < 10; i++) {
      var iso = mealPlus(t, i), d = mealDate(iso), what = [], who = {}; d.setHours(+hm[0], +hm[1], 0, 0); if (d.getTime() <= now + 60000) continue;
      active().forEach(function (p) {
        if (!b.on[p.id]) return;
        steps(p.id).forEach(function (s) { if (i === 0 ? dueOf(s, p) : dueAt(s, p, iso)) { what.push(p.n + ': ' + waSay(s.t)); who[p.id] = 1; } });
        if (readyOn(p) === iso) { what.push(p.n + ': ' + waSay('It may be ready: taste it')); who[p.id] = 1; }
      });
      var ids = Object.keys(who); if (what.length) out.push({ key: 'slow:' + iso + (ids.length === 1 ? ':' + ids[0] : ''), at: d.getTime(), text: what.join(' \u00b7 ').slice(0, 200) });
    }
    return out;
  }
  async function bells() {
    if (window._selfTestRunning && !window._bellUnderTest) return 0;
    var now = Date.now(), sent = {}, plan = bellPlan(now), want = {}; try { sent = JSON.parse(localStorage.getItem(SENT) || '{}') || {}; } catch (e) {}
    plan.forEach(function (x) { want[x.key] = x.at + '|' + x.text; });
    var gone = Object.keys(sent).filter(function (k) { return want[k] !== sent[k]; }); gone.forEach(function (k) { delete sent[k]; });
    if (gone.length) bellCancel(gone.filter(function (k) { return !want[k]; }));
    for (var i = 0; i < plan.length; i++) { var x = plan[i]; if (sent[x.key]) continue; if (!await bellSet(x.key, x.at - Date.now(), '\u{1F3FA} ' + waSay('Slow projects'), x.text, 1)) break; sent[x.key] = want[x.key]; }
    try { localStorage.setItem(SENT, JSON.stringify(sent)); } catch (e) {}
    return Object.keys(sent).length;
  }
  function bellsSoon() { clearTimeout(bellT); if (window._selfTestRunning) return; bellT = setTimeout(function () { bells().catch(function (e) { syncLog('error', 'A slow project\u2019s reminder could not be set', String((e && e.message) || e).slice(0, 120)); }); }, 2500); }
  // As the app opens (slowWake, index.html): the kitchen's latest, today's line once a day, the reminders renewed
  window.slowTick = async function () {
    load(); if (live(HID)) try { var hid = HID, s = await Promise.race([ref(hid).get(), wait(5000)]); if (s && s.exists && HID === hid) news(s); flush(); } catch (e) {}
    bellsSoon(); var due = []; active().forEach(function (p) { tasks(p).forEach(function (x) { due.push(waSay(x.t) + ' (' + p.n + ')'); }); if (isReady(p)) due.push(waSay('It may be ready: taste it') + ' (' + p.n + ')'); });
    var told = ''; try { told = localStorage.getItem(TOLD) || ''; } catch (e) {}
    if (!due.length || told === mealToday() || el('slowOverlay')) return due.length;
    try { localStorage.setItem(TOLD, mealToday()); } catch (e) {}
    toastAction('\u{1F3FA} ' + due.slice(0, 2).join(' \u00b7 ') + (due.length > 2 ? ' +' + (due.length - 2) : ''), waSay('Open'), function () { window.slowOpen(); }, 12000);
    return due.length;
  };
  window.slowClosed = function (id) { if (id === 'slowOverlay') { if (unsub) { try { unsub(); } catch (e) {} } unsub = null; var o = el('slowOneOverlay'); if (o) o.remove(); open1 = ''; } if (id === 'slowOneOverlay') open1 = ''; if (id === 'slowEditOverlay') form = null; };
  // Another account signs in on this device (localCopyClear): nothing of the last one's stays in this page
  window.slowForgetHere = function () { M = {}; Q = {}; PH = {}; HID = null; Object.keys(imgs).forEach(function (k) { if (imgs[k].url) try { URL.revokeObjectURL(imgs[k].url); } catch (e) {} }); imgs = {}; clearTimeout(bellT); };
  window.slowState = function () { return { M: M, Q: Q, PH: PH, HID: HID, form: form, open1: open1 }; };
  window.slowTest = { load: load, apply: apply, tasks: tasks, next: nextOf, dueOf: dueOf, bellPlan: bellPlan, bells: bells, clean: clean, flush: flush, art: art, KIND: KIND, lost: lost, isReady: isReady, of: of, prune: prune, reset: window.slowForgetHere };

  // ═══ 🚒 THE KITCHEN FIRE BRIGADE (v41.72) ══════════════════════════════════
  // Tony, 31 Dec 2026, of seven ideas: "5" — "One red button for when something goes wrong: too salty, the sauce split, the caramel turned
  // hard. Short answers by hand, no typing, and it works without a connection." A drawn house with a window for each trouble and a fire
  // engine in front of it: a tap, the ladder goes up to the window, and the answer opens. Four real emergencies stand over the roof, with
  // no ladder and no jokes. Nothing is asked of the AI or of the network; index.html fetches this file ahead, so that it is here offline.
  // WHERE THE FACTS COME FROM (31 Dec 2026): fire, the U.S. Fire Administration, Illinois Extension; burns and cuts, the NHS, the Red Cross;
  // gas, WorkSafe New Zealand, Con Edison (they put leaving before windows); frozen meat and 74 °C, the USDA; chocolate, beans, custard, too
  // sweet (no salt), America's Test Kitchen; dough, stuck cakes, whipped cream, King Arthur Baking; the potato, Robert Wolke's measurements;
  // jam, Oregon State and Penn State Extension; honey (45 °C), Southern Cross University. Where sources differ, the careful one is written.
  var HOUSE = [['taste', 'The taste', '#f8dcb4'], ['pots', 'Pots and sauces', '#f6c9b0'], ['sweets', 'Sweets', '#f7cfd8'], ['oven', 'Dough and baking', '#f3e2b0'], ['side', 'Rice, pasta and vegetables', '#d3e6bd'], ['meat', 'Meat and fish', '#c9dfe8'], ['shelf', 'The cupboard', '#e0d3ec']];
  // a trouble: [its floor ('' = a real emergency), its name, what to do now, good to know]
  var FIX = {
    fire: ['', 'Fire in a pan or in the oven', ['Turn off the heat, if you can reach it safely. Never pour water on burning oil.', 'A pan: slide a metal lid or a baking tray over it. Do not move it, and leave it covered until it is cold.', 'An oven or a microwave: turn it off and keep its door closed.', 'Not out at once? Everyone out, close the door behind you, and call the fire brigade.']],
    gas: ['', 'A smell of gas', ['No flame and no switches, not even the light: a spark is enough.', 'Everyone out. Turn off the gas only if it is on your way.', 'Call the gas company or the fire brigade from outside, and go back in only when they say so.']],
    burn: ['', 'A burn or a scald', ['Hold it under cool running water for 20 minutes. No ice, no butter, no oil.', 'Meanwhile take off rings and clothes near it, but nothing that is stuck to the skin. Then cover it loosely with cling film.', 'See a doctor if it is bigger than the person\u2019s hand, white or charred, or on the face, and always when a small child is burned.']],
    cut: ['', 'A cut that bleeds', ['Press a clean cloth firmly on the cut, and keep pressing for several minutes without looking.', 'When it has stopped: rinse it under clean running water, dry it and cover it with a plaster.', 'Get help at once if the blood spurts or does not stop. See a doctor if the cut is deep, if something is stuck in it, or if the finger feels numb.']],

    salty: ['taste', 'Too salty', ['Add more of everything else, without salt: water, unsalted stock, tomatoes, cream, rice or beans.', 'Lemon juice, a spoon of yogurt or a pinch of sugar hides a little of the salt.'], 'A potato in the pot drinks salty water, not the salt: it hardly helps.'],
    hot: ['taste', 'Too spicy', ['Stir in something mild and fatty: yogurt, cream, coconut milk or tahini.', 'Add more of everything else and a pinch of sugar, and serve it with rice or bread.'], 'If your mouth is on fire, drink milk. Water does not help.'],
    sour: ['taste', 'Too sour', ['Add a pinch of sugar or a spoon of cream or butter, stir and taste.', 'Still sour? A pinch of baking soda for the whole pot. It foams for a moment; taste before you add more.'], 'Go easy on the baking soda: too much of it takes away the taste of the food.'],
    sweet: ['taste', 'Too sweet', ['Add lemon juice or vinegar, a few drops at a time, and taste.', 'Add more of everything that is not sweet. A dessert likes something sour beside it: yogurt or berries.'], 'Do not cover it with salt: it can make the sweetness stronger.'],
    bitter: ['taste', 'Too bitter', ['Add a very small pinch of salt: it hides bitterness.', 'Then a little sugar, cream or a few drops of lemon, and taste each time.'], 'Burnt garlic and burnt spices stay bitter: take them out and make that part again.'],
    greasy: ['taste', 'Swimming in fat', ['Let it stand for a few minutes until the fat comes up. Tilt the pot and lift the fat off with a spoon.', 'No hurry? Put it in the fridge: the fat sets on top and comes off in one piece.'], 'Paper towel laid on the soup for a second drinks up the last drops.'],

    burnt: ['pots', 'Burnt at the bottom', ['Off the heat. Do not stir and do not scrape.', 'Pour what comes out by itself into a clean pot, and taste. If it tastes of smoke, it cannot be saved.'], 'The pot: cover the bottom with water, add two spoons of baking soda, boil it and let it cool. Then it comes off.'],
    thin: ['pots', 'The sauce is too thin', ['Boil it without a lid and stir: the water leaves and the taste stays.', 'In a hurry: mix a tablespoon of cornstarch with two tablespoons of cold water, stir it into a cup (240 ml) of boiling sauce, and cook it for one minute.'], 'Salt it only when it is thick: a sauce that boils down gets saltier.'],
    lumps: ['pots', 'Too thick or lumpy', ['Too thick: whisk in hot water, stock or milk, a little at a time.', 'Lumpy: press the sauce through a sieve, or give it ten seconds in the blender.'], 'Starch and flour go into cold water first, never straight into the hot sauce.'],
    mayo: ['pots', 'Mayonnaise has split', ['Take a clean bowl, a new egg yolk and a teaspoon of water, and whisk.', 'Whisk the split sauce into it: drop by drop at first, then in a thin stream.'], 'It works for hollandaise too, over warm water. At the first sign of oil, one tablespoon of water may be enough.'],
    curdled: ['pots', 'The cream sauce curdled', ['Off the heat at once, and whisk in a splash of hot cream or milk.', 'Still grainy? Blend it, and warm it gently without boiling.'], 'Cream goes in at the end and does not boil. Sour cream and yogurt curdle first.'],
    custard: ['pots', 'The custard has lumps of egg', ['Pour it out of the hot pot into a cold bowl at once.', 'Blend it until it is smooth, or press it through a sieve.'], 'Low heat, and a spoon that never stops. It is ready before it boils, when it coats the spoon.'],

    seized: ['sweets', 'The chocolate seized', ['A drop of water did it, and more water mends it: stir in boiling water, one teaspoon at a time, until it is smooth.', 'Now it is a chocolate sauce: for ice cream, for hot chocolate, for drizzling. For coating, start with new chocolate.'], 'A dry bowl, a dry spoon, no lid, and water that only simmers under the bowl.'],
    crystals: ['sweets', 'The caramel is all crystals', ['Pour in half a cup of water, and keep it on low heat until not one crystal is left.', 'Then boil it again, and this time do not stir.'], 'It starts with the sugar on the side of the pot: brush it down with a wet brush.'],
    hardcaramel: ['sweets', 'The caramel turned hard', ['Back on low heat with two spoons of water or cream, and stir until it melts. Stand back: it spits, and it burns.', 'For soft caramels, take it off a little earlier this time: at about 117 °C (242 °F).'], 'A pot coated with hard caramel: fill it with water and boil it. It cleans itself.'],
    cream: ['sweets', 'The whipped cream is grainy', ['Stop the mixer. Fold in a few spoons of fresh cream by hand, until it is smooth.', 'Lumps swimming in water? Keep whipping: it is butter now. Drain it, salt it, and put it on bread.'], 'Cold cream, a cold bowl, and the last minute by hand.'],
    whites: ['sweets', 'The egg whites do not whip', ['Still liquid? There is fat or yolk in the bowl. Start again with new whites, in a bowl wiped with lemon juice.', 'Dry and crumbly? You went too far. Add one more egg white and whisk gently until they shine.'], 'Break each egg over a cup first: then one yolk does not spoil them all.'],
    jam: ['sweets', 'The jam does not set', ['Let it cool before you judge it: jam is always runny while it is hot.', 'Still runny? Boil it again with the juice of a lemon. Drop a little on a plate from the freezer: it is ready when it wrinkles under your finger.'], 'It never set? You have made syrup, for pancakes and yogurt.'],

    norise: ['oven', 'The dough does not rise', ['Give it warmth and time: in a switched-off oven, beside a bowl of hot water, for another hour.', 'Nothing at all? The yeast is dead. Roll the dough out thin, oil it and bake it as flatbread.'], 'Test the yeast before you bake: in warm water with a pinch of sugar it foams within ten minutes.'],
    sticky: ['oven', 'The dough is too sticky', ['Let it rest for twenty minutes: the flour goes on drinking.', 'Then wet or oil your hands instead of adding flour. Still impossible? One spoon of flour at a time.'], 'Half an hour in the fridge makes almost any dough easier to handle.'],
    stuck: ['oven', 'The cake is stuck in the tin', ['Wait ten minutes, run a thin knife around the edge, turn it over and jiggle it from side to side.', 'Still holding on? Put it back in the cooling oven for ten minutes, or stand the tin on a towel soaked in very hot water.'], 'It broke? Layer the pieces in glasses with cream and fruit, and call it a trifle.'],
    sunk: ['oven', 'The cake is raw in the middle', ['Still in the oven? Cover it with foil, turn the oven down a little, and bake it until a toothpick comes out clean.', 'Already cold, and sunk? Cut out the middle and fill it with cream and fruit.'], 'Keep the oven closed for the first half of the baking.'],
    drycake: ['oven', 'The cake is dry', ['Boil equal parts of sugar and water, prick the cake all over and brush the warm syrup on it. Juice or coffee will do too.', 'Cover it and leave it until tomorrow: the syrup spreads through it.'], 'Hopelessly dry? Crumble it: for chocolate balls, for a cheesecake base, or over ice cream.'],
    brown: ['oven', 'It browns too fast', ['Lay foil loosely over it, and move it to a lower shelf.', 'Turn the oven down by 20 °C (35 °F), and give it more time.'], 'Many ovens are hotter than they say. A small oven thermometer tells.'],

    ricehard: ['side', 'The rice is still hard', ['Sprinkle a quarter of a cup of boiling water over it, put the lid back, and give it five minutes on the lowest heat.', 'Turn off the heat and leave it for ten minutes, with a clean towel under the lid.'], 'Every look under the lid lets the steam out.'],
    ricemush: ['side', 'The rice is mushy', ['Spread it on a tray and put it in a low oven for a few minutes, so that the water can leave.', 'Or give it another job: rice pudding, patties, or a thick soup.'], 'Less water next time, and rinse the rice until the water runs clear.'],
    pasta: ['side', 'The pasta is one big lump', ['Pour boiling water over it and pull it apart with two forks, or toss it in the hot sauce.', 'No use? Into a dish with sauce and cheese, and into the oven.'], 'It sticks in the first two minutes: a lot of water, and stir right at the start.'],
    veg: ['side', 'The vegetables are overcooked', ['Drain them and put them in ice water at once: that stops the cooking.', 'Already soft? Mash them with butter or olive oil, or make them a soup.'], 'Take them out while they still have a bite: they go on cooking in their own heat.'],
    mash: ['side', 'The mash has turned to glue', ['Stop stirring: it cannot be undone, and stirring makes it worse.', 'Spread it thin in a dish, with butter and cheese on top, and bake it until it is golden.'], 'Use a masher or a sieve, never a blender: it sets the starch free.'],
    beans: ['side', 'The beans stay hard', ['Stir in a quarter of a teaspoon of baking soda for half a kilo of beans, and go on cooking.', 'Keep tomatoes, lemon, vinegar and wine out until the beans are soft: acid keeps them hard.'], 'Very old beans may never soften. Soak them overnight, and do not store them for years.'],

    tough: ['meat', 'The meat is tough', ['A stew: it needs more time, not more heat. Lid on, low heat, another hour, and taste again.', 'A steak or a roast: slice it very thin, across the grain.'], 'Some cuts are made for slow cooking. The butcher\u2019s cow, under Tools, says which.'],
    drymeat: ['meat', 'The meat is dry', ['Slice it thin and let it lie in hot stock or gravy for a few minutes.', 'Or pull it apart with two forks and mix it with a sauce, for sandwiches.'], 'Take meat out a little early: it goes on cooking while it rests.'],
    raw: ['meat', 'The chicken is raw inside', ['Back into the oven, or into the pan with a little water and a lid. In a hurry, cut it into smaller pieces first.', 'It is ready at 74 °C (165 °F) in its thickest part.'], 'Wash the board, the knife and your hands before you touch anything else.'],
    frozen: ['meat', 'The meat is still frozen', ['In a closed bag, in cold water. Change the water every half hour: half a kilo takes about an hour.', 'Cook it straight away. It can also be cooked while still frozen: that takes about half as long again.'], 'Not on the counter and not in hot water: the outside spoils while the inside is still ice.'],
    fish: ['meat', 'The fish sticks to the pan', ['Leave it alone: when its crust is ready, it lets go by itself.', 'Then slide a thin spatula under it. It broke? Take it apart, and serve it with the sauce on top.'], 'Dry the fish well, heat the pan, then the oil, and only then the fish.'],
    patties: ['meat', 'Patties or falafel fall apart', ['Put the mixture in the fridge for half an hour.', 'Still loose? An egg or a few spoons of breadcrumbs. For falafel, a few spoons of chickpea flour.'], 'Fry one first, as a test. Falafel wants dried chickpeas that were soaked, not canned ones.'],

    jar: ['shelf', 'The jar does not open', ['Hold the lid under hot running water for half a minute, dry it, and turn it with a rubber glove on.', 'Slip the edge of a spoon under the lid and lift gently until it clicks: now there is air inside.'], 'A sticky rim holds as hard as a vacuum. Wipe it before you close the jar.'],
    sugar: ['shelf', 'The brown sugar is a rock', ['Cover it with a damp paper towel, and warm it in the microwave for 20 seconds at a time.', 'No hurry? Close it in a box with a slice of bread, and wait until tomorrow.'], 'It hardens as it dries: keep it in a closed box.'],
    honey: ['shelf', 'The honey has gone hard', ['Stand the open glass jar in warm water, up to 45 °C (113 °F), and stir now and then.', 'Give it time, and do not boil it: heat spoils its taste.'], 'It has not gone bad: most honey turns to crystals sooner or later.']
  };
  // …and its drawing, in pen like the cow (64 × 64)
  function q(d, f, w, more) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + (w === 0 ? 'none' : INK) + '" stroke-width="' + (w || 2.3) + '" stroke-linejoin="round" stroke-linecap="round"' + (more || '') + '/>'; }
  function o(x, y, r, f, w, ry) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + (ry || r) + '" fill="' + f + '" stroke="' + (w === 0 ? 'none' : INK) + '" stroke-width="' + (w || 2) + '"/>'; }
  function at(x, y, turn, s) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + turn + ')">' + s + '</g>'; }
  function pot(c, y) { y = y || 28; return q('M12 ' + y + 'H52V48Q52 56 44 56H20Q12 56 12 48Z', c) + q('M8 ' + y + 'H56M12 ' + (y + 7) + 'H6M52 ' + (y + 7) + 'H58', '', 3); }
  function bowl(c) { return q('M8 32H56Q55 55 32 55Q9 55 8 32Z', c); }
  function pan() { return q('M4 41H44Q44 51 35 51H13Q4 51 4 41Z', '#6d6660') + q('M44 43L61 37', '', 4.5); }
  function jarOf(c, lid) { return q('M17 20H47V50Q47 57 40 57H24Q17 57 17 50Z', '#fff') + q('M19 31Q32 28 45 31V50Q45 55 40 55H24Q19 55 19 50Z', c, 0) + q('M17 20H47V50Q47 57 40 57H24Q17 57 17 50Z') + q('M15 12H49V20H15Z', lid); }
  function flame(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + q('M0 0C-11 -2 -13 -14 -4 -26C-4 -18 1 -18 2 -24C12 -15 12 -3 0 0Z', '#f2851e') + q('M0 -2C-6 -3 -6 -9 -1 -14C5 -9 6 -4 0 -2Z', '#ffd84a', 0) + '</g>'; }
  function steam(x, y) { return q('M' + x + ' ' + y + 'q-4-4 0-8t0-8M' + (x + 11) + ' ' + y + 'q-4-4 0-8t0-8', '', 2); }
  function whisk(x, y, turn) { return at(x, y, turn, q('M0 -22V-6', '', 4) + q('M0 -6Q-11 4 0 16Q11 4 0 -6M0 -6Q-4 5 0 16Q4 5 0 -6', '#fff8', 1.8)); }
  function face(x, y, sad) { return o(x - 6, y, 1.9, INK, 0) + o(x + 6, y, 1.9, INK, 0) + q(sad ? 'M' + (x - 4) + ' ' + (y + 8) + 'q4-4 8 0' : 'M' + (x - 4) + ' ' + (y + 5) + 'q4 4 8 0', '', 1.9); }
  var PIC = {
    fire: function () { return flame(13, 41, .75) + flame(35, 41, .8) + flame(24, 41, 1.15) + pan(); },
    gas: function () { return q('M15 33Q6 33 8 25Q9 18 17 19Q20 8 32 11Q43 8 46 18Q56 17 56 26Q56 33 47 33Z', '#d3e2a4') + q('M20 25q4-4 8 0t8 0t8 0', '', 1.9) + q('M22 41q-3-4 0-7M42 41q-3-4 0-7M32 41q-3-4 0-7', '', 1.8) + q('M18 48H46V43H18ZM8 56H56V48H8Z', '#8d959b') + o(20, 52, 1.8, INK, 0) + o(32, 52, 1.8, INK, 0) + o(44, 52, 1.8, INK, 0); },
    burn: function () { return q('M4 8H30Q42 8 42 20V25H32V21Q32 18 28 18H4Z', '#b9c4cc') + q('M37 30v5M33 32v7M41 32v7', '', 2.4, ' style="stroke:#2f7fc1"') + q('M4 42H42Q49 42 49 47Q49 52 42 52H30Q30 60 20 60H4Z', '#f5cfb0') + o(37, 46.5, 5, '#e2442f', 0, 2.8); },
    cut: function () { return q('M20 62V22Q20 8 32 8Q44 8 44 22V62Z', '#f5cfb0') + q('M26 21Q32 12 38 21V25Q32 28 26 25Z', '#fbe6d6', 1.8) + at(32, 41, -14, q('M-20 -6H20V6H-20Z', '#e3a873') + q('M-7 -6H7V6H-7Z', '#f7e3c8', 1.6)) + q('M53 18Q47 27 53 29Q59 27 53 18Z', '#d2382a', 1.9); },
    salty: function () { return at(43, 16, -128, q('M-8 -4H8L10 15H-10Z', '#fff') + q('M-8 -4Q-8 -13 0 -13Q8 -13 8 -4Z', '#b9c4cc')) + o(27, 27, 1.5, '#fff', 1.4) + o(33, 31, 1.5, '#fff', 1.4) + o(23, 32, 1.5, '#fff', 1.4) + o(29, 35, 1.5, '#fff', 1.4) + pot('#e98a5b', 39); },
    hot: function () { return q('M15 17Q24 13 28 23Q35 43 57 49Q38 60 23 43Q12 30 15 17Z', '#dd3524') + q('M22 25Q25 34 31 40', '', 2, ' style="stroke:#fff"') + q('M15 18Q21 12 24 17Q17 14 11 6', '#5f9e3a', 3) + flame(47, 32, .85); },
    sour: function () { return q('M5 34Q12 14 32 14Q52 14 59 34Q52 54 32 54Q12 54 5 34Z', '#fbdc3c') + q('M18 27l8 4-8 4M46 27l-8 4 8 4M23 45q3-5 6-1t6 0t6 1', '', 2.4); },
    sweet: function () { return q('M20 32L6 22Q9 32 6 42ZM44 32L58 22Q55 32 58 42Z', '#ffd1dc') + o(32, 32, 14, '#f27a9b', 2.3) + q('M32 32q0-5 5-4t3 8t-10 1t-1-12t11 1', '', 2, ' style="stroke:#fff"'); },
    bitter: function () { return o(32, 32, 24, '#cfdc8f', 2.3) + q('M18 24l8 3-8 3M46 24l-8 3 8 3', '', 2.2) + q('M20 41Q32 34 44 41', '', 2.3) + q('M27 39V49Q32 55 37 49V39', '#ef7f8b') + q('M32 40v7', '', 1.6); },
    greasy: function () { return steam(26, 22) + bowl('#dd8f4a') + o(32, 32, 24, '#f0b75f', 2.3, 6) + o(22, 32, 5, '#ffeb8f', 1.6, 2.4) + o(35, 34, 6, '#ffeb8f', 1.6, 2.4) + o(44, 31, 4, '#ffeb8f', 1.6, 2); },
    burnt: function () { return q('M20 23Q11 22 14 14Q16 7 24 9Q30 1 38 7Q48 5 48 13Q51 21 43 23Z', '#a8a29c') + pot('#8fb0bd') + q('M12 45Q18 41 23 45T34 45T45 45T52 44V48Q52 56 44 56H20Q12 56 12 48Z', INK); },
    thin: function () { return q('M50 4L45 28', '', 4) + q('M17 28H47Q46 44 32 44Q18 44 17 28Z', '#b9c4cc') + o(32, 28, 15, '#c9793f', 2.2, 4) + q('M23 47Q20 53 23 54Q26 53 23 47ZM33 50Q30 57 33 58Q36 57 33 50ZM42 46Q39 52 42 53Q45 52 42 46Z', '#d99257', 1.7); },
    lumps: function () { return whisk(43, 19, 24) + bowl('#7fb3c8') + o(32, 32, 24, '#f7e9c6', 2.3, 6.5) + o(18, 31, 4, '#fff', 1.7, 3) + o(28, 34, 4.4, '#fff', 1.7, 3.2) + o(40, 33, 3.6, '#fff', 1.7, 2.8); },
    mayo: function () { return jarOf('#fbf3cf', '#5f9ec2') + q('M19 31Q32 28 45 31V41L39 38L34 43L28 38L23 42L19 39Z', '#f3c832', 1.8) + face(32, 47, true); },
    curdled: function () { return steam(26, 21) + pot('#d86f52') + q('M12 28Q32 38 52 28', '#fff8e4', 2) + o(20, 28, 3.4, '#fff', 1.6, 2.6) + o(28, 30, 3.8, '#fff', 1.6, 2.8) + o(37, 29, 3.2, '#fff', 1.6, 2.6) + o(45, 28, 3.2, '#fff', 1.6, 2.4) + face(32, 43, true); },
    custard: function () { return q('M46 22L61 7', '', 5) + o(27, 37, 23, '#6d6660', 2.4) + o(27, 37, 18, '#837b74', 1.5) + q('M14 35Q14 25 23 27Q30 20 36 27Q45 28 41 37Q44 46 34 46Q26 53 20 46Q11 45 14 35Z', '#ffe27a') + q('M20 34q4-4 8 0M29 40q4-4 8-1M19 42q4 3 7 0', '', 1.7); },
    seized: function () { return at(37, 20, 14, q('M-15 -13H15V12L7 8L1 13L-6 9L-15 12Z', '#7a4527') + q('M-15 -1H15M-5 -13V9M5 -13V9', '', 1.6)) + q('M10 54Q6 43 18 43Q22 35 32 40Q42 34 46 43Q58 44 54 54Q32 62 10 54Z', '#5a3019') + o(24, 47, 1.8, '#b98662', 0) + o(38, 45, 1.8, '#b98662', 0) + o(33, 52, 1.8, '#b98662', 0); },
    crystals: function () { return pot('#8fb0bd') + q('M12 28Q32 34 52 28V32Q32 38 12 32Z', '#e39a2b', 1.6) + q('M20 25L16 18L20 9L25 18ZM33 25L28 14L34 3L40 14ZM45 25L41 19L46 11L50 19Z', '#eaf6fb') + q('M20 9V25M34 3L33 25M46 11L45 25', '', 1.2); },
    hardcaramel: function () { return q('M8 40L26 31L44 40L26 50Z', '#f2b04a') + q('M8 40V50L26 60V50Z', '#d98a24') + q('M44 40V50L26 60V50Z', '#c07518') + at(44, 21, 36, q('M-2 -3H2V20H-2Z', '#c99a63') + q('M-11 -12H11V-2H-11Z', '#8d959b')) + q('M20 27l-3-5M27 25V19M13 32l-6-3', '', 2); },
    cream: function () { return q('M11 33Q8 23 19 23Q18 13 29 14Q30 4 37 9Q45 13 42 20Q54 20 53 33Z', '#fff') + q('M22 25q6 3 11-1M31 16q4 2 8 0', '', 1.7) + bowl('#e6a0b4') + o(20, 30, 1.6, INK, 0) + o(31, 28, 1.6, INK, 0) + o(43, 29, 1.6, INK, 0); },
    whites: function () { return at(20, 18, -24, q('M-12 4Q-12 -14 0 -14Q12 -14 12 4L6 0L1 6L-5 0Z', '#f7e6d2')) + at(47, 21, 30, q('M-10 2Q-9 -12 0 -12Q10 -12 10 2L4 6L-1 1L-6 6Z', '#f7e6d2')) + q('M5 48Q8 39 22 42Q32 34 43 42Q60 40 59 49Q53 59 33 56Q12 60 5 48Z', '#fff') + o(33, 47, 7.5, '#f8b933', 2, 5); },
    jam: function () { return at(28, 27, -28, '<g transform="translate(-32 -34)">' + jarOf('#c62f49', '#f2d7a0') + '</g>') + q('M9 23Q3 32 7 39Q3 50 10 55Q30 62 46 56Q56 53 47 48Q30 50 18 47Q12 38 14 30Z', '#c62f49'); },
    norise: function () { return bowl('#7fb3c8') + q('M12 33Q32 26 52 33Q32 39 12 33Z', '#f6e3bd') + q('M27 16H35L27 25H35M40 6H46L40 13H46', '', 2.4) + q('M22 43q3 3 6 0M36 43q3 3 6 0', '', 2); },
    sticky: function () { return q('M14 12H50V24H14ZM14 15H6V21H14M50 15H58V21H50', '#d9a86c') + q('M19 24Q22 38 14 47H50Q42 38 45 24H39Q40 34 35 40Q31 33 33 24H27Q28 35 24 40Q22 32 25 24Z', '#f6e3bd') + q('M5 55Q8 45 32 46Q56 45 59 55Q32 61 5 55Z', '#f6e3bd'); },
    stuck: function () { return q('M14 10H50L55 40H9Z', '#a9b3ba') + q('M9 40H55V46H9Z', '#b9773d') + q('M22 17L20 33M32 17V33M42 17L44 33', '', 1.6) + q('M20 52v6M32 51v8M44 52v6', '', 2.4) + q('M17 56l3 3 3-3M29 57l3 3 3-3M41 56l3 3 3-3', '', 2); },
    sunk: function () { return q('M9 31Q13 21 22 27Q32 43 42 27Q51 21 55 31V49H9Z', '#c98545') + q('M9 31Q13 21 22 27Q32 43 42 27Q51 21 55 31Q48 30 43 34Q32 48 21 34Q16 30 9 31Z', '#f7e2c4', 1.8) + q('M4 53H60', '', 3.4) + face(32, 45, true); },
    drycake: function () { return q('M6 30L46 14Q57 18 58 30Z', '#f3c77c') + q('M6 30H58V50H6Z', '#e0a552') + q('M6 40H58', '', 2, ' style="stroke:#fff3da"') + q('M18 30l3 6-4 5 3 9M36 30l-3 5 4 6-3 9M50 30l2 7-4 6', '', 1.8) + o(13, 56, 1.7, '#c98a3a', 1.2) + o(28, 58, 1.7, '#c98a3a', 1.2) + o(44, 57, 1.7, '#c98a3a', 1.2); },
    brown: function () { return q('M8 6H56V58H8Z', '#dfe4e6') + q('M8 17H56', '', 2) + o(17, 11.5, 2.4, '#fff', 1.6) + o(26, 11.5, 2.4, '#fff', 1.6) + o(47, 11.5, 2.4, '#e2442f', 1.6) + q('M14 23H50V51H14Z', '#f7b64c') + q('M20 46Q18 31 32 31Q46 31 44 46Z', '#4a2a18') + q('M18 46H46', '', 2.4) + q('M27 28q-2-2 0-4M36 28q-2-2 0-4', '', 1.6); },
    ricehard: function () { return q('M12 33Q14 15 32 15Q50 15 52 33Z', '#fff') + q('M20 26l4-2M29 21l3 2M39 22l3-2M25 30l4 0M35 28l4 1M45 28l3 1', '', 2) + bowl('#5f9ec2') + q('M40 18L58 3M45 21L62 8', '', 3); },
    ricemush: function () { return bowl('#5f9ec2') + q('M8 32Q10 18 32 18Q54 18 56 32Q59 42 53 45Q48 43 49 37Q44 35 40 38Q38 45 33 42Q32 36 24 37Q17 37 17 42Q15 50 10 47Q5 42 8 32Z', '#fff') + face(32, 26, true); },
    pasta: function () { return q('M32 26V60M22 4V14Q22 24 32 24Q42 24 42 14V4M32 4V22', '', 3) + o(32, 34, 19, '#f6d47a', 2.3, 15) + q('M15 31Q32 22 49 32M14 37Q32 29 50 38M18 43Q32 36 46 44M24 21Q15 33 25 47M39 21Q50 34 39 48', '', 1.7) + q('M46 45Q58 46 54 55Q50 60 44 57', '', 2.2, ' style="stroke:#d8a92f"'); },
    veg: function () { return q('M24 18Q38 12 40 25Q41 43 56 52Q38 58 28 41Q19 27 24 18Z', '#f28a2e') + q('M31 25l6-2M33 33l6-2M38 41l5-3', '', 1.7) + q('M27 18Q22 6 12 11Q14 18 9 23Q18 27 24 21Q19 30 9 35Q22 37 27 20Z', '#79a94b'); },
    mash: function () { return q('M32 2V17', '', 5) + q('M15 17H49V22H15Z', '#b9c4cc') + q('M18 22Q20 30 15 38H49Q44 30 46 22H41Q41 29 36 33Q32 28 34 22H29Q29 29 26 33Q22 28 23 22Z', '#f8e8b4') + pot('#d86f52', 38); },
    beans: function () { return at(20, 24, -20, q('M-14 0Q-15 -11 -3 -11Q12 -12 13 0Q12 10 5 7Q0 2 -5 7Q-13 10 -14 0Z', '#a8452f')) + at(44, 32, 30, q('M-13 0Q-14 -10 -3 -10Q11 -11 12 0Q11 9 5 6Q0 2 -5 6Q-12 9 -13 0Z', '#c0583b')) + at(23, 47, 8, q('M-14 0Q-15 -11 -3 -11Q12 -12 13 0Q12 10 5 7Q0 2 -5 7Q-13 10 -14 0Z', '#8f3522')) + q('M14 18l5 4 1 5M43 26l-3 5 3 4M20 41l4 4', '', 1.7, ' style="stroke:#fff"'); },
    tough: function () { return q('M4 55H60', '', 3.4) + q('M12 50V22Q21 26 30 21L36 33Q55 35 55 45V50Z', '#9a5a34') + q('M12 45H55V51H12Z', '#4a2a18') + q('M31 27l6-3M34 32l6-3', '', 2.2, ' style="stroke:#fff"') + q('M47 5V15M43 5V12Q43 16 47 16Q51 16 51 12V5M47 16V29', '', 2.2); },
    drymeat: function () { return q('M4 53H60', '', 3.4) + q('M8 42Q6 22 26 20Q50 16 56 34Q59 48 46 49H18Q9 49 8 42Z', '#a3613c') + q('M18 24l4 8-5 6 4 10M33 20l-2 8 5 7-3 13M46 23l-2 9 4 5-2 11M22 32l9-2M36 35l8-3', '', 1.8) + o(50, 11, 6, '#fbdc3c', 2) + q('M50 1v1M60 11h-1M41 4l1 1M41 18l1-1M59 4l-1 1', '', 2.2); },
    raw: function () { return q('M38 38L52 52M52 52Q50 58 55 59Q59 60 59 55Q60 50 52 52', '#fff', 4) + q('M38 42Q24 50 13 39Q3 26 14 15Q26 5 37 14Q46 23 42 38Z', '#e3a05a') + o(24, 26, 11, '#f7a5a5', 2, 10) + o(24, 26, 4.6, '#e2596a', 0, 4) + q('M55 8L31 24', '', 3.4, ' style="stroke:#8d959b"') + o(55, 8, 5.5, '#fff', 2) + q('M55 8V5', '', 1.6); },
    frozen: function () { return q('M10 22L32 10L54 22V46L32 58L10 46Z', '#cdeaf6') + q('M19 32Q21 24 31 26Q43 24 45 35Q43 44 33 42Q21 45 19 32Z', '#d8574f') + o(36, 34, 2.6, '#fff', 1.4) + q('M10 22L32 33L54 22M32 33V58', '', 1.7, ' opacity=".55"') + q('M14 27l5 3M48 41l3-2M37 15l5 3', '', 2.2, ' style="stroke:#fff"'); },
    fish: function () { return q('M8 31Q24 15 41 29L52 20Q49 30 53 38L41 34Q24 47 8 31Z', '#8cc0d6') + o(17, 29, 1.9, INK, 0) + q('M25 25q4 6 0 12M31 25q3 5 0 10', '', 1.7) + pan() + q('M13 38v4M20 40v3M28 40v3M35 37v5', '', 2.2); },
    patties: function () { return q('M4 34Q6 22 28 23L23 30L28 36L23 45Q5 46 4 34Z', '#9a5a34') + q('M36 26Q58 22 60 35Q58 47 33 47L38 40L33 33Z', '#8a4d2b') + o(29, 52, 2, '#9a5a34', 1.3) + o(18, 54, 1.7, '#9a5a34', 1.3) + o(41, 55, 2.2, '#9a5a34', 1.3) + o(12, 28, 1, '#e9c79f', 0) + o(17, 37, 1.1, '#e9c79f', 0) + o(47, 31, 1.1, '#e9c79f', 0) + o(51, 40, 1, '#e9c79f', 0) + q('M31 12v5M23 14l2 4M39 14l-2 4', '', 2.2); },
    jar: function () { return '<g transform="translate(0 4)">' + jarOf('#8fbf4d', '#d8a92f') + q('M26 40q0-6 4-6t4 6v10q0 4-4 4t-4-4zM37 42q0-5 3-5t3 5v8', '#b7d77d', 1.7) + '</g>' + q('M12 10Q32 -2 52 9M52 9l-2-6M52 9l-6 1', '', 2.6); },
    sugar: function () { return q('M8 46L14 25L30 16L49 22L57 43L41 56L18 56Z', '#a56a36') + q('M14 25L28 32L49 22M28 32L24 56M28 32L45 40L57 43M45 40L41 56', '', 1.8) + o(20, 41, 1.5, '#e9c79f', 0) + o(35, 45, 1.5, '#e9c79f', 0) + o(34, 25, 1.5, '#e9c79f', 0) + q('M50 14l3-5M56 19l5-2M44 11V6', '', 2.2); },
    honey: function () { return q('M12 24H52Q58 42 47 58H17Q6 42 12 24Z', '#f2b233') + q('M9 17H55V24H9Z', '#f8dc93') + q('M32 17V-1', '', 4) + q('M20 38H44V48H20Z', '#fff8e4', 1.8) + q('M25 43H39', '', 2) + q('M16 24Q15 33 19 33Q22 32 21 24', '#ffd84a', 1.6); }
  };
  // v41.73 — seven more, for the kitchen's own advice (its form offers the others too)
  var MORE = { note: 'A note', apot: 'A pot', apan: 'A pan', abowl: 'A bowl', fridge: 'The fridge', knife: 'A knife', clock: 'A clock' };
  PIC.note = function () { return at(32, 33, -4, q('M-21 -22H21V15L11 25H-21Z', '#fffdf6') + q('M21 15H11V25', '#efe3c6', 1.8) + q('M-13 -8H12M-13 0H13M-13 8H4', '', 1.9)) + o(32, 11, 5, '#e2442f', 2); };
  PIC.apot = function () { return steam(26, 20) + pot('#7fb3c8') + q('M14 27Q32 18 50 27', '#cfd8dc', 2) + o(32, 21, 2.6, '#fff', 1.7); };
  PIC.apan = function () { return steam(18, 32) + pan(); };
  PIC.abowl = function () { return bowl('#7fb3c8') + o(32, 32, 24, '#fff3da', 2.3, 6) + at(46, 20, 28, q('M0 14V-14', '', 4)); };
  PIC.fridge = function () { return q('M16 5H48V57H16Z', '#dff1fa') + q('M16 24H48M21 57v4M43 57v4', '', 2.4) + q('M22 12v7M22 30v11', '', 3) + q('M34 34l5 5M39 34l-5 5', '', 1.8, ' style="stroke:#e2442f"'); };
  PIC.knife = function () { return at(32, 34, -38, q('M-28 5H12V-8Q-12 -10 -28 5Z', '#dfe6ea') + q('M12 -7H29Q32 -1 29 5H12Z', '#8a4d2b') + o(18, -1, 1.2, '#fff', 0) + o(25, -1, 1.2, '#fff', 0)); };
  PIC.clock = function () { return o(32, 34, 22, '#fff', 2.6) + q('M32 20V34L42 39', '', 3) + q('M32 14v3M32 51v3M12 34h3M49 34h3', '', 2) + q('M14 13L20 8M50 13L44 8', '', 3.4); };
  function pic(id, cls) { return '<svg class="' + (cls || 'fb-pic') + '" viewBox="0 0 64 64" aria-hidden="true" focusable="false">' + PIC[id]() + '</svg>'; }
  // the fire engine, with the cow at the wheel; its blue light goes round; and the hen, who goes up the ladder
  function hat(x, y, turn) { return at(x, y, turn || 0, q('M-13 2Q-12 -12 0 -12Q12 -12 13 2Z', '#d8301f') + q('M-17 2Q0 7 17 2', '', 3.4) + q('M-3 -9H3V-2Q0 1 -3 -2Z', '#ffd84a', 1.5)); }
  function truck() {
    return '<svg class="fb-truck" viewBox="0 0 230 104" aria-hidden="true" focusable="false"><g class="fb-light"><path d="M196 14L228 0V30Z" fill="#7cc4ff" opacity=".55"/><path d="M184 14L152 0V30Z" fill="#7cc4ff" opacity=".55"/></g>' + q('M183 22V13Q183 7 190 7Q197 7 197 13V22Z', '#2f7fc1')
      + q('M8 44H146V84H8Z', '#d8301f') + q('M146 22H200Q210 22 213 34L219 58Q222 62 222 68V84H146Z', '#d8301f') + q('M156 30H196Q202 30 204 38L208 56H156Z', '#dff1fa')
      + '<g transform="translate(179 50)">' + q('M-14 8Q-15 -10 0 -11Q15 -10 14 8Z', '#fbf4e6', 2) + q('M-13 -4L-22 -7Q-22 1 -13 2M13 -4L22 -7Q22 1 13 2', '#7a5a43', 1.7) + o(-5, -2, 1.9, INK, 0) + o(5, -2, 1.9, INK, 0) + o(0, 5, 8.5, '#f2b8ad', 1.7, 4.6) + '<g transform="translate(0 -9) scale(.72)">' + hat(0, 0) + '</g></g>'
      + q('M146 22V84M8 62H222', '', 2) + q('M8 66H146V73H8Z', '#ffd84a', 1.7) + q('M18 50H40V60H18ZM48 50H70V60H48Z', '#f7f2e8', 1.7) + o(130, 54, 6, '#f7f2e8', 1.8) + q('M130 48v12M124 54h12', '', 1.4) + q('M3 84H227', '', 4) + o(216, 74, 3.6, '#ffe58a', 1.6)
      + o(44, 88, 13.5, '#3a3430', 2.4) + o(44, 88, 5.6, '#d9d2c6', 1.8) + o(182, 88, 13.5, '#3a3430', 2.4) + o(182, 88, 5.6, '#d9d2c6', 1.8) + q('M78 44Q78 34 94 34Q110 34 110 44Z', '#8d959b') + '</svg>';
  }
  function hen() { return '<svg viewBox="0 0 60 70" aria-hidden="true" focusable="false">' + q('M25 58V67M35 58V67', '', 3, ' style="stroke:#e39a2b"') + q('M9 34Q2 22 12 18Q15 28 21 31Q26 24 31 24Q50 26 49 44Q46 60 30 60Q11 58 9 34Z', '#f3efe6') + q('M23 40Q31 38 35 45Q29 53 21 48Z', '#ded5c4', 1.8) + o(38, 24, 11.5, '#f3efe6', 2.2) + q('M48 22L58 26L48 29Z', '#f2b233', 1.8) + o(42, 22, 2, INK, 0) + q('M44 31Q42 38 47 37Q50 34 47 30Z', '#e0372b', 1.5) + hat(36, 15, -6) + '</svg>'; }

  var CSS3 = ':is(#fireOverlay,#fireOneOverlay,#fireEditOverlay,#whyEditOverlay){padding:0}.fb-card{box-sizing:border-box;overflow-y:auto;overflow-x:hidden;color-scheme:light;color:#2f2a26;font-family:"Patrick Hand","Varela Round","Playpen Sans Arabic",system-ui,sans-serif;font-size:18px;text-align:start;--sl-edge:max(14px,var(--left-safe,0px),var(--right-safe,0px))}'
    + '#fireOverlay>.fb-card{width:100%;max-width:none;height:100%;max-height:100%!important;margin:0;border-radius:0;box-shadow:none;padding:0;background:#bfe3f2 radial-gradient(circle at 88% 130px,#fff6c9 0 26px,#fff6c955 27px 44px,transparent 45px)}'
    + ':is(#fireOverlay,#fireOneOverlay,#fireEditOverlay,#whyEditOverlay) .pl-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:8px;margin:0;padding:max(10px,var(--top-safe,0px)) var(--sl-edge) 8px;background:#bfe3f2;border-bottom:2.5px solid #2f2a26}'
    + ':is(#fireOverlay,#fireOneOverlay,#fireEditOverlay,#whyEditOverlay) .ask-title{text-align:start}.fb-card .ask-title{flex:1;font-family:Caveat,"Playpen Sans Hebrew","Playpen Sans Arabic",system-ui,sans-serif;font-size:30px;font-weight:700;line-height:1.1;color:#8a1c10;margin:0;overflow-wrap:anywhere}.fb-card .ask-title:focus{outline:none}html .fb-card .pl-top .modal-close{background:#fff;color:#2f2a26;border:1.5px solid #2f2a26}'
    + '.fb-in{max-width:1000px;margin:0 auto;padding:12px var(--sl-edge) 0}.fb-real{background:#b3200f;border:2.5px solid #2f2a26;border-radius:14px 11px 15px 12px;padding:8px 10px 11px;color:#fff}.fb-real h3{font:inherit;font-size:18px;font-weight:700;margin:0 2px 7px;color:#fff}'
    + '.fb-sos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.fb-sos button{display:flex;align-items:center;gap:6px;min-height:56px;padding:4px 7px;border:2px solid #2f2a26;border-radius:12px 9px 13px 10px;background:#fff;color:#2f2a26;font:inherit;font-size:17px;font-weight:700;line-height:1.15;text-align:start;cursor:pointer;overflow-wrap:anywhere;-webkit-hyphens:auto;hyphens:auto;-webkit-hyphenate-limit-before:5;-webkit-hyphenate-limit-after:4;hyphenate-limit-chars:9 4 4}.fb-sos svg{flex:none;width:40px;height:40px}.fb-sos span{min-width:0}'
    + '.fb-ask{font-family:Caveat,"Playpen Sans Hebrew","Playpen Sans Arabic",system-ui,sans-serif;font-size:27px;font-weight:700;line-height:1.1;text-align:center;margin:14px 0 0;color:#2f2a26}'
    + '.fb-top{position:relative;padding-top:20px}.fb-cat{position:absolute;top:0;inset-inline-end:19%;width:104px;height:52px}.fb-roof{display:block;width:100%;height:78px;margin:4px 0 -3px;overflow:visible}.fb-house{border-inline:3px solid #2f2a26;margin:0 16px;background:#f8dcb4}.fb-floor{padding:0 10px 14px;border-bottom:3px solid #2f2a26;background:var(--w)}'
    + '.fb-sign{display:table;margin:0 auto 10px;padding:3px 18px 4px;background:#fffdf6;border:2.3px solid #2f2a26;border-top:none;border-radius:0 0 12px 10px;font-family:Caveat,"Playpen Sans Hebrew","Playpen Sans Arabic",system-ui,sans-serif;font-size:23px;font-weight:700;line-height:1.1;color:#8a1c10;text-align:center}'
    + '.fb-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 9px}.fb-win{position:relative;display:flex;flex-direction:column;align-items:stretch;background:none;border:none;padding:0;margin:0;font:inherit;color:#2f2a26;cursor:pointer;-webkit-tap-highlight-color:transparent}'
    + '.fb-pane{position:relative;display:flex;align-items:center;justify-content:center;height:84px;border:2.6px solid #2f2a26;border-radius:26px 24px 3px 3px;background:#fff7dc;box-shadow:inset 0 0 0 3px #fff,inset 0 9px 14px rgba(47,42,38,.13)}.fb-pane:after{content:"";position:absolute;inset:auto -5px -7px;height:7px;border:2.3px solid #2f2a26;border-radius:3px;background:#b9773d;box-sizing:border-box}.fb-pic{width:62px;height:62px}'
    + '.fb-name{margin-top:11px;font-size:16.5px;line-height:1.15;font-weight:700;text-align:center;overflow-wrap:break-word;-webkit-hyphens:auto;hyphens:auto;-webkit-hyphenate-limit-before:5;-webkit-hyphenate-limit-after:4;hyphenate-limit-chars:10 5 4}.fb-win.on .fb-pane{background:#ffe27a}.fb-pot{display:none;position:absolute;inset-inline-end:2px;bottom:0;width:26px;height:36px}.fb-win.ok .fb-pot{display:block}.fb-win.ok .fb-pane{background:#e3f4d3}'
    + '.fb-puff{position:absolute;top:-13px;left:50%;width:34px;height:30px;pointer-events:none;opacity:0}.fb-win.ok .fb-puff{display:none}'
    // v41.76 — the truck drives in from outside the street, and the street cuts it off there. In Hebrew and Arabic what lies outside on the left makes a window
    // wider, and the iPhone then left the window's title bar as far aside as the truck had stood (Tony, 31 Dec: 284 points, 16 − 300 exactly).
    + '.fb-street{position:sticky;bottom:0;z-index:3;overflow-x:clip;pointer-events:none;height:calc(74px + var(--bottom-safe,0px));background:linear-gradient(transparent 46px,#2f2a26 46px 49px,#a9a49c 49px)}.fb-truck{position:absolute;bottom:calc(9px + var(--bottom-safe,0px));left:max(16px,calc(50% - 480px));width:158px;height:auto;overflow:visible}'
    + '.fb-ladder{position:absolute;z-index:4;height:20px;margin-top:-10px;width:0;transform-origin:0 50%;pointer-events:none;border:solid #2f2a26;border-width:3.4px 0;background:repeating-linear-gradient(90deg,transparent 0 11px,#2f2a26 11px 14px),linear-gradient(#d9c9a8,#d9c9a8);background-size:auto,100% 4px;background-repeat:repeat,no-repeat;background-position:0 0,0 -9px;opacity:0;transition:width .42s cubic-bezier(.3,.8,.4,1),opacity .1s}.fb-ladder.up{opacity:1}.fb-ladder>span{position:absolute;right:-22px;top:50%;width:48px;height:56px;margin-top:-28px}.fb-ladder svg{width:100%;height:100%;overflow:visible}'
    + ':is(#fireOneOverlay,#fireEditOverlay,#whyEditOverlay)>.fb-card{width:94%;max-width:620px;max-height:92vh;padding:0 0 18px;border:2.6px solid #2f2a26;border-radius:18px 14px 20px 15px;background:#fffdf6}:is(#fireOneOverlay,#fireEditOverlay,#whyEditOverlay) .fb-card .pl-top{background:#fffdf6;padding:10px 18px 8px}#fireOneOverlay .fb-card .pl-top:has(+.fb-sosone){background:#b3200f}#fireOneOverlay .fb-card .pl-top:has(+.fb-sosone) .ask-title{color:#fff}'
    + '.fb-one{padding:12px 18px 0}.wy-by{margin:0 0 13px;padding:7px 12px;border-inline-start:4px solid #b5622a;background:#fbeccb;font-size:18px;line-height:1.3;overflow-wrap:anywhere}.fb-hero{float:inline-end;width:104px;height:104px;margin:0 0 6px 10px;margin-inline:10px 0;border:2.6px solid #2f2a26;border-radius:32px 30px 4px 4px;background:#fff7dc;display:flex;align-items:center;justify-content:center}.fb-hero svg{width:82px;height:82px}'
    + '.fb-do{list-style:none;margin:0;padding:0;counter-reset:fb}.fb-do li{counter-increment:fb;position:relative;padding-inline-start:46px;margin:0 0 15px;min-height:36px;font-size:21px;line-height:1.36;overflow-wrap:anywhere;-webkit-hyphens:auto;hyphens:auto;-webkit-hyphenate-limit-before:5;-webkit-hyphenate-limit-after:4;hyphenate-limit-chars:10 5 4}.fb-do li:before{content:counter(fb);position:absolute;inset-inline-start:0;top:-2px;width:33px;height:33px;border:2.3px solid #2f2a26;border-radius:50% 46% 52% 48%;background:#d8301f;color:#fff;font:700 25px/31px Caveat,cursive;text-align:center}'
    + '.fb-know{clear:both;background:#fff3c4;border:2px dashed #2f2a26;border-radius:12px 9px 13px 10px;padding:9px 13px 10px;margin:4px 0 0;font-size:18.5px;line-height:1.4}.fb-know b{display:block;color:#8a1c10}'
    + '.fb-acts{clear:both;display:flex;flex-wrap:wrap;gap:9px;margin-top:16px}.fb-btn{min-height:48px;border-radius:22px 18px 24px 16px;border:2px solid #2f2a26;background:#fff;color:#2f2a26;font:inherit;font-size:19px;padding:6px 20px;cursor:pointer}.fb-btn.go{background:#1f7a3a;border-color:#1f7a3a;color:#fff;box-shadow:0 3px 0 #0f4f22}.fb-btn.red{background:#b3200f;border-color:#b3200f;color:#fff;box-shadow:0 3px 0 #6d1208}'
    + '.fb-nums{clear:both;border-top:2px dashed #2f2a26;margin-top:14px;padding-top:10px}.fb-nums ul{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:8px}.fb-nums a{display:inline-flex;gap:7px;align-items:center;min-height:44px;padding:2px 13px;border:2px solid #2f2a26;border-radius:20px 17px 21px 18px;background:#fff;color:#2f2a26;text-decoration:none;font-size:17px}.fb-nums a b{font-size:20px;color:#b3200f}'
    // v41.73 — the kitchen's own: a floor with one or two windows has them in its middle; the form
    + '.fb-row.few{display:flex;justify-content:center}.fb-row.few .fb-win{flex:0 1 min(150px,calc((100% - 18px)/3))}.fb-more{display:block;margin:7px auto 0}.fb-door{padding:14px 10px 16px}.fb-door .fb-more{margin:0 auto}.fb-pen{position:absolute;inset-inline-start:3px;bottom:3px;width:21px;height:21px}'
    + '.fb-sign button{font:inherit;color:inherit;background:none;border:none;padding:4px 8px;margin:-4px -8px;min-height:44px;cursor:pointer}.fb-mine{clear:both;margin:14px 0 0;padding-top:11px;border-top:2px dashed #2f2a26;font-size:17px;color:#5c4a3d}.fb-mine+.fb-acts{margin-top:8px}.fb-know,.fb-do li{white-space:pre-line}.fb-do li>span{display:block}'
    + '.fb-f{display:block;margin:0 0 15px}.fb-f>span,.fb-lab{display:block;font-size:19px;font-weight:700;line-height:1.25;margin:0 0 4px}.fb-f small,.fb-lab small{display:block;font-size:16.5px;font-weight:400;color:#5c4a3d}.fb-f :is(input,textarea){box-sizing:border-box;width:100%;min-height:48px;border:2px solid #2f2a26;border-radius:12px 9px 13px 10px;background:#fff;color:#2f2a26;font:inherit;font-size:19px;line-height:1.35;padding:7px 12px}.fb-f :is(input,textarea)::placeholder{color:#6d5c4e;opacity:1}.fb-f textarea{min-height:128px;resize:vertical}.fb-f textarea.low{min-height:78px}'
    + '.fb-deps{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 15px}.fb-dep{min-height:44px;border:2px solid #2f2a26;border-radius:3px 3px 12px 10px;background:var(--w,#fff);color:#2f2a26;font:inherit;font-size:17.5px;line-height:1.2;padding:5px 13px;cursor:pointer;overflow-wrap:anywhere;text-align:center}.fb-dep.on{background:#8a1c10;color:#fff;box-shadow:0 0 0 2.5px #ffd84a,0 0 0 4.5px #2f2a26}'
    + '.fb-pics{display:grid;grid-template-columns:repeat(auto-fill,minmax(56px,1fr));gap:7px;margin:0 0 15px}.fb-pics button{height:58px;border:2px solid rgba(47,42,38,.45);border-radius:12px 10px 3px 3px;background:#fff7dc;padding:3px;cursor:pointer;display:flex;align-items:center;justify-content:center}.fb-pics svg{width:46px;height:46px}.fb-pics .on{background:#ffe27a;border-color:#2f2a26;box-shadow:0 0 0 2px #2f2a26}.fb-now{display:flex;align-items:center;gap:14px;margin:0 0 12px}.fb-now>span{flex:none;width:74px;height:74px;border:2.6px solid #2f2a26;border-radius:23px 21px 4px 4px;background:#fff7dc;display:flex;align-items:center;justify-content:center}.fb-now svg{width:58px;height:58px}'
    + '.fb-card :is(button,a,input,textarea):focus-visible{outline:3px solid #1a5fb4;outline-offset:2px}@media (hover:hover){.fb-win:hover .fb-pane{background:#ffe9a6}}'
    + '@media (prefers-reduced-motion:no-preference){.fb-light{transform-origin:190px 14px;animation:fbLight 1.1s linear infinite}.fb-puff{animation:fbPuff 4.2s ease-out infinite}.fb-win:nth-child(3n+2) .fb-puff{animation-delay:-1.3s}.fb-win:nth-child(3n) .fb-puff{animation-delay:-2.7s}.fb-floor:nth-child(even) .fb-puff{animation-duration:5.1s}.fb-hop{animation:fbHop .5s ease-in-out 3}}@supports (overflow-x:clip){@media (prefers-reduced-motion:no-preference){.fb-truck{animation:fbCome .7s cubic-bezier(.2,.8,.3,1)}}}'
    + '@keyframes fbLight{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.12)}}@keyframes fbPuff{0%{opacity:0;transform:translate(-50%,10px) scale(.5)}25%{opacity:.75}100%{opacity:0;transform:translate(-30%,-14px) scale(1.15)}}@keyframes fbCome{from{transform:translateX(-300px)}to{transform:none}}@keyframes fbHop{50%{transform:translateY(-9px)}}'
    + '@media (min-width:760px){.fb-sos{grid-template-columns:repeat(4,minmax(0,1fr))}.fb-row{grid-template-columns:repeat(6,minmax(0,1fr))}.fb-roof{height:104px}.fb-top{padding-top:30px}.fb-cat{width:130px;height:65px}.fb-pane{height:96px}.fb-pic{width:72px;height:72px}.fb-truck{width:190px}.fb-street{height:calc(88px + var(--bottom-safe,0px));background:linear-gradient(transparent 56px,#2f2a26 56px 59px,#a9a49c 59px)}}'
    + '@media (max-height:520px){.fb-street{position:relative}:is(#fireOverlay,#fireOneOverlay,#fireEditOverlay,#whyEditOverlay) .pl-top{padding-top:max(5px,var(--top-safe,0px));padding-bottom:4px}}@media (max-width:399px){.fb-sos button{font-size:16px}.fb-sos svg{width:34px;height:34px}}@media (max-width:359px){.fb-hero{width:72px;height:72px}.fb-hero svg{width:60px;height:60px}.fb-do li{font-size:20px;padding-inline-start:42px}.fb-sos button{font-size:15px}.fb-sos svg{width:28px;height:28px}.fb-row{gap:12px 6px}.fb-name{font-size:15px}.fb-floor{padding-inline:6px}.fb-house{margin:0 6px}}';

  // ── the kitchen's own advice (v41.73) ── Tony, 31 Dec 2026: "add to it an option to add more such advice and allow associating it with
  // the relevant department (or create one if none of the existing ones applies)". Shared the slow projects' way: one document,
  // households/<hid>/planner/fire = { items: { a…: an advice, f…: a department of the kitchen's own }, by, at }, every change merged in by id;
  // what could not be sent yet waits in the queue; without an account it is this device's.
  // v41.76 — the wise owl's own questions are kept the same way: planner/why, q… (Tony: "As with the fire brigade, please add an option to add more
  // questions and answers to the list"). `o`: doc, key (on the device), letter (of an id), one (cleans one), draw (something changed), forget, log (its name in the log).
  function has(m, k) { return Object.prototype.hasOwnProperty.call(m, k); }
  function para(x, n) { return String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, n); }
  function ownStore(o) {
    var KEY = o.key, LET = o.letter, ID = new RegExp('^[' + LET + 'f][0-9a-z]{9,24}$'), TINTS = ['#f3d9c0', '#d5e8d0', '#d6def2', '#f4d3dc', '#ece3b8'], M = {}, Q = {}, HID = null, unsub = null, seen = {};
    function clean1(id, x) {
      if (!x || typeof x !== 'object') return null;
      if (id.charAt(0) === 'f') { var t = para(x.t, 30); return t ? { t: t, c: Math.round(num(x.c, 0, TINTS.length - 1)), at: num(x.at, 0, 9e15) } : null; }
      return o.one(x);
    }
    function clean(m) { var out = {}; if (m && typeof m === 'object') Object.keys(m).slice(0, 200).forEach(function (id) { var x = ID.test(id) && clean1(id, m[id]); if (x) out[id] = x; }); return out; }
    function kept(hid) {
      var d = null, q = {}; try { d = JSON.parse(localStorage.getItem(KEY + (hid || 'device')) || 'null'); } catch (e) {}
      if (d && d.q) Object.keys(d.q).forEach(function (id) { var x = d.q[id] === null ? null : clean1(id, d.q[id]); if (ID.test(id) && (x || d.q[id] === null)) q[id] = x; });
      return { items: clean(d && d.items), q: q };
    }
    function keep() { try { localStorage.setItem(KEY + (HID || 'device'), JSON.stringify({ items: M, q: Q })); } catch (e) { syncLog('error', 'Could not be kept on this device: ' + o.log, String((e && e.name) || e)); } }
    function ref(hid) { var stand = window[o.doc + 'Ref']; return stand ? stand(hid) : hhRef(hid).collection('planner').doc(o.doc); }
    function load() {
      var hid = planCloud() ? _household.hid : '', d; if (hid === HID) return hid;
      d = kept(hid); HID = hid; Q = d.q; M = mealOver(d.items, d.q);
      if (hid) {   // written on this device before signing in: the kitchen's from now on
        var dev = kept('').items, ids = Object.keys(dev);
        if (ids.length) { ids.forEach(function (id) { if (!M[id]) M[id] = Q[id] = dev[id]; }); try { localStorage.removeItem(KEY + 'device'); } catch (e) {} keep(); }
      }
      return hid;
    }
    function live(hid) { return !!(hid && planCloud() && _household.hid === hid); }
    async function flush() {
      if (!live(HID)) return 'device';
      var hid = HID, sent = Object.assign({}, Q), ids = Object.keys(sent), items = {}; if (!ids.length) return 'cloud';
      ids.forEach(function (id) { items[id] = sent[id] === null ? firebase.firestore.FieldValue.delete() : sent[id]; });
      try { await ref(hid).set({ items: items, by: _fbUser.uid, at: Date.now() }, { merge: true }); }
      catch (e) { syncLog('error', 'Could not be saved for the household: ' + o.log, String((e && (e.code || e.message)) || e).slice(0, 160)); toast(waSay('This could not be shared with your household just now. It is kept on this device and goes by itself later.'), 7000); return 'device'; }
      if (HID === hid) { ids.forEach(function (id) { if (Q[id] === sent[id]) delete Q[id]; }); keep(); }
      return 'cloud';
    }
    function floors() { return Object.keys(M).filter(function (id) { return id.charAt(0) === 'f'; }).map(function (id) { return Object.assign({ id: id, w: TINTS[M[id].c] }, M[id]); }).sort(function (a, b) { return a.at - b.at || (a.id < b.id ? -1 : 1); }); }
    function all() { return Object.keys(M).filter(function (id) { return id.charAt(0) === LET; }).map(function (id) { return Object.assign({ id: id }, M[id]); }).sort(function (a, b) { return a.at - b.at || (a.id < b.id ? -1 : 1); }); }
    // ops: { id: the thing, or null to take it out }; a department of one's own goes with the last advice in it
    function apply(ops) {
      Object.keys(ops).forEach(function (id) { var x = ops[id] === null ? null : clean1(id, ops[id]); if (x) M[id] = x; else delete M[id]; if (HID) Q[id] = x; });
      var used = all().map(function (a) { return a.f; }); floors().forEach(function (f) { if (used.indexOf(f.id) < 0) { delete M[f.id]; if (HID) Q[f.id] = null; } });
      keep(); o.draw(); return flush();
    }
    function stop() { if (unsub) { try { unsub(); } catch (e) {} } unsub = null; }
    function took(hid, snap) {
      if (HID !== hid || !snap || !snap.exists) return false; var was = JSON.stringify(M);
      M = mealOver(mealSeen(snap, M, clean((snap.data() || {}).items)), Q); if (JSON.stringify(M) === was) return false; keep(); o.draw(); return true;
    }
    function listen() {
      stop(); if (!live(HID)) return false; var hid = HID; seen[hid] = Date.now();
      try {
        unsub = ref(hid).onSnapshot(function (snap) { took(hid, snap); }, function (e) { syncLog('error', 'Could not listen: ' + o.log, String((e && (e.code || e.message)) || e).slice(0, 120)); });
      } catch (e) { return false; }
      return true;
    }
    async function peek() {   // what the others wrote, without a window that listens: read once an hour at the most, and only when something asks
      if (!live(HID) || unsub || Date.now() - (seen[HID] || 0) < 36e5) return false; var hid = HID; seen[hid] = Date.now();
      try { return took(hid, await ref(hid).get()); } catch (e) { dlog('[' + o.doc + ']', e && (e.code || e.message)); return false; }
    }
    return { MAX: 120, TINTS: TINTS, load: load, flush: flush, listen: listen, peek: peek, stop: stop, floors: floors, all: all, apply: apply, clean: clean, para: para,
      get: function (id) { return id.charAt(0) === LET && has(M, id) ? M[id] : null; }, floor: function (id) { return id.charAt(0) === 'f' && has(M, id) ? M[id] : null; },
      mayRemove: function (a) { return !HID || hhMayDelete() || (!!a.w && a.w === (window._fbUser && _fbUser.uid)); },
      reset: function () { stop(); M = {}; Q = {}; HID = null; seen = {}; o.forget(); }, state: function () { return { M: M, Q: Q, HID: HID }; } };
  }
  var OWN = ownStore({ doc: 'fire', key: 'mkn_fire_', letter: 'a', log: 'an advice of the fire brigade', draw: function () { houseDraw(); }, forget: function () { draft = form3 = null; }, one: function (x) {
    var n = para(x.n, 60), s = (Array.isArray(x.s) ? x.s : []).map(function (l) { return para(l, 300); }).filter(Boolean).slice(0, 8);
    return n && s.length ? { n: n, f: para(x.f, 30), s: s, k: para(x.k, 400), p: has(PIC, x.p) ? x.p : 'note', w: str(x.w, 60), at: num(x.at, 0, 9e15) } : null;
  } });
  var saved = {}, one3 = '', late = false, form3 = null, draft = null;
  function isOwn(id) { return !FIX[id] && !!OWN.get(id); }
  function floorsNow() {   // the house's floors, then the kitchen's own; an advice whose department is gone stands in the cupboard
    var out = HOUSE.map(function (f) { return { id: f[0], name: say(f[1]), w: f[2], ids: Object.keys(FIX).filter(function (id) { return FIX[id][0] === f[0]; }) }; }), home = out[out.length - 1];
    OWN.floors().forEach(function (f) { out.push({ id: f.id, name: '<bdi>' + escH(f.t) + '</bdi>', w: f.w, ids: [], own: true }); });
    OWN.all().forEach(function (a) { (out.filter(function (f) { return f.id === a.f; })[0] || home).ids.push(a.id); });
    return out.filter(function (f) { return f.ids.length; });
  }
  function houseHtml() {
    return floorsNow().map(function (f) { return '<section class="fb-floor" data-floor="' + f.id + '" style="--w:' + f.w + '"><h3 class="fb-sign">' + (f.own ? '<button type="button" onclick="fireRename(\'' + f.id + '\')" title="' + escA(waSay('Another name for this department')) + '">' + f.name + ' <span aria-hidden="true">\u270E</span></button>' : f.name) + '</h3><div class="fb-row' + (f.ids.length < 3 ? ' few' : '') + '">' + f.ids.map(winHtml).join('') + '</div></section>'; }).join('')
      + '<section class="fb-floor fb-door" style="--w:#fffdf6">' + addBtn() + '</section>';
  }
  function addBtn() { return '<button type="button" class="fb-btn fb-more" onclick="fireAdd()">' + say('+ Add your own advice') + '</button>'; }
  function houseDraw() {   // …drawn again when something of the kitchen's own changed; not while the ladder is up
    var h = document.querySelector('#fireOverlay .fb-house'), f = document.activeElement, k; if (!h) return false; if (one3) return !(late = true);
    late = false; k = f && h.contains(f) ? f.getAttribute('data-fix') : ''; h.innerHTML = houseHtml(); if (k && (k = h.querySelector('[data-fix="' + k + '"]'))) focusQuietly(k); return true;
  }
  function roof() {   // the roof is as wide as the house; what stands on it keeps its shape
    return '<div class="fb-top"><svg class="fb-roof" viewBox="0 0 400 78" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M2 76L52 16H348L398 76Z" fill="#c4552f" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="M38 34H362M22 54H378M80 16L70 34M130 16L126 34M180 16V34M230 16L232 34M280 16L286 34M322 16L332 34M50 34L36 54M100 34L92 54M155 34L152 54M210 34V54M260 34L266 54M310 34L320 54M350 34L364 54M28 54L10 76M75 54L64 76M125 54L118 76M185 54L183 76M240 54L244 76M295 54L304 76M345 54L358 76" fill="none" stroke="' + INK + '" stroke-width="1.6" opacity=".5" vector-effect="non-scaling-stroke"/></svg>'
      + '<svg class="fb-cat" viewBox="0 0 120 60" aria-hidden="true" focusable="false">' + q('M74 58V18H102V58Z', '#b9674a') + q('M70 10H106V19H70Z', '#d9d2c6') + q('M74 30H102M74 42H102M88 19V30M81 30V42M95 30V42M88 42V54', '', 1.4)
      + q('M14 52Q2 50 5 38Q8 30 14 35', '', 4.4) + q('M16 58Q12 36 26 32Q42 34 42 58Z', '#8d8794') + q('M20 32Q15 24 18 13L25 18Q30 16 35 18L42 13Q45 24 40 31Q30 38 20 32Z', '#8d8794') + o(25.5, 25, 1.9, INK, 0) + o(35, 25, 1.9, INK, 0) + q('M30 28.5v1.5q-3 3-5 1M30 30q3 3 5 1', '', 1.5) + q('M23 42q3 2 6 0M31 47q3 2 6 0', '', 1.6) + '</svg></div>';
  }
  function winHtml(id) {
    var a = FIX[id] ? null : OWN.get(id);
    return '<button type="button" class="fb-win' + (saved[id] ? ' ok' : '') + '" data-fix="' + id + '" onclick="firePick(\'' + id + '\')"><span class="fb-pane"><svg class="fb-puff" viewBox="0 0 34 30" aria-hidden="true"><path d="M8 26Q1 25 4 18Q3 10 11 11Q14 3 21 7Q29 5 29 13Q34 20 27 25Z" fill="#b9b3ac" stroke="' + INK + '" stroke-width="1.6"/></svg>' + pic(a ? a.p : id) + (a ? '<svg class="fb-pen" viewBox="0 0 24 24" aria-hidden="true">' + q('M3 21L5 15L16 4L20 8L9 19Z', '#ffd84a', 1.8) + '</svg>' : '')
      + '<svg class="fb-pot" viewBox="0 0 26 36" aria-hidden="true">' + q('M13 22V14', '', 2, ' style="stroke:#4f8a35"') + o(13, 5, 3.4, '#f27a9b', 1.4) + o(8, 9, 3.4, '#f27a9b', 1.4) + o(18, 9, 3.4, '#f27a9b', 1.4) + o(13, 9, 3, '#ffd84a', 1.4) + q('M5 22H21L19 34H7Z', '#d9773f', 1.8) + '</svg></span><span class="fb-name"' + (a ? ' dir="auto">' + escH(a.n) : '>' + say(FIX[id][1])) + '</span></button>';
  }
  window.fireOpen = function (what) {
    css('fireCss', CSS3); legalFonts(); OWN.load();
    var ov = mealWindow('fireOverlay', 'fb-card', mealTop('fireOverlay', '\u{1F692} Kitchen fire brigade') + '<div class="fb-in"><section class="fb-real"><h3>' + say('A real emergency') + '</h3><div class="fb-sos">'
      + ['fire', 'gas', 'burn', 'cut'].map(function (id) { return '<button type="button" data-fix="' + id + '" onclick="firePick(\'' + id + '\')">' + pic(id) + '<span>' + say(FIX[id][1]) + '</span></button>'; }).join('') + '</div></section><p class="fb-ask">' + say('Or what went wrong? Tap its window.') + '</p>' + addBtn() + roof()
      + '<div class="fb-house">' + houseHtml() + '</div></div>'
      + '<div class="fb-street">' + truck() + '</div>', what && what.over ? 1250 : 0), vw = el('viewOverlay');
    ov.insertAdjacentHTML('beforeend', '<div class="fb-ladder" id="fbLadder" aria-hidden="true"><span>' + hen() + '</span></div>');
    if (!(what && what.over) && vw && vw.parentNode) vw.parentNode.insertBefore(ov, vw); else document.body.appendChild(ov);
    if (typeof insightCount === 'function') insightCount('fire');
    OWN.listen(); OWN.flush();
    if (what && what.fix && (FIX[what.fix] || isOwn(what.fix))) answer(what.fix); else atTitle(ov);
    return ov;
  };
  // The ladder from the engine's roof to the sill of the window that was tapped; what it says when it is there
  function climb(id, done) {
    var ov = el('fireOverlay'), l = el('fbLadder'), w = ov && ov.querySelector('.fb-win[data-fix="' + id + '"]'), t = ov && ov.querySelector('.fb-truck'), still = !window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!w || !l || still) return done();
    Array.prototype.forEach.call(ov.querySelectorAll('.fb-win.on'), function (x) { x.classList.remove('on'); }); w.classList.add('on');
    var c = ov.getBoundingClientRect(), a = t.getBoundingClientRect(), b = w.querySelector('.fb-pane').getBoundingClientRect(), x0 = a.left - c.left + a.width * .41, y0 = a.top - c.top + a.height * .36, x1 = b.left - c.left + b.width / 2, y1 = b.bottom - c.top - 4, dx = x1 - x0, dy = y1 - y0, turn = Math.atan2(dy, dx) * 180 / Math.PI;
    l.style.left = x0 + 'px'; l.style.top = y0 + 'px'; l.style.transform = 'rotate(' + turn + 'deg)'; l.firstChild.style.transform = 'rotate(' + -turn + 'deg)'; l.style.width = '0'; l.classList.add('up');
    void l.offsetWidth; l.style.width = Math.max(30, Math.sqrt(dx * dx + dy * dy)) + 'px';
    setTimeout(done, 470); return true;
  }
  function down() { var l = el('fbLadder'); if (!l) return; l.style.width = '0'; setTimeout(function () { if (!one3) l.classList.remove('up'); }, 430); Array.prototype.forEach.call(document.querySelectorAll('.fb-win.on'), function (x) { x.classList.remove('on'); }); }
  window.firePick = function (id) {
    if (!(FIX[id] || isOwn(id)) || one3) return false; one3 = id;   // (a second tap while the ladder goes up opens nothing twice)
    if (FIX[id] && !FIX[id][0]) { answer(id); return true; }
    climb(id, function () { if (el('fireOverlay')) answer(id); else one3 = ''; }); return true;
  };
  var CALL = [['Israel', '102'], ['European Union', '112'], ['Britain', '999'], ['United States', '911'], ['Brazil', '193'], ['Russia', '112'], ['Japan', '119'], ['China', '119']];
  function answer(id) {
    var a = FIX[id] ? null : OWN.get(id), f = a ? [a.f || 'own', '', a.s, a.k] : FIX[id], real = !!f && !f[0], dir = a ? ' dir="auto"' : '', words = a ? escH : say; if (!f) { one3 = ''; return false; } one3 = id;
    var ov = mealWindow('fireOneOverlay', 'fb-card', mealTop('fireOneOverlay', f[1]) + '<div class="fb-one' + (real ? ' fb-sosone' : '') + '"><div class="fb-hero" aria-hidden="true">' + pic(a ? a.p : id) + '</div><ol class="fb-do">' + f[2].map(function (s) { return '<li>' + (a ? '<span dir="auto">' + escH(s) + '</span>' : say(s)) + '</li>'; }).join('') + '</ol>'
      + (f[3] ? '<div class="fb-know"><b>' + say('Good to know') + '</b><span' + dir + '>' + words(f[3]) + '</span></div>' : '')
      + (id === 'burn' ? '<div class="fb-acts"><button type="button" class="fb-btn red" onclick="fireTimer()">\u23F3 ' + say('Start 20 minutes') + '</button></div>' : '')
      + (id === 'fire' || id === 'gas' ? '<div class="fb-nums"><b>' + say('The fire brigade\u2019s number') + '</b><ul>' + CALL.map(function (n) { return '<li><a href="tel:' + n[1] + '">' + say(n[0]) + ' <b dir="ltr">' + n[1] + '</b></a></li>'; }).join('') + '</ul></div>' : '')
      + (real ? '' : '<div class="fb-acts"><button type="button" class="fb-btn go" onclick="fireSaved()">' + say('Saved!') + '</button><button type="button" class="fb-btn" onclick="closeM(\'fireOneOverlay\')">' + say('Something else went wrong') + '</button></div>')
      + (a ? '<p class="fb-mine">' + say('Your kitchen\u2019s own advice') + '</p><div class="fb-acts"><button type="button" class="fb-btn" onclick="fireAdd({id:\'' + id + '\'})">' + say('Change it') + '</button><button type="button" class="fb-btn" onclick="fireRemove(\'' + id + '\')">' + say('Remove') + '</button></div>' : '') + '</div>', 1260);
    if (a) { var t = ov.querySelector('.ask-title'); t.textContent = a.n; t.dir = 'auto'; }
    document.body.appendChild(ov); return atTitle(ov);
  }
  window.fireSaved = function () {
    var id = one3, w = document.querySelector('.fb-win[data-fix="' + id + '"]'), t = document.querySelector('.fb-truck'); saved[id] = 1; closeM('fireOneOverlay');
    if (w) w.classList.add('ok'); if (t) { t.classList.remove('fb-hop'); void t.getBoundingClientRect(); t.classList.add('fb-hop'); }
    toast('\u{1F33C} ' + waSay('Well done! The fire is out.'), 3500); return true;
  };
  window.fireTimer = function () { openKitchenTimer(); if (ktmSetChosen(20 * 6e4)) ktmFlip(); return true; };   // (a timer that is already running stays as it is, and is shown)
  // ── adding one, changing one ──
  function formRead() {
    if (!form3 || !el('fbN')) return form3;
    form3.n = OWN.para(el('fbN').value, 60); form3.s = el('fbS').value.slice(0, 2400); form3.k = OWN.para(el('fbK').value, 400); if (el('fbT')) form3.t = OWN.para(el('fbT').value, 30);
    return form3;
  }
  function depBtn(id, name, w) { return '<button type="button" class="fb-dep' + (form3.f === id ? ' on' : '') + '" aria-pressed="' + (form3.f === id) + '" style="--w:' + w + '" data-dep="' + id + '" onclick="fireDep(\'' + id + '\')">' + name + '</button>'; }
  function formDraw3(focus) {
    var b = el('fireEditBody'), f = form3; if (!b || !f) return false;
    b.innerHTML = '<label class="fb-f"><span>' + say('What went wrong?') + '</span><input type="text" id="fbN" dir="auto" maxlength="60" autocomplete="off" value="' + escA(f.n) + '" placeholder="' + escA(waSay('For example: the rolls came out flat')) + '"></label>'
      + '<label class="fb-f"><span>' + say('What to do now') + ' <small>' + say('Each line is a step of its own.') + '</small></span><textarea id="fbS" dir="auto" maxlength="2400"></textarea></label>'
      + '<label class="fb-f"><span>' + say('Good to know') + ' <small>' + say('Only if there is something.') + '</small></span><textarea id="fbK" class="low" dir="auto" maxlength="400"></textarea></label>'
      + '<div class="fb-lab" id="fbDepL">' + say('Its department') + '</div><div class="fb-deps" role="group" aria-labelledby="fbDepL">' + HOUSE.map(function (h) { return depBtn(h[0], say(h[1]), h[2]); }).join('') + OWN.floors().map(function (o) { return depBtn(o.id, '<bdi>' + escH(o.t) + '</bdi>', o.w); }).join('') + depBtn('new', say('+ A new department'), '#fff') + '</div>'
      + (f.f === 'new' ? '<label class="fb-f"><span>' + say('The name of the new department') + '</span><input type="text" id="fbT" dir="auto" maxlength="30" autocomplete="off" value="' + escA(f.t) + '"></label>' : '')
      + '<div class="fb-lab" id="fbPicL">' + say('Its picture') + '</div><div class="fb-now"><span>' + pic(f.p) + '</span>' + (f.more ? '' : '<button type="button" class="fb-btn" id="fbPicMore" onclick="firePics()">' + say('Another picture') + '</button>') + '</div>'
      + (f.more ? '<div class="fb-pics" role="group" aria-labelledby="fbPicL">' + Object.keys(MORE).concat(Object.keys(FIX).filter(function (id) { return FIX[id][0]; })).map(function (id) { return '<button type="button"' + (id === f.p ? ' class="on"' : '') + ' aria-pressed="' + (id === f.p) + '" data-pic="' + id + '" onclick="firePicture(\'' + id + '\')" aria-label="' + escA(waSay(MORE[id] || FIX[id][1])) + '">' + pic(id) + '</button>'; }).join('') + '</div>' : '')
      + '<div class="fb-acts"><button type="button" class="fb-btn go" id="fbGo" onclick="fireSave()">' + say(f.id ? 'Save the changes' : 'Put it in the house') + '</button></div>';
    el('fbS').value = f.s; el('fbK').value = f.k;   // (not through escH: it makes a <br> of a new line)
    if (focus && (focus = b.querySelector(focus))) focus.focus();
    return true;
  }
  window.fireAdd = function (what) {
    var id = (what && what.id) || '', a = id && OWN.get(id); if (id && !a) return false;
    if (!id && OWN.all().length >= OWN.MAX) { toast(waSay('The house is full: {1} pieces of advice of your own. Remove one to make room.', OWN.MAX), 6000); return false; }
    form3 = draft && draft.id === id ? draft : a ? { id: id, n: a.n, s: a.s.join('\n'), k: a.k, f: OWN.floor(a.f) || HOUSE.some(function (h) { return h[0] === a.f; }) ? a.f : 'shelf', t: '', p: a.p } : { id: '', n: '', s: '', k: '', f: '', t: '', p: 'note' };
    draft = null; form3.more = false;
    var ov = mealWindow('fireEditOverlay', 'fb-card', mealTop('fireEditOverlay', id ? 'Change the advice' : 'Your own advice') + '<div class="fb-one" id="fireEditBody"></div>', 1270);
    ov.addEventListener('input', formRead); document.body.appendChild(ov); atTitle(ov); return formDraw3();
  };
  function keepDraft() { if (form3 && (form3.n || form3.s.trim())) draft = form3; form3 = null; }   // closed by mistake: the words are there when it is opened again
  window.fireDep = function (id) { formRead(); form3.f = id; return formDraw3(id === 'new' ? '#fbT' : '.fb-dep.on'); };
  window.firePics = function () { formRead(); form3.more = true; return formDraw3('.fb-pics .on'); };
  window.firePicture = function (id) { if (!PIC[id]) return false; formRead(); form3.p = id; form3.more = false; return formDraw3('#fbPicMore'); };
  window.fireSave = function () {
    var f = formRead(), steps, miss, same; if (!f) return false;
    steps = f.s.split(/\r?\n/).map(function (l) { return OWN.para(l, 300); }).filter(Boolean);
    miss = !f.n ? ['Write what went wrong.', '#fbN'] : !steps.length ? ['Write what to do: one step is enough.', '#fbS'] : !f.f ? ['Choose a department.', '.fb-dep'] : f.f === 'new' && !f.t ? ['Write the name of the new department.', '#fbT'] : null;
    if (miss) { toast(waSay(miss[0]), 4000); miss = el('fireEditBody').querySelector(miss[1]); if (miss) miss.focus(); return false; }
    if (steps.length > 8) { toast(waSay('Eight steps are the most. Join some of the lines.'), 5000); el('fbS').focus(); return false; }
    var id = f.id || newId('a'), was = OWN.get(f.id) || {}, ops = {}, to = f.f;
    if (to === 'new') {   // a name that is there already is that department
      same = cowPlain(f.t); same = HOUSE.filter(function (h) { return cowPlain(waSay(h[1])) === same || cowPlain(h[1]) === same; }).map(function (h) { return h[0]; }).concat(OWN.floors().filter(function (o) { return cowPlain(o.t) === same; }).map(function (o) { return o.id; }))[0];
      to = same || newId('f'); if (!same) ops[to] = { t: f.t, c: OWN.floors().length % OWN.TINTS.length, at: Date.now() };
    }
    ops[id] = { n: f.n, f: to, s: steps, k: f.k, p: f.p, w: was.w || (window._fbUser && _fbUser.uid) || '', at: was.at || Date.now() };
    form3 = draft = null; closeM('fireEditOverlay'); OWN.apply(ops);
    if (f.id) { if (el('fireOneOverlay')) answer(id); return id; }
    if (typeof insightCount === 'function') insightCount('fire.add');
    var w = document.querySelector('.fb-win[data-fix="' + id + '"]');   // seen where it now stands
    if (w) { w.scrollIntoView({ block: 'center' }); w.classList.add('on'); focusQuietly(w); setTimeout(function () { if (one3 !== id) w.classList.remove('on'); }, 2500); }
    toast(waSay('In the house: {1}', f.n), 4000); return id;
  };
  window.fireRemove = async function (id) {
    var a = OWN.get(id); if (!a) return false;
    if (!OWN.mayRemove(a)) { toast(waSay('Only the person who wrote it, or whoever runs the kitchen, can remove it.'), 6000); return false; }
    if (await askConfirm({ icon: '\u{1F5D1}\uFE0F', title: waSay('Remove this advice?'), message: waSay('\u201c{1}\u201d goes for the whole kitchen. This cannot be undone.', a.n), okLabel: waSay('Remove'), danger: true }) !== true || !OWN.get(id)) return false;
    var ops = {}; ops[id] = null; if (el('fireOneOverlay')) closeM('fireOneOverlay'); OWN.apply(ops); return true;
  };
  window.fireRename = async function (id) {
    var f = OWN.floor(id); if (!f) return false;
    var t = OWN.para(await askPrompt('', f.t, { icon: '\u270F\uFE0F', title: waSay('Another name for this department'), okLabel: waSay('Save') }) || '', 30), ops = {}; if (!t || t === f.t || !OWN.floor(id)) return false;
    ops[id] = Object.assign({}, OWN.floor(id), { t: t }); OWN.apply(ops); return true;
  };
  window.fireSend = function () { OWN.load(); return OWN.flush(); };   // what waited on this device, as the app opens (slowWake)
  window.fireForgetHere = function () { OWN.reset(); saved = {}; window.fireTest.saved = saved; };   // another account signs in on this device
  window.fireClosed = function (id) {
    if (id === 'fireOneOverlay') { one3 = ''; down(); if (late) houseDraw(); }
    if (id === 'fireEditOverlay') keepDraft();
    if (id === 'fireOverlay') { OWN.stop(); ['fireEditOverlay', 'fireOneOverlay'].forEach(function (i) { var x = el(i); if (x) x.remove(); }); one3 = ''; keepDraft(); }
  };
  window.firePhrases = function () { var out = HOUSE.map(function (f) { return f[1]; }).concat(CALL.map(function (n) { return n[0]; }), Object.keys(MORE).map(function (k) { return MORE[k]; }), FIREWORDS); Object.keys(FIX).forEach(function (id) { out = out.concat(FIX[id][1], FIX[id][2], FIX[id][3] || []); }); return out.filter(function (x, i) { return out.indexOf(x) === i; }); };
  var FIREWORDS = ['\u{1F692} Kitchen fire brigade', 'A real emergency', 'Or what went wrong? Tap its window.', 'Good to know', 'Start 20 minutes', 'The fire brigade\u2019s number', 'Saved!', 'Something else went wrong', 'Well done! The fire is out.',
    '+ Add your own advice', 'Your own advice', 'Change the advice', 'What went wrong?', 'For example: the rolls came out flat', 'What to do now', 'Each line is a step of its own.', 'Only if there is something.', 'Its department', '+ A new department', 'The name of the new department', 'Its picture', 'Another picture', 'Put it in the house', 'Save the changes', 'Your kitchen\u2019s own advice', 'Change it', 'Remove',
    'Write what went wrong.', 'Write what to do: one step is enough.', 'Choose a department.', 'Write the name of the new department.', 'Eight steps are the most. Join some of the lines.', 'In the house: {1}', 'The house is full: {1} pieces of advice of your own. Remove one to make room.', 'Only the person who wrote it, or whoever runs the kitchen, can remove it.', 'Remove this advice?', '\u201c{1}\u201d goes for the whole kitchen. This cannot be undone.', 'Another name for this department', 'Save'];
  window.fireTest = { FIX: FIX, HOUSE: HOUSE, PIC: PIC, MORE: MORE, pic: pic, saved: saved, answer: answer, OWN: OWN };









  // ═══ 🧂 THE SPICE MERCHANT (v41.75) ═══
  // Tony, 31 Dec 2026, of six ideas: "I like 3 and 6". A drawn market stall with open sacks. A sack opens: what is in it and in what parts, as layers in a
  // jar; the size of one's own jar makes spoons of the parts; a spice that is not at home is tapped, and it says what to use instead. No AI, no
  // connection needed. In a recipe, a 🧂 stands beside an ingredient that is such a mix, and opens it with the recipe's own amount.
  // Where the parts come from (searched 31 Dec 2026; rounded to halves; every household and shop has its own, and the window says so):
  //  hawaij for soup: My Jewish Learning; for coffee: Food Network, Kvalifood · baharat: McCormick · za'atar: America's Test Kitchen · shawarma: The
  //  Mediterranean Dish · dukkah: NPR · ras el hanout: Food.com · berbere: Ministry of Curry · garam masala: Jo Cooks · curry powder: Minimalist Baker ·
  //  five-spice: Relish, Food.com, Red House Spice · shichimi: the usual seven · khmeli suneli: Chesnok · quatre épices: Île aux épices · herbes de Provence:
  //  the Label Rouge shares · Italian herbs: Love and Lemons · gingerbread: Rewe, dm · pumpkin pie: Sally's Baking Addiction · chili powder: Feel Good
  //  Foodie · Cajun: the usual one. What to use instead: America's Test Kitchen (mace), Food Network and others; where no source gave an amount, none is said.
  var SPICE = (function () {
    // name, colour, what to use instead
    var SP = {
      cumin: ['Cumin', '#b98d4c', 'Ground coriander, or half as much ground caraway. It will taste a little different.'],
      pepper: ['Black pepper', '#57504a', 'White pepper, the same amount. Or a pinch of cayenne, which is much hotter.'],
      turmeric: ['Turmeric', '#e8a91f', 'It is there mostly for the colour. A pinch of saffron gives colour too, and without either the mix still works.'],
      coriander: ['Coriander seed', '#cfb57c', 'Ground cumin or ground caraway, a little less of it.'],
      cinnamon: ['Cinnamon', '#a4602f', 'A little allspice or nutmeg. Both are stronger: start with a quarter of the amount.'],
      cardamom: ['Cardamom', '#b3bb7f', 'Half cinnamon and half ginger.'],
      ginger: ['Ground ginger', '#e2c67f', 'Allspice, or cinnamon with a little nutmeg. Start with half.'],
      paprika: ['Sweet paprika', '#cb3f1f', 'A mild ground chilli. Of cayenne only a pinch: it is far hotter.'],
      cloves: ['Cloves', '#5b3626', 'Allspice, the same amount.'],
      nutmeg: ['Nutmeg', '#8f6a45', 'Mace, half as much. Or a little allspice or cinnamon.'],
      cayenne: ['Cayenne pepper', '#e04e22', 'Any other hot chilli, ground. Or more paprika, for a mild mix.'],
      allspice: ['Allspice', '#75492f', 'Equal parts of cinnamon, nutmeg and cloves.'],
      thyme: ['Dried thyme', '#8a9760', 'Dried oregano or marjoram, the same amount.'],
      sumac: ['Sumac', '#93213c', 'Lemon zest and a little salt, over the food and not in the jar: zest is damp.'],
      oregano: ['Dried oregano', '#74854a', 'Dried marjoram or thyme, the same amount.'],
      sesame: ['Toasted sesame seeds', '#f0e2ba', 'Chopped sunflower seeds, for the crunch. Or leave them out.'],
      black: ['Black sesame seeds', '#35312f', 'White sesame, the same amount.'],
      star: ['Star anise', '#7f4524', 'Ground aniseed, half as much. Or allspice.'],
      sichuan: ['Sichuan pepper', '#9d4a3e', 'Half black pepper and half ground coriander. The tingle on the tongue will be missing.'],
      fennel: ['Fennel seed', '#bcc074', 'Aniseed, half as much: it is stronger.'],
      garlic: ['Garlic powder', '#f1e6c6', 'Fresh garlic, in the pan and not in the jar: it is wet, and the mix would spoil.'],
      onion: ['Onion powder', '#f4ebd6', 'Fresh onion, in the pan and not in the jar: it is wet, and the mix would spoil.'],
      fenugreek: ['Fenugreek', '#d6aa50', 'Ground yellow mustard, the same amount. Or a little curry powder.'],
      basil: ['Dried basil', '#668444', 'More oregano, or marjoram.'],
      dill: ['Dried dill', '#86a850', 'Dried tarragon, half as much. Or leave it out.'],
      savory: ['Summer savory', '#8f9b69', 'Dried thyme or marjoram, the same amount.'],
      parsley: ['Dried parsley', '#669c48', 'Leave it out: the mix is good without it.'],
      mint: ['Dried mint', '#76a883', 'A little more basil. Or leave it out.'],
      blue: ['Blue fenugreek', '#aeb066', 'Ordinary fenugreek, half as much: it is stronger and more bitter.'],
      marigold: ['Marigold petals', '#f3a021', 'A pinch of turmeric or saffron, for the colour.'],
      anise: ['Aniseed', '#c2b281', 'Ground fennel, twice as much. Or a little star anise.'],
      rosemary: ['Dried rosemary', '#67795a', 'Dried thyme, the same amount.'],
      marjoram: ['Dried marjoram', '#9aa881', 'Dried thyme, the same amount, or a little less oregano.'],
      flakes: ['Red chilli flakes', '#d43520', 'Any ground hot chilli, about half as much.'],
      ancho: ['Mild ground chilli (ancho)', '#a2341f', 'Sweet paprika, the same amount, and some of it smoked if there is any.'],
      peel: ['Dried orange peel', '#ef8f30', 'Fresh orange zest, over the food and not in the jar: it is damp.'],
      nori: ['Nori seaweed, crumbled', '#2f4d3a', 'Leave it out, and add a pinch of salt.'],
      salt: ['Salt', '#ffffff', 'The mix is fine without it: salt the food instead.'],
      mustard: ['Ground mustard', '#e4c342', 'A pinch of fenugreek. Or leave it out.'],
      hazel: ['Toasted hazelnuts, chopped', '#d0a068', 'Almonds or cashews. Without any nuts: roasted chickpeas.']
    };
    var STALL = [['The Middle East', '#f9e0b4'], ['Africa', '#f6cfb3'], ['Asia', '#f6e6a8'], ['Europe', '#dbe6c4'], ['America', '#f3cdc6']];
    // name, shelf, whose, parts, what it is for, what is in it that some people must not eat, texture (p powder, h herbs, s seeds and nuts, f flakes)
    var MIX = {
      hawaij: ['Hawaij for soup', 0, 'Yemen', { cumin: 5, pepper: 5, turmeric: 2, coriander: 1, cinnamon: 1, cardamom: .5 }, 'The golden powder of Yemenite soup. Good with chicken, meat, root vegetables and rice.', '', 'p'],
      hawaijc: ['Hawaij for coffee', 0, 'Yemen', { ginger: 6, cardamom: 5, cinnamon: .5, cloves: .25, nutmeg: .25 }, 'Warm and sweet, for black coffee: about \u00bc teaspoon in a mug. Good in cakes too.', '', 'p'],
      baharat: ['Baharat', 0, 'Lebanon, Syria and their neighbours', { cumin: 6, pepper: 3, coriander: 3, paprika: 3, cardamom: 1, cloves: .5, nutmeg: .5 }, 'The word simply means \u201cspices\u201d in Arabic. For kebabs, minced meat, stuffed vegetables and rice.', '', 'p'],
      zaatar: ['Za\u2019atar mix', 0, 'The eastern Mediterranean', { thyme: 4, sumac: 3, oregano: 2, sesame: 2 }, 'Sprinkle it at the end: over bread with olive oil, soft white cheese, eggs or a salad. Salt it to taste.', 'Sesame', 'h'],
      shawarma: ['Shawarma spice', 0, 'The Middle East', { cumin: 4, turmeric: 4, coriander: 4, garlic: 4, paprika: 4, cloves: 1, cayenne: 1 }, 'About 2 tablespoons for half a kilo (a pound) of chicken or meat, with oil and salt.', '', 'p'],
      dukkah: ['Dukkah', 1, 'Egypt', { hazel: 12, sesame: 8, coriander: 3, cumin: 3, pepper: 1, salt: .5 }, 'Not a powder: stop grinding while it is still coarse. Dip bread in olive oil, and then in this.', 'Hazelnuts, sesame', 's'],
      ras: ['Ras el hanout', 1, 'Morocco', { cumin: 4, ginger: 4, pepper: 3, cinnamon: 2, coriander: 2, cayenne: 2, allspice: 2, cloves: 1 }, 'Every merchant has a different one, some with more than twelve spices. This is a simple one, for couscous and stews.', '', 'p'],
      berbere: ['Berbere', 1, 'Ethiopia', { cayenne: 6, paprika: 5, coriander: 1, fenugreek: 1, ginger: 1, cardamom: 1, nutmeg: .25, allspice: .25, cloves: .25 }, 'Red and very hot, for lentils and chicken stew. With half the cayenne it is gentler.', '', 'p'],
      garam: ['Garam masala', 2, 'India', { cumin: 6, coriander: 4, cardamom: 4, cinnamon: 3, pepper: 2, nutmeg: 1, cloves: 1 }, 'Add it near the end, so that its smell stays. For curries, lentils and roasted vegetables.', '', 'p'],
      curry: ['Curry powder', 2, 'India, by way of Britain', { coriander: 6, cumin: 6, turmeric: 4.5, ginger: 2, mustard: 1, pepper: 1, cinnamon: .5, cardamom: .5, cayenne: .5 }, 'Fry it for half a minute in oil or butter before the liquid goes in: that wakes it up.', 'Mustard', 'p'],
      five: ['Five-spice powder', 2, 'China', { star: 2, fennel: 2, sichuan: 2, cinnamon: 1, cloves: 1 }, 'Strong: start with a pinch. For duck, chicken wings, beef stew and baked plums.', '', 'p'],
      shichimi: ['Shichimi togarashi', 2, 'Japan', { flakes: 6, peel: 3, sesame: 2, black: 2, ginger: 1, sichuan: 1, nori: 1 }, '\u201cSeven flavours\u201d, to sprinkle at the table on noodles, soup and rice. Make a little: after two months its smell is gone.', 'Sesame', 'f'],
      khmeli: ['Khmeli suneli', 2, 'Georgia', { coriander: 2, basil: 2, dill: 2, savory: 2, parsley: 1, mint: 1, blue: 1, marigold: 1 }, 'Green and mild. For beans, chicken, and stews with walnuts.', '', 'h'],
      quatre: ['Quatre épices', 3, 'France', { pepper: 3, nutmeg: 1, cloves: 1, cinnamon: 1 }, 'Four spices, and half of it is pepper. For pâté and stews; some put ginger in place of the cinnamon.', '', 'p'],
      provence: ['Herbes de Provence', 3, 'France', { rosemary: 3, savory: 3, oregano: 3, thyme: 2 }, 'For roast chicken, fish, tomatoes and potatoes. These herbs stand the heat, so they can go in early.', '', 'h'],
      italian: ['Italian herbs', 3, 'Italian style', { oregano: 6, basil: 3, marjoram: 3, rosemary: 1, thyme: 1 }, 'For tomato sauce, pizza and roasted vegetables. Rub them between your fingers as they go in.', '', 'h'],
      lebkuchen: ['Gingerbread spice', 3, 'Germany', { cinnamon: 6, cloves: 2, nutmeg: 1, cardamom: 1, allspice: .5, anise: .5, ginger: .25 }, 'About 20 g for each kilo of dough. Good in baked apples and hot drinks too.', '', 'p'],
      chili: ['American chili powder', 4, 'United States', { ancho: 8, paprika: 3, cumin: 3, oregano: 3, garlic: 2, cayenne: .25 }, 'When an American recipe says \u201cchili powder\u201d, it means this mild mix and not pure hot chilli.', '', 'p'],
      cajun: ['Cajun spice', 4, 'Louisiana', { paprika: 3, garlic: 2, onion: 2, thyme: 1, oregano: 1, pepper: 1, cayenne: 1, salt: 1 }, 'For chicken, fish, corn and potatoes. There is salt in it, so salt the food less.', '', 'p'],
      pumpkin: ['Pumpkin pie spice', 4, 'United States', { cinnamon: 9, ginger: 2, nutmeg: 1.5, cloves: 1, allspice: 1 }, 'There is no pumpkin in it: it is for the pie. Good in pancakes, porridge and coffee too.', '', 'p']
    };
    // the mixes' names as they are written in recipes, in the app's twelve languages (~ may stand inside a longer word; the longest name found wins)
    var NAMES = {
      hawaijc: 'hawaij for coffee,hawayej for coffee,hawaij coffee,coffee hawaij,חוואיג\' לקפה,חווייג\' לקפה,חוואיג לקפה,חואיג\' לקפה,حوايج القهوة',
      hawaij: 'hawaij,hawayej,hawayij,hawaj,חוואיג\',חווייג\',חוואיג,חואיג\',حوايج,хаваидж',
      baharat: 'baharat,lebanese seven spice,lebanese 7 spice,arabic seven spice,בהרט,בהארט,بهارات مشكلة,سبع بهارات,بهارات سبعة,бахарат,バハラット',
      zaatar: 'za\'atar,zaatar,zatar,zahtar,za\'tar,זעתר,خلطة الزعتر,خلطة زعتر,زعتر مخلوط,заатар,затар,ザータル,扎阿塔',
      shawarma: 'shawarma spice,shawarma seasoning,shawarma mix,shawarma powder,shawarmagewurz,especias para shawarma,especias shawarma,epices a shawarma,epices shawarma,epices pour shawarma,תבלין שווארמה,תבלין לשווארמה,תבליני שווארמה,תערובת שווארמה,תבלין שאוורמה,بهارات الشاورما,بهارات شاورما,بهار الشاورما,специи для шаурмы,приправа для шаурмы,приправа для шавермы',
      dukkah: 'dukkah,duqqa,dukka,dukah,דוקה,دقة مصرية,дукка,デュカ,ドゥッカ',
      ras: 'ras el hanout,ras el-hanout,ras al hanout,ras-el-hanout,ראס אל חאנות,ראס אל-חאנות,ראס אל חנות,ראס אלחנות,ראס אלחאנות,راس الحانوت,рас эль ханут,рас-эль-ханут,рас ель ханут,ラスエルハヌート',
      berbere: 'berbere,ברברה,بربري,бербере,ベルベレ',
      garam: 'garam masala,garammasala,גארם מסאלה,גרם מסאלה,גאראם מסאלה,גרם מסלה,גארם מסלה,قارام ماسالا,غارام ماسالا,جارام ماسالا,гарам масала,гарам-масала,гарам масалы,ガラムマサラ,葛拉姆马萨拉,印度综合香料',
      curry: 'curry powder,currypulver,curry en polvo,poudre de curry,curry en poudre,curry in polvere,polvere di curry,curry em po,caril em po,po de caril,currypor,curry por,אבקת קארי,תבלין קארי,קארי טחון,כפית קארי,כף קארי,כפיות קארי,بودرة الكاري,مسحوق الكاري,كاري بودرة,порошок карри,порошка карри,молотый карри,カレー粉,咖喱粉',
      five: 'five-spice,five spice,5-spice,5 spice,funf-gewurze,funfgewurzepulver,cinco especias,cinq epices,cinq-epices,5 epices,cinque spezie,cinco especiarias,otfuszer,ot fuszer keverek,חמשת התבלינים,חמישה תבלינים,חמשת תבלינים,חמשת התבלין,חמישת התבלינים,البهارات الخمس,خمس بهارات,пять специй,пяти специй,五香粉,ファイブスパイス',
      shichimi: 'shichimi,togarashi,שיצ\'ימי,טוגרשי,טוגאראשי,ситими,шичими,七味唐辛子,七味とうがらし,七味粉',
      khmeli: 'khmeli suneli,khmeli-suneli,hmeli suneli,chmeli suneli,חמלי סונלי,хмели-сунели,хмели сунели,フメリスネリ',
      quatre: 'quatre epices,quatre-epices,4 epices,קאטר אפיס,ארבעת התבלינים,キャトルエピス',
      provence: 'herbes de provence,krauter der provence,provence-krauter,hierbas provenzales,hierbas de provenza,erbe provenzali,erbe di provenza,ervas de provence,ervas da provenca,ervas provencais,provence-i fuszer,provanszi fuszer,עשבי פרובנס,תבלין פרובנס,תבליני פרובנס,תערובת פרובנס,اعشاب بروفنس,اعشاب البروفانس,прованские травы,прованских трав,エルブドプロヴァンス,普罗旺斯香草',
      italian: 'italian seasoning,italian herbs,italian herb mix,italienische krauter,hierbas italianas,condimento italiano,herbes italiennes,ervas italianas,tempero italiano,olasz fuszerkeverek,olasz fuszer,עשבי תיבול איטלקיים,תבלין איטלקי,תבלין איטלקיה,תערובת תבלינים איטלקית,اعشاب ايطالية,بهارات ايطالية,итальянские травы,итальянских трав,イタリアンハーブ,イタリアンシーズニング,意大利综合香草,意式香料',
      lebkuchen: 'gingerbread spice,lebkuchengewurz,epices a pain d\'epices,epices pain d\'epices,epices pour pain d\'epices,especias para pan de jengibre,spezie per pan di zenzero,mezeskalacs fuszerkeverek,mezeskalacsfuszer,mezeskalacs-fuszerkeverek,תבלין לחם זנגביל,תערובת תבלינים ללחם זנגביל,תבליני לחם זנגביל,بهارات خبز الزنجبيل,специи для пряников,специй для пряников,ジンジャーブレッドスパイス,姜饼香料',
      chili: 'chili powder,chili powder blend',
      cajun: 'cajun spice,cajun seasoning,cajun mix,cajun powder,cajun-gewurz,cajun gewurz,cajungewurz,especias cajun,condimento cajun,sazonador cajun,epices cajun,epice cajun,melange cajun,spezie cajun,tempero cajun,cajun fuszer,תבלין קייג\'ן,תבלין קייג\'ון,תבליני קייג\'ון,קייג\'ון,بهارات كاجون,каджунские специи,каджунских специй,ケイジャンスパイス,ケイジャンシーズニング,卡真香料',
      pumpkin: 'pumpkin pie spice,pumpkin spice,pumpkin-pie spice,kurbiskuchengewurz,pumpkin-spice,especias para pastel de calabaza,especias para tarta de calabaza,epices a citrouille,epices pour tarte a la citrouille,spezie per torta di zucca,sutotokos fuszerkeverek,תבלין פאי דלעת,תבליני פאי דלעת,תערובת תבלינים לפאי דלעת,بهارات فطيرة اليقطين,специи для тыквенного пирога,パンプキンパイスパイス,パンプキンスパイス,南瓜派香料'
    };
    var names = null, any = null, S1 = { mix: '', ml: 0, need: 0, out: {}, shaken: false, over: false, recs: [], was: 0 };
    function mixesIn(t) {   // the first of the longest names written in this line
      if (!names) { names = []; Object.keys(NAMES).forEach(function (id) { NAMES[id].split(',').forEach(function (w) { names.push([cowPlain(w), id]); }); }); names.sort(function (a, b) { return b[0].length - a[0].length; }); any = new RegExp(names.map(function (n) { return n[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|')); }
      t = cowPlain(t); if (!any.test(t)) return '';
      for (var i = 0; i < names.length; i++) {
        var w = names[i][0], a = t.indexOf(w); if (a < 0) continue;
        var before = (t.slice(0, a).match(/[\p{L}\p{N}]*$/u) || [''])[0], after = /^[\p{L}\p{N}]/u.test(t.slice(a + w.length)), cjk = /[぀-ヿ一-鿿]/.test(w);
        if (cjk || (!after && (!before || /^[והבלמכש]{1,3}$/.test(before) || /^[وبل]?(ال)?$/.test(before)))) return names[i][1];
      }
      return '';
    }
    var ofR = new WeakMap();
    function mixesOf(r) { var l = ofR.get(r); if (!l) ofR.set(r, l = allIngredients(r).map(function (i) { return mixesIn(noBold(i.n || '')); }).filter(Boolean)); return l; }
    // ── spoons ── 5 and 15 ml, the way each language writes them (a number before them, except in Japanese)
    var SPOON = { en: ['tsp', 'tbsp'], he: ['כפית', 'כף', 'כפיות', 'כפות'], ar: ['ملعقة صغيرة', 'ملعقة كبيرة'], de: ['TL', 'EL'], es: ['cdta.', 'cda.'], fr: ['c. à c.', 'c. à s.'], hu: ['tk', 'ek'], it: ['cucchiaino', 'cucchiaio', 'cucchiaini', 'cucchiai'], ja: ['小さじ', '大さじ'], pt: ['c. de chá', 'c. de sopa'], ru: ['ч. л.', 'ст. л.'], zh: ['茶匙', '汤匙'] };
    function frac(n) { var w = Math.floor(n + 1e-6), f = { 25: '\u00bc', 50: '\u00bd', 75: '\u00be', 12: '\u215b' }[Math.floor((n - w) * 100 + 1e-6)] || ''; return (w || !f ? String(w) : '') + f; }
    function spoon(n, big) {
      var L = i18nLang(), u = SPOON[L] || SPOON.en, one = n <= 1, w = (!one && u[big ? 3 : 2]) || u[big ? 1 : 0];
      if (L === 'ja') return w + frac(n); if (L === 'zh') return frac(n) + w;
      if (L === 'he') return n === 1 ? w + ' אחת' : frac(n) + ' ' + w;
      return frac(n) + ' ' + w;
    }
    function measure(t) {   // teaspoons → the spoons one has in the drawer
      if (t < .09) return waSay('a pinch');
      if (t < 1) { var s = [.125, .25, .5, .75, 1].reduce(function (a, b) { return Math.abs(b - t) < Math.abs(a - t) ? b : a; }); return spoon(s); }
      if (t < 2.875) return spoon(Math.round(t * 4) / 4);
      t = Math.round(t * 2) / 2; var b = Math.floor(t / 3 + 1e-6), r = t - b * 3;
      if (r === 1.5) return spoon(b + .5, true);
      return spoon(b, true) + (r ? ' + ' + spoon(r) : '');
    }
    // a recipe's "2 tsp" / "כף" in teaspoons; 0 when it is not in spoons
    var TSP = /tsp|teaspoon|כפית|כפיות|c\.? ?a ?c\b|cuill?eres? a cafe|\btl\b|teeloffel|cdta|cucharadita|cucchiain|ч\. ?л|чаин|teaskanal|kavaskanal|\btk\b|\bkk\b|小さじ|茶匙|小勺|cha\b|صغير|شاي/, TBS = /tbsp|tbs|tablespoon|כף|כפות|c\.? ?a ?s\b|cuill?eres? a soupe|\bel\b|essloffel|cda\b|cucharada|cucchiai|ст\. ?л|столов|evokanal|\bek\b|大さじ|汤匙|大勺|sopa|كبير/;
    function inSpoons(a) {
      var t = cowPlain(a), k = TSP.test(t) ? 1 : TBS.test(t) ? 3 : 0; if (!k) return 0;
      var m = /[\d\u00bc-\u00be\u2150-\u215e][\d\s.,\/\u00bc-\u00be\u2150-\u215e]*/.exec(String(a || '')), n = m ? cvtNum(m[0].replace(',', '.')) : /חצי|\bhalf\b/.test(t) ? .5 : /רבע|\bquarter\b/.test(t) ? .25 : 1;
      return n > 0 && n <= 24 ? n * k : 0;
    }
    function parts(id) { var p = MIX[id][3]; return Object.keys(p).map(function (s) { return { id: s, n: p[s] }; }); }
    function sum(id) { return parts(id).reduce(function (a, p) { return a + p.n; }, 0); }
    function amounts(id, ml, need) {   // the whole jar, less a finger of air to shake it; or exactly what the recipe asks for
      var k = (need || ml * .9 / 5) / sum(id);
      if (!need) { var n = k >= 2 ? 4 : k >= .75 ? 8 : 16; k = k >= .25 ? Math.floor(k * n + 1e-6) / n : k; }
      return parts(id).map(function (p) { return { id: p.id, t: p.n * k }; });
    }
    function jars() { return imp() ? [1, 2, 4, 8].map(function (n) { return { ml: n * 29.5735, say: unitSay(n, 'fluid-ounce') }; }) : [30, 60, 100, 200].map(function (n) { return { ml: n, say: unitSay(n, 'milliliter') }; }); }
    function jarKept() { var n = 0; try { n = parseFloat(localStorage.getItem('mkn_spice_jar')) || 0; } catch (e) {} return n >= 5 && n <= 5000 ? n : 100; }

    // ── drawings ──
    function rgb(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
    function blend(id) { var t = sum(id), c = [0, 0, 0]; parts(id).forEach(function (p) { rgb(SP[p.id][1]).forEach(function (v, i) { c[i] += v * p.n / t; }); }); return '#' + c.map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''); }
    function shade(c, k) { return '#' + rgb(c).map(function (v) { return ('0' + Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))).toString(16)).slice(-2); }).join(''); }
    function flecks(id, n, spot) {   // specks in the colours of what is in it, more of what there is more of; always the same for the same mix
      var out = '', bag = [], seed = id.length * 7 + id.charCodeAt(1), rnd = function () { seed = (seed * 73 + 41) % 997; return seed / 997; }, kind = MIX[id][6];
      parts(id).forEach(function (p) { for (var i = 0; i < Math.max(1, Math.round(p.n / sum(id) * 14)); i++) bag.push(p.id); });
      for (var i = 0; i < n; i++) {
        var s = bag[Math.floor(rnd() * bag.length)], a = spot(rnd(), rnd()), c = SP[s][1], seedy = /sesame|black|hazel/.test(s);
        out += kind === 'h' && !seedy ? at(a[0], a[1], rnd() * 180, '<path d="M-2.6 0Q0 -2 2.6 0Q0 2 -2.6 0Z" fill="' + shade(c, rnd() * .5 - .25) + '"/>') : '<ellipse cx="' + a[0].toFixed(1) + '" cy="' + a[1].toFixed(1) + '" rx="' + (s === 'hazel' ? 2.6 : seedy || kind === 'f' ? 1.5 : 1) + '" ry="' + (s === 'hazel' ? 2 : seedy || kind === 'f' ? 1.1 : 1) + '" fill="' + shade(c, seedy ? 0 : rnd() * .6 - .3) + '"/>';
      }
      return out;
    }
    function sack(id) {   // an open sack with its heap, and a scoop in every third
      var c = blend(id), heap = flecks(id, MIX[id][6] === 'p' ? 26 : 46, function (a, b) { var y = 12 + 23 * Math.sqrt(b); return [40 + (a - .5) * (y - 8) * 1.75, y]; });
      return '<svg class="sp-sack" viewBox="0 0 80 84" aria-hidden="true" focusable="false">' + q('M13 38Q3 58 9 76Q24 83 40 82Q57 83 71 76Q77 58 67 38Z', '#dcbf8e') + '<path d="M20 44Q15 60 18 76M31 46Q28 62 30 79M49 46Q52 62 50 79M60 44Q65 60 62 76M9 56Q40 64 71 56M8 67Q40 75 72 67" fill="none" stroke="#b9935c" stroke-width="1.1" opacity=".75"/>'
        + q('M14 38Q24 9 40 7Q56 9 66 38Q40 47 14 38Z', c) + heap + '<path d="M47 11Q58 18 63 35Q58 40 50 41Q56 24 47 11Z" fill="#2f2a26" opacity=".13"/>'
        + q('M11 41Q9 33 17 34Q40 45 63 34Q71 33 69 41Q40 54 11 41Z', '#efd9ae') + (Object.keys(MIX).indexOf(id) % 3 === 1 ? at(52, 23, 34, q('M-7 -16H7L5 1Q0 5 -5 1Z', '#c3cbd0', 1.9) + q('M0 -16V-27', '', 4.2)) : '') + '</svg>';
    }
    function jarSvg(id) {   // the spices as layers, as high as their parts; and the same jar after a good shake
      var W = 'M31 41H109V141Q109 153 97 153H43Q31 153 31 141Z', p = parts(id), t = sum(id), y = 150, H = 98, low = 4, tiny = function (x) { return x.n / t * H <= low; }, few = p.filter(tiny).length, big = p.reduce(function (a, x) { return a + (tiny(x) ? 0 : x.n); }, 0), lay = '';
      p.forEach(function (x, i) { var h = tiny(x) ? low : x.n / big * (H - low * few), a = i % 2 ? 2.5 : -2.5; y -= h; lay += '<path d="M31 ' + (y + h + 3).toFixed(1) + 'V' + y.toFixed(1) + 'Q50 ' + (y + a).toFixed(1) + ' 70 ' + y.toFixed(1) + 'T109 ' + y.toFixed(1) + 'V' + (y + h + 3).toFixed(1) + 'Z" fill="' + SP[x.id][1] + '" stroke="#2f2a26" stroke-width="1" stroke-opacity=".45"/>'; });
      return '<svg class="sp-jar" viewBox="0 0 140 162" aria-hidden="true" focusable="false"><defs><clipPath id="spJar"><path d="' + W + '"/></clipPath></defs><g class="sp-turn">' + q(W, '#fffefa', 0) + '<g clip-path="url(#spJar)"><g class="sp-lay">' + lay + '</g><g class="sp-mix"><path d="M31 ' + (y - 1).toFixed(1) + 'Q70 ' + (y - 7).toFixed(1) + ' 109 ' + (y - 1).toFixed(1) + 'V156H31Z" fill="' + blend(id) + '" stroke="#2f2a26" stroke-width="1.2"/>' + flecks(id, 130, function (a, b) { return [33 + a * 74, y + 2 + b * (150 - y)]; }) + '</g></g>'
        + '<path d="M39 50V136" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>' + q(W, '', 2.8) + q('M36 32H104V41H36Z', '#fffefa', 2.4) + q('M27 12H113V32H27Z', '#c1440e', 2.8) + q('M37 13V31M48 13V31M59 13V31M70 13V31M81 13V31M92 13V31M103 13V31', '', 1.4, ' opacity=".5"') + '</g></svg>';
    }
    function donkey() {   // the merchant: a donkey with an apron and a pair of scales
      return '<svg class="sp-who" viewBox="0 0 190 138" aria-hidden="true" focusable="false">' + q('M58 138Q56 104 80 97H112Q136 104 134 138Z', '#8f877f') + q('M70 138V113Q72 103 82 101L96 109L110 101Q120 103 122 113V138Z', '#fffdf6') + q('M82 122H110V134H82Z', '#f2dfb7', 1.8)
        + q('M72 46Q52 34 55 9Q58 -1 67 7Q80 20 82 40ZM120 46Q140 34 137 9Q134 -1 125 7Q112 20 110 40Z', '#a49b92') + q('M70 38Q59 27 61 13Q71 21 76 37ZM122 38Q133 27 131 13Q121 21 116 37Z', '#efc3b6', 0) + q('M68 60Q68 34 96 34Q124 34 124 60Q124 78 118 90Q112 106 96 106Q80 106 74 90Q68 78 68 60Z', '#a49b92')
        + q('M76 82Q78 71 96 71Q114 71 116 82Q117 104 96 105Q75 104 76 82Z', '#f4ece0') + o(89, 83, 2, INK, 0, 2.7) + o(103, 83, 2, INK, 0, 2.7) + q('M86 93Q96 100 106 93', '', 2.2) + o(83, 59, 4.6, '#fff', 1.8, 5.4) + o(109, 59, 4.6, '#fff', 1.8, 5.4) + o(84, 60, 2.2, INK, 0) + o(108, 60, 2.2, INK, 0) + q('M88 35Q84 20 92 22Q94 13 100 21Q109 19 104 34Q96 40 88 35Z', '#4f4741', 2)
        + q('M76 36Q96 22 116 36Q120 42 114 42Q96 33 78 42Q72 42 76 36Z', '#c1440e', 2.2)
        + '<g class="sp-scale"><path d="M150 40V128" stroke="#2f2a26" stroke-width="4" stroke-linecap="round"/><g class="sp-beam">' + q('M122 46Q150 38 178 46', '', 3.4) + q('M122 46L112 76M122 46L132 76M178 46L168 76M178 46L188 76', '', 1.5) + q('M108 76H136Q133 88 122 88Q111 88 108 76Z', '#e2b23c') + q('M164 76H192Q189 88 178 88Q167 88 164 76Z', '#e2b23c') + q('M112 76Q122 62 132 76Z', '#cb3f1f', 1.8) + q('M168 76Q178 62 188 76Z', '#e8a91f', 1.8) + '</g>' + o(150, 39, 4, '#e2b23c', 2) + q('M136 130H164', '', 4) + '</g>' + q('M62 118Q44 122 34 112', '', 12) + q('M62 118Q44 122 34 112', '', 7.5, ' style="stroke:#8f877f"') + '</svg>';
    }
    function awning() { return '<svg class="sp-awn" width="100%" height="58" aria-hidden="true" focusable="false"><defs><pattern id="spAwn" width="76" height="58" patternUnits="userSpaceOnUse"><path d="M0 -4H38V38Q38 54 19 54Q0 54 0 38Z" fill="#c8401f" stroke="#2f2a26" stroke-width="2.5"/><path d="M38 -4H76V38Q76 54 57 54Q38 54 38 38Z" fill="#fff6e2" stroke="#2f2a26" stroke-width="2.5"/></pattern></defs><rect width="100%" height="58" fill="url(#spAwn)"/></svg>'; }
    var BTN = '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">' + q('M7 19Q3 28 6 35Q20 39 34 35Q37 28 33 19Z', '#dcbf8e', 2) + q('M8 18Q13 5 20 4Q27 5 32 18Q20 23 8 18Z', '#e8a91f', 2) + q('M6 20Q6 16 10 17Q20 22 30 17Q34 16 34 20Q20 27 6 20Z', '#efd9ae', 2) + '</svg>';

    var CSS4 = ':is(#spiceOverlay,#spiceOneOverlay) .fb-card .ask-title{color:#8a2e0a}#spiceOverlay{padding:0}#spiceOverlay>.fb-card{width:100%;max-width:none;height:100%;max-height:100%!important;margin:0;border-radius:0;box-shadow:none;padding:0 0 calc(24px + var(--bottom-safe,0px));background:#fdeecb}'
      + ':is(#spiceOverlay,#spiceOneOverlay) .pl-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:8px;margin:0;padding:max(10px,var(--top-safe,0px)) var(--sl-edge) 8px;background:#fdeecb;border-bottom:2.5px solid #2f2a26}:is(#spiceOverlay,#spiceOneOverlay) .ask-title{text-align:start}'
      + '.sp-awn{display:block;margin:0 0 4px}.sp-in{max-width:1000px;margin:0 auto;padding:0 var(--sl-edge)}.sp-hi{display:flex;align-items:flex-end;justify-content:center;gap:4px}.sp-who{flex:none;width:168px;height:auto;margin-bottom:-3px}'
      + '.sp-bub{position:relative;align-self:center;max-width:300px;margin-inline-start:12px;padding:9px 15px 10px;border:2.4px solid #2f2a26;border-radius:22px 19px 23px 18px;background:#fff;font-family:Caveat,"Playpen Sans Hebrew","Playpen Sans Arabic",system-ui,sans-serif;font-size:25px;font-weight:700;line-height:1.12}.sp-bub:before{content:"";position:absolute;inset-inline-start:-10px;top:52%;width:15px;height:15px;background:#fff;border:solid #2f2a26;border-width:0 0 2.4px 2.4px;transform:rotate(45deg) skew(-8deg,-8deg)}[dir=rtl] .sp-bub:before{transform:rotate(-135deg) skew(-8deg,-8deg)}'
      + '.sp-shelf{border:2.6px solid #2f2a26;border-radius:5px;margin:0 0 14px;padding:0 9px 0;background:var(--w)}.sp-shelf:after{content:"";display:block;height:14px;margin:0 -9px;border-top:2.6px solid #2f2a26;background:repeating-linear-gradient(90deg,transparent 0 94px,#2f2a2655 94px 96px),#b9773d}.sp-sign{display:table;margin:0 auto 6px;padding:2px 18px 4px;background:#fffdf6;border:2.3px solid #2f2a26;border-top:none;border-radius:0 0 12px 10px;font-family:Caveat,"Playpen Sans Hebrew","Playpen Sans Arabic",system-ui,sans-serif;font-size:23px;font-weight:700;line-height:1.1;color:#8a2e0a;text-align:center}'
      + '.sp-row{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 8px}.sp-mixb{flex:0 0 calc((100% - 16px)/3);min-width:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;background:none;border:none;padding:0;margin:0;font:inherit;color:#2f2a26;cursor:pointer;-webkit-tap-highlight-color:transparent}.sp-sack{display:block;width:min(100%,104px);height:auto;margin-bottom:-2px}'
      + '.sp-name{order:-1;font-size:16.5px;line-height:1.12;font-weight:700;text-align:center;overflow-wrap:break-word;-webkit-hyphens:auto;hyphens:auto;-webkit-hyphenate-limit-before:5;-webkit-hyphenate-limit-after:4;hyphenate-limit-chars:10 5 4;margin-bottom:3px}'
      + '#spiceOneOverlay>.fb-card{width:94%;max-width:620px;max-height:92vh;padding:0 0 18px;border:2.6px solid #2f2a26;border-radius:18px 14px 20px 15px;background:#fffdf6}#spiceOneOverlay .fb-card .pl-top{background:#fffdf6;padding:10px 18px 8px}.sp-one{padding:10px 18px 0}.sp-top{display:flex;gap:14px;align-items:center}.sp-top>div{flex:1;min-width:0}.sp-of{font-size:17px;color:#6b4a2f;margin:0 0 3px}.sp-say{font-size:19px;line-height:1.38;margin:0}.sp-all{margin:7px 0 0;font-size:17px;line-height:1.3}.sp-all b{color:#8a2e0a}'
      + '.sp-hold{flex:none;width:124px;text-align:center}.sp-jar{display:block;width:124px;height:auto;margin:0 auto}.sp-mix{opacity:0}.sp-hold.on .sp-mix{opacity:1}.sp-hold.on .sp-lay{opacity:0}.sp-shake{min-height:44px;margin:4px auto 0;padding:4px 12px;border:2px solid #2f2a26;border-radius:18px 15px 19px 14px;background:#ffe9a8;color:#2f2a26;font:inherit;font-size:17px;line-height:1.15;cursor:pointer}'
      + '.sp-ask{font-family:Caveat,"Playpen Sans Hebrew","Playpen Sans Arabic",system-ui,sans-serif;font-size:25px;font-weight:700;line-height:1.1;margin:16px 0 7px;color:#2f2a26}.sp-jars{display:flex;flex-wrap:wrap;gap:8px;align-items:stretch}.sp-size{min-height:46px;padding:4px 14px;border:2px solid #2f2a26;border-radius:17px 14px 18px 13px;background:#fff;color:#2f2a26;font:inherit;font-size:18px;line-height:1.2;cursor:pointer}.sp-size.on{background:#8a2e0a;color:#fff;box-shadow:0 0 0 2.5px #ffd84a,0 0 0 4.5px #2f2a26}'
      + '.sp-mine{display:flex;align-items:center;gap:7px;min-height:46px;padding:0 12px;border:2px solid #2f2a26;border-radius:17px 14px 18px 13px;background:#fff;font-size:18px}.sp-mine.on{box-shadow:0 0 0 2.5px #ffd84a,0 0 0 4.5px #2f2a26}.sp-mine input{width:62px;min-height:42px;border:none;border-bottom:2px solid #2f2a26;background:none;color:#2f2a26;font:inherit;font-size:19px;text-align:center;padding:0}'
      + '.sp-list{list-style:none;margin:10px 0 0;padding:0}.sp-list li+li{border-top:1.7px dashed rgba(47,42,38,.4)}.sp-it{display:flex;align-items:center;gap:11px;width:100%;min-height:46px;padding:5px 2px;background:none;border:none;color:#2f2a26;font:inherit;font-size:19.5px;line-height:1.2;text-align:start;cursor:pointer}.sp-it .sp-fr{font:600 1.08em/1 system-ui,sans-serif}.sp-it>i{flex:none;width:23px;height:23px;border:2px solid #2f2a26;border-radius:50% 46% 52% 48%;background:var(--c)}.sp-it span{flex:1;min-width:0;overflow-wrap:anywhere}.sp-it b{flex:none;max-width:52%;text-align:end}.sp-it[aria-expanded=true] :is(span,b){text-decoration:line-through;opacity:.62}'
      + '.sp-else{margin:0 0 9px;margin-inline-start:34px;padding:7px 12px 8px;border:2px dashed #2f2a26;border-radius:12px 9px 13px 10px;background:#e7f3d8;font-size:18px;line-height:1.35}.sp-else b{display:block;color:#2d5a12}.sp-hint{margin:12px 0 0;font-size:17px;color:#6b4a2f}#spiceOneOverlay .fb-know{margin-top:14px}#spiceOneOverlay .fb-know p{margin:0 0 6px}#spiceOneOverlay .fb-know p:last-child{margin:0}#spiceOneOverlay .cw-recs{margin-top:0}'
      + '.sp-door{flex:none;width:44px;height:44px;margin:-9px 0 -13px;margin-inline:2px;padding:7px;border:none;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}.sp-door svg{display:block;width:30px;height:30px}.sp-door:focus-visible{outline:3px solid #1a5fb4;outline-offset:-3px;border-radius:10px}'
      + '@media (hover:hover){.sp-mixb:hover .sp-sack{transform:translateY(-4px)}}@media (prefers-reduced-motion:no-preference){.sp-sack{transition:transform .18s}.sp-lay,.sp-mix{transition:opacity .35s .35s}.sp-hold.go .sp-turn{transform-origin:70px 90px;animation:spShake .75s ease-in-out}.sp-beam{transform-origin:150px 40px;animation:spTip 4.5s ease-in-out infinite}}'
      + '@keyframes spShake{15%{transform:rotate(-13deg) translateY(-5px)}30%{transform:rotate(12deg)}45%{transform:rotate(-12deg) translateY(-6px)}60%{transform:rotate(11deg)}80%{transform:rotate(-6deg)}}@keyframes spTip{0%,100%{transform:rotate(-3.5deg)}50%{transform:rotate(3.5deg)}}'
      + '@media (min-width:760px){.sp-mixb{flex-basis:calc((100% - 40px)/5)}.sp-sack{width:124px}.sp-who{width:210px}.sp-bub{font-size:30px}}@media (max-width:399px){.sp-who{width:138px}.sp-bub{font-size:22px;margin-inline-start:8px;padding:7px 12px 8px}.sp-hold,.sp-jar{width:104px}.sp-name{font-size:15.5px}}@media (max-height:520px){:is(#spiceOverlay,#spiceOneOverlay) .pl-top{padding-top:max(5px,var(--top-safe,0px));padding-bottom:4px}}';

    function styles() { css('fireCss', CSS3); css('cowCss', CSS); css('spiceCss', CSS4); legalFonts(); }
    function stall() {
      return awning() + '<div class="sp-in"><div class="sp-hi">' + donkey() + '<div class="sp-bub">' + say('Which sack shall I open?') + '</div></div>'
        + STALL.map(function (s, i) { return '<section class="sp-shelf" style="--w:' + s[1] + '" aria-label="' + escA(waSay(s[0])) + '"><h3 class="sp-sign">' + say(s[0]) + '</h3><div class="sp-row">' + Object.keys(MIX).filter(function (id) { return MIX[id][1] === i; }).map(function (id) { return '<button type="button" class="sp-mixb" data-mix="' + id + '" onclick="spicePick(\'' + id + '\')">' + sack(id) + '<span class="sp-name">' + say(MIX[id][0]) + '</span></button>'; }).join('') + '</div></section>'; }).join('') + '</div>';
    }
    function put(id, title, body, z) {   // under the recipe windows, or over the recipe it was called from
      var ov = mealWindow(id, 'fb-card', mealTop(id, title) + body, S1.over ? z : 0), vw = el('viewOverlay');
      if (!S1.over && vw && vw.parentNode) vw.parentNode.insertBefore(ov, vw); else document.body.appendChild(ov);
      atTitle(ov); return ov;
    }
    window.spiceOpen = function (what) {
      what = what || {}; styles(); S1.over = !!what.over;
      if (typeof insightCount === 'function') insightCount('spice');
      if (what.mix) return window.spicePick(what.mix, what);
      return put('spiceOverlay', '\u{1F9C2} The spice merchant', stall(), 1250);
    };
    window.spicePick = function (id, what) {
      if (!MIX[id]) return false; what = what || {};
      S1.mix = id; S1.out = {}; S1.shaken = false; S1.need = what.need || 0; S1.ml = jarKept();
      S1.recs = S1.over ? [] : mealCandidates().filter(function (x) { return !isCollection(x.r) && mixesOf(x.r).indexOf(id) >= 0; }).slice(0, 12);
      put('spiceOneOverlay', MIX[id][0], '<div class="sp-one" id="spiceOneBody"></div>', 1260); return draw1();
    };
    function sizesHtml() {
      var all = jars(), any = false, now = S1.need ? 0 : S1.ml;
      var chips = all.map(function (j) { var on = Math.abs(j.ml - now) < .6; any = any || on; return '<button type="button" class="sp-size' + (on ? ' on' : '') + '" aria-pressed="' + on + '" onclick="spiceJar(' + j.ml + ')">' + escH(j.say) + '</button>'; }).join('');
      var mine = !any && now ? (imp() ? Math.round(now / 29.5735 * 10) / 10 : Math.round(now)) : '';
      return (S1.need ? '<button type="button" class="sp-size on" aria-pressed="true" onclick="spiceNeed()">' + escH(waSay('Just for the recipe: {1}', measure(S1.need))) + '</button>' : S1.was ? '<button type="button" class="sp-size" aria-pressed="false" onclick="spiceNeed()">' + escH(waSay('Just for the recipe: {1}', measure(S1.was))) + '</button>' : '') + chips
        + '<label class="sp-mine' + (mine ? ' on' : '') + '"><span>' + say('My jar') + '</span><input id="spMine" type="text" inputmode="decimal" data-np="." maxlength="6" autocomplete="off" enterkeyhint="done" value="' + mine + '" onchange="spiceMine(this.value)"><span>' + escH(unitSay(1, imp() ? 'fluid-ounce' : 'milliliter').replace(/[\d\s]+/g, ' ').trim()) + '</span></label>';
    }
    function itemsHtml() {
      return amounts(S1.mix, S1.ml, S1.need).map(function (a) {
        var s = SP[a.id], gone = !!S1.out[a.id];
        return '<li><button type="button" class="sp-it" data-sp="' + a.id + '" aria-expanded="' + gone + '" onclick="spiceOut(\'' + a.id + '\')"><i style="--c:' + s[1] + '"></i><span>' + say(s[0]) + '</span><b>' + escH(measure(a.t)).replace(/[\u00bc-\u00be\u215b]/g, '<i class="sp-fr">$&</i>') + '</b></button>' + (gone ? '<div class="sp-else"><b>' + say('None at home? Use this:') + '</b>' + say(s[2]) + '</div>' : '') + '</li>';
      }).join('');
    }
    function draw1() {
      var b = el('spiceOneBody'), m = MIX[S1.mix], n = Object.keys(S1.out).filter(function (k) { return S1.out[k]; }).length; if (!b) return false;
      b.innerHTML = '<div class="sp-top"><div><p class="sp-of">' + say(m[2]) + '</p><p class="sp-say">' + say(m[4]) + '</p>' + (m[5] ? '<p class="sp-all"><b>' + say('For allergies:') + '</b> ' + say(m[5]) + '</p>' : '') + '</div><div class="sp-hold' + (S1.shaken ? ' on' : '') + '" id="spHold">' + jarSvg(S1.mix) + '<button type="button" class="sp-shake" id="spShake" onclick="spiceShake()">' + say(S1.shaken ? 'Back to the layers' : 'Shake the jar') + '</button></div></div>'
        + '<h3 class="sp-ask">' + say('How big is your jar?') + '</h3><div class="sp-jars" id="spSizes">' + sizesHtml() + '</div><ul class="sp-list" id="spList">' + itemsHtml() + '</ul><p class="sp-hint">' + say('One of them is not at home? Tap it.') + '</p>'
        + '<div class="fb-acts"><button type="button" class="fb-btn go" id="spBuy" onclick="spiceBuy()">\u{1F6D2} <span>' + say(n ? 'What is missing: to the shopping list' : 'All of it: to the shopping list') + '</span></button>' + (S1.over ? '<button type="button" class="fb-btn" onclick="spiceStall()">' + say('All the sacks') + '</button>' : '') + '</div>'
        + '<div class="fb-know"><b>' + say('Good to know') + '</b><p>' + say('Every kitchen has its own version of this mix. This is a good one to start from.') + '</p><p>' + say('Everything is ground or dried, and the spoons are level. Whole spices? Toast each kind by itself in a dry pan, let it cool, then grind.') + '</p><p>' + say('Ground spices are at their best for 3 to 6 months. Write the date on the jar.') + '</p></div>'
        + (S1.recs.length ? '<h3 class="sp-ask">' + say('Your recipes with this mix') + '</h3><ul class="cw-recs">' + S1.recs.map(function (x, i) { return '<li><button type="button" class="cw-rec" onclick="spiceRecipe(' + i + ')"><span aria-hidden="true">' + escH(x.emoji) + '</span><span dir="auto">' + escH(x.name) + (x.from ? ' \u00b7 ' + escH(x.from) : '') + '</span></button></li>'; }).join('') + '</ul>' : '');
      return true;
    }
    function again(focus) { el('spSizes').innerHTML = sizesHtml(); el('spList').innerHTML = itemsHtml(); var f = focus && el('spiceOneBody').querySelector(focus); if (f) focusQuietly(f); return true; }
    window.spiceJar = function (ml) { if (!(ml >= 5)) return false; S1.was = S1.need || S1.was; S1.need = 0; S1.ml = Math.min(5000, ml); try { localStorage.setItem('mkn_spice_jar', String(Math.round(S1.ml * 10) / 10)); } catch (e) {} return again('#spSizes .on'); };
    window.spiceMine = function (v) { var n = parseFloat(String(v || '').replace(',', '.')); if (!(n > 0)) return again(); return window.spiceJar(Math.max(5, imp() ? n * 29.5735 : n)); };
    window.spiceNeed = function () { S1.need = S1.need || S1.was || 0; return again('#spSizes .on'); };
    window.spiceOut = function (id) { if (S1.out[id]) delete S1.out[id]; else S1.out[id] = 1; var n = Object.keys(S1.out).length; el('spList').innerHTML = itemsHtml(); el('spBuy').querySelector('span').textContent = waSay(n ? 'What is missing: to the shopping list' : 'All of it: to the shopping list'); var f = el('spList').querySelector('[data-sp="' + id + '"]'); if (f) focusQuietly(f); return !!S1.out[id]; };
    window.spiceShake = function () { var h = el('spHold'); S1.shaken = !S1.shaken; h.classList.toggle('on', S1.shaken); h.classList.remove('go'); if (S1.shaken) { void h.offsetWidth; h.classList.add('go'); } el('spShake').textContent = waSay(S1.shaken ? 'Back to the layers' : 'Shake the jar'); return S1.shaken; };
    window.spiceBuy = function () { var out = Object.keys(S1.out), all = parts(S1.mix).map(function (p) { return p.id; }).filter(function (s) { return !out.length || out.indexOf(s) >= 0; }); return shopPutOn(all.map(function (s) { return { n: waSay(SP[s][0]), a: '', f: '', d: /hazel|nori/.test(s) ? 'dry' : 'spice' }; })); };
    window.spiceStall = function () { var ov = el('spiceOneOverlay'); if (ov) closeM('spiceOneOverlay'); return el('spiceOverlay') || window.spiceOpen({ over: S1.over }); };
    window.spiceRecipe = function (i) { var x = S1.recs[i]; return x ? planOpenRid(x.rid) : false; };
    window.spiceClosed = function (id) { if (id === 'spiceOverlay') { var o1 = el('spiceOneOverlay'); if (o1) o1.remove(); } if (id === 'spiceOneOverlay') { S1.need = S1.was = 0; S1.mix = ''; } };
    // …the 🧂 beside an ingredient of the open recipe
    function doors(modal) {
      Array.prototype.forEach.call(modal.querySelectorAll('.ingredients-list li .line-text'), function (t) {
        var li = t.parentNode, id; if (li.querySelector('.sp-door')) return; id = mixesIn(t.textContent); if (!id) return;
        var b = document.createElement('button'), a = li.querySelector('.ing-amount'); b.type = 'button'; b.className = 'sp-door'; b.setAttribute('data-no-i18n', ''); b.setAttribute('aria-label', waSay('What is in it, and how to make it')); b.title = b.getAttribute('aria-label'); b.innerHTML = BTN;
        b.onclick = function (e) { e.stopPropagation(); var box = a && a.querySelector('input'); S1.was = 0; window.spiceOpen({ mix: id, over: true, need: inSpoons((box ? box.value + ' ' : '') + (a ? a.textContent : '')) || inSpoons(t.textContent) }); };
        t.insertAdjacentElement('afterend', b);
      });
    }
    function phrases() { var out = []; Object.keys(SP).forEach(function (k) { out.push(SP[k][0], SP[k][2]); }); STALL.forEach(function (s) { out.push(s[0]); }); Object.keys(MIX).forEach(function (k) { var m = MIX[k]; out.push(m[0], m[2], m[4]); if (m[5]) out.push(m[5]); }); return out; }
    return { css: CSS4, SP: SP, MIX: MIX, NAMES: NAMES, STALL: STALL, SPOON: SPOON, mixesIn: mixesIn, amounts: amounts, measure: measure, inSpoons: inSpoons, sum: sum, doors: doors, styles: styles, phrases: phrases, state: S1 };
  })();
  window.spiceTest = SPICE;


  // ═══ 🦉 THE WISE OWL (v41.75; a curious child 🤔 in its first drawing; Tony: "change the boy's face to a wise owl") ═══
  // "A small face beside a step asks 'But why?' … The fire brigade helps once something went wrong; this one helps before." No AI, no connection: each
  // question is known by the words of the step, in the app's twelve languages; a step that is not surely one of them gets no face.
  // Checked 31 Dec 2026: America's Test Kitchen and Cook's Illustrated (resting, grain, brining, blooming spices, cream, garlic, eggplant, ice water, rice),
  // Serious Eats (searing, crowding, marinades, beans, risotto), King Arthur Baking (cold butter, creaming, gluten, yeast, scoring, cooling bread, sifting),
  // AmazingRibs (marinades), Exploratorium (candy, eggs), FDA (kidney beans), Modernist Cuisine (starch, collagen), Food Chemistry 2019 (washing rice),
  // Bob's Red Mill, KitchenAid, Food52, NPR. Where they disagree (does resting keep the juices?) the answer says only what all of them say.
  var WHY = (function () {
    var SHELF = [['meat', 'Meat and fish'], ['pan', 'Pots and pans'], ['side', 'Pasta, rice, beans and vegetables'], ['dough', 'Dough and bread'], ['cake', 'Cakes and biscuits'], ['sweet', 'Cream, chocolate and sugar']];
    // shelf, the question, the answer, and when a step is about it: words of LEX that must all be there (! must not; @ anywhere in the recipe), | or
    var ASK = {
      grain: ['meat', 'Why cut across the lines in the meat?', 'The lines are long, chewy fibres. Cut across them, and every slice has only short ones.', 'GRAIN'],
      dry: ['meat', 'Why dry it before it goes in the pan?', 'Water has to boil away before anything turns brown. A dry piece gets its crust sooner.', 'PATDRY&MEAT|PATDRY&FISH'],
      crowd: ['meat', 'Why not put all of it in the pan at once?', 'A full pan fills with steam, and steam does not make things brown. With some space around each piece, it can get away.', 'BATCH&FRY|BATCH&MEAT&!OVEN'],
      early: ['meat', 'Why salt the meat so early?', 'The salt first draws juice out, and then goes back in with it. With time the meat is seasoned inside too, not only on top.', 'SALT&MEAT&LONGWAIT&!MARIN&!WATER'],
      marin: ['meat', 'What is the marinade doing all that time?', 'Its salt goes deep, and the other flavours stay near the outside. Not too long with lemon or vinegar: the outside turns mushy.', 'MARIN&@MEAT|MARIN&@FISH'],
      sear: ['meat', 'Why fry the meat first, if it cooks again later?', 'For the taste: the brown crust is where most of it is made. It does not lock the juices in, although many people say so.', 'SEAR&MEAT&@LATER'],
      slow: ['meat', 'Why does the meat cook for hours?', 'Tough meat is full of a stuff called collagen. With time and gentle heat it turns into soft gelatine, and the meat falls apart.', 'MEAT&HOURS&COOK&!MARIN&!FRIDGE&!REST|HOURS&LATER&@MEAT&!MARIN&!FRIDGE&!REST&!SOAK&!DOUGH&!BEANS'],
      rest: ['meat', 'Why does the meat have to rest?', 'While it cools a little, its juices get thicker. More of them stay in the meat when you cut it, and fewer run onto the board.', 'REST&MEAT&!DOUGH&!MARIN&!FRIDGE&!SALT&!FLOUR&!BATTER&!OIL|REST&SLICE&@MEAT&!DOUGH&!CAKE&!BREAD&!VEG&!SALT'],

      spice: ['pan', 'Why do the spices go into the hot oil?', 'Much of their taste dissolves in fat and not in water. Only for a moment, because ground spices burn quickly.', 'SPICE&QUICK&FRY&!GARLIC|SPICE&QUICK&COOK&!GARLIC|SPICE&QUICK&STIR&!GARLIC|.SPICE&OIL&FRY&!MEAT&!GARLIC'],
      garlic: ['pan', 'Why does the garlic get only a moment?', 'Garlic is in small pieces. It burns quickly, and burnt garlic is bitter. Onion is full of water, so it can stay much longer.', 'GARLIC&QUICK&COOK&!ONION|GARLIC&QUICK&FRY&!ONION'],
      onion: ['pan', 'Why does the onion take so long?', 'An onion is almost all water. Only when most of it is gone can its sugars turn brown and sweet.', 'ONION&CARAMEL|ONION&LOWHEAT&HALFHOUR'],
      deglaze: ['pan', 'Why pour liquid into the dirty pan?', 'The brown bits on the bottom are full of taste. Liquid loosens them, and they melt into the sauce. Plain water can do it too.', 'DEGLAZE'],
      lid: ['pan', 'Why is there no lid on the pot?', 'So that the steam can leave. The water goes, the taste stays, and the sauce gets thicker.', 'NOLID&!DOUGH&!OVEN&!FRIDGE|REDUCE&!OVEN'],
      skim: ['pan', 'Why take the foam off?', 'It is mostly protein, from the meat or the beans. It does no harm, but it makes the soup cloudy.', 'SKIM&@MEAT&!EGG&!SUGAR|SKIM&@BEANS&!EGG&!SUGAR'],
      twice: ['pan', 'Why fry the chips twice?', 'The first time cooks them inside and drives the water out. The second time is hotter, and makes them crisp.', 'POTATO&FRY&AGAIN'],
      herbs: ['pan', 'Why do the herbs go in at the very end?', 'The smell of soft leaves flies away with the heat. Thyme, rosemary and bay are tougher, so they can go in early.', 'HERBS&ATEND'],

      pastasalt: ['side', 'Why salt the pasta water?', 'Pasta drinks the water while it cooks, so this is the time to season it inside. It does not make the water boil any faster.', 'PASTA&SALT&WATER&COOK|PASTA&SALT&WATER&BOIL'],
      pastawater: ['side', 'Why keep the cooking water?', 'It is full of starch from the pasta. A little of it helps the sauce cling.', 'COOKWATER&@PASTA'],
      risotto: ['side', 'Why stir the rice all the time?', 'Stirring rubs starch off the grains. That starch is what makes a risotto creamy, with no cream at all.', '@RISOTTO&STIR&STOCK'],
      rinse: ['side', 'Why wash the rice?', 'It washes off dust and loose starch. How sticky the rice gets depends mostly on what kind of rice it is.', 'RINSE&RICE'],
      potato: ['side', 'Why do the potatoes start in cold water?', 'They warm up slowly, all the way through. In boiling water the outside falls apart while the middle is still hard.', 'POTATO&COLDWATER&BOIL&!SOAK|POTATO&COLDWATER&COOK&!SOAK&!PEEL'],
      kidney: ['side', 'Why must the red beans boil so hard?', 'Raw kidney beans have a natural poison in them, and gentle heat leaves it there. Boil them hard for at least 10 minutes; the American food agency says 30.', 'KIDNEY&BOIL'],
      soak: ['side', 'Why do the beans sleep in water?', 'Soaked beans cook faster and more evenly. Pour that water away: some of what makes tummies noisy goes with it.', 'SOAK&BEANS'],
      eggplant: ['side', 'Why salt the aubergine and wait?', 'The salt draws water out, so it cooks up silky and well seasoned. It is not for the bitterness: today\u2019s aubergines have hardly any.', 'EGGPLANT&SALT&WAIT'],
      ice: ['side', 'Why does it go into ice water?', 'Vegetables go on cooking in their own heat. The cold stops it, and they stay green and crisp.', 'ICE&VEG&!EGG|ICE&BLANCH&!EGG'],
      eggcold: ['side', 'Why do the eggs go into cold water?', 'It stops the cooking, so the yolk gets no green ring. The egg also shrinks a little from its shell, and peels more easily.', 'EGG&COLDWATER&SHOCK|EGG&BOIL&ICE|EGG&SHELL&COLDWATER'],

      luke: ['dough', 'Why must the water be just lukewarm?', 'Yeast is alive. Warm water wakes it up, but above about 50 \u00b0C (122 \u00b0F) it starts to die.', 'YEAST&LUKE'],
      knock: ['dough', 'Why press the air out, when it has only just gone in?', 'The big bubbles break up into small, even ones, and the yeast finds new food. Then the dough rises again.', 'KNOCK'],
      knead: ['dough', 'Why knead for such a long time?', 'Kneading builds a stretchy net in the dough. The net holds the gas of the yeast, like a balloon.', 'KNEAD&MINUTES&@YEAST|KNEAD&ELASTIC&@YEAST'],
      score: ['dough', 'Why cut the loaf before it is baked?', 'In the hot oven the bread grows fast, and it would burst somewhere. The cut shows it where to open.', 'SCORE&BREAD|SCORE&DOUGH&@YEAST'],
      rise: ['dough', 'Why does the dough need so long to rise?', 'The yeast eats sugar and makes gas, and the gas blows up the dough. The longer it takes, the more taste the bread gets.', 'RISE&DOUGH&!BATTER&!OVEN|RISE&@YEAST&!OVEN&!BATTER'],
      breadcool: ['dough', 'Why can\u2019t we cut the bread now?', 'Inside, it is still setting. Cut it hot and it is gummy; wait, and the slices are clean.', 'COOL&BREAD&!CAKE&!DOUGH'],
      blind: ['dough', 'Why put beans on an empty pie?', 'Steam lifts the pastry, and its sides slide down. The weight holds it in place until it is firm.', 'BLIND'],
      prick: ['dough', 'Why make holes in the dough?', 'Steam gathers under it in the oven. It gets out through the holes, and the bottom stays flat.', 'PRICK&DOUGH&!POTATO|PRICK&TIN&!POTATO&!EGGPLANT&!CAKE'],
      coldbutter: ['dough', 'Why must the butter be cold?', 'Cold butter stays in little pieces in the dough. In the oven its water turns to steam, and pushes the layers apart.', '.COLD&BUTTER&FLOUR&!MELT|.COLD&BUTTER&DOUGH&!MELT|.COLD&BUTTER&CRUMB&!MELT'],
      doughrest: ['dough', 'Why does the dough have to rest?', 'Dough that was just worked is like a stretched rubber band. After a rest it rolls out easily, and shrinks less in the oven.', 'REST&DOUGH&!@YEAST&!@COOKIE&!@PANCAKE&!BATTER|FRIDGE&DOUGH&!FILLING&!@YEAST&!@COOKIE&!@PANCAKE&!BATTER'],

      cream: ['cake', 'Why beat the butter and sugar for so long?', 'The sugar makes tiny air bubbles in the butter. In the oven they grow, and the cake gets light.', 'BEAT&BUTTER&SUGAR&!MELT&!CREAM&!BOIL'],
      oneegg: ['cake', 'Why only one egg at a time?', 'An egg is mostly water, and butter takes in only a little water at once. One by one, the batter stays smooth.', 'ONEBY&EGG'],
      sift: ['cake', 'Why shake it through a sieve?', 'Cocoa and icing sugar are full of little lumps, and stirring does not get them out. Flour can mostly do without.', 'SIFT&FLOUR|SIFT&COCOA|SIFT&SUGAR&!LIQUID&!BOIL'],
      overmix: ['cake', 'Why stop mixing so soon?', 'Mixing wet flour builds a stretchy net. That is good for bread, but it makes a cake tough.', 'OVERMIX'],
      fold: ['cake', 'Why fold, and not just stir?', 'The bubbles in the beaten eggs or the cream are what makes it light. Stirring breaks them, and folding keeps them.', 'FOLD&FOAM&!DOUGH|FOLD&GENTLY&@FOAM&!DOUGH&!PAPER'],
      batter: ['cake', 'Why does the batter have to wait?', 'The flour drinks the liquid, and the stretchy net inside relaxes. The pancakes come out softer.', 'BATTER&REST&!@CAKE&!OVEN|BATTER&FRIDGE&!@CAKE|@PANCAKE&REST&DOUGH&!@YEAST&!OVEN'],
      chill: ['cake', 'Why does the biscuit dough go in the fridge?', 'Cold butter melts later in the oven, so the biscuits spread less. And the flour has time to drink.', 'FRIDGE&DOUGH&@COOKIE&!@YEAST'],
      tin: ['cake', 'Why put butter and flour in the tin?', 'They stand between the cake and the metal. The cake does not bake onto it, and comes out whole.', 'GREASE&FLOUR&TIN&!DOUGH'],
      bath: ['cake', 'Why does it stand in a tray of water?', 'Water never gets hotter than 100 \u00b0C (212 \u00b0F), so the eggs set slowly and evenly. That means fewer cracks.', 'BATH&OVEN&!CHOC&!MELT'],
      door: ['cake', 'Why must the oven stay closed?', 'Until its middle is firm, the cake is held up by hot air. If cold air comes in, it can sink.', 'DOOR'],
      cakerest: ['cake', 'Why does the cake stay in the tin?', 'A hot cake breaks easily. After about 10 minutes it is firm enough to come out; much later, it gets damp and sticks.', 'COOL&TIN&!BREAD&!MEAT&@CAKE|REST&TIN&CAKE&!DOUGH'],
      nuts: ['cake', 'Why toast the nuts?', 'Heat brings out their taste and makes them crunchy. Raw nuts inside a cake only steam.', 'TOAST&NUTS'],
      pinch: ['cake', 'Why salt in something sweet?', 'A pinch of it hides bitterness, so the sweet comes out more. You don\u2019t taste the salt.', 'PINCH&SALT&SUGAR&!MEAT&!YEAST&!ONION|PINCH&SALT&CHOC'],
      preheat: ['cake', 'Why heat the oven when there is nothing in it?', 'The air is hot soon, but the walls need longer. Once they are hot too, the oven keeps its heat when you open the door.', 'PREHEAT'],

      whip: ['sweet', 'Why must the cream be cold?', 'Cold fat holds the air bubbles in. Warm cream takes much longer to get stiff.', 'COLD&CREAM&WHIP'],
      nostir: ['sweet', 'Why may I not stir the caramel?', 'Stirring splashes syrup onto the sides, and it turns back into crystals there. One crystal is enough to set off all the others.', '.NOSTIR&SUGAR&!SALT&!FLOUR&!EGG|.NOSTIR&CARAMEL'],
      gelatine: ['sweet', 'Why does the gelatine sit in cold water?', 'There it swells slowly and evenly. Straight into something hot, it makes lumps that will not melt.', 'GELATINE&WATER&COLD|GELATINE&SOAK'],
      starch: ['sweet', 'Why mix the starch with something cold first?', 'Hot liquid cooks the outside of the powder at once, and dry lumps stay inside. In cold liquid the grains come apart first.', 'STARCH&COLD&LIQUID|STARCH&DISSOLVE'],
      temper: ['sweet', 'Why pour the hot milk in so slowly?', 'Eggs that get hot all at once turn into scrambled eggs. Little by little they warm up, and stay smooth.', 'SLOWLY&EGG&MILK&!OIL&!FLOUR&!BUTTER'],
      choc: ['sweet', 'Why melt the chocolate so gently?', 'Chocolate burns easily, and a drop of water can turn it into a stiff lump. Low heat and a dry bowl keep it smooth.', 'MELT&CHOC&GENTLE']
    };
    // the words, language by language: KEYS gives the order, `;` parts the keys and `&` the words; `_` the end of a word, `~` anywhere in it, `#` a digit
        var KEYS = 'AGAIN ATEND BATCH BATH BATTER BEANS BEAT BLANCH BLIND BOIL BREAD BUTTER CAKE CARAMEL CHOC COCOA COLD COLDWATER COOK COOKIE COOKWATER COOL CREAM CRUMB DEGLAZE DISSOLVE DOOR DOUGH EGG EGGPLANT ELASTIC FILLING FISH FLOUR FOAM FOLD FRIDGE FRY GARLIC GELATINE GENTLE GENTLY GRAIN GREASE HALFHOUR HERBS HOURS ICE KIDNEY KNEAD KNOCK LATER LIQUID LONGWAIT LOWHEAT LUKE MARIN MEAT MELT MILK MINUTES NOLID NOSTIR NUTS OIL ONEBY ONION OVEN OVERMIX PANCAKE PAPER PASTA PATDRY PEEL PINCH POTATO PREHEAT PRICK QUICK REDUCE REST RICE RINSE RISE RISOTTO SALT SCORE SEAR SHELL SHOCK SIFT SKIM SLICE SLOWLY SOAK SPICE STARCH STIR STOCK SUGAR TIN TOAST VEG WAIT WATER WHIP YEAST'.split(' ');
        var LEX = {
          en: '(chicken|beef|veal|meat|fish|vegetable|lamb) (stock|broth|bouillon) > stock&peanut butter > nutspread&salted butter > butter;second time&again&twice&second fry;at the (very )?end&(just|right)? ?before serving&off the heat&(from|off) the heat&last minute&finish with;in (\\w+ )?batches&crowd&overcrowd;water bath&bain.?marie&(tray|tin|pan|dish).{0,60}(hot|boiling) water&(hot|boiling) water.{0,60}(tray|tin|pan|dish);batter_;beans&chickpeas&pulses&legumes;beat_&beating&cream (the|together|butter|until)&whisk.{0,50}(fluffy|light|pale)&mix.{0,60}(fluffy|pale|creamy);blanch;blind.?bak&bake.{0,20} blind&baking (beans|weights)&pie weights;boil;bread_(?! crumb| flour)&breads_&loaf_(?! pan| tin)&loaves&challah&baguette&rolls_&focaccia&buns_;butter_&margarine;cakes?_&cupcake&muffin&brownie&sponge&cheesecake&gateau&bundt;caramel;chocolate;cocoa;cold_&chilled&ice-cold&from the fridge;cold (salted |tap |running )?water&iced? water;cook&simmer&brais&stew&heat_&oven&roast&bake;cookie&biscuits?_&shortbread;(pasta|cooking|starchy) water&(reserv|sav|keep)(e|ing)?.{0,30} water;cool;cream_(?! the| together| butter| cheese| until);crumb;deglaz&scrap(e|ing).{0,40}(bottom|bits);dissolv&slurry;(don\'t|do not|never|without|avoid|not).{0,20} open.{0,20}(oven|door)&(keep|with).{0,12}oven.{0,12}(closed|shut);dough&pastry_&crust_&pizza base;eggs?_&yolks?_;eggplant&aubergine;elastic&smooth;filling;fish(?! sauce)&salmon&cod_&tuna&trout&tofu&scallop&sea bass&prawn&shrimp;flour;whites_&whipped&beaten&meringue&cream_;fold_&folding&folded;fridge&refrigerat&chill;fry&fries_&fried&saut&pan_&skillet&sear&wok;garlic(?! powder| bread);gelatin;low heat&gentl&double boiler&water bath&bain.?marie&microwave&(over|above).{0,12}(simmering|barely|hot water|steam);gently&carefully;(against|across) the grain;greas&butter (the|a|and flour);(2[05]|3[05]|4[05]|50|60)( ?(-|–|to) ?#+)? ?min&(an|1|one) hour&half an hour;parsley&basil&cilantro&(fresh|chopped) coriander&coriander leaves&dill_&mint_&chives&herbs_&tarragon;([2-9]|1[0-2]|two|three|four|five|six|eight|several)( ?½| 1/2|\\.5)?( ?(-|–|to|or) ?#+)? hours;iced? water&ice bath&ice-cold water&bowl of ice&water (and|with) ice;kidney beans&red beans;knead;knock.{0,20} back&punch.{0,20} down&deflate&(knock|press|push).{0,25} air;bake_&simmer&brais&stew&slow cook&oven&roast&casserole;water&milk&juice&liquid&stock;overnight&#+ ?(-|–|to)? ?#* ?hours?&(an|one|two|a few|several) hours?&refrigerat&fridge&(day|night) before;low heat&gentle heat&slowly&medium-low;lukewarm&warm (water|milk)&tepid;marinat&marinade;meat(?!ball)&steak&(the|your) roast_&roast (beef|chicken|lamb)&brisket&beef&veal&lamb&chicken&turkey&duck&pork&tenderloin&sirloin&rib ?eye&ribs_&schnitzel&shank&fillets?_&asado&entrecote;melt;milk&cream_;# ?min&minutes;uncovered&without (a |the )?lid&lid off&remove the lid.{0,40}(simmer|cook|reduc|thick);(without|no|not|don\'t|never|avoid) stir;nuts?_&walnut&almond&pecan&hazelnut&pistachio&cashew;oil_;one at a time&one by one&one after (the other|another)&one egg at a time;onions?_(?! powder)&shallot;oven&bake_&bakes_&baking (sheet|tray|tin|pan|dish);over-?mix&(don\'t|do not|not to|without) (over|mix(ing)? too)&(until|till) just (combined|incorporated|mixed|blended)&just until&just (combined|incorporated);pancake&crepe&blintz&waffle;paper&towel&foil&parchment;pasta&spaghetti&penne&fettuccin&linguin&noodles&rigatoni&macaroni&tagliatell&fusilli&orecchiett&bucatini;pat.{0,40} dry&dry .{0,40}(paper towel|kitchen paper|kitchen towel);peel;pinch;potato&chips_&french fries;pre-?heat.{0,25}oven&(heat|turn on|set).{0,12} oven&oven.{0,12}pre-?heat;prick;fragrant&aromatic&(30|thirty|20|40|45|60|a few) seconds&(1|one|a|another) minute_&half a minute&(1|one)( to |-|–)(2|two) minutes&for a moment;reduced? (by|until|slightly|the (sauce|liquid|stock|wine))&(sauce|liquid|wine|stock).{0,14}reduced?_;(let|leave|allow).{0,40} (rest|stand|sit)_(?! of)&rest_ (for|in|on|at|under|before|until|about|#)&rests_&resting&stand_ for;rice_(?! vinegar| noodle| wine| flour| paper)&basmati;rins&wash;rise_&rises_&rising&risen&proof&prove_&doubled?_;risotto&arborio&carnaroli;salt(ed|ing|s)?_;score_&slash&make.{0,25}(cuts|slits);sear_&sears_&searing&seared&brown (the|each|all|it|them|in|on|well|meat|beef|chicken|lamb)&(well |nicely )?browned_(?! butter)&browning;peel&shell;cool&plunge&transfer&run.{0,20}cold&shock&drain&rins&chill&stop the cooking&under cold;sift&sieve;skim_(?! milk)&skimming&skim off;slic&carv&cut_&cutting;slowly&gradually&little by little&a little at a time&(thin|slow|steady) stream&ladle&temper;soak;spices?_&cumin&turmeric&paprika&curry powder&ground coriander&coriander seed&garam masala&chill?i powder&baharat&hawaij;corn ?starch&corn ?flour&potato (starch|flour)&tapioca;stir;stock&broth&ladle;sugar;tins?_(?! of)&moulds?_&molds?_&pans?_&baking (dish|tin)&bundt&springform;toast;beans&broccoli&asparagus&peas_&spinach&vegetable&kale&carrot&cauliflower&greens_;# ?min&minutes&hour&colander&stand_&drain;water_;whip&beat_&whisk&stiff&peaks;yeast&sourdough&levain',
          he: '(ציר|אבקת מרק) (עוף|בשר|בקר|דגים|ירקות) > ציר&פירורי ה?לחם > פירורים&אבקת (שום|בצל) > אבקה&(חומץ|אטריות|דפי) אורז > אטריות&אגוז מוסקט > מוסקט;שוב_&שנית&פעם שני&פעמיים&טיגון שני;בסוף&לפני ה?הגשה&לפני שמגישים&(מכבים|כבו|לכבות|כיבוי).{0,8}אש&בסיום;במנות&בנגלות&בסבבים&בכמה (פעמים|נגלות|מנות|סבבים)&(לא|אל|בלי|ללא).{0,10}צופפ&(לא|אל) .{0,6}(להעמיס|תעמיסו);אמבט(יית)?.?מים&באן?.?מארי&בן.?מרי&(תבנית|מגש).{0,60}מים (רותחים|חמים)&מים (רותחים|חמים).{0,60}תבנית;בליל;שעועית&חומוס&גרגרי&פול_&קטניות;קציפ&קציף&קצפ&(טורפ|ערבב|מעבד|עבדו).{0,60}(בהיר|אוורירי|תפוח);חליט&חלט&חולט&חלוט&בלאנש;אפיי?ה עיוורת&משקולות אפיי?ה&(שעועית יבשה|קטניות יבשות|חומוס יבש|משקולות).{0,50}(בצק|נייר|פאי|טארט)&(נייר אפיי?ה).{0,50}(שעועית|קטניות|משקולות);רתיח&רתח&רותח&בשל&בישול;לחם&כיכר&חלה_&חלות_&לחמני&פוקצ&פיתות&בגט&ג\'בטה;חמאה_&חמאת_(?! בוטנים)&מרגרינה;עוגה&עוגת&עוגות_&מאפינס&קאפקייק&בראוני&טורט&קאפקיק;קרמל&קרמול&קירמול&קורמל;שוקולד;קקאו;קר_&קרה_&קרים_&קרות_&קפוא&מהמקרר;מים ה?קרים&מי קרח&מים קפואים;בשל&בישול&תבשיל&אש_&להבה&תנור&צולים&צלו_&לצלות&אפו_&לאפות&אופים;עוגיות&עוגיית&עוגיה&עוגייה&שורטברד;מי ה?(בישול|פסטה);להתקרר&התקרר&יתקרר&תתקרר&מתקרר&צננ&צנן&הצטנ&צינון&מקררים_&קררו_&לקרר;שמנת_;פירור&פרור;דגלס&דגלז&(גרד|מגרד|לגרד|שחרר|משחרר).{0,40}(תחתית|נדבק|משקע|שאריות);ממיס&המיס&המסו&מומס&מוסס&דלל;(לא|אל|בלי|ללא|אסור).{0,12}(לפתוח|פתח|תפתח).{0,20}(תנור|דלת);בצק&עיסה&עיסת;ביצה&ביצים&ביצי_&חלמו&חלבו(ן|נים);חציל;אלסטי&גמיש&חלק_&חלקה_;מילוי&מלית;דג_&דגים&דגי_&סלמון&טונה&דניס&לברק&אמנון&טופו&קרפיון;קמח&קימח;קצף_&חלבונים&קצפת&מוקצפ;קיפול&קפלו_&קפל&קפלים;מקרר_&קירור;טגנ&טגן&טיגון&טוגנ&מחבת&שמן עמוק&צרוב&צרב&צורב&קפיצ;שום_(?! דבר| אופן| מקרה);ג\'?לטינ&ג\'?לטין&ז\'לטין&ג\'לאטין;(אש|להבה) (נמוכה|קטנה)&באן?.?מארי&בן.?מרי&אמבט&מיקרו&אדים&סיר.{0,12}מים&בעדינות&פולסים;בעדינות&בזהירות&קיפול;נגד (כיוון |כוון )?ה?סיבים&בניגוד לכ?י?ו?ו?ן? ?ה?סיבים&לרוחב הסיב;שמנו_&משמנ&לשמן&משומנ&שימון&מורחים.{0,20}(חמאה|שמן);חצי שעה&(2[05]|3[05]|4[05]|50|60)( ?(-|–|עד) ?#+)? ?דק&שעה_;פטרוזיליה&כוסברה(?! טחונ| יבשה)&בזיליקום&שמיר&נענע&עירית&עשבי ה?תיבול;שעתיים&([2-9]|1[0-2])( ?½| וחצי)?( ?(-|–|עד) ?#+)? שעות&(כמה|מספר|שלוש|ארבע|חמש|שש|שמונה) שעות;מי.?קרח&מים (עם |ו)קרח&(קערת|אמבט) קרח&קוביות קרח&מים קפואים;שעועית ה?אדומה&קידני;לושו&ללוש&לישה&לישת&לשים (את )?ה?(בצק|עיסה)&לשים (היטב |ידנית |ביד |במיקסר |במערבל )?(במשך )?(כ-?)?#;(הוצי|מוציא|שחרר|משחרר|לוחצ|לחצו).{0,25} ?ה?אוו?יר&(הוצי|מוציא|שחרר|משחרר).{0,25} ?ה?גזים&חובטים&חבטו;תבשיל&בישול&בשל&תנור&צולים&לצלות&אפו_&אופים&לאפות;מים&חלב_&מיץ&נוזל&ציר_;לילה&#+ ?(-|–|עד)? ?#* ?שעות&שעתיים&(כמה|מספר) שעות&יממה&מקרר_&יום (לפני|מראש);(אש|להבה) (נמוכה|קטנה)&חום נמוך&לאט;פושר&(מים|חלב) חמימים;מרינד&מרינט&(השרו|משרים|להשרות|השרייה|משרה).{0,40}(בשר|עוף|דג|פרגי|כנפיים|סטייק)&(בשר|עוף|דג|פרגי|כנפיים|סטייק).{0,40}(השרו|משרים|להשרות|השרייה|מושר);בשר&סטייק&אנטריקוט&פילה&צלי_&בריסקט&חזה&פרגי&עוף_&תרנגול&הודו_&כבש&טלה&אסאדו&אסדו&סינטה&שפונדרה&צלעות&שניצל&נתח&כרעיים&שוקיים&ברווז&כתף_;המס&מיס_&מיסים&ממיס&מומס&נמס&המיס;חלב_&שמנת_;# ?דק&דקות;(ללא|בלי) ה?מכסה&ללא כיסוי&לא מכוסה&סיר פתוח&(להסיר|הסירו|מסירים|מורידים|הורידו) את המכסה.{0,60}(צמצ|סמיכ|בשל);(ללא|בלי|לא|אל|אין).{0,5}(ערבב|ערבוב|לבחוש|בחישה);אגוז(?! מוסקט)&שקד&פקאן&פיסטוק&קשיו&צנובר;שמן_;אחת אחרי&אחת.?אחת&ביצה.?ביצה&אחר זו&אחר זה&אחת (ב)?כל פעם&כל פעם ביצה;בצל_(?! ירוק)&בצלים;תנור&אופים&לאפות&אפו_&אפייה&אפיה;(לא|אל|בלי|ללא|להימנע).{0,12}(ערבב|ערבוב).{0,14}(מדי|מידי|יתר)&ערבוב.יתר&(ערבב|ערבוב).{0,20}(רק|בדיוק) עד&רק עד (שה|ל|ש).{0,20}(אחיד|נטמע|נבלע|איחוד|התאחד|נעלמ);פנקייק&קרפ&בלינצ&וופל&חביתיו;נייר&מגבת&רדיד;פסטה&ספגטי&פנה_&פטוצ\'יני&לינגוויני&אטריות&מקרוני&פוזילי&טליאטלה&ריגטוני;ייבש&יבשו_&נגב&(ספגו|לספוג|סופגים).{0,30}(נייר|מגבת);קלפ&קלף_&קולפ&קילוף;קורט&קמצוץ;תפוחי? ה?אדמה&תפו["״]א&צ\'יפס;(חמם|חממ|חימום).{0,20}תנור&תנור.{0,15}(חם מראש|מחומם|שחומם)&(מדליקים|הדליקו|הפעילו|מפעילים|להדליק).{0,10}תנור;דקר&דוקר&דקור&חורר&נקב;ניחוח&ריחני&ארומ&(30|20|40|60|שלושים|כמה) שניות&חצי דקה&(כ|ל|כ-|ל-)דקה_&(עוד|במשך) דקה_&דקה (אחת|נוספת|או)&דקה-שתיים&1-2 דקות;צמצ&צומצ&צטמצ;לנוח&מנוחה&ינוח&תנוח&נחה_&נח_&לעמוד.{0,20}דק;אורז_;שטפ&שוטפ&שטוף&שטיפ;תפח&תופח&תפוח_&תפיח&התפחה&נפח;ריזוטו&ארבוריו&קרנרולי;מלח&מליח&ממולח;חרצ&חרוצ&חורצ&לחרוץ&חריצ&חתכים;צרוב&צרב&צורב&צריב&שחימ&שחים_&(סוגרים|סגרו|לסגור).{0,15}(בשר|נתח);קליפ&קלפ&קלף_;עביר&צננ&צנן&קרר&סננ&שוטפ&שטפ;ניפו&מנפ&לנפות&נפו_&מנופ;קצף.{0,40}(הסיר|מסיר|קופ|לקפות|קפו_)&(הסיר|מסיר|קופים|לקפות|קפו).{0,40}קצף;פרוס&פרס&פורס&חתכ&חתוך&חותכ;לאט&בהדרגה&אט אט&זרם דק&זרזיף&מצקת&מעט מעט&השווא?ת טמפ&השוו.{0,8}טמפ;השרו&משרים&להשרות&השרי&מושר&שרוי;תבלינ&תבלין&כמון&כורכום&פפריקה&בהרט&כוסברה טחונה&חוואיג\'&אבקת קארי;קורנפלור&קורנפלאור&עמילן&קמח תפוחי אדמה&טפיוקה;ערבב&ערבוב&בוחש&בחש&בחוש;ציר_&מצקת&מרק_;סוכר;תבנית&תבניות&רינג_&שקעים;קולים&קלו_&לקלות&קליי?ה;שעועית&ברוקולי&אספרגוס&אפונה&תרד&ירקות&כרובית&גזר&מנגולד&קייל;# ?דק&דקות&שעה&מסננת&להמתין&המתינו&ממתינים&לנוח;מים_;קציפ&קציף&קצפ&קצפת&פיקים;שמרים&שמר_&מחמצת',
          ar: 'مرقة? (ال)?(دجاج|لحم|خضار|خضروات|بقر) > مرق&بان ?كيك > بانكيك&(بودرة|مسحوق) (ال)?(ثوم|بصل) > بودرة;مرة (ثانية|اخرى)&مرتين;في (ال)?(نهاية|اخر)&قبل (ال)?تقديم&اطفي&اطفاء&عن النار&عند التقديم;دفعات&(لا|دون|بدون).{0,10}(تكديس|تكدس|ازدحام|تزدحم);حمام (ال)?ما(يي|ء)&ماء (ساخن|مغلي).{0,50}صينية&صينية.{0,50}ماء (ساخن|مغلي);خليط (ال)?(بانكيك|كريب|فطاير|وافل)&عجينة (ال)?(بانكيك|كريب|وافل);فاصوليا&حمص&فول_&عدس&بقوليات&لوبيا;خفق&اخفق&اضرب;سلق&بلانش;(فاصوليا|بقوليات|ارز|اوزان|حمص).{0,50}(ورق|عجينة).{0,40}(خبز|فرن|قالب)&اوزان (ال)?خبز;غلي&غلى&اغل&سلق&غليان;~(^|\\s)[وبل]?(ال)?خبز_&رغيف&باغيت&باجيت;زبدة&زبد_&سمن_;كيك&كعكة&مافن&براوني&تورتة;كرمل&كراميل;شوكولا;كاكاو;بارد&مثلج;ماء (ال)?(بارد|مثلج)&ماء.{0,6}ثلج;طبخ&طهي&طهى&طهو&سلق&نار_&فرن&شوي&حرارة;كوكيز&كوكي&بسكويت&غريبة;ماء (ال)?(سلق|طبخ|معكرونة|مكرونة|باستا);برد_&تبريد;كريمة&قشطة;فتات&مفتت&رمل;(كشط|حك|اكشط).{0,30}(قاع|قعر)&(قاع|قعر).{0,40}(عالق|ملتصق|كشط);ذوب&ذاب&اذب;(لا|دون|بدون|عدم|تجنب).{0,15}فتح.{0,15}(فرن|باب);عجين;بيض_&بيضة&بيضات&صفار;باذنجان&بذنجان;مرن&مطاط&ناعم&ملساء;حشو;سمك&سلمون&تونة&روبيان&جمبري&توفو;دقيق_&طحين;بياض&كريمة مخفوقة&مخفوق;(اطو|طوى|ادمج|دمج|قلب|تقليب|امزج|اضف).{0,40}(برفق|بلطف|بخفة|بهدوء);ثلاجة&براد_;قلي_&قلى_&اقلي&قليها&مقلاة&شوح&تشويح&حمر(?!اء)&اقل_;ثوم_;جيلاتين&جلاتين;نار (هادية|منخفضة|خفيفة|هادية)&حمام (ال)?(ماء|مايي|بخار)&ما?يكروويف&برفق;برفق&بلطف&بخفة&بهدوء;عكس.{0,12}الياف&عكس.{0,12}الالياف;ادهن&دهن&مدهون;نصف ساعة&(2[05]|3[05]|4[05]|50|60).{0,8}دقيقة&ساعة_;بقدونس&كزبرة (خضراء|طازجة)&ريحان&نعناع&شبت&اعشاب;ساعتين&ساعتان&([2-9]|1[0-2]|ثلاث|اربع|خمس|ست|عدة)( ?(-|–|الى|او) ?#+)? ساعات;ماء.{0,6}ثلج&ماء مثلج&حمام (ال)?ثلج&مكعبات (ال)?ثلج;فاصوليا(ء)? (ال)?حمراء;عجن_&اعجن&عجني;(اخراج|اخرج|تفريغ|فرغ|طرد|تخلص|نخرج).{0,25}(هواء|غاز);طبخ&طهي&طهى&مرق&فرن&غلي&نضج;ماء&حليب&عصير&سايل&مرق;ليلة&ليل_&ساعات&ساعتين&ثلاجة&براد_&يوم كامل;نار (هادية|منخفضة|خفيفة|هادية)&حرارة منخفضة;فاتر&دافي;تتبيل&تبل&منقوع.{0,20}(لحم|دجاج|سمك);لحم&لحوم&ستيك&دجاج&صدور&افخاذ&خروف&غنم&بقر&عجل_&فخذ&روست&ديك رومي&شريحة اللحم;ذوب&اذب&اذابة&ذايب&مذاب&ذاب;حليب&كريمة;دقيقة&دقايق;(بدون|دون|بلا|غير) غطاء&مكشوف&غير مغطى;(بدون|دون|لا|عدم).{0,6}(تحريك|تحرك|تقليب);جوز_(?! (ال)?(طيب|هند))&لوز&بندق&فستق&كاجو&مكسرات&صنوبر;زيت_;(واحدة|بيضة) (تلو|واحدة|بيضة|بعد);بصل_&بصلة&بصلات;فرن&اخبز&يخبز&تخبز&نخبز;(لا|دون|بدون|عدم|تجنب).{0,15}(افراط|تفرط|مبالغة|تبالغ|اكثار).{0,20}(خلط|خفق|تحريك)&فقط (حتى|الى ان);بانكيك&كريب_&وافل;ورق&منشفة&قصدير;معكرونة&مكرونة&باستا&سباغيتي&سباجيتي&نودلز&شعيرية;جفف&تجفيف&نشف;قشر&تقشير;رشة&ذرة&قرصة;بطاطس&بطاطا(?! حلوة);(سخن|تسخين|احم|حمى|شغل).{0,20}فرن&فرن.{0,15}(مسبق|محمى|مسخن);ثقب&ثقوب&وخز&شوكة.{0,20}(عجين|قاع);رايحت&(30|20|40|60) ثانية&نصف دقيقة&دقيقة_&دقيقتين&ثوان;(مرق|صلصة|سايل).{0,40}(تبخر|تكثف|تركز|ينخفض|يختزل|يقل_)&(تكثف|تركز|يختزل).{0,20}(مرق|صلصة|سايل);يرتاح&ترتاح&راحة_&ارتاح&(اترك|يترك|نترك|تترك|اتركي).{0,30}دقايق;ارز_&رز_&بسمتي;غسل&شطف&اغسل&اشطف;ختمر&تخمير&تضاعف&تخمر;ريزوتو&اربوريو;ملح&تمليح&مملح;شقوق&شق_&حز_;حمر(?!اء)&تحمير&شوح&تشويح;قشر&تقشير;برد&نقل&ضع(ه|ها)_&صف&غمر&شطف;نخل&منخول&منخل&انخل;(ازل|ازيل|زال|زيل|انزع|تخلص|قشط|ازالة).{0,30}(رغوة|زفر|ريم_)&(رغوة|زفر).{0,30}(ازل|زال|زيل);قطع&شرح&تقطيع&شرايح;تدريج&ببطء&شييا فشييا&قليلا قليلا&خيط رفيع&مغرفة;نقع&انقع&منقوع;بهارات&توابل&كمون&كركم&بابريكا&كزبرة (جافة|مطحونة|ناعمة)&كاري;نشا&نشاء&كورن ?فلور;حرك&تحريك&قلب&تقليب;مرق&مغرفة;سكر_;قالب&صينية&قوالب;(تحميص|حمصي?|محمص|نحمص|تحمص) (ال)?(لوز|جوز|مكسرات|بندق|فستق|صنوبر);بروكلي&فاصوليا&هليون&بازلاء&سبانخ&خضار&خضروات&قرنبيط&جزر_;دقيقة&دقايق&ساعة&مصفاة&اترك&ترك;ماء&مياه;خفق&اخفق&قمم&متماسك;خميرة',
          de: '(huhner|rinder|fleisch|gemuse|hahnchen|fisch|geflugel)(bruhe|fond) > bruhe&(pfannkuchen|eierkuchen) > pancake&muskatnuss > muskat;zweites mal&zweiten mal&erneut&nochmal&noch einmal&zweimal&zweiten durchgang;zum schluss&am (ende|schluss)&vor dem servieren&vom herd;portionsweise&in (zwei|drei|mehreren|2|3) portionen&nicht zu voll&nicht uberfull;wasserbad&(heiss|kochend)[a-z]* wasser.{0,60}(blech|form|fettpfanne)&(blech|fettpfanne).{0,60}(heiss|kochend)[a-z]* wasser;(crepe|crepes|waffel|palatschinken|pancake)-?teig;~bohnen&kichererbse&hulsenfruchte&linsen;schaumig&aufschlag&schlag&cremig;blanch;blind ?(vor)?ge?back&blindback&(hulsenfruchte|trockenerbsen|getrocknete[nr]? (erbsen|bohnen)|backgewichte).{0,60}&backpapier.{0,60}(hulsenfruchte|erbsen|bohnen);~koch&sied;~brot(e|es|en)?_&~laib&baguette&brotchen&ciabatta&focaccia;~butter(?!milch)&margarine;~kuchen&~torte&muffin&brownie&cupcake&~biskuit&gugelhupf;karamell;~schokolade&~kuverture;~kakao;kalt&eiskalt&gekuhlt;kalt[a-z]* (gesalzene[nm] |salz)?wasser&eiswasser&eiskalt[a-z]* wasser;schmor&~koch&garen_&~ofen&kochel&brat;~platzchen&~kekse?&cookie;(nudel|koch|pasta)wasser;abkuhl&auskuhl&gekuhlt&erkalten;~sahne_&rahm_&obers_;brosel&krumel&streusel;ablosch&abgelosch&losch.{0,40} ab_&bratensatz&rostaroma;anruhr&auflos&glatt ruhr&verruhr&angeruhrt;(ofen|ofentur|tur|backofen).{0,40}nicht.{0,15}offn&nicht.{0,20}ofen.{0,15}offn&ofentur.{0,20}geschlossen;~teig;eier_&ei_&eigelb&eiweiss&eiern_;aubergine;elastisch&glatt&geschmeidig;~fullung;~fisch&lachs&forelle&kabeljau&tofu&garnele&dorade;~mehl(?!ig);eischnee&eiweiss&schlagsahne&geschlagen&~sahne;unterheb&heb.{0,60} unter_&untergehoben&unterzieh;~kuhlschrank&kalt ?stell&kuhl ?stell&kalt.{0,6}gestellt;~braten&~brate&~brat(et)?_&~pfanne&frittier&anschwitz&~rost(en|et)?_;~knoblauch(?!pulver);~gelatine;wasserbad&mikrowelle&niedrig&schwach&sanft&langsam;vorsichtig&behutsam&locker&sanft;(gegen|quer).{0,12}faser;einfett&gefettet&fetten_&ausbutter&buttern_&ausgebuttert;halbe stunde&(2[05]|3[05]|4[05]|50|60)( ?(-|–|bis) ?#+)? ?min&(1|eine) stunde;petersilie&basilikum&koriandergrun&frisch[a-z]* koriander&dill_&minze&schnittlauch&krauter_;([2-9]|1[0-2]|zwei|drei|vier|funf|sechs|mehrere)(,5|½| 1/2)?( ?(-|–|bis|oder) ?#+)? (stunden|std)&eineinhalb stunden;eiswasser&eiskalt[a-z]* wasser&eisbad;kidneybohne&roten? bohnen;~knet;(luft|gas).{0,25}(ausdruck|herausdruck|entweich|schlag)&zusammenschlag&entgas;schmor&kochel&~ofen&simmer&garen_;~wasser&milch&saft&flussigkeit;uber nacht&#+ ?(-|–|bis)? ?#* ?(stunden|std)&~kuhlschrank&am vortag&mehrere stunden;(niedrig|klein|schwach|gering|mild|sanft)[a-z]* (hitze|flamme|stufe|temperatur);lauwarm&handwarm;~marin&beize;~fleisch&~steak&(den|der|dem) braten_&~(schweine|rinder|schmor|kalbs|lamm)braten&~filet&hahnchen&huhn&~keule&~brust&rind(er)?_&lamm&pute&ente_&schnitzel&rippchen&roastbeef;schmelz&schmilz&geschmolz&zerlass;~milch&~sahne;# ?min&minuten;ohne deckel&offen(en)? (topf|kochen|kocheln|einkoch)&nicht zugedeckt;(nicht|ohne).{0,12}ruhr;~nusse_&~nusse?n?_&mandel&pistazie&cashew&pinienkern&pekan;~ol_;einzeln&nacheinander&nach dem anderen;~zwiebel(?!pulver)&schalotte;~ofen&backen_&~backblech;nicht zu lange (ruhr|misch|vermeng)&nur (so lange|kurz).{0,40}(ruhr|vermeng|misch)&nur bis.{0,40}(verbunden|vermengt|vermischt)&gerade (eben|so);crepe&waffel&palatschinken&pancake;~papier&~tuch&folie;~nudeln?&pasta&spaghetti&penne&tagliatelle&linguine&makkaroni;trocken ?tupf&abtupf&trocken ?reib&tupf.{0,40} trocken;schal(en|e|t)_&geschalt;prise;~kartoffel&pommes;~ofen.{0,40}(vorheiz|vorgeheizt|heizen)&heiz.{0,20}ofen;einstech&stech.{0,50} ein_&stich.{0,40} ein_&eingestochen;duft&(30|20|40|60|ein paar|einige) sek&(1|eine) minute_&kurz (mit|an)?(rost|brat|schwitz|dunst)&1(-|–| bis )2 minuten;einkoch&eingekocht&einreduzier&(sauce|sosse|flussigkeit|fond|wein|bruhe).{0,40}reduzier;ruhen&ruhezeit&rasten_;reis_&(milch|basmati|jasmin|risotto|langkorn)reis_;wasch&abspul&spul&gewaschen&abbraus;aufgehen&aufgegangen&gehen_&verdoppel&~gare_;~risotto&arborio&carnaroli;salz(en|e|t)?_&gesalz&~salzwasser&einsalz;einschneid&einritz&schneid.{0,40} ein_&eingeschnitten;anbrat&anbrate&scharf.{0,12}brat&rundherum.{0,20}brat&brat.{0,30}(rundherum|allen seiten|scharf)&anbraun&angebraten;pell&schal;abschreck&abkuhl&schreck&legen_&gelegt;sieben_&gesiebt&durchsieb&siebe_;abschopf&abschaum&schaum.{0,25}(schopf|entfern|abnehm)&schopf.{0,25}schaum;~schneid&tranchier&geschnitten;langsam&nach und nach&dunne[mn] strahl&loffelweise&kellenweise&temperier;einweich&eingeweicht&weich.{0,30} ein_;gewurz&kreuzkummel&kurkuma&paprikapulver&curry&garam masala;~starke&maizena;ruhr&umruhr&geruhrt;~bruhe&~fond_&~kelle;~zucker;~form_&~formen_&~blech_&~formchen;rost(en|e|et)_&anrost&gerostet;~bohnen&brokkoli&spargel&erbsen&spinat&gemuse&blumenkohl&mangold&karotte&mohren;# ?min&minuten&stunde&ziehen&abtropf;~wasser;schlag&steif;~hefe&sauerteig&vorteig',
          es: '(caldo|fondo|cubito) de (pollo|carne|res|verduras|pescado) > caldo&nuez moscada > moscada&crema agria > agria;(segunda|otra) vez&de nuevo&dos veces&nuevamente&segunda fritura;al final&antes de servir&del fuego&apag(a|ar|amos|ue) (el )?fuego&ultimo momento;por tandas&en (varias |dos |tres )?(tandas|lotes)&(sin|no) (sobrecarg|amonton);bano.?(de )?maria&(bandeja|fuente).{0,50}agua (caliente|hirviendo);masa (de|para) (las )?(crepe|crepas|panqueque|tortitas|pancake|gofres);frijol&judia&alubia&garbanzo&lenteja&legumbre&poroto;bat(e|ir|imos|a)_&acrem&blanque&esponjos;blanque&escald;(hornea|cuec|cocina|cocer).{0,20}(en blanco|a ciegas)&(legumbres|garbanzos|pesos).{0,60}(papel|masa)&papel.{0,60}(legumbres|garbanzos);herv&hierv&ebullicion&hirviendo&cuec&cocer_;pan_(?! rallado)&hogaza&baguette&panecillo&focaccia;mantequilla&manteca&margarina;pastel_&bizcocho&tarta&torta_&muffin&magdalena&brownie&queque;caramel;chocolate;cacao&cocoa;fri(a|o|os|as)_&helad;agua (muy )?(fria|helada)&agua con hielo;cocin&guis&estof&horno&fuego&cuec&cocer_&brase;galleta&cookie;agua de (la )?(coccion|pasta)&agua de cocer;enfri&templar&entibiar;nata_&crema_(?! pastelera);miga&arenos;desglas&(rasp|despeg)[a-z]*.{0,30}(restos|jugos|pegado|tostad);disuelv&disolv&dilu&disuelt;(no|sin|nunca).{0,12}abr(a|ir|as|e)[a-z]*.{0,20}(horno|puerta);masa_;huevo&yema&claras?_;berenjena;elastic&lisa_;relleno;pescado&salmon&atun&merluza&bacalao&trucha&tofu&gambas&camaron&dorada;harina&enharin;claras&punto de nieve&nata montada&montad&batida;envolvente&incorpor.{0,50}(con cuidado|suavemente|delicad|espatula)&(con cuidado|suavemente|delicad).{0,30}incorpor;nevera&refriger&frigorifico&heladera;frei&frie&frit&sarten&sofri&dor(a|ar|amos|e)_&salte;ajos?_(?! en polvo);gelatina&grenetina;bano.?(de )?maria&fuego (muy )?(lento|bajo|suave)&microondas;envolvente&cuidado&suavemente&delicad;contra.{0,14}(fibra|veta)&perpendicular.{0,12}fibra;engras&unt(a|ar|amos)_&enmantec&enmantequill;media hora&(2[05]|3[05]|4[05]|50|60)( ?(-|–|a) ?#+)? ?min&(1|una) hora;perejil&albahaca&cilantro(?! en polvo)&eneldo&menta_&hierbabuena&cebollino&hierbas frescas;([2-9]|1[0-2]|dos|tres|cuatro|cinco|seis|varias)( y media)? ?(-|–|a|o)? ?#* ?(horas|h)_;agua.{0,8}hielo&agua helada&bano de hielo;(frijoles|judias|alubias|porotos|habichuelas) (rojos|rojas|colorados);amas(a|ar|amos|e|ado)_;desgas&(sac|quit|elimin|expuls)[a-z]*.{0,25}(aire|gas_);guis&estof&horno&fuego lento&cocin&cuec&caldo;agua_&leche_&zumo&jugo&liquido;(toda|de|la) la? ?noche&noche anterior&#+ ?(-|–|a)? ?#* ?(horas|h)_&varias horas&nevera&refriger&frigorifico&dia anterior;fuego (muy )?(lento|bajo|suave);tibi(a|o)_&templad;marin&adob&macer;carne&filete&bistec&solomillo&pollo&pavo_&cordero&ternera&cerdo&res_&pechuga&muslo&el asado_&entrecot&chuleta&costilla&lomo&pato_&brisket;derret&derrit&fund;leche_&nata_&crema_;# ?min&minutos;sin tapa&destapad&(quita|retira)r? la tapa.{0,50}(redu|espes|evapor);(sin|no) (remov|remuev|revolv|revuelv|mezcl);nuez_&nueces&almendra&avellana&pistacho&anacardo&pecan;aceite;un(o|a) (a|por) un(o|a)_&de un(o|a) en un(o|a)&uno cada vez;cebolla(?! en polvo)&chalota;horno&hornea;(sin|no|evita).{0,12}(mezcl|bat|remov|remuev|revolv)[a-z]*.{0,12}(demasiado|exceso|de mas)&sobremezcl&(solo|justo) hasta.{0,8}(integr|incorpor|combin|mezcl)&solo hasta que no (se vea|quede);crepe&crepa&panqueque&tortitas&pancake&gofre&hotcake;papel&pano_&film;pasta_&espagueti&spaghetti&penne&fideos&macarron&tallarin&linguin;sec(a|ar|amos|alo|alos|ala|alas|arlo|arla|que)_.{0,40}(papel|pano|carne|pollo|pescado|bien)&papel absorbente;pela;pizca;patata&papas?_;precal[a-z]*.{0,12}horno&horno.{0,12}precal&(calienta|calentar|enciende|encender).{0,12}horno;pinch&agujere;aroma&fragan&(30|20|40|60|unos|pocos) segundos&(1|un) ?min(uto)?_&1 o 2 minutos;(salsa|caldo|liquido|vino|jugo|almibar).{0,40}redu(zc|cir|cid)&reducir (a la mitad|la salsa|el caldo|el liquido);repos&descans;arroz_&basmati;lava&enjuag;levar?_&ferment&(doble|duplic|dobl).{0,30}&crecer;risotto&arborio&carnaroli;sal_&sala(r|mos)?_&salad(a|o)_&salpimenta;grena&cortes_&incision;sella&dor(a|ar|amos|e|en)_&marc(a|ar|amos)_;cascara&pela;enfri&pasa&escurr&refresc&cort.{0,8}coccion;tamiz&cern(ir|ido|e|imos)_&ciern;desespum&(retir|quit|elimin)[a-z]*.{0,20}espuma_&sac[a-z]* la espuma_;cort(a|ar|amos|e|arla|arlo)_&rebana&trinch;poco a poco&lentamente&en (un )?hilo&gradual&cucharon&chorrito;remoj;especias?_&comino&curcuma&pimenton&curry&cilantro en polvo;maicena&fecula&almidon;remov&remuev&revolv&revuelv&mezcla;caldo&cucharon;azucar;molde&bandeja&fuente_;tuest&tosta;brocoli&judias verdes&esparrago&guisante&espinaca&verdura&coliflor&zanahoria&ejotes;# ?min&minutos&hora&colador&escurr&repos;agua_;mont(a|ar|amos|e)_&bat(e|ir|imos|a)_&picos;levadura(?! (quimica|en polvo))&masa madre',
          fr: '(bouillon|fond|cube)s? de (poulet|volaille|boeuf|veau|legumes|poisson) > bouillon&noix de muscade > muscade&noix de beurre > beurre&noix de coco > coco&herbes de provence > provence&pain d\'epices > epices;(deuxieme|seconde) (fois|cuisson|friture)&a nouveau&deux fois&double (cuisson|friture)&second bain;(en|a la) fin&avant de servir&au moment de servir&hors du feu&dernier moment&eteign;par (petites )?(fournees|lots)&en (plusieurs|deux|trois) (fois|fournees)&(sans|ne pas).{0,12}(surcharg|entass);bain-?.?marie&(plat|plaque).{0,50}eau (chaude|bouillante);pate a (crepe|pancake|gaufre);haricots&pois chiches&lentilles&feves&legumes secs;batt(re|ez)_&fouett&cremer&travaill&blanchi&mousseux;blanch;cui.{0,15}a blanc&(billes|legumes secs|haricots secs|poids).{0,60}(cuisson|papier|pate|fond)&papier.{0,60}(billes|legumes secs|haricots secs);bouilli&bouillant&ebulli&cuire;pains?_&baguette&miche&boule_&brioche&focaccia;beurre;gateau&muffin&brownie&cupcake&genoise&cake_&moelleux&quatre-quarts;caramel;chocolat;cacao;froid&glace(e|es)?_&bien frais&tres frais;eau (tres )?(froide|glacee);mijot&cui(re|sez|sson)&brais&four_&feu_&confire;cookie&biscuit&sables?_;eau de cuisson&eau des pates;refroidi&tiedir;creme_(?! patissiere| anglaise);sabl(er|ez|ee|euse)&miette;deglac&(gratt|decoll).{0,40}(sucs|fond_);delay&dilu&dissou;(n\'|ne|jamais|sans).{0,15}ouvr.{0,20}(four|porte);pate_&paton&abaisse;oeuf&jaunes?_;aubergine;elastique&lisse&souple;garniture&farce;poisson&saumon&cabillaud&thon_&truite&tofu&crevette&dorade;farin;blancs_&neige&creme fouettee&chantilly;incorpor.{0,60}(delicatement|spatule|maryse|soulev)&delicatement.{0,40}incorpor&en soulevant;refrigerateur&frigo&au (frais|froid)&refriger;frire&friture&frit&poel&saut&rissol&dorer?_&revenir&sais(ir|issez);ail_(?! en poudre)&gousse;gelatine;bain-?.?marie&feu (tres )?doux&micro-ondes&doucement;delicatement&soulev&spatule&maryse;(perpendiculaire|contre|contraire|inverse|travers).{0,20}fibres?;beurr(er|ez)_&graiss(er|ez)_&huil(er|ez)_;demi-heure&(2[05]|3[05]|4[05]|50|60)( ?(-|–|a) ?#+)? ?min&(1|une) h(eure)?_;persil&basilic&coriandre (fraiche|ciselee|hachee)&aneth&menthe&ciboulette&estragon&herbes_;([2-9]|1[0-2]|deux|trois|quatre|cinq|six|plusieurs) ?(a|ou|-|–)? ?#* ?h(eures?)?(##)?_;eau (tres )?glacee&eau.{0,15}glacons&bain de glace;haricots rouges;petri;degaz&(chass|expuls|sortir).{0,20}(air|gaz)&rabatt;mijot&brais&four_&cuire&mouill;eau_&lait_&jus_&liquide;(toute la|une|la) nuit&la veille&#+ ?(-|–|a)? ?#* ?(h|heures?)_&quelques heures&refrigerateur&frigo&au frais;feu (tres )?doux&petit feu&basse temperature;tiede;marin(ez|er|ade|e|ee)_;viande&steak&roti_&boeuf&veau_&agneau&poulet&dinde&canard&porc_&filet_&entrecote&magret&cuisses?_&cotelette&gigot&volaille&bavette&escalope;fond(re|u|ue|ez)_;lait_&creme_;# ?min&minutes;sans couvercle&a decouvert&(retirez|enlevez|otez) le couvercle.{0,50}(redui|epaiss|evapor);(sans|ne pas|ne).{0,6}(remu|melang);noix_&noisette&amande&pistache&cajou&pecan&pignon;huile;un (a|par) un_&l\'un apres l\'autre&un a la fois&les uns apres;oignon(?! en poudre)&echalote;four_&enfourn;(sans|ne|pas).{0,20}trop.{0,12}(melang|travaill|remu)&(melang|remu|travaill).{0,14} trop_&juste (assez )?pour (incorporer|humidifier|amalgamer|melanger);crepe&pancake&gaufre;papier&torchon&film;pates_&spaghetti&penne&tagliatelle&linguine&macaroni&nouilles&coquillettes;sech(ez|er|e).{0,40}(papier|torchon|viande|poisson|poulet|tofu|saumon)&epong&tampon(nez|ner);epluch&pel(er|ez)_;pincee;pommes? de terre&frites_&patate;prechauff[a-z]*.{0,12}four_&four_.{0,12}prechauff&(chauff|allum)[a-z]*.{0,15}four_;piqu;parfum&(30|20|40|60|quelques) secondes&(1|une) ?min(ute)?_&1 a 2 min;(faire|laisser|laissez|faites).{0,25}reduire&reduire (de moitie|la sauce|le jus|jusqu)&(sauce|jus|vin|bouillon).{0,20}reduit;repos;riz_&basmati;rinc&lav(er|ez);lever?_&pousser?_&doubl;risotto&arborio&carnaroli;sel_&sal(ez|er|ee|e)_;grign&incis&entaill;sais(ir|issez)&dor(er|ez)_&color(er|ez)&revenir&brunir;ecal&coquille;refroid&pass(ez|er)&plong&rafraich&egoutt&rinc;tamis;ecum;tranch&coup(er|ez)_&decoup;petit a petit&progressivement&peu a peu&en (mince )?filet&lentement&louche;tremp;epices?_&cumin&curcuma&paprika&curry&coriandre en (poudre|grains)&garam masala;fecule&maizena&amidon;remu&melang;bouillon&louche&fond_ de;sucre;moule&plaque&ramequin;torrefi&grill(er|ez)&dorer?_;haricots verts&brocoli&asperge&petits pois&epinard&legumes&chou-fleur&carotte;# ?min&minutes&heure&degorg&passoire;eaux?_;fouett&mont(er|ez)_&batt(re|ez);levure(?! chimique)&levain',
          hu: '(hus|csirke|marha|zoldseg)(alaple|leveskocka) > alaple;masodszor&ujra&megint&ismet&ketszer;vegen&vegul&talalas elott&a tuzrol&zarjuk el;(tobb|ket|harom|kisebb) (reszletben|adagban)&adagokban&ne zsufol;vizfurdo&(tepsi|edeny).{0,50}(forro|meleg) viz&(forro|meleg) viz.{0,50}tepsi;palacsintateszta&gofriteszta;(szaraz|feher|voros|tarka)?bab(ot|ok|okat)?_&csicseriborso&lencse&huvelyes;habos&kihabosit&kikever&verj;blansir&elofoz&leforraz;vakon&vaksut&(szaraz ?bab|babbal|sutobab|nehezek|suly).{0,60}(papir|teszta)&papir.{0,60}(szaraz ?bab|babbal|nehezek|suly);forr&foz&fozz&megfoz;kenyer(et|ek|unk)?_&vekni&cipo(t|k)?_&kalacs&bagett&zsemle(t|k)?_;vaj(at|jal|ban|as)?_&margarin;torta&sutemeny&muffin&piskota&brownie&kuglof;karamell;(et|tej|feher)?csokolade&csoki;kakao;hideg&jeghideg&hutott;(jeg)?hideg,? (sos )?viz&jeges viz;parol&foz&fozz&sut(juk|juk|ni|ve)?_&lang&dinsztel&sutj;keksz&linzer&aprosutemeny;fozoviz&tesztaviz&fozoviz&teszta fozovize;kihul&hulni&huljon&lehul&hutsuk ki&kihut;(hab)?tejszin(t|nel|bol)?_;morzs;(kapar|felkapar|old).{0,40}(alj|ragadt|porzs)&(letapadt|lesult|porzsanyag|alja).{0,40}(kapar|old);elkever&csomomentes&felold&simara;ne.{0,12}nyis.{0,25}(suto|ajto)&(suto|ajto)[a-z]*.{0,20}ne.{0,6}nyis;teszta(t|ja|ba|hoz|bol|nak)?_&(pite|kenyer|linzer|omlos|kelt|leveles)teszta;tojas;padlizsan;rugalmas&sima_&ruganyos;toltelek;hal(at|ak|filet)?_&lazac&tonhal&ponty&tofu&garnela&pisztrang;(finom|reteg|kenyer)?liszt;tojashab&tejszinhab&felvert&hab(ot|ba|bal|hoz|at|jat)?_&feherje;(ovatos|finoman|lazan).{0,40}(forgat|kever|emel)&beleforgat&forgas(sd|suk);huto(be|ben|szekreny)?;serpeny&pirit&kisut&zsir&olajban&megfuttat;fokhagyma(?!por);zselatin;vizgoz&vizfurdo&goz felett&mikro&kis lang&alacsony&lassu;ovatos&finoman&lazan;rost(ok)?ra&rostirany&(meroleges|kereszt).{0,15}rost;kivajaz&kiken&vajazz&zsirozz&olajozz;fel ora&(2[05]|3[05]|4[05]|50|60)( ?(-|–) ?#+)? ?perc&(egy|1) ora;petrezsel&bazsalikom&friss koriander&kapor&kapr&menta&metelohagyma&snidling&zoldfuszer;([2-9]|1[0-2]|ket|harom|negy|hat|tobb|masfel)(,5)?( ?(-|–|vagy) ?#+)? ora;jeges viz&jeghideg viz&jeges furdo&jegkocka;voros ?bab&vesebab;dagas&gyurj&kigyur&gyurjuk;(gyurj|nyomj|ussuk|utogess|atgyur).{0,25}(levego|gaz)&(levego|gaz)(t|ot|jat)?_.{0,25}(nyom|ut|gyur)&atgyur;parol&fozz&foz&suto(ben|be)_&dinsztel;viz&tej(jel|ben|et|hez)?_&folyadek;ejszaka&ejjel&#+ ?(-|–)? ?#* ?ora&tobb ora&huto&elozo (nap|este);(kis|alacsony|lassu|gyenge) ?(lang|tuz|homerseklet)&takarek;langyos&kezmeleg;marin&pac(ol|ban|ba|le);hus(t|ok|okat|bol|nak|sal|szelet)?_&(csirke|marha|sertes|barany|diszno|pulyka|kacsa|dagado)?hus&steak&csirke&kacsa&(csirke|kacsa|pulyka)?mell(et|ek)?_&comb&oldalas&belszin&tarja&lapocka&labszar&borda&a sult(et)?_;olvass?z&olvad&(fel|meg)olvass?z;tej(et|jel|hez|ben)?_&tejszin;# ?perc&percig;fedo nelkul&fedetlen&nyitott (fazek|edeny|serpeny);ne (kever|kavar)&(keveres|kevergetes) nelkul;dio(t|k|val|s|bel)?_&mogyoro&mandula&pisztacia&kesudio&pekandio;olaj;egyesevel&egyenkent&egyszerre (csak )?egy;(voros|lila)?hagym(a|at|ak|akat)_&salotta;suto(ben|be|t)?_&tepsi;ne.{0,14}(kever|dolgoz)[a-z]*.{0,12}tul&tulkever&(csak|epp|eppen) (addig|annyira|amig).{0,30}(osszeall|elkever|elegyed|osszekever|kever);palacsinta&gofri&crepe;papir&konyharuha&folia;spagetti&makaroni&penne&tagliatelle&szarazteszta&teszta.{0,30}(kifoz|megfoz|al dente)&(fozzuk|fozd|fozz).{0,20}teszta&sos viz.{0,30}teszta&teszta.{0,30}sos viz;szarazra&leitat&torolj&torolgess&itass;hamoz&meghamoz&pucol;csipet;burgonya&krumpli&hasab;elomeleg&suto(t)?_.{0,25}(melegit|bekapcs|elomeleg)&melegits.{0,25}suto;szurkal&villaval.{0,25}(szur|megszur|lyuk)&megszurk;illat&(30|20|40|60|par|nehany) masodperc&(1|egy|fel) perc&1(-|–)2 perc;beforral&beforr&besuru&(szosz|martas).{0,20}suru;pihen;rizs(t|et|hez)?_&basmati;moss&mosd&mossuk&atmos&megmos&oblits&leoblit&atoblit;kel(ni|jen|t|esig)?_&keleszt&duplaja&ketszeres&megkel;rizotto&risotto&arborio&carnaroli;so(t|val|zzuk|zott|zunk|zva|s|ban)?_&besoz&megsoz&sozz;bevagd&bevag&bemetsz&irdal&vagas&vagjuk be&vagd be;korbepirit&lepirit&megpirit&pirits&piritjuk&kerget;hej(a|at|ukat|ajat)_&meghamoz&pucol;hut&lehut&atoblit&leoblit&leszur&szurj&hideg vizbe tesz;szital&atszital;hab(ot|jat|ja)?_.{0,25}(leszed|szedj|lemer|eltavol|lekanalaz)&lehabo&(szedj|leszed|merj|tavolit).{0,25}hab;szelet(el|elj|elve|elni|eljuk)?_&felszelet&vagjuk&vagd&felvag;lassan&fokozatosan&aprankent&vekony sugar&kanalankent&merokanal&hokiegyenlit;aztas&aztat&beazta;fuszer&romai komeny&kurkuma&paprikapor&pirospaprika&curry;(kukorica|burgonya|etkezesi )?kemenyito;kever&kavar;alaple&merokanal&merokanal;(por|kristaly|barna|nad)?cuk(or|r);forma(t|ban|ba|ja)?_&(torta|suto|kuglof)forma&tepsi&kapcsos;pirit&porkol;brokkoli&zoldbab&sparga&zoldborso&spenot&zoldseg&karfiol&repa;# ?perc&perc&ora&szuro&csepeg&pihen;viz(et|ben|be|zel|zel|bol|e)?_&sosviz;felver&ver(juk|d|juk|j|ni)_&habba&kemeny;(szaraz|friss)?eleszto&kovasz',
          it: '(brodo|fondo|dado) di (pollo|carne|manzo|verdure|pesce) > brodo&noce moscata > moscata&noce di burro > burro;seconda volta&di nuovo&due volte&seconda frittura&nuovamente;alla fine&prima di servire&a fuoco spento&spegn&fine cottura&ultimo (momento|minuto);poc(hi|he|o|a).{0,10} (per|alla) volta&in piu (volte|riprese)&(senza|non) (sovraffoll|affoll);bagno ?maria&(teglia|leccarda).{0,50}acqua (calda|bollente);pastella;fagioli&ceci_&lenticchie&legumi&fave_;mont(a|are|ate)_&sbatt&lavora;sbollent&sbianch&scottat?(e|ele|are)?_;cuoc[a-z]*.{0,25}in bianco&alla cieca&cottura cieca&(legumi|fagioli|ceci|pesi).{0,60}(carta|frolla|brise)&carta.{0,60}(legumi|fagioli|ceci|pesi);boll&ebollizione&less(a|are|ate)_&sode_&cuoc;pane_(?! grattugiato)&pagnotta&filone&baguette&ciabatta&focaccia;burro&margarina;torta_&torte_&muffin&plumcake&ciambella&pan di spagna&brownie;caramell;cioccolat;cacao;fredd&ghiacciat&gelid;acqua (molto |ben )?(fredda|ghiacciata|gelata)&acqua e ghiaccio;cuoc&cottura&stuf&forno&fuoco&sobboll&cotto_;biscott&cookie&frollin;acqua di cottura&acqua della pasta;raffredd&intiepid;panna_(?! cotta);briciol&sabbios;deglass&sfum(a|are|ate)_&(raschi|gratt|stacc).{0,40}fondo;sciogli&stemper&dilui;(non|senza|mai).{0,10}apri.{0,20}(forno|sportello);impasto&pasta (frolla|brisee|sfoglia|brise|matta|per la pizza)&frolla&panetto&sfoglia_&brise;uov(a|o)_&tuorl&album;melanzan;elastic&liscio;ripieno&farcitura;pesce&salmone&merluzzo&tonno&trota&orata&branzino&tofu&gamber;farina&infarin;album&a neve&panna montata&montat;dal basso&incorpor.{0,50}(delicat|spatola)&delicat.{0,30}(incorpor|amalgam);frigo;frigg&fritt&padella&rosol&soffrigg;aglio_(?! in polvere);gelatina&colla di pesce;bagno ?maria&fuoco (basso|dolce|lento)&microonde;delicat&dal basso&spatola;contro ?(la )?fibra&controfibra&(contrario|perpendicolar|traverso).{0,15}fibr;imburr&ung(e|ere|ete)_&oliat&unt(o|a)_;mezz\'?a? ?ora&(2[05]|3[05]|4[05]|50|60)( ?(-|–|a) ?#+)? ?min&(un\'|1 )ora;prezzemolo&basilico&coriandolo fresco&aneto&menta_&erba cipollina&erbe_;([2-9]|1[0-2]|due|tre|quattro|cinque|sei|alcune)( e mezza| e mezzo)? ?(-|–|o|a)? ?#* ?ore_;acqua.{0,12}ghiaccio&acqua ghiacciata;fagioli rossi;impast(a|are|ate|ando)_&lavora[a-z]*.{0,20}impasto;sgonfi&(elimin|togli|usc)[a-z]*.{0,14}aria_;stuf&forno&brodo&cuoc&sobboll;acqua_&latte_&succo&liquido;(tutta la|una) notte&#+ ?(-|–|a)? ?#* ?ore_&alcune ore&frigo&(giorno|sera) prima;fuoco (molto )?(basso|lento|dolce)&fiamma (bassa|dolce);tiepid;marin;carne&bistecc&filetto&arrosto_&manzo&vitello&agnello&pollo&tacchino&anatra&maiale&petto_&cosce_&costin&brasato&spezzatino&tagliata_&coniglio;sciogli&sciolt&fus(o|a|i)_&fondere&fondete;latte_&panna_;# ?min&minuti;senza coperchio&scopert&(togli|leva)[a-z]* il coperchio.{0,50}(restring|addens|evapor|ridur);(senza|non) (mescol|rimest);noci_&nocciol&mandorl&pistacch&anacard&pecan&pinoli;olio;un(o|a|\'altro)? ?(uovo )?(alla|per) volta&uno dopo l\'altro&uno per uno;cipoll(a|e)_&scalogn;forno&inforna;(senza|non).{0,12}(mescol|lavor|amalgam)[a-z]* troppo&(mescol|amalgam)[a-z]*.{0,6}(solo|giusto)&giusto il tempo di;crepe&crespelle&pancake&waffle;carta&canovaccio&pellicola;pasta_(?! (frolla|brisee|brise|sfoglia|matta|madre|fillo|per la pizza|di|d\'))&spaghetti&penne&tagliatelle&linguine&rigatoni&fusilli&orecchiette&maccheroni&bucatini;asciug&tampon;sbucci&pela(re|te)_;pizzico;patat;preriscald[a-z]*.{0,12}forno&forno.{0,12}preriscald&(riscald|accend|scald)[a-z]*.{0,12}forno;bucherell&punzecchi;profum&(30|20|40|60|pochi|qualche) secondi&(1|un) ?min(uto)?_&un paio di minuti&1-2 minuti;(fa|far|fate|lascia|fino a).{0,30}(ridurre|restringere|ridursi|restringersi)&(sugo|salsa|liquido|brodo).{0,30}(ridott|ristrett|ridurre|restring);ripos;riso_&basmati;sciacqu&lav(a|are|ate|atelo)_;lievit(a|are|azione|ata|ato|i|ino)_&raddoppi;risotto&arborio&carnaroli&vialone;sale_&salat(a|o)_&salare_&salate_;incid&incision&(fate|fare|pratica).{0,20}tagli_;rosol&sigill&scottat?(e|ela|ele|are)?_ (la carne|il filetto);guscio&sgusci;raffredd&passa&scola&trasfer&immerg&tuff;setacci;schiumare&schiumate&(elimin|togli|rimuov|leva)[a-z]*.{0,20}schiuma;affett&tagli(a|are|ate|arla|arlo|atela|atelo)_;a filo&poco (alla|per) volta&gradualmente&lentamente&un po\' alla volta&mestol;ammollo&a bagno_&ammorbidi;spezie&cumino&curcuma&paprika&curry&coriandolo (in polvere|macinato);maizena&amido&fecola;mescol&rimest;brodo&mestol;zucchero;stampo&teglia&tortiera&stampini;tosta&abbrustol;broccol&fagiolini&asparag&pisell&spinac&verdur&cavolfiore&carot;# ?min&minuti&ora_&scolapasta&colino&ripos&spurg;acqua_;mont(a|are|ate|atela)_&frust;lievito(?! (per dolci|in polvere|istantaneo|chimico))&pasta madre&biga_&poolish',
          ja: '牛乳 > ミルク&フライパン > スキレット&(ホット|パン)ケーキ > クレープ&(鶏ガラ|鶏がら|ビーフ|チキン)(スープ|ブイヨン|だし|コンソメ)? > スープ&果肉 > 果実;二度(揚げ|目)&2度(揚げ|目)&もう一度&再び;最後に&仕上げ&火を止め&直前&火からおろ;(数|何|2|3|二|三)回に分けて.{0,15}(焼|揚|炒)&重ならない&詰め(すぎ|込)ない&少量ずつ.{0,10}(揚|焼)&一度にたくさん;湯(せん|煎)焼き&天板.{0,15}湯&湯を(張|注|はっ).{0,20}(天板|オーブン|焼);(クレープ|ワッフル|スキレット?ケーキ)の?生地;豆(?!腐|乳|板|苗)&いんげん&レッドキドニー;すり混ぜ&白っぽく&泡立て&練&クリーム状;ゆで&茹で&湯通し;空焼き&タルトストーン&重石&重し;沸騰&ゆで&茹で&煮立;食パン&パン(を|が|は|の)&バゲット&ベーグル&フォカッチャ;バター&マーガリン;ケーキ&マフィン&スポンジ&ブラウニー&カステラ&シフォン;飴色&あめ色&カラメル&キャラメル;チョコ;ココア;冷た&冷や&冷え&氷;冷水&氷水&冷たい水&水から;煮&焼&弱火&オーブン&蒸&ゆで&茹で;クッキー&ビスケット&サブレ;(ゆで|茹で)(汁|湯);冷ま&冷め&粗熱&あら熱;生クリーム;そぼろ&さらさら&ポロポロ&サラサラ;こそげ&こそぎ&デグラッセ;溶&とく&といて;(オーブン|扉|ドア).{0,12}(開け|あけ)(ない|ず);生地;卵&玉子&たまご;なす(を|に|は|の)&ナス&茄子;なめらか&滑らか&弾力;具(?!体)&フィリング&あん(?!か);魚&鮭&サーモン&まぐろ&豆腐&えび&海老&切り身;薄力粉&強力粉&小麦粉&粉類&粉を&打ち粉;メレンゲ&卵白&生クリーム&ホイップ;さっくり&切るように&底からすく;冷蔵庫;炒め&焼&揚げ&スキレット&ソテー;にんにく&ニンニク;ゼラチン;湯せん&湯煎&弱火&レンジ;さっくり&やさしく&優しく&切るように&底からすく;繊維(を断|に(対して)?(垂直|直角)|に逆|と直角);(バター|油|オイル)を.{0,4}(塗|ぬ);(20|25|30|35|40|45|50|60)(〜#+)?分&1時間;パセリ&バジル&パクチー&香菜&ディル&ミント&大葉&ハーブ&青じそ;[2-9](〜|~|-|～)?#?\\s?時間&数時間&二時間&三時間;氷水;レッドキドニー&金時豆&赤いんげん&キドニービーンズ;こね&捏ね;ガス(を)?抜&ガス抜き;煮&オーブン&蒸;水&ミルク&汁;一晩&ひと晩&[2-9]\\s?時間&数時間&冷蔵庫&前日;弱火&とろ火;ぬるま湯&人肌;マリネ&漬け(込|てお|る)&つけ込&もみ込.{0,20}(おく|置|寝か);肉&ステーキ&鶏&豚&ラム&鴨&ローストビーフ&牛(?!乳);溶か&溶け&湯せん(?!焼)&湯煎(?!焼);ミルク&生クリーム;分;(ふた|蓋|フタ)を(せず|しない|しないで)&(ふた|蓋|フタ)を(取|外|開け|と).{0,20}(煮詰|水分|飛ば)&ふたなし;(混ぜ|触ら|いじら|さわら)(ない|ず);ナッツ&くるみ&クルミ&アーモンド&ピスタチオ&カシュー&ピーカン&ヘーゼル;油(?!揚げ)&オイル;(1|一)(個|つ|コ)ずつ&ひとつずつ;玉ねぎ&たまねぎ&タマネギ&玉葱;オーブン;混ぜ(す|過)ぎ&練らな&練らず&粉(っぽさ|気)がなくな;クレープ&ワッフル;ペーパー&ラップ&ホイル;パスタ&スパゲッ?ティ&ペンネ&リングイネ&麺;水(気|け)を.{0,6}(ふ|拭|切|き)&水分を.{0,6}(ふ|拭)&キッチンペーパーで.{0,10}(ふ|拭|押さ);皮をむ&皮を剥;ひとつまみ&一つまみ&少々;じゃがいも&ジャガイモ&じゃが芋&ポテト;オーブン.{0,14}予熱&予熱.{0,8}オーブン;ピケ&フォークで.{0,12}(穴|刺|突);香り&(30|20|40|60|数)秒&1分&1〜2分;煮詰め&煮つめ&水分(を|が)(飛|とば|とん)&汁(気|け)(を|が)(飛|とば|なく);休ませ&寝かせ&ねかせ&休め&落ち着かせ;米(?!粉|酢|油)&バスマティ;洗&とぐ&研&すす&といで;発酵&2倍&二倍;リゾット&アルボリオ&カルナローリ;塩;クープ&切り込み&切れ目;焼き(色|目|付け|つけ)&表面を.{0,4}焼;殻;冷や&冷ま&にとる&に取る&さらす;ふる(い|う|って)&振る(い|う);(アク|あく|灰汁)(を|が).{0,10}(取|と|すく|除|出);切&スライス;少しずつ&少量ずつ&糸状&ゆっくり&数回に分けて;浸&水に(つけ|漬け)&戻す&ふやか;スパイス&クミン&ターメリック&パプリカパウダー&カレー粉&コリアンダー&ガラムマサラ;片栗粉&コーンスターチ;混ぜ;ブイヨン&スープ&だし&おたま;砂糖&グラニュー糖&粉糖;型&天板;ロースト&から煎り&空煎り&炒って&煎って&乾煎り&からいり;ブロッコリー&いんげん&アスパラ&ほうれん草&野菜&枝豆&カリフラワー&小松菜&オクラ&青菜;分&時間&置&おく;水(?!気|分|け|溶)&湯;泡立て&ホイップ&角が立&分立て;イースト&酵母',
          pt: '(caldo|cubo) de (galinha|carne|frango|legumes|peixe) > caldo&noz.moscada > moscada&leite condensado > condensado;segunda vez&novamente&de novo&duas vezes&segunda fritura;no (final|fim)&antes de servir&fora do lume&deslig&ultimo momento&do (lume|fogo)_;poucos de cada vez&em (lotes|levas|porcoes|varias vezes)&(sem|nao) (sobrecarreg|amonto);banho.maria&(tabuleiro|assadeira).{0,50}agua (quente|a ferver|fervente);massa (de|das|para|dos) (os )?(crepe|panqueca|waffle);feijao&feijoes&grao&lentilha&leguminosa&favas;bat(a|er|endo|e)_&creme.{0,12}(fofo|claro|esbranqui);branque&escald;(ass|coz)[a-z]*.{0,15}(as cegas|em branco)&(feijoes|grao|pesos|feijao).{0,60}(papel|tarte)&papel.{0,60}(feijoes|grao|pesos|feijao);ferv&ebulicao&coz(er|a|e)_&cozinh;pao_(?! ralado)&paes_&broa&baguete&focaccia;manteiga&margarina;bolos?_&muffin&queque&brownie&cupcake;caramel;chocolate;cacau;fri(a|o|os|as)_&gelad;agua (bem |muito )?(fria|gelada)&agua com gelo;cozinh&coz(er|a|e)_&estuf&forno&lume&fogo&guis;biscoito&bolacha&cookie;agua d[ae] (cozedura|cozimento|massa|macarrao);arrefec&esfri&amornar;natas?_&creme de leite;migalh&areia&farofa;d?e?s?deglac&desglac&(rasp|solt)[a-z]*.{0,40}fundo;dissolv&dilu;(nao|sem|nunca).{0,10}abr(a|ir|indo).{0,20}(forno|porta);massa_;ovos?_&gema&claras?_;beringela&berinjela;elastic&lisa_;recheio;peixe&salmao&bacalhau&atum&truta&tofu&camar&dourada&robalo;farinha&enfarinh;claras&em castelo&em neve&natas batidas&chantilly&batid;envolv&incorpor.{0,50}(delicad|cuidado|espatula|suave)&(delicad|suave).{0,30}(incorpor|mistur|junt);frigorifico&geladeira&refriger&ao frio;frit&frig&frege&serta_&refog&dour&alour&salte;alhos?_(?! em po| frances|-frances);gelatina;banho.maria&(lume|fogo) (muito )?(brando|baixo)&micro-?ondas;delicad&cuidad&suave&envolvent;contra.{0,10}(fibra|veio)&(contrario|perpendicular).{0,12}fibra;unt(e|ar|a|ada|ado)_&barr(e|ar)_;meia hora&(2[05]|3[05]|4[05]|50|60)( ?(-|–|a) ?#+)? ?min&(1|uma) hora;salsa_&manjericao&coentros?_(?! em po)&endro&aneto&hortela&cebolinho&ervas_;([2-9]|1[0-2]|duas|tres|quatro|cinco|seis|varias)( e meia)? ?(-|–|a|ou)? ?#* ?(horas|h)_;agua (com|e) gelo&agua gelada&banho de gelo;feijao (vermelho|encarnado);amass(e|ar|ando|a)_&sov(e|ar|a|ando)_;(retir|tir|expuls|elimin)[a-z]*.{0,14}(ar_|gas_|gases)&desgas;estuf&guis&forno&cozinh&coz(er|a|e)_&lume brando;agua_&leite_&sumo&suco&liquido;durante a noite&dia para o outro&noite toda&vespera&#+ ?(-|–|a)? ?#* ?(horas|h)_&algumas horas&frigorifico&geladeira;(lume|fogo) (muito )?(brando|baixo);morn(a|o)_&tepid&amorn;marin;carne&bifes?_&frango&peru_&cordeiro&borrego&vitela&porco&peitos?_&coxas?_&lombo&costela&pato_&o assado_&picanha&entrecosto&novilho&vaca_;derret;leite_&natas?_;# ?min&minutos;sem tampa&destapad&destampad&(retire|tire) a tampa.{0,50}(redu|engross|evapor);(sem|nao) (mex|mistur);noz_&nozes&amendoa&avela&pistac&pistach&caju&pinhoes&pinhao;azeite&oleo;um a um_&um(a)? de cada vez&um por um_;cebola(?! em po)&chalota;forno&assar_&asse_;(sem|nao|evite).{0,8}(mex|mistur|bat|envolv)[a-z]*.{0,8}(demasiado|demais|excesso)&(apenas|so) ate (incorpor|ligar|mistur|envolv);crepe&panqueca&waffle;papel&pano_&pelicula;esparguete&espaguete&penne&macarrao&talharim&fusilli&linguine&tagliatelle&massa al dente&(coz|cozinh)[a-z]* (a|as) massas?;sec(a|ar|ue|am|ando)_.{0,40}(papel|pano|carne|frango|peixe|bem)&enxug;descasc;pitada;batata(?!s? doce);pre-?aque[a-z]*.{0,12}forno&forno.{0,14}pre-?aque&(aqueca|aquece|aquecer|liga|ligue|acenda|acende)_.{0,12}forno;(pique|pic|fur|espet)[a-z]*.{0,40}garfo&garfo.{0,30}(fur|pic|pique);aroma&perfum&cheir&(30|20|40|60|alguns|uns) segundos&(1|um) ?min(uto)?_&1 a 2 minutos;(deix|ate).{0,30}reduz&reduz[a-z]* (a metade|para metade|o molho|o caldo);descans&repous;arroz_&basmati;lav(e|ar|a)_&enxagu;leved(ar|e|a)_&cresc&dobr&fermentar;risoto&risotto&arborio&carnaroli;sal_&salgad&salg(ue|ar|a)_;golpe&incis&cortes_;sel(e|ar|a)_&dour&alour;casca&descasc;arrefec&passa&escorr&esfri&mergulh;peneir;escum&(retir|elimin|remov)[a-z]*.{0,20}espuma;fati&cort(e|ar|a)_&trinch;aos poucos&pouco a pouco&em fio&gradualmente&lentamente&concha;demolh&de molho&hidrat;especiarias&cominho&curcuma&pimentao-doce&colorau&paprica&caril&coentros? em po;maizena&amido&fecula;mex(a|e|er|endo)_&mistur;caldo_&concha;acucar;formas?_&tabuleiro&assadeira&forminhas;torr(e|ar|a|ando)_&tost(e|ar|a)_;brocol&feijao.verde&vagem&espargo&aspargo&ervilha&espinafre&legumes&couve-flor&cenoura;# ?min&minutos&hora&escorredor&escorr&repous&descans;agua_;bat(a|er|endo|e)_&chantilly&picos;fermento (biologico|de padeiro|fresco|seco)&levedura&massa mae',
          ru: '(курин|говяж|мясн|рыбн|овощн)[а-я]* бульон > бульон&мускатн[а-я]* орех[а-я]* > мускат&(оливков|растительн|подсолнечн)[а-я]* масл > раст масл;второи раз&еще раз&повторно&снова&дважды;в (самом )?конце&перед подачеи&с огня&выключите огонь&за минуту до;порциями&партиями&в (два|три|несколько) (приема|захода)&не (перегруж|переполн);водян[а-я]* бан&(противень|форм|поддон)[а-я]*.{0,50}(горяч|кипят)[а-я]* вод;жидк[а-я]* тест&блинн[а-я]* тест;фасол&нут(а|ом)?_&горох&бобы&бобов&чечевиц;взбе&взбив&разотр&растир;бланшир;вслепую&(груз|фасол|горох).{0,50}(пергамент|бумаг)&(пергамент|бумаг).{0,50}(груз|фасол|горох);кип&вскип&закип&свар&отвари&варите_&варить_;хлеб&батон&багет&булочк&буханк&чиабатт&фокачч;масл(о|а|е|ом)_(?! растит| олив| подсол);торт&кекс&маффин&бисквит&брауни&пирог&капкеик&чизкеик;карамел;шоколад;какао;холодн&охлажден&ледян;(холодн|ледян)[а-я]* (подсоленн[а-я]* )?вод&вод[а-я]* со льдом;туш&вари&томи&запек&готов&духов&огн(е|я)_&кип;печень(е|я|ем|ю)_;вод[а-я]* (из-под|от|после|в которои).{0,12}(паст|макарон|варки|спагетти|лапш|вар)&отвар(а|ом)?_;осты&остуд&остын&охлад;сливк(и|ам|ами)_&сливок_;крошк;деглаз&(соскреб|соскаб|отскреб|отскаб|соскреб).{0,40}(дн|пригар|приста|прилип);развед&раствор&разбав;не откры.{0,25}(духов|дверц);тест(о|а|е|у|ом)_&корж;яиц&яиц_&яич&желт(ок|к)&белк(и|ов|ами)_;баклажан;эластичн&гладк&упруг;начинк;рыб&лосос&семг&треск(а|у|и)_&форел&тун(ец|ца)&тофу&кревет;мук(а|у|и|ои|е)_;белк&взбит&сливк&пен(а|у|ы)_;(вмеш|введ|вводи|подмеш|добав).{0,50}(аккуратн|осторожн|бережн|лопатк)&(аккуратн|осторожн|бережн).{0,40}(вмеш|введ|вводи|подмеш|перемеш)&снизу вверх;холодильник;жар&обжар&поджар&сковород&пассер&фритюр;чеснок;желатин;водян[а-я]* бан&слаб&медленн&микроволн&минимальн;аккуратн&осторожн&бережн&снизу вверх;поперек волокон&против волокон;смаж&смаз;полчаса&(2[05]|3[05]|4[05]|50|60)( ?(-|–|до) ?#+)? ?мин&час_&около часа;петрушк&кинз&базилик&укроп&мят(а|у|ы)_&зелень_&зеленью&эстрагон;([2-9]|1[0-2]|два|три|четыре|пять|шесть|полтора|несколько)(,5)?( ?(-|–|до|или) ?#+)? час(а|ов)_;вод[а-я]* со льдом&ледян[а-я]* вод;красн[а-я]* фасол&фасол[а-я]* (красн|кидни);вымеш&мес(ите|ить|им)_&вымес&замесите;обомн&обмин&выпуст.{0,20}(воздух|газ);туш&вари&томи&духов&запек;вод&молок&сок(е|ом)?_&жидкост&бульон;на ночь&#+ ?(-|–)? ?#* ?час&несколько часов&в холодильник&сутки&накануне;(слабом|медленном|небольшом|маленьком|тихом|минимальном) огн;тепл(ои|ом|ую|ое|ого|ая)_ (воды|вод|молок);марин;мяс&стеик&говядин&свинин&баранин&куриц&курин&грудк&индеик&утк(а|у|и)_&ростбиф&вырезк&ребр&лопатк(а|у)_.{0,3}(баран|свин|говя)&телятин&бедр;растоп&растап&расплав;молок&молоч&сливк;# ?мин&минут;без крышки&не накрывая&открытои (крышк|кастрюл)&снимите крышку.{0,50}(увар|загуст|выпар);(не|без) (по|пере|раз|вы)?меш;орех&орешк&миндал&фундук&пекан&фисташ&кешью;масл(о|а|е|ом)_;по одному&по однои&одно за другим;лук(а|ом|у)?_&луковиц&шалот;духов&выпека&запека;не.{0,20}(слишком долго|перемеш[а-я]* (долго|слишком))&не перемеш.{0,15}(долго|слишком)&(только|лишь) до (однородн|соединен|объединен|увлажн);блин&олад&вафл&панкеик;бумаг&полотенц&фольг;паст(а|у|ы|ои)_(?! карри)&спагетти&макарон&лапш&пенне&лингвини&тальятелле;обсуш&просуш&промокн;очист&почист;щепот;картоф&картош;(разогре|нагре|включ|прогре).{0,25}духов&духов.{0,25}(разогре|нагре|прогре);накол&прокол&накалыва&проткн;аромат&(30|20|40|60|несколько) сек&полминут&минут[уы]_&1(-|–)2 минут;увар&выпар;отдохн&отдых&(даите|дать|оставьте|оставить|пусть).{0,40}(постоя|полежа|отлежа|настоя);рис(а|у|ом)?_&басмати;промо&промыв&ополос;подоид&подходит&подня&расстоик&расстоик&вдвое&увелич&брожени;ризотто&арборио&карнароли;сол(ь|ью|и|ите|ить|им|енои|еную|еная)_&посол(ите|ить|им|еннои|енную)_&подсоленн;надрез&насечк;обжар&подрумян&зарумян;скорлуп&очист&почист;остуд&охлад&перелож&облеи&обдаит&слеи;просе;(сним|снять|удал|собер|убир|убер).{0,25}(пен(у|ы|ку)|накип)&пен(а|у|ку).{0,30}(сним|снять|удал|собер|убир);нареж&нареза&разреж&резать&режьте;постепенно&понемногу&тонк[а-я]* стру&медленно&небольшими порциями&половник&темпер;замоч&замач;специ&приправ&зир(а|у|ы)_&кумин&куркум&паприк&карри&кориандр;крахмал;помешива&перемешива&мешая&размешива&помешаите;бульон&половник;сахар;форм(а|у|е|ы|ои)_&формочк&противен&противн;поджар&обжар&подсуш&прокал&подрумян;брокколи&спарж&стручков&горошек&горошк&шпинат&овощ&цветн[а-я]* капуст&морков&фасол;# ?мин&минут&час&дуршлаг&постоя;вод(а|ы|е|у|ои)_;взбе&взбив&пик(и|ов)_;дрожж&закваск&опар',
          zh: '(鸡|牛|肉|骨|羊)汤 > 高汤&牛奶 > 奶&肉桂 > 桂&肉豆蔻 > 豆蔻&果肉 > 果&土豆 > 马铃薯&毛豆 > 毛;复炸&再炸(?!制)&第二次&再次&两遍;最后&出锅前&关火&起锅前&上桌前&食用前;分(批|次|几次|两次|几批).{0,8}(煎|炸|炒|下锅)&(不要|别|勿).{0,8}(太挤|拥挤|放太多|堆);水浴&烤盘.{0,15}(热水|开水)&(热水|开水).{0,15}烤盘;面糊;豆(?!腐|浆|瓣|豉|芽|角|沙|蔻|油|皮|花|干|泡|苗)&红腰豆;打发&打至&搅打&发白&蓬松;焯&汆;盲烤&重石&镇石&压(上|入)?.{0,2}(豆子|烘焙石);煮&沸&烧开;面包(?!糠|屑|粉)&吐司&欧包&法棍&贝果;黄油&牛油(?!果);蛋糕&玛芬&麦芬&布朗尼&戚风;焦糖;巧克力;可可;冷(?!藏|却|冻)&冰(?!箱|糖|激)&凉(?!拌);冷水&冰水&凉水&冷开水;炖&煮&焖&烤&小火&煲&卤&慢;饼干&曲奇;煮面的?水&面汤&煮意面的水;放凉&冷却&晾凉&凉透&晾;淡奶油&鲜奶油;粗粒&沙(状|粒)&碎屑;刮起?锅底&锅底的?.{0,6}(焦|褐|精华|粘);调(匀|成|开)&水淀粉&溶&化开;(不要|别|勿|切勿|不能).{0,10}开.{0,6}(烤箱|箱门|炉门);面团&酥皮&派皮&挞皮&饼皮;蛋(?!糕|挞|卷|白质|白霜|奶);茄子&茄片&茄条;光滑&弹性&筋膜&手套膜;馅;鱼(?!露|胶)&虾&豆腐&鳕;面粉&低筋&高筋&粉类&低粉&高粉;打发&蛋白霜&蛋清&蛋白(?!质);翻拌&切拌;冰箱&冷藏;煎&炒&炸&平底锅&油锅&热锅;蒜(?!苗|苔|粉|薹);吉利丁&明胶&鱼胶;隔水&隔热水&小火&微波;轻轻&轻柔&小心&翻拌&切拌;逆着?.{0,2}(纹|纤维)&垂直.{0,8}(纹|纤维)&顶刀&横着?.{0,2}(纹|切肉);(抹|刷|涂).{0,6}(黄油|油);(20|25|30|35|40|45|50|60|二十|三十|四十)(-#+|~#+)?多?分钟&半个?小时&(1|一)个?小时;香菜&欧芹&罗勒&薄荷&莳萝&葱花&九层塔;[2-9二两三四五六](-|–|到|至|~|～)?#?个?半?小时&几个?小时&一个半小时;冰水&冰块;红腰豆&红芸豆;揉;排气&排出.{0,6}气;炖&焖&煲&烤箱&煮&卤;水&奶&汤;过夜&一夜&隔夜&#+ ?个?小时&几个?小时&冰箱&冷藏&提前一天;小火&文火&微火;温(水|奶)&微温&温热的(水|奶);腌;肉&牛排&排骨&鸡(?!蛋|精|粉)&鸭(?!蛋)&羊排&牛腩&牛腱&里脊;融化&熔化&溶化&化开;奶;分钟;不(要|用|需)?盖(锅)?盖&(敞开|开盖|揭盖|敞盖).{0,12}(煮|收|炖|熬);(不要|勿|别|不能|切勿|不可|无需).{0,3}(搅|拌|翻动);坚果&核桃&杏仁&榛子&开心果&腰果&碧根果&花生;油(?!条|菜|麦);分次加入.{0,4}蛋&一个一个&一次加?一个&逐个&每次加?入?(1|一)个&蛋液?分次;洋葱;烤箱&烘烤;(不要|勿|别|避免|切勿).{0,4}过度(搅|拌|混)&无干粉&(看不|没有).{0,2}干粉;可丽饼&松饼&薄煎饼&华夫&班戟&煎饼;纸&保鲜膜&布;意大利面&意面&通心粉&意粉&面条&挂面;擦干&吸干&拭干&抹干;去皮&削皮;一小撮&一撮&少许;土豆&马铃薯&薯条;预热.{0,8}烤箱&烤箱.{0,14}预热;叉.{0,12}(孔|洞|眼|扎|戳|刺)&扎孔&戳(洞|孔);香味&爆香&炒香&出香&(30|20|40|60|几|十几|三十)秒&(1|一)分钟;收汁&收干&浓缩;静置&松弛&休息&醒(?!发)&饧;大米&米饭&香米&糯米&淘米;淘&洗;发酵&醒发&(两|2|二)倍大;烩饭&意大利米;盐;割(包|口|几刀|出)&划.{0,3}(刀|口|痕);上色&煎(到|至|出|成).{0,8}(金黄|焦|色)&煸&大火.{0,6}煎;壳;过(冷|凉)&放入(冰|冷|凉)&冷却&冲(?!泡)&浸入&投凉;过筛&筛;浮沫&撇;切;慢慢&少量多次&一点点&分次&缓缓&细流&逐渐;泡(?!打|菜|沫|芙)&浸;香料&孜然&姜黄粉&咖喱粉&辣椒粉&花椒粉;淀粉&生粉&玉米粉;搅&拌;高汤&汤勺&清汤;糖;模具&烤模&蛋糕模&模(内|里|中)&脱模;烤香&炒香&焙&烘烤&烤熟&小火炒&干炒;西兰花&四季豆&芦笋&豌豆&菠菜&蔬菜&花菜&青菜&胡萝卜&秋葵&豆角&荷兰豆;分钟&小时&静置&出水;水(?!分|果|淀粉);打发&打至&硬性&湿性;酵母&酵头&老面'
        };
    // ── which question a step is about ──
    var WORD = '(?:^|[^\\p{L}\\p{N}])', END = '(?![\\p{L}\\p{N}])', rx = {};
    function build(l) {   // the words of one language → { KEY: RegExp }, made when a recipe in it is first opened
      if (rx[l]) return rx[l];
      var parts = LEX[l].split(';'), cjk = l === 'ja' || l === 'zh', start = l === 'he' ? WORD + '[והבלמכש]{0,3}' : l === 'ar' ? WORD + '[وفبلك]{0,2}(?:ال|لل|[اينتم])?' : WORD;
      var re = function (terms, flags) {
        var bound = [], free = [];
        terms.split('&').forEach(function (t) {
          var f = cjk || t.charAt(0) === '~' || t.charAt(0) === '#';
          (f ? free : bound).push(t.replace(/^~/, '').replace(/_/g, END).replace(/#/g, '\\d'));
        });
        return new RegExp((bound.length ? start + '(?:' + bound.join('|') + ')' : '') + (bound.length && free.length ? '|' : '') + (free.length ? '(?:' + free.join('|') + ')' : ''), flags || 'u');
      };
      var out = { strip: parts[0] ? parts[0].split('&').map(function (s) { var p = s.split(' > '); return [new RegExp(p[0].replace(/_/g, END), 'gu'), p[1]]; }) : [] };
      KEYS.forEach(function (k, i) { if (parts[i + 1]) out[k] = re(parts[i + 1]); });
      return (rx[l] = out);
    }
    function tidy(l, t) { var L = build(l); t = cowPlain(t); L.strip.forEach(function (s) { t = t.replace(s[0], s[1]); }); return t; }
    var RULES = null, LAST = ['marin', 'sear', 'herbs', 'garlic', 'fold', 'lid', 'preheat'];   // (asked only when nothing more particular fits)
    function rules() {
      return RULES || (RULES = Object.keys(ASK).map(function (id) {
        return { id: id, any: ASK[id][3].split('|').map(function (one) { return { alone: one.charAt(0) === '.', ws: one.replace('.', '').split('&').map(function (w) { var m = w.match(/^(!?)(@?)(.+)$/); return { no: !!m[1], all: !!m[2], k: m[3] }; }) }; }) };
      }).sort(function (a, b) { return (LAST.indexOf(a.id) + 1) - (LAST.indexOf(b.id) + 1); }));
    }
    // One step (a text) in the language l; `all`: the whole recipe, tidied. → the ids it is about, the most particular first
    function asks(text, l, all) {
      if (!LEX[l]) return [];
      var L = build(l), t = tidy(l, text), units = String(text).split(/[.!?;](?=\s|$)|[。！？；]|\n/).map(function (s) { return tidy(l, s); }).filter(function (s) { return s.trim(); });
      var single = units.length;
      if (single > 1 && t.length <= 160) units.push(t);
      all = all || t;
      var memo = {}, has = function (k, where, i) { var m = k + i; return m in memo ? memo[m] : (memo[m] = !!(L[k] && L[k].test(where))); };
      return rules().filter(function (r) {
        return r.any.some(function (one) { return units.some(function (u, i) { return !(one.alone && i >= single) && one.ws.every(function (w) { return has(w.k, w.all ? all : u, w.all ? '@' : i) !== w.no; }); }); });
      }).map(function (r) { return r.id; });
    }

    // ── the owl: a small face beside a step, and the whole of it on its cookery books ──
    function hook(x, y, k, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><path d="M-5 -5Q-5 -11 1 -11Q7 -11 7 -5Q7 -1 3 1Q1 2 1 5" fill="none" stroke="' + c + '" stroke-width="3.6" stroke-linecap="round"/><circle cx="1" cy="10.6" r="2.3" fill="' + c + '"/></g>'; }
    function small() {
      return '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">' + q('M3.4 6.4Q8 9.6 12 9.4Q17 8.6 22 9.4Q26 9.6 30.6 6.4Q33 14 32 24Q30 37.6 17 37.6Q4 37.6 2 24Q1 14 3.4 6.4Z', '#b77a42', 1.9) + q('M9.4 35Q10 28.6 17 28.6Q24 28.6 24.6 35Q17 39.4 9.4 35Z', '#f1d6a8', 0) + q('M13.2 33.2l1.3 1.3l1.3-1.3M18.2 33.2l1.3 1.3l1.3-1.3', '', 1.1)
        + o(9.9, 19.6, 6.9, '#fffaf0', 1.9) + o(24.1, 19.6, 6.9, '#fffaf0', 1.9) + q('M13.4 24.6Q17 21.4 20.6 24.6L17 30.6Z', '#f59a2c', 1.3)
        + '<g class="wy-o">' + o(11.2, 19.4, 3.1, INK, 0) + o(22.8, 19.4, 3.1, INK, 0) + o(12.2, 18.2, 1.05, '#fff', 0) + o(23.8, 18.2, 1.05, '#fff', 0) + '</g><g class="wy-j">' + q('M6.8 20.8q3.1-4 6.2 0M21 20.8q3.1-4 6.2 0', '', 2) + '</g>' + '<g class="wy-hook">' + hook(35, 12, .8, '#c1301c') + '</g></svg>';
    }
    function big() {
      function book(x, y, w, h, c) { return q('M' + x + ' ' + y + 'H' + (x + w) + 'Q' + (x + w - 5) + ' ' + (y + h / 2) + ' ' + (x + w) + ' ' + (y + h) + 'H' + x + 'Q' + (x - 6) + ' ' + (y + h / 2) + ' ' + x + ' ' + y + 'Z', c, 2.2) + q('M' + (x + 14) + ' ' + y + 'v' + h + 'M' + (x + 21) + ' ' + y + 'v' + h, '', 1.7) + q('M' + (x + w * .45) + ' ' + (y + h / 2) + 'h' + w * .32, '', 3, ' style="stroke:#fffdf6"'); }
      function feet(x) { return q('M' + (x - 7) + ' 107q0-6 3.5-6t3.5 6q0-6 3.5-6t3.5 6', '#f0962e', 1.9); }
      return '<svg class="wy-who" viewBox="0 0 196 152" aria-hidden="true" focusable="false">' + q('M4 134H192V152H4Z', '#f2efe6', 0) + '<path d="M4 134H28V152H4ZM52 134H76V152H52ZM100 134H124V152H100ZM148 134H172V152H148Z" fill="#d9472f"/>' + q('M2 134H194', '', 2.8)
        + book(44, 120, 112, 14, '#2f7a6a') + book(53, 107, 92, 13, '#c9502f')
        // the body, the belly with its feathers, the wings, a wooden spoon under one of them
        + q('M62 42Q54 64 58 84Q62 108 98 108Q134 108 138 84Q142 64 134 42Z', '#b77a42') + q('M74 86Q76 70 98 70Q120 70 122 86Q122 105 98 105Q74 105 74 86Z', '#f1d6a8', 0) + q('M83 82q5 5 10 0q5 5 10 0q5 5 10 0M88 92q5 5 10 0q5 5 10 0', '', 1.8)
        + feet(86) + feet(110) + at(148, 74, 14, q('M-2 -8L-3 34H3L2 -8Z', '#d9a05b', 1.9) + o(0, -17, 7.6, '#d9a05b', 2, 10.4) + o(0, -17, 4, '#c08643', 0, 6.4))
        + q('M59 60Q44 78 54 100Q68 96 70 76Q70 64 59 60Z', '#93592b', 2.2) + q('M137 60Q152 72 150 88Q138 98 127 80Q125 66 137 60Z', '#93592b', 2.2)
        // the head: tufts, round spectacles, the beak; the scholar's cap
        + q('M52 16Q66 27 80 25Q98 21 116 25Q130 27 144 16Q148 34 141 50Q130 70 98 70Q66 70 55 50Q48 34 52 16Z', '#b77a42')
        + o(78, 46, 17, '#fffaf0', 2.6) + o(118, 46, 17, '#fffaf0', 2.6) + q('M94.6 43Q98 40 101.4 43', '', 2.6) + q('M91 57Q98 51 105 57L98 70Z', '#f0962e', 2.1)
        + '<g class="wy-look">' + o(82, 47, 7.6, INK, 0) + o(114, 47, 7.6, INK, 0) + o(84.6, 44, 2.5, '#fff', 0) + o(116.6, 44, 2.5, '#fff', 0) + o(79.8, 50, 1.2, '#fff', 0) + o(111.8, 50, 1.2, '#fff', 0) + '</g>'
        + q('M74 22Q74 12 98 12Q122 12 122 22Q122 28 98 27Q74 28 74 22Z', '#33415c') + q('M98 2L142 13L98 24L54 13Z', '#3f5078') + q('M98 13L132 17V29', '', 2, ' style="stroke:#f3c23c"') + q('M129 28h6l1.4 9h-8.8Z', '#f3c23c', 1.6)
        // what stands beside: tea, and something sweet
        + at(-6, 0, 0, q('M10 112H34Q35 132 22 132Q9 132 10 112Z', '#fff') + q('M34 116Q43 115 42 121Q41 127 33 126', '', 2.2) + o(22, 112.5, 12, '#d08a3a', 2, 2.6) + q('M17 105q-3-4 0-8t0-8M26 105q-3-4 0-8t0-8', '', 1.7, ' style="stroke:#8d8175"'))
        + at(174, 126, 0, o(0, 5, 18, '#fff', 2.1, 4.4) + o(0, 0, 11, '#d9a05b', 2, 5) + o(-4, -1.5, 1.6, '#5b3216', 0) + o(3, .5, 1.6, '#5b3216', 0) + o(1, -3, 1.4, '#5b3216', 0)) + '</svg>';
    }

    var CSS5 = '#whyOverlay{padding:0}#whyOverlay>.fb-card{width:100%;max-width:none;height:100%;max-height:100%!important;margin:0;border-radius:0;box-shadow:none;padding:0 0 calc(26px + var(--bottom-safe,0px));background:#cfe6da linear-gradient(90deg,#2f2a2614 1.5px,transparent 1.5px) 0 0/46px 46px;background-image:linear-gradient(90deg,#ffffff88 2px,transparent 2px),linear-gradient(#ffffff88 2px,transparent 2px);background-size:46px 46px}#whyOverlay .fb-card .ask-title{color:#1c5a44;text-align:start}'
      + '#whyOverlay .pl-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:8px;margin:0;padding:max(10px,var(--top-safe,0px)) var(--sl-edge) 8px;background:#cfe6da;border-bottom:2.5px solid #2f2a26}.wy-in{max-width:1000px;margin:0 auto;padding:12px var(--sl-edge) 0}.wy-hi{display:flex;align-items:flex-end;justify-content:center;gap:12px}.wy-who{flex:none;width:176px;height:auto}'
      + '.wy-big{position:relative;align-self:center;padding:8px 18px 11px;border:2.4px solid #2f2a26;border-radius:22px 19px 23px 18px;background:#fff;font-size:18px;line-height:1.25}.wy-big b{display:block;font-family:Caveat,"Playpen Sans Hebrew","Playpen Sans Arabic",system-ui,sans-serif;font-size:36px;line-height:1.05;color:#8a1c10}.wy-big:before{content:"";position:absolute;inset-inline-start:-10px;top:50%;width:15px;height:15px;background:#fff;border:solid #2f2a26;border-width:0 0 2.4px 2.4px;transform:rotate(45deg) skew(-8deg,-8deg)}[dir=rtl] .wy-big:before{transform:rotate(-135deg) skew(-8deg,-8deg)}'
      + '.wy-door{position:relative;border:3px solid #2f2a26;background:linear-gradient(100deg,#fff,#f3f4ee 60%,#e9ece4);padding:13px 11px 14px}.wy-door.up{border-radius:24px 22px 0 0;border-bottom-width:2px;padding-bottom:26px}.wy-door.low{border-radius:0 0 20px 24px;border-top-width:2px;padding-top:30px}.wy-door:after{content:"";position:absolute;inset-inline-start:24px;width:104px;height:11px;border:2.4px solid #2f2a26;border-radius:7px;background:#b9c4cc}.wy-door.up:after{bottom:7px}.wy-door.low:after{top:7px}'
      + '.wy-jump{display:flex;flex-wrap:wrap;justify-content:center;gap:9px 8px}.wy-jump button{display:flex;flex-direction:column;align-items:center;gap:2px;flex:0 0 calc((100% - 16px)/3);min-width:0;min-height:62px;padding:0 1px;background:none;border:none;color:#2f2a26;font:inherit;font-size:16px;font-weight:700;line-height:1.1;text-align:center;cursor:pointer;-webkit-hyphens:auto;hyphens:auto;overflow-wrap:break-word}.wy-mag{display:flex;align-items:center;justify-content:center;width:50px;height:50px;border:2.3px solid #2f2a26;border-radius:50% 47% 51% 48%;background:var(--w);box-shadow:2px 3px 0 #2f2a2640}.wy-mag svg{width:34px;height:34px}'
      + '.wy-sw{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:46px;margin:12px 0 0;padding:2px 8px;border:none;border-top:2px dashed #2f2a2666;background:none;color:#2f2a26;font:inherit;font-size:18px;line-height:1.2;text-align:start;cursor:pointer}.wy-sw i{flex:none;position:relative;width:50px;height:28px;border:2.2px solid #2f2a26;border-radius:16px;background:#fff}.wy-sw i:after{content:"";position:absolute;top:2px;inset-inline-start:2px;width:20px;height:20px;box-sizing:border-box;border:2px solid #2f2a26;border-radius:50%;background:#d8d3ca}.wy-sw[aria-checked=true] i{background:#2f8a4c}.wy-sw[aria-checked=true] i:after{inset-inline-start:auto;inset-inline-end:2px;background:#fff}'
      + '.wy-part{margin:0 0 16px;scroll-margin-top:72px}.wy-sign{display:flex;align-items:center;gap:9px;margin:0 0 9px;font-family:Caveat,"Playpen Sans Hebrew","Playpen Sans Arabic",system-ui,sans-serif;font-size:26px;font-weight:700;line-height:1.05;color:#1c5a44}.wy-sign .wy-mag{width:40px;height:40px;flex:none}.wy-sign .wy-mag svg{width:27px;height:27px}.wy-notes{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px 10px;grid-auto-flow:dense}'
      + '.wy-notes li{position:relative;background:var(--w);border:2px solid #2f2a26;border-radius:3px 2px 4px 16px;box-shadow:2px 3px 0 #2f2a2626}.wy-notes li:nth-child(4n+1){transform:rotate(-.7deg)}.wy-notes li:nth-child(4n+3){transform:rotate(.8deg)}.wy-notes li:before{content:"";position:absolute;z-index:1;top:-8px;left:50%;width:14px;height:14px;margin-left:-8px;border:2px solid #2f2a26;border-radius:50%;background:var(--m)}.wy-notes li.on{grid-column:1/-1;transform:none;background:#fffdf6}'
      + '.wy-note{display:flex;align-items:center;width:100%;height:100%;min-height:74px;padding:11px 10px 9px;background:none;border:none;color:#2f2a26;font-family:Caveat,"Playpen Sans Hebrew","Playpen Sans Arabic",system-ui,sans-serif;font-size:21.5px;font-weight:700;line-height:1.08;text-align:start;cursor:pointer;overflow-wrap:break-word;-webkit-hyphens:auto;hyphens:auto;-webkit-hyphenate-limit-before:5;-webkit-hyphenate-limit-after:4;hyphenate-limit-chars:10 5 4;-webkit-tap-highlight-color:transparent}.on>.wy-note{height:auto;min-height:48px;font-size:25px;color:#8a1c10;padding-bottom:2px}.wy-ans{margin:0;padding:3px 13px 13px;font-size:19.5px;line-height:1.38}'
      + '.wy-notes li.own .wy-note{padding-inline-end:29px}.wy-notes .fb-pen{inset-inline-start:auto;inset-inline-end:3px;top:3px;bottom:auto;width:19px;height:19px}.wy-notes .fb-mine{margin:0 13px;font-size:16px}.wy-notes .fb-acts{margin:8px 13px 13px}.wy-notes .fb-btn{font-size:18px;padding:5px 16px}.wy-sign button{font:inherit;color:inherit;background:none;border:none;padding:4px 8px;margin:-4px -8px;min-height:44px;text-align:start;cursor:pointer;overflow-wrap:anywhere}.wy-jump span[dir]{overflow-wrap:anywhere}.wy-door .fb-more{margin:13px auto 0}.wy-door.low>.fb-more{margin:4px auto 0}'
      // …beside a step
      + '.wy-ask{flex:none;width:44px;height:44px;margin:-8px -8px -12px -9px;padding:5px;border:none;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}.wy-ask svg{display:block;width:34px;height:34px;overflow:visible;border-radius:50%}.wy-ask:focus-visible{outline:3px solid #1a5fb4;outline-offset:-3px;border-radius:12px}.wy-j,.wy-ask[aria-expanded=true] :is(.wy-o,.wy-hook){display:none}.wy-ask[aria-expanded=true] .wy-j{display:inline}'
      + ':is(.steps-list,.ingredients-list) li.wy-li{display:block;margin:0 0 14px;padding:0;border:none}.ingredients-list li.wy-li{margin-top:7px}.ingredients-list .wy-ask{margin:-9px 0 -13px;margin-inline:2px}.ingredients-list li[data-owl]{flex-wrap:wrap}.ingredients-list li[data-owl] .line-text{flex:1 1 7em;overflow-wrap:anywhere}.ingredients-list li[data-owl] .ing-amount{margin-inline-start:auto}.wy-bub{--pap:#fffdf6;--pen:#2f2a26;position:relative;margin-inline:8px 0;padding:9px 14px 11px;border:2.2px solid var(--pen);border-radius:17px 14px 18px 15px;background:var(--pap);color:var(--pen);font-family:"Patrick Hand","Varela Round","Playpen Sans Arabic",system-ui,sans-serif;font-size:18px;line-height:1.36;text-align:start;overflow-wrap:break-word}.wy-bub:before{content:"";position:absolute;top:-9px;inset-inline-end:var(--tip,15px);width:14px;height:14px;background:var(--pap);border:solid var(--pen);border-width:2.2px 0 0 2.2px;transform:rotate(45deg) skew(6deg,6deg)}'
      + '.wy-bub p{margin:0}.wy-bub .wy-q{font-family:Caveat,"Playpen Sans Hebrew","Playpen Sans Arabic",system-ui,sans-serif;font-size:23px;font-weight:700;line-height:1.1;color:#8a1c10;margin:0 0 3px;margin-inline-end:32px}.wy-bub button{font:inherit;color:inherit;cursor:pointer}.wy-x{position:absolute;top:0;inset-inline-end:0;width:44px;height:44px;border:none;background:none;font-size:17px!important}.wy-all{min-height:44px;margin:4px 0 -7px;padding:4px 0;border:none;background:none;text-decoration:underline;text-underline-offset:3px}.wy-bub button:focus-visible{outline:3px solid #1a5fb4;outline-offset:-4px;border-radius:12px}'
      + '@media print{.wy-ask,.wy-li,.sp-door{display:none!important}}@media (hover:hover){.wy-notes li:hover:not(.on){background:#fffbe0}}@media (prefers-reduced-motion:no-preference){.wy-bub{transform-origin:calc(100% - 22px) 0;animation:wyPop .22s cubic-bezier(.3,1.5,.6,1)}[dir=rtl] .wy-bub{transform-origin:22px 0}.wy-hook{transform-origin:35px 20px;animation:wyWave 1.1s ease-in-out .5s 2}.wy-look{animation:wyLook 5s ease-in-out infinite}}'
      + '@keyframes wyPop{from{transform:scale(.6);opacity:0}}@keyframes wyWave{25%{transform:rotate(-14deg)}75%{transform:rotate(14deg)}}@keyframes wyLook{0%,40%,100%{transform:none}50%,85%{transform:translate(-1.5px,1.5px)}}'
      + '@media (min-width:760px){.wy-notes{grid-template-columns:repeat(4,minmax(0,1fr));gap:18px 13px}.wy-notes li.on{grid-column:span 2}.wy-who{width:216px}.wy-big b{font-size:46px}.wy-jump button{flex-basis:calc((100% - 40px)/6)}.wy-door{padding-inline:20px}}@media (max-width:399px){.wy-who{width:148px}.wy-big{padding:6px 13px 9px}.wy-big b{font-size:31px}.wy-note{font-size:20px;padding-inline:8px}}@media (max-height:520px){#whyOverlay .pl-top{padding-top:max(5px,var(--top-safe,0px));padding-bottom:4px}}';

    var OFF = 'mkn_why_off', TINT = { meat: ['#ffdcd3', '#d8301f', 'drymeat'], pan: ['#dbe9f6', '#2f6fa8', 'apot'], side: ['#dff0cf', '#4b8a2e', 'veg'], dough: ['#fbe6bd', '#d08a1d', 'norise'], cake: ['#f3dcef', '#a3478f', 'drycake'], sweet: ['#e9dccf', '#7a4527', 'seized'] };
    function isOff() { try { return localStorage.getItem(OFF) === '1'; } catch (e) { return false; } }
    function styles() { css('fireCss', CSS3); css('whyCss', CSS5); legalFonts(); }
    // ── the kitchen's own questions (v41.76) ── q… { n: the question, s: the answer, f: its group, m: words of the steps it stands beside }, f… a group
    var own = ownStore({ doc: 'why', key: 'mkn_why_own_', letter: 'q', log: 'a question of the wise owl', draw: function () { doorDraw(); facesAgain(); if (el('editOverlay') && el('editOverlay').classList.contains('open')) owlEditDraw(); }, forget: function () { form4 = draft4 = null; }, one: function (x) {
      var n = para(x.n, 90), a = para(x.s, 400); return n && a ? { n: n, f: para(x.f, 30), s: a, m: para(x.m, 120), w: str(x.w, 60), at: num(x.at, 0, 9e15) } : null;
    } }), PIN = ['#b5622a', '#3f7d3a', '#4257a8', '#b23a63', '#8a7a1e'], form4 = null, draft4 = null, back4 = null;
    function mine(id) { return ASK[id] ? null : own.get(id); }
    function shelf(id) { return SHELF.some(function (s) { return s[0] === id; }); }
    function parts() {   // the door's six groups, then the kitchen's own; a question whose group is gone hangs with the pots
      var out = SHELF.map(function (s) { return { id: s[0], name: say(s[1]), w: TINT[s[0]][0], m: TINT[s[0]][1], p: TINT[s[0]][2], ids: Object.keys(ASK).filter(function (id) { return ASK[id][0] === s[0]; }) }; });
      own.floors().forEach(function (f) { out.push({ id: f.id, name: '<bdi>' + escH(f.t) + '</bdi>', w: f.w, m: PIN[f.c], p: 'note', ids: [], own: true }); });
      own.all().forEach(function (a) { (out.filter(function (g) { return g.id === a.f; })[0] || out[1]).ids.push(a.id); });
      return out.filter(function (g) { return g.ids.length; });
    }
    function mag(g) { return '<span class="wy-mag" style="--w:' + g.w + '">' + pic(g.p) + '</span>'; }
    function noteHtml(id, on) {
      var a = mine(id), dir = a ? ' dir="auto"' : '';
      return '<button type="button" class="wy-note" aria-expanded="' + !!on + '" onclick="whyNote(\'' + id + '\')"' + dir + '>' + (a ? escH(a.n) : say(ASK[id][1])) + '</button>' + (a ? '<svg class="fb-pen" viewBox="0 0 24 24" aria-hidden="true">' + q('M3 21L5 15L16 4L20 8L9 19Z', '#ffd84a', 1.8) + '</svg>' : '')
        + (on ? '<p class="wy-ans"' + dir + '>' + (a ? escH(a.s) : say(ASK[id][2])) + '</p>' + (a ? '<p class="fb-mine">' + say('Your kitchen\u2019s own question') + '</p><div class="fb-acts"><button type="button" class="fb-btn" onclick="whyAdd({id:\'' + id + '\'})">' + say('Change the question') + '</button><button type="button" class="fb-btn" onclick="whyRemove(\'' + id + '\')">' + say('Remove') + '</button></div>' : '') : '');
    }
    function addBtn4() { return '<button type="button" class="fb-btn fb-more" onclick="whyAdd()">' + say('+ Add your own question') + '</button>'; }
    function jumpHtml() { return parts().map(function (g) { return '<button type="button" onclick="whyShelf(\'' + g.id + '\')">' + mag(g) + '<span' + (g.own ? ' dir="auto"' : '') + '>' + g.name + '</span></button>'; }).join(''); }
    function lowHtml(on) {
      return parts().map(function (g) {
        return '<section class="wy-part" id="wy-' + g.id + '" style="--w:' + g.w + ';--m:' + g.m + '" aria-labelledby="wyH-' + g.id + '"><h3 class="wy-sign" id="wyH-' + g.id + '">' + mag(g) + (g.own ? '<button type="button" onclick="whyRename(\'' + g.id + '\')" title="' + escA(waSay('Another name for this department')) + '">' + g.name + ' <span aria-hidden="true">\u270E</span></button>' : g.name) + '</h3><ul class="wy-notes">'
          + g.ids.map(function (id) { return '<li data-why="' + id + '" class="' + (mine(id) ? 'own' : '') + (on === id ? ' on' : '') + '">' + noteHtml(id, on === id) + '</li>'; }).join('') + '</ul></section>';
      }).join('') + addBtn4();
    }
    function doorDraw() {   // drawn again when something of the kitchen's own changed: the open note stays open, and what is under the eyes stays there
      var ov = el('whyOverlay'), low = ov && ov.querySelector('.wy-door.low'); if (!low) return false;
      var f = document.activeElement, on = low.querySelector('li.on'), card = ov.querySelector('.fb-card'), top = card.getBoundingClientRect().top, mark = Array.prototype.filter.call(low.querySelectorAll('[data-why]'), function (n) { return n.getBoundingClientRect().bottom > top + 70; })[0], y = mark && mark.getBoundingClientRect().top, k = f && low.contains(f) && f.closest('[data-why]');
      on = on ? on.getAttribute('data-why') : ''; k = k ? k.getAttribute('data-why') : ''; mark = mark && mark.getAttribute('data-why');
      ov.querySelector('.wy-jump').innerHTML = jumpHtml(); low.innerHTML = lowHtml(on);
      if (mark && (mark = low.querySelector('[data-why="' + mark + '"]'))) card.scrollTop += mark.getBoundingClientRect().top - y;
      if (k && (k = low.querySelector('[data-why="' + k + '"] button'))) focusQuietly(k); return true;
    }
    window.whyOpen = function (what) {
      what = what || {}; styles(); own.load(); if (typeof insightCount === 'function') insightCount('why');
      var ov = mealWindow('whyOverlay', 'fb-card', mealTop('whyOverlay', '\u{1F989} The wise owl') + '<div class="wy-in"><div class="wy-hi">' + big() + '<div class="wy-big"><b>' + say('But why?') + '</b>' + say('Tap a question.') + '</div></div>'
        + '<div class="wy-door up"><div class="wy-jump">' + jumpHtml() + '</div>' + addBtn4() + '<button type="button" class="wy-sw" id="wySw" role="switch" aria-checked="' + !isOff() + '" onclick="whyBeside()"><i aria-hidden="true"></i><span>' + say('Show the owl beside the steps of a recipe') + '</span></button></div>'
        + '<div class="wy-door low">' + lowHtml(what.id) + '</div></div>', what.over ? 1250 : 0), vw = el('viewOverlay');
      if (!what.over && vw && vw.parentNode) vw.parentNode.insertBefore(ov, vw); else document.body.appendChild(ov);
      atTitle(ov); var at1 = what.id && ov.querySelector('[data-why="' + what.id + '"]'); if (at1) at1.scrollIntoView({ block: 'center' });
      own.listen(); own.flush(); return ov;
    };
    window.whyShelf = function (s) { var p = el('wy-' + s), h = el('wyH-' + s); if (!p) return false; p.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); h.setAttribute('tabindex', '-1'); focusQuietly(h); return true; };
    window.whyNote = function (id) {   // one open at a time: the page stays short, and the question tapped stays under the finger
      var ov = el('whyOverlay'), li = ov && ov.querySelector('[data-why="' + id + '"]'); if (!li) return false;
      var on = !li.classList.contains('on'), was = ov.querySelector('.wy-notes li.on'), card = ov.querySelector('.fb-card'), y = li.getBoundingClientRect().top;
      if (was) { was.classList.remove('on'); was.innerHTML = noteHtml(was.getAttribute('data-why')); }
      if (on) { li.classList.add('on'); li.innerHTML = noteHtml(id, true); }
      card.scrollTop += li.getBoundingClientRect().top - y; focusQuietly(li.querySelector('button')); return on;
    };
    window.whyBeside = function () {
      var off = !isOff(); try { off ? localStorage.setItem(OFF, '1') : localStorage.removeItem(OFF); } catch (e) {}
      var b = el('wySw'); if (b) b.setAttribute('aria-checked', String(!off));
      facesAgain(); return !off;
    };
    function facesAgain() { ['viewModal', 'linkedViewModal'].forEach(function (id) { var m = el(id); if (!m || !m.querySelector('ol.steps-list')) return; Array.prototype.forEach.call(m.querySelectorAll('.wy-ask,.wy-li'), function (n) { n.remove(); }); faces(m); }); }
    // ── adding one, changing one ── the fire brigade's form, with other fields
    function read4() {
      if (!form4 || !el('wyN')) return form4;
      form4.n = para(el('wyN').value, 90); form4.s = el('wyS').value.slice(0, 400); form4.m = para(el('wyM').value, 120); if (el('wyT')) form4.t = para(el('wyT').value, 30);
      return form4;
    }
    function depBtn4(id, name, w) { return '<button type="button" class="fb-dep' + (form4.f === id ? ' on' : '') + '" aria-pressed="' + (form4.f === id) + '" style="--w:' + w + '" data-dep="' + id + '" onclick="whyDep(\'' + id + '\')">' + name + '</button>'; }
    function draw4(focus) {
      var b = el('whyEditBody'), f = form4; if (!b || !f) return false;
      b.innerHTML = (f.line ? '<p class="wy-by">' + say('Beside:') + ' <bdi>' + escH(f.line) + '</bdi></p>' : '') + '<label class="fb-f"><span>' + say('The question') + '</span><input type="text" id="wyN" dir="auto" maxlength="90" autocomplete="off" value="' + escA(f.n) + '" placeholder="' + escA(waSay('For example: why do we warm the plates?')) + '"></label>'
        + '<label class="fb-f"><span>' + say('The answer') + ' <small>' + say('Two short sentences are best.') + '</small></span><textarea id="wyS" dir="auto" maxlength="400"></textarea></label>'
        + '<div class="fb-lab" id="wyDepL">' + say('Where does it belong?') + '</div><div class="fb-deps" role="group" aria-labelledby="wyDepL">' + SHELF.map(function (h) { return depBtn4(h[0], say(h[1]), TINT[h[0]][0]); }).join('') + own.floors().map(function (o) { return depBtn4(o.id, '<bdi>' + escH(o.t) + '</bdi>', o.w); }).join('') + depBtn4('new', say('+ A new department'), '#fff') + '</div>'
        + (f.f === 'new' ? '<label class="fb-f"><span>' + say('The name of the new department') + '</span><input type="text" id="wyT" dir="auto" maxlength="30" autocomplete="off" value="' + escA(f.t) + '"></label>' : '')
        + '<label class="fb-f"><span>' + say(f.line ? 'Beside steps of other recipes too?' : 'Beside which steps of a recipe?') + ' <small>' + say(f.line ? 'Write words that such a step has, with a comma between them. Or leave it empty: then it is only here, and in the owl\u2019s window.' : 'Write words that such a step has, with a comma between them. Or leave it empty: then it is only in this list.') + '</small></span><input type="text" id="wyM" dir="auto" maxlength="120" autocomplete="off" value="' + escA(f.m) + '" placeholder="' + escA(waSay('For example: warm the plates, hot plates')) + '"></label>'
        + '<div class="fb-acts"><button type="button" class="fb-btn go" id="wyGo" onclick="whySave()">' + say(f.id ? 'Save the changes' : f.line ? 'Save' : 'Put it on the fridge') + '</button></div>';
      el('wyS').value = f.s;
      if (focus && (focus = b.querySelector(focus))) focus.focus();
      return true;
    }
    // v41.78 — line, done, back: from the recipe editor's 🦉 (owlTool): beside which line, who hears of the question once it is kept, and where one was
    window.whyOf = function (id) { own.load(); own.peek(); return (own.get(id) || {}).n || ''; };
    window.whyAdd = function (what) {
      what = what || {}; styles(); own.load();
      var id = what.id || '', line = what.line || '', a = id && own.get(id); if (id && !a) return false;
      if (!id && own.all().length >= own.MAX) { toast(waSay('The fridge is full: {1} questions of your own. Remove one to make room.', own.MAX), 6000); return false; }
      form4 = draft4 && draft4.id === id && draft4.line === line ? draft4 : a ? { id: id, n: a.n, s: a.s, m: a.m, f: own.floor(a.f) || shelf(a.f) ? a.f : 'pan', t: '' } : { id: '', n: '', s: '', m: '', f: '', t: '' };
      draft4 = null; form4.line = line; form4.done = what.done; back4 = what.back || null;
      var ov = mealWindow('whyEditOverlay', 'fb-card', mealTop('whyEditOverlay', id ? 'Change the question' : 'Your own question') + '<div class="fb-one" id="whyEditBody"></div>', 1270);
      ov.addEventListener('input', read4); document.body.appendChild(ov); atTitle(ov); return draw4();
    };
    window.whyDep = function (id) { read4(); form4.f = id; return draw4(id === 'new' ? '#wyT' : '.fb-dep.on'); };
    window.whySave = function () {
      var f = read4(), a, miss, same; if (!f) return false; a = para(f.s, 400);
      miss = !f.n ? ['Write the question.', '#wyN'] : !a ? ['Write the answer.', '#wyS'] : !f.f ? ['Choose a department.', '.fb-dep'] : f.f === 'new' && !f.t ? ['Write the name of the new department.', '#wyT'] : words(f.m).some(short) ? ['These words are too short: the owl would be beside too many steps.', '#wyM'] : null;
      if (miss) { toast(waSay(miss[0]), 4500); miss = el('whyEditBody').querySelector(miss[1]); if (miss) miss.focus(); return false; }
      var id = f.id || newId('q'), was = own.get(f.id) || {}, ops = {}, to = f.f;
      if (to === 'new') {   // a name that is there already is that group
        same = cowPlain(f.t); same = SHELF.filter(function (h) { return cowPlain(waSay(h[1])) === same || cowPlain(h[1]) === same; }).map(function (h) { return h[0]; }).concat(own.floors().filter(function (o) { return cowPlain(o.t) === same; }).map(function (o) { return o.id; }))[0];
        to = same || newId('f'); if (!same) ops[to] = { t: f.t, c: own.floors().length % own.TINTS.length, at: Date.now() };
      }
      ops[id] = { n: f.n, f: to, s: a, m: f.m, w: was.w || (window._fbUser && _fbUser.uid) || '', at: was.at || Date.now() };
      form4 = draft4 = null; closeM('whyEditOverlay'); own.apply(ops); if (f.done) f.done(id); if (!f.id && typeof insightCount === 'function') insightCount('why.add');
      var ov = el('whyOverlay'), li = ov && ov.querySelector('[data-why="' + id + '"]');   // seen where it now hangs, and open
      if (li) { if (!li.classList.contains('on')) window.whyNote(id); li.scrollIntoView({ block: 'center' }); }
      toast(f.line ? waSay(isOff() ? 'It is kept. The owl is switched off on this device, so you will not see it beside recipes here.' : f.id ? 'Changed.' : 'The owl will be there once the recipe is saved.') : waSay('On the fridge: {1}', f.n), 4500); return id;
    };
    window.whyRemove = async function (id) {
      var a = own.get(id); if (!a) return false;
      if (!own.mayRemove(a)) { toast(waSay('Only the person who wrote the question, or whoever runs the kitchen, can remove it.'), 6000); return false; }
      if (await askConfirm({ icon: '\u{1F5D1}\uFE0F', title: waSay('Remove this question?'), message: waSay('\u201c{1}\u201d goes for the whole kitchen. This cannot be undone.', a.n), okLabel: waSay('Remove'), danger: true }) !== true || !own.get(id)) return false;
      var ops = {}; ops[id] = null; own.apply(ops); return true;
    };
    window.whyRename = async function (id) {
      var f = own.floor(id); if (!f) return false;
      var t = para(await askPrompt('', f.t, { icon: '\u270F\uFE0F', title: waSay('Another name for this department'), okLabel: waSay('Save') }) || '', 30), ops = {}; if (!t || t === f.t || !own.floor(id)) return false;
      ops[id] = Object.assign({}, own.floor(id), { t: t }); own.apply(ops); return true;
    };
    function keep4() { if (form4 && (form4.n || form4.s.trim())) draft4 = form4; form4 = null; }   // closed by mistake: the words are there when it is opened again
    window.whySend = function () { own.load(); return own.flush(); };   // what waited on this device, as the app opens (slowWake)
    window.whyForgetHere = function () { own.reset(); known = {}; };   // another account signs in on this device
    window.whyClosed = function (id) {
      if (id === 'whyEditOverlay') { keep4(); var back = back4; back4 = null; if (back) back(); }
      if (id === 'whyOverlay') { own.stop(); var x = el('whyEditOverlay'); if (x) x.remove(); keep4(); }
    };
    // The words of one's own question → does a step have them? From the beginning of a word ("fold" finds "folding"), with the small words that Hebrew
    // and Arabic write together with the next one; Japanese and Chinese anywhere.
    var CJK = /[\u3040-\u30ff\u3400-\u9fff]/, rxOwn = {};
    function words(m) { return cowPlain(m).split(/[,;\u060c\u3001\uff0c]/).map(function (w) { return w.trim(); }).filter(Boolean).slice(0, 8); }
    function short(w) { return w.replace(/[^\p{L}\p{N}]/gu, '').length < (CJK.test(w) ? 2 : 3); }
    function besides(m, step) {
      if (!(m in rxOwn)) rxOwn[m] = words(m).filter(function (w) { return !short(w); }).map(function (w) {
        var t = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); return new RegExp((CJK.test(w) ? '' : WORD + (/[\u05d0-\u05ea]/.test(w) ? '[\u05d5\u05d4\u05d1\u05dc\u05de\u05db\u05e9]{0,3}' : /[\u0621-\u064a]/.test(w) ? '[\u0648\u0641\u0628\u0644\u0643]{0,2}(?:\u0627\u0644|\u0644\u0644)?' : '')) + t, 'u');
      });
      return rxOwn[m].some(function (x) { return x.test(step); });
    }
    // The faces of a recipe on the screen: each question once, at the first step it is about, and no more than one beside a step. A collection of a
    // hundred recipes is done a little at a time.
    var known = {}, knownN = 0;
    function plain(n) { var c = n.cloneNode(true); Array.prototype.forEach.call(c.querySelectorAll('button,select,input'), function (b) { b.remove(); }); return c.textContent; }
    function find(ol, modal) {   // → for every step the id of its question, or ''
      var part = ol.closest('[data-coll-part]'), cols = ol.closest('.recipe-columns'), name = part && part.firstElementChild, p = cols;
      while (!name && p && (p = p.previousElementSibling)) if (p.hasAttribute('data-coll-part')) name = p;
      name = name || modal.querySelector('.modal-title');
      var lis = Array.prototype.filter.call(ol.children, function (li) { return li.querySelector('.step-num') && li.querySelector('.step-text'); }), txt = lis.map(function (li) { return plain(li.querySelector('.step-text')); });
      var whole = (name ? plain(name) : '') + '\n' + (cols ? Array.prototype.map.call(cols.querySelectorAll('.ingredients-list .line-text'), plain).join('\n') : '') + '\n' + txt.join('\n'), ids = known[whole];
      if (!ids) {
        var home = textLangOf(whole), all = {};
        if (++knownN > 400) { known = {}; knownN = 0; }
        ids = known[whole] = txt.map(function (t) {
          var l = textLangOf(t); if (/^(en|de|es|fr|it|pt|hu)$/.test(l)) l = /^(en|de|es|fr|it|pt|hu)$/.test(home) ? home : l;   // (a short step says little about its language)
          if (!LEX[l]) return []; all[l] = all[l] || tidy(l, whole);
          return asks(t, l, all[l]);
        });
      }
      var used = {}, pins = lis.map(function (li) { var p = li.getAttribute('data-owl'); return p && mine(p) ? (used[p] = 1, p) : ''; }), ours = own.all().filter(function (a) { return a.m; });   // the kitchen's own question comes before the owl's
      return { lis: lis, ids: ids.map(function (can, i) {
        if (pins[i]) return pins[i];                        // put beside this very step (v41.78)
        var t = ours.length ? cowPlain(txt[i]) : '', id = ours.filter(function (a) { return !used[a.id] && besides(a.m, t); }).map(function (a) { return a.id; })[0] || can.filter(function (x) { return !used[x]; })[0] || ''; used[id] = 1; return id;
      }) };
    }
    function put(ol, modal) {
      var f = find(ol, modal), n = 0;
      f.lis.forEach(function (li, i) { n += stand(li, f.ids[i], '.step-text'); });
      return n;
    }
    function stand(li, id, after) {
        if (!id || li.querySelector('.wy-ask')) return 0;
        var b = document.createElement('button'), ask = (mine(id) || {}).n || waSay(ASK[id][1]); b.type = 'button'; b.className = 'wy-ask'; b.setAttribute('data-no-i18n', ''); b.setAttribute('data-why', id); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', ask); b.title = ask; b.innerHTML = small();
        b.onclick = function (e) { e.stopPropagation(); answer(b, li); }; li.querySelector(after).insertAdjacentElement('afterend', b); return 1;
    }
    function faces(modal) {
      if (!modal || isOff()) return; styles(); own.load(); own.peek();
      var all = Array.prototype.slice.call(modal.querySelectorAll('ol.steps-list')), i = 0, any = 0;
      Array.prototype.forEach.call(modal.querySelectorAll('.ingredients-list li[data-owl]'), function (li) { any += stand(li, mine(li.getAttribute('data-owl')) ? li.getAttribute('data-owl') : '', '.line-text'); });
      (function go() {
        var t = Date.now();
        while (i < all.length) { if (document.contains(all[i])) any += put(all[i], modal); i++; if (Date.now() - t > 12 && i < all.length) { setTimeout(go, 0); return; } }
        if (any && modal.id === 'viewModal') positionLineMarker(false);
      })();
    }
    function answer(b, li) {
      var id = b.getAttribute('data-why'), now = li.nextElementSibling, open = now && now.classList.contains('wy-li'), done = function () { if (li.closest('#viewModal')) positionLineMarker(false); };
      if (open) { now.remove(); b.setAttribute('aria-expanded', 'false'); done(); return false; }
      var n = document.createElement('li'); n.className = 'wy-li'; n.setAttribute('data-no-i18n', ''); n.setAttribute('dir', document.documentElement.dir || 'ltr');
      var a = mine(id), dir = a ? ' dir="auto"' : ''; if (!a && !ASK[id]) return false;
      n.innerHTML = '<div class="wy-bub" role="status"><p class="wy-q"' + dir + '>' + (a ? escH(a.n) : say(ASK[id][1])) + '</p><p' + dir + '>' + (a ? escH(a.s) : say(ASK[id][2])) + '</p><button type="button" class="wy-all">' + say('More questions') + '</button><button type="button" class="wy-x" aria-label="' + escA(waSay('Close')) + '">\u2715</button></div>';
      n.onclick = function (e) { e.stopPropagation(); };
      n.querySelector('.wy-x').onclick = function () { answer(b, li); focusQuietly(b); };
      n.querySelector('.wy-all').onclick = function () { window.whyOpen({ over: true, id: id }); };
      li.insertAdjacentElement('afterend', n); b.setAttribute('aria-expanded', 'true');
      if (li.querySelector('.ing-amount')) { var at = b.getBoundingClientRect(), bub = n.firstChild.getBoundingClientRect(), mid = at.left + at.width / 2; n.style.setProperty('--tip', Math.max(15, Math.round((getComputedStyle(n).direction === 'rtl' ? mid - bub.left : bub.right - mid) - 9)) + 'px'); }   // beside an ingredient the amount comes after the owl
      if (n.scrollIntoView) n.scrollIntoView({ block: 'nearest' }); if (typeof insightCount === 'function') insightCount('why.step'); done(); return true;
    }
    function phrases() { var out = SHELF.map(function (s) { return s[1]; }); Object.keys(ASK).forEach(function (k) { out.push(ASK[k][1], ASK[k][2]); }); return out; }
    return { ASK: ASK, SHELF: SHELF, LEX: LEX, KEYS: KEYS, build: build, asks: asks, tidy: tidy, faces: faces, phrases: phrases, isOff: isOff, own: own, besides: besides, words: words };
  })();
  window.whyTest = WHY;
  // Everything these two put into an open recipe (index.html's recipeExtras, after each drawing of it)
  // ═══ 🥚 THE EGG (v41.82) ═══
  // Tony, 1 Jan 2027, of six ideas: "I like 3 and 5". One egg, cut in half. A finger slides it from runny to hard; it is told how big it is and where it
  // came from, and its timer starts with the right minutes. While it boils the picture shows it setting, second by second. No AI, no connection needed.
  // WHERE THE TIMES COME FROM: `b` is minutes for a 57 g egg, straight from the fridge, lowered into boiling water: 6 a set white and a runny yolk, 7½
  // jammy, 9 creamy, 11½ hard (America's Test Kitchen, Food Network, RecipeTin Eats, Waitrose, Great British Chefs; they differ by half a minute or so).
  // Other sizes go by weight to the power of 2/3, and an egg at room temperature needs about 1.3 minutes less (C. Williams, University of Exeter,
  // "The science of boiling an egg"): it then comes to 5, 6¼, 7¾ and 10¼, as the guides for room temperature have it. The green ring: University of
  // Nebraska. Both firm for whoever must be careful: FDA.
  var EGG = (function () {
    var KEY = 'mkn_egg', BELL = 'egg', LOW = 4, TOP = 16, E = null, tick = 0, goal = '';
    // up to which b; name, what it is like, and the b its button stands for
    var STAGE = [
      { id: 'raw', to: 5.25, n: 'Too early', s: 'The white is still loose. Give it a little longer.' },
      { id: 'runny', to: 6.75, at: 6, n: 'Runny', s: 'The white is set and the yolk runs. For dipping toast.' },
      { id: 'jammy', to: 8.25, at: 7.5, n: 'Jammy', s: 'The yolk is thick and sticky, like jam. For ramen, for a salad, or on toast.' },
      { id: 'creamy', to: 10.25, at: 9, n: 'Creamy', s: 'Set at the edge and still soft in the middle. For a salad or a sandwich.' },
      { id: 'hard', to: 13, at: 11.5, n: 'Hard-boiled', s: 'Yellow right through and not dry. For egg salad, and for a picnic.' },
      { id: 'over', to: 99, n: 'Too long', s: 'Dry, with a grey-green ring: iron from the yolk has met sulphur from the white. It is not pretty, but it can be eaten.' }
    ];
    var CARE = 'Cooking for small children, older people, somebody who is pregnant or somebody with a weak immune system? Choose Hard-boiled: both the white and the yolk should be firm.';
    function sizes() { return imp() ? [['M', 50], ['L', 57], ['XL', 64], ['Jumbo', 71]] : [['S', 50], ['M', 58], ['L', 68], ['XL', 78]]; }   // (the weights of the United States; of Europe and Israel)
    function load() {
      if (E) return E; var d = null; try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
      d = d && typeof d === 'object' ? d : {}; var r = d.r, ok = r && r.e > 0 && r.t > 0 && r.b > 0 && Date.now() - r.e < 36e5;   // (one that rang an hour ago is forgotten)
      E = { b: Math.min(TOP, Math.max(LOW, +d.b || 7.5)), g: Math.min(90, Math.max(40, +d.g || (imp() ? 57 : 58))), c: d.c === 0 ? 0 : 1, r: ok ? { e: +r.e, t: +r.t, b: +r.b, d: r.d ? 1 : 0 } : null };
      return E;
    }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(E)); } catch (e) {} }
    function stage(b) { return STAGE.filter(function (s) { return b < s.to; })[0]; }
    function secs(b, g, cold) { return Math.max(60, Math.round((b - (cold ? 0 : 1.3)) * Math.pow(g / 57, 2 / 3) * 4) * 15); }   // to the nearest quarter of a minute
    function left() { return E.r ? Math.max(0, E.r.e - Date.now()) : 0; }
    function now() { return E.r && !E.r.d ? E.r.b * Math.min(1, 1 - left() / E.r.t) : E.r ? E.r.b : E.b; }   // how far the egg on the screen is

    // ── the picture ── `b` may be anything from 0 (raw) to 16
    function cl(x) { return Math.max(0, Math.min(1, x)); }
    var SHELL = 'M250 22C300 22 340 96 340 160C340 222 300 258 250 258C200 258 160 222 160 160C160 96 200 22 250 22Z', IN = 'M250 34C292 34 329 102 329 160C329 214 294 247 250 247C206 247 171 214 171 160C171 102 208 34 250 34Z';
    function inside(b, cut) {
      var wf = cl(b / 5), yf = cl((11.2 - b) / 6.4), set = mix('#ffc024', '#f6dd83', cl((b - 8) / 6)), wet = b < 11.2 ? '#f48c0a' : set, run = cut ? cl((7.3 - b) / 1.9) : 0, pc = function (x) { return (cl(x) * 100).toFixed(1) + '%'; };
      var s = '<defs><radialGradient id="egW" gradientUnits="userSpaceOnUse" cx="250" cy="166" r="140"><stop offset="' + pc(.36 + .64 * (1 - wf) - .1) + '" stop-color="' + mix('#ded9bd', '#ffffff', cl((b - 3.6) / 1.6)) + '"/><stop offset="' + pc(.36 + .64 * (1 - wf) + .1) + '" stop-color="#ffffff"/></radialGradient>'
        + '<radialGradient id="egY"><stop offset="0" stop-color="' + (yf > .02 ? wet : mix('#ffb81c', '#f6dd83', cl((b - 11) / 4))) + '"/><stop offset="' + pc(yf - .16) + '" stop-color="' + (yf > .02 ? wet : set) + '"/><stop offset="' + pc(yf + .1) + '" stop-color="' + set + '"/><stop offset="1" stop-color="' + (yf > .9 ? wet : set) + '"/></radialGradient></defs>';
      s += q(SHELL, '#e0ae82', 2.8) + q(IN, 'url(#egW)', 1.8);
      s += '<path d="M206 82Q190 108 187 142" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="' + (1 - wf).toFixed(2) + '"/><path d="M222 74Q262 92 292 84M300 206Q276 226 244 222M196 196Q190 176 194 160" fill="none" stroke="#b9b28d" stroke-width="2" stroke-linecap="round" opacity="' + cl(1 - b / 4).toFixed(2) + '"/>';
      s += '<path d="M312 128Q322 160 308 198Q292 232 250 238Q296 236 318 200Q330 166 312 128Z" fill="' + INK + '" opacity=".07"/>';
      if (run > 0) { var y = 222 + 70 * run, f = function (n) { return (y - n).toFixed(0); }; s += q('M220 203C221 218 227 222 227 ' + f(12) + 'Q227 ' + f(0) + ' 236 ' + f(0) + 'Q245 ' + f(0) + ' 245 ' + f(12) + 'Q245 ' + f(26 * run + 4) + ' 250.500 ' + f(26 * run + 4) + 'Q256 ' + f(26 * run + 4) + ' 256 ' + f(20 * run + 6) + 'Q256 ' + f(18 * run) + ' 263.500 ' + f(18 * run) + 'Q271 ' + f(18 * run) + ' 271 ' + f(18 * run + 11) + 'C271 222 279 218 280 203Z', wet, 1.8) + '<path d="M232 226V' + f(14) + '" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="' + (run * .55).toFixed(2) + '"/>'; }
      s += '<circle cx="250" cy="166" r="57" fill="url(#egY)" stroke="' + INK + '" stroke-width="1.8"/>';
      if (run > 0) s += '<path d="M' + (250 - 30) + ' 206Q250 240 ' + (250 + 30) + ' 206Q250 196 ' + (250 - 30) + ' 206Z" fill="' + wet + '"/>';
      var ring = cl((b - 12.4) / 2.6); if (ring) s += '<circle cx="250" cy="166" r="' + (57 - 3.5 * ring) + '" fill="none" stroke="#7f8b61" stroke-width="' + (7.5 * ring).toFixed(1) + '" opacity=".85"/><circle cx="250" cy="166" r="57" fill="none" stroke="' + INK + '" stroke-width="1.8"/>';
      var dry = cl((b - 9.5) / 4); if (dry) { s += '<g fill="#b98a1d" opacity="' + (dry * .75).toFixed(2) + '">'; for (var i = 0; i < 34; i++) { var a = i * 2.4, r = 8 + 40 * Math.sqrt(i / 34); s += '<circle cx="' + (250 + r * Math.cos(a)).toFixed(1) + '" cy="' + (166 + r * Math.sin(a)).toFixed(1) + '" r="' + (1 + (i * 7 % 5) / 4).toFixed(1) + '"/>'; } s += '</g>'; }
      if (b > 14) s += q('M232 142L240 156L234 168M274 176L264 184L268 196', '', 1.8, ' opacity=".65"');
      if (yf > .05) s += '<path d="M218 150Q224 128 246 122" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="' + (yf * .8).toFixed(2) + '"/>';
      return s;
    }
    function who(id) {   // the same egg from outside, in its cup; the one that is hard-boiled is a detective
      var BODY2 = 'M74 84C101 84 120 122 120 156C120 190 100 204 74 204C48 204 28 190 28 156C28 122 47 84 74 84Z', f = '', hat = q('M36 122Q38 78 74 78Q110 78 112 122Q74 108 36 122Z', '#c1440e') + q('M33 126Q31 115 39 114Q74 102 109 114Q117 115 115 126Q74 112 33 126Z', '#fff3dc', 2.2) + q('M50 84L56 108M74 79V104M98 84L92 108', '', 1.6, ' opacity=".5"') + o(74, 74, 11, '#fff3dc', 2.2);
      var eye = function (x, r) { return o(x, 150, r || 5, '#fff', 1.8, (r || 5) + 1.4) + o(x + 1, 151, 2.4, INK, 0); };
      if (id === 'raw') f = eye(60, 6) + eye(88, 6) + q('M62 172q4-5 8 0t8 0t8 0', '', 2.4) + q('M52 138l9-4M96 138l-9-4', '', 2);
      else if (id === 'runny') f = eye(60) + eye(88) + q('M58 166Q74 188 90 166Q74 172 58 166Z', '#8a2e0a', 2.2) + q('M67 175Q74 188 81 175Q74 172 67 175Z', '#f2938a', 1.4);
      else if (id === 'jammy') f = q('M53 151q7-8 14 0M81 151q7-8 14 0', '', 2.8) + q('M60 167Q74 182 88 167', '', 2.8) + o(50, 163, 5, '#f7b7a8', 0) + o(98, 163, 5, '#f7b7a8', 0);
      else if (id === 'creamy') f = eye(60) + eye(88) + q('M62 168Q74 178 86 168', '', 2.6);
      else if (id === 'hard') { hat = q('M48 108Q50 74 62 78Q74 86 86 78Q98 74 100 108Z', '#6b5a4c') + q('M49 98Q74 108 99 98V110Q74 118 49 110Z', INK, 0) + q('M20 116Q74 92 128 116Q118 126 74 120Q30 126 20 116Z', '#7c6a5a'); f = q('M52 142l16 4M96 142l-16 4', '', 3) + q('M54 151H68Q66 160 60 159Q54 158 54 151ZM80 151H94Q94 158 88 159Q82 160 80 151Z', '#fff', 1.8) + o(63, 154, 2.4, INK, 0) + o(85, 154, 2.4, INK, 0) + q('M64 175H86', '', 2.8) + q('M84 175L104 168', '', 3.6) + q('M84 175L104 168', '', 1.6, ' style="stroke:#e7c48f"'); }
      else { hat = ''; f = q('M54 144l11 11M65 144l-11 11M83 144l11 11M94 144l-11 11', '', 2.8) + q('M62 176q4-6 8 0t8 0t8 0', '', 2.6) + steam(56, 76) + steam(82, 72); }
      return q(BODY2, id === 'over' ? '#d9d6a6' : '#f0c8a2') + f + hat + q('M36 186Q74 214 112 186Q110 222 84 228V240Q104 244 106 254H42Q44 244 64 240V228Q38 222 36 186Z', '#5fa3b5') + q('M44 204Q74 224 104 204', '', 1.8, ' opacity=".5"') + q('M36 186Q74 208 112 186', '', 2.3);
    }
    function pot() {   // …and while it cooks
      var b = ''; [[30, 0], [52, .5], [76, .25], [98, .7], [116, .4]].forEach(function (x) { b += '<circle class="eg-bub" style="animation-delay:-' + x[1] + 's" cx="' + x[0] + '" cy="196" r="5" fill="#fff" stroke="' + INK + '" stroke-width="1.6"/>'; });
      return steam(40, 92) + steam(92, 86) + '<g class="eg-bob">' + q('M74 104C96 104 110 134 110 162H38C38 134 52 104 74 104Z', '#f0c8a2') + q('M54 146q6 6 12 0M82 146q6 6 12 0', '', 2.6) + q('M68 158q6 4 12 0', '', 2.4) + '</g>'
        + q('M14 160Q29 152 44 160T74 160T104 160T134 160V214H14Z', '#a9d8e6', 2) + b + q('M8 176H140V226Q140 244 122 244H26Q8 244 8 226Z', '#c1440e') + q('M8 190H-4M140 190H152', '', 6) + q('M20 190V222Q20 232 30 233', '', 2, ' style="stroke:#f2a084"');
    }
    function art() {
      var b = now(), boil = E.r && !E.r.d;
      return '<svg class="eg-svg" viewBox="-8 14 358 284" role="img" aria-label="' + escA(waSay('The egg, cut in half: {1}', waSay(boil ? 'It is cooking' : stage(b).n))) + '"><g transform="translate(0 20)">' + (boil ? pot() : who(stage(b).id)) + '</g><g id="egIn">' + inside(b, !boil) + '</g></svg>';
    }

    var CSS5 = '#eggOverlay>.fb-card{width:94%;max-width:560px;max-height:94vh;padding:0;border:2.6px solid #2f2a26;border-radius:18px 14px 20px 15px;background:#fff8e3}#eggOverlay .fb-card .pl-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:8px;margin:0;padding:10px 18px 8px;background:#fff8e3;border-bottom:2.5px solid #2f2a26}#eggOverlay .fb-card .ask-title{text-align:start;color:#8a2e0a}'
      + '.eg-in{padding:8px 18px 18px}.eg-svg{display:block;width:min(100%,400px);max-height:min(34vh,290px);height:auto;margin:0 auto}.eg-n{font-family:Caveat,"Playpen Sans Hebrew","Playpen Sans Arabic",system-ui,sans-serif;font-size:36px;font-weight:700;line-height:1;margin:2px 0 3px;color:#8a2e0a;text-align:center}.eg-s{font-size:18px;line-height:1.35;margin:0 auto;max-width:420px;min-height:2.7em;text-align:center}'
      + '.eg-slide{display:block;width:100%;height:46px;margin:2px 0 4px;padding:0;background:none;-webkit-appearance:none;appearance:none;cursor:pointer;touch-action:pan-y}.eg-slide::-webkit-slider-runnable-track{height:16px;border:2px solid #2f2a26;border-radius:10px;background:var(--tr)}.eg-slide::-moz-range-track{height:12px;border:2px solid #2f2a26;border-radius:10px;background:var(--tr)}'
      + '.eg-slide::-webkit-slider-thumb{-webkit-appearance:none;width:34px;height:42px;margin-top:-15px;border:2.6px solid #2f2a26;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:radial-gradient(circle at 50% 60%,#f9b021 0 32%,#fff 36%)}.eg-slide::-moz-range-thumb{width:30px;height:38px;border:2.6px solid #2f2a26;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:radial-gradient(circle at 50% 60%,#f9b021 0 32%,#fff 36%)}.eg-slide:focus-visible{outline:3px solid #1a5fb4;outline-offset:1px;border-radius:12px}'
      + '.eg-row{display:flex;flex-wrap:wrap;gap:8px}.eg-row .sp-size{flex:1 1 auto;padding:4px 5px;font-size:17px}#egStages{gap:8px 7px}#egStages .sp-size{flex:1 1 0;min-width:min-content;line-height:1.1;white-space:normal}#egStages .sp-size:lang(ja){font-size:15px;padding-inline:3px;word-break:keep-all}.eg-row .sp-size small{display:block;font-size:14.5px;line-height:1.1}.eg-row .sp-size.on small{color:#fff}.eg-two{display:grid;gap:0 18px}.eg-two .sp-ask{margin:12px 0 6px;font-size:23px}'
      + '.eg-foot{position:sticky;bottom:0;z-index:4;margin:12px -18px 0;padding:9px 18px 13px;background:#fff8e3;border-top:2px dashed rgba(47,42,38,.35)}.eg-go{display:block;width:100%;min-height:60px;margin:0;padding:6px 16px;border:2.6px solid #2f2a26;border-radius:20px 16px 21px 15px;background:#c1440e;color:#fff;font:inherit;font-size:21px;font-weight:700;line-height:1.15;cursor:pointer;box-shadow:0 4px 0 #2f2a26}.eg-go b{font-size:30px;font-variant-numeric:tabular-nums}.eg-go:focus-visible{outline:3px solid #1a5fb4;outline-offset:3px}.eg-hint{margin:10px 0 0;font-size:17px;line-height:1.38;color:#5c4a3d;text-align:center}'
      + '.eg-big{font-size:64px;font-weight:700;line-height:1;text-align:center;margin:4px 0 6px;font-variant-numeric:tabular-nums}.eg-acts{display:flex;justify-content:center;gap:10px;margin-top:14px}.eg-cold{margin:12px 0 0;padding:10px 14px;border:2px solid #2f2a26;border-radius:14px 11px 15px 12px;background:#d9eff6;font-size:19px;line-height:1.38;text-align:center}.eg-care{margin:12px 0 0;padding:8px 12px;border:2px dashed #2f2a26;border-radius:12px 9px 13px 10px;background:#fff;font-size:16.5px;line-height:1.38}'
      + '.kt-door{flex:none;width:44px;height:44px;margin:-9px 0 -13px;margin-inline:2px;padding:7px;border:none;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}.kt-door svg{display:block;width:30px;height:30px}.kt-door:focus-visible{outline:3px solid #1a5fb4;outline-offset:-3px;border-radius:10px}@media print{.kt-door{display:none!important}}'
      + '@media (min-width:560px){.eg-two{grid-template-columns:1.25fr 1fr}}@media (prefers-reduced-motion:no-preference){.eg-bub{animation:egBub 1s ease-in infinite}.eg-bob{animation:egBob 1.6s ease-in-out infinite}}@keyframes egBub{0%{transform:translateY(-4px);opacity:0}30%{opacity:1}100%{transform:translateY(-36px);opacity:0}}@keyframes egBob{0%,100%{transform:translateY(0)}50%{transform:translateY(5px)}}';
    function styles() { css('fireCss', CSS3); css('cowCss', CSS); css('spiceCss', SPICE.css); css('eggCss', CSS5); legalFonts(); }

    function gram(g) { return unitSay(imp() ? Math.round(g / 28.3495 * 10) / 10 : g, imp() ? 'ounce' : 'gram'); }
    function pickHtml() {
      var s = stage(E.b), near = sizes().reduce(function (a, x) { return Math.abs(x[1] - E.g) < Math.abs(a[1] - E.g) ? x : a; });
      var chip = function (on, call, html) { return '<button type="button" class="sp-size' + (on ? ' on' : '') + '" aria-pressed="' + !!on + '" onclick="' + call + '">' + html + '</button>'; };
      return '<div id="egArt">' + art() + '</div><h3 class="eg-n" id="egN">' + say(s.n) + '</h3><p class="eg-s" id="egS">' + say(s.s) + '</p>'
        + '<input type="range" class="eg-slide" id="egAt" min="' + LOW + '" max="' + TOP + '" step="0.25" value="' + E.b + '" aria-label="' + escA(waSay('From runny to hard')) + '" aria-valuetext="' + escA(waSay(s.n)) + '" style="--tr:linear-gradient(' + (document.documentElement.dir === 'rtl' ? 'to left' : 'to right') + ',#e6e1c6 0 9%,#f48c0a 15% 24%,#fba51a 32%,#ffc531 46%,#fbd75f 62%,#f3df93 76%,#a9ad78 90%)" oninput="eggTo(this.value)">'
        + '<div class="eg-row" role="group" aria-label="' + escA(waSay('From runny to hard')) + '" id="egStages">' + STAGE.filter(function (x) { return x.at; }).map(function (x) { return chip(x === s, 'eggTo(' + x.at + ',1)', say(x.n)); }).join('') + '</div>'
        + '<div class="eg-two"><div><div class="sp-ask" id="egQ1">' + say('How big is the egg?') + '</div><div class="eg-row" role="group" aria-labelledby="egQ1">' + sizes().map(function (x) { return chip(x[1] === near[1], 'eggSize(' + x[1] + ')', '<bdi>' + x[0] + '</bdi><small>' + escH(gram(x[1])) + '</small>'); }).join('') + '</div></div>'
        + '<div><div class="sp-ask" id="egQ2">' + say('Where is it from?') + '</div><div class="eg-row" role="group" aria-labelledby="egQ2">' + chip(E.c, 'eggCold(1)', say('The fridge')) + chip(!E.c, 'eggCold(0)', say('The counter')) + '</div></div></div>'
        + '<div class="eg-foot"><button type="button" class="eg-go" id="egGo" onclick="eggGo()"><b id="egT">' + ktmFmt(secs(E.b, E.g, E.c) * 1000) + '</b><br>' + say('The egg is in the water: start') + '</button></div><p class="eg-hint">' + say('Let the water boil first, and lower the egg in on a spoon.') + '</p>'
        + '<p class="eg-care" id="egCare"' + (E.b < 10.25 ? '' : ' hidden') + '>' + say(CARE) + '</p><p class="eg-hint">' + say('High in the mountains water boils at a lower temperature, and the egg needs a little longer.') + '</p>';
    }
    function boilHtml() {
      var s = stage(E.r.b);
      if (E.r.d) return '<div id="egArt">' + art() + '</div><h3 class="eg-n">' + say('The egg is done') + '</h3><p class="eg-cold" role="status">' + say('Into cold water with it, so that it stops cooking. For a warm egg, half a minute is enough.') + '</p><div class="eg-acts"><button type="button" class="cw-btn go" onclick="eggAgain()">' + say('Another egg') + '</button></div>';
      return '<div id="egArt">' + art() + '</div><div class="eg-big" id="egT" role="timer">' + ktmFmt(left()) + '</div><p class="eg-s">' + say('On its way to: {1}', waSay(s.n)) + '</p><div class="eg-acts"><button type="button" class="cw-btn" onclick="eggStop()">' + say('Stop') + '</button></div><p class="eg-hint">' + say('You can close this window: the time goes on, and it rings.') + '</p>';
    }
    function draw() { var b = el('egBody'); if (!b) return false; b.innerHTML = E.r ? boilHtml() : pickHtml(); return true; }
    function part() {   // …only what the finger on the slider changes: the slider itself must stay where it is
      var s = stage(E.b), t = el('egT'), at = el('egAt'); if (!at || !t) return false;
      el('egArt').innerHTML = art(); el('egN').textContent = waSay(s.n); el('egS').innerHTML = say(s.s); t.textContent = ktmFmt(secs(E.b, E.g, E.c) * 1000); el('egCare').hidden = E.b >= 10.25; at.setAttribute('aria-valuetext', waSay(s.n) + ', ' + t.textContent);
      Array.prototype.forEach.call(el('egStages').children, function (b, i) { var on = STAGE.filter(function (x) { return x.at; })[i] === s; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      return true;
    }

    // ── its timer ── kept on the device by the clock, and rung by the server when the phone is locked, as the other timers
    function pill() {
      var k = el('ktmPill'), p = el('eggPill'); if (!E.r) { if (p) p.remove(); return false; } if (!k) return false;
      if (!p) { p = document.createElement('button'); p.type = 'button'; p.id = 'eggPill'; p.className = k.className.replace(' ktm-pill-ready', ''); p.setAttribute('data-no-i18n', ''); p.onclick = function () { window.eggOpen(); }; k.insertAdjacentElement('afterend', p); }
      var t = '\u{1F95A} ' + (E.r.d ? '\u2713' : ktmFmt(left())); if (p.textContent !== t) p.textContent = t; p.title = waSay(E.r.d ? 'The egg is done' : 'The egg'); p.setAttribute('aria-label', p.title + (E.r.d ? '' : ': ' + ktmFmt(left()))); p.classList.toggle('ktm-pill-ready', !!E.r.d); return true;
    }
    function check() {
      load(); if (!E.r) { clearInterval(tick); tick = 0; pill(); return false; }
      if (!E.r.d && left() <= 0) { E.r.d = 1; save(); draw(); timerRingHere(BELL, waSay('\u23F0 Time is up') + ' \u2014 ' + waSay('\u{1F95A} The egg is ready: into cold water with it')); clearInterval(tick); tick = 0; }
      else if (!E.r.d) { var t = el('egT'); if (t && el('eggOverlay')) { t.textContent = ktmFmt(left()); var g = el('egIn'); if (g && Math.round(left() / 1000) % 2 === 0) g.innerHTML = inside(now()); } if (!tick) tick = setInterval(check, 1000); }
      pill(); return true;
    }
    function bell() { load(); if (!E.r || E.r.d) return false; bellSet(BELL, left(), waSay('\u23F0 Time is up'), waSay('\u{1F95A} The egg is ready: into cold water with it')); return true; }
    window.eggOpen = function (what) {
      what = what || {}; load(); styles(); if (typeof insightCount === 'function') insightCount('egg');
      if (what.b && !E.r) E.b = what.b;
      var ov = mealWindow('eggOverlay', 'fb-card', mealTop('eggOverlay', '\u{1F95A} The egg') + '<div class="eg-in" id="egBody"></div>', what.over ? 1250 : 0), vw = el('viewOverlay');
      if (!what.over && vw && vw.parentNode) vw.parentNode.insertBefore(ov, vw); else document.body.appendChild(ov);
      draw(); check(); return atTitle(ov);
    };
    window.eggTo = function (b, jump) { load(); E.b = Math.min(TOP, Math.max(LOW, +b || 7.5)); save(); if (jump && el('egAt')) el('egAt').value = E.b; return part(); };
    window.eggSize = function (g) { load(); E.g = g; save(); return again('eggSize(' + g + ')'); };
    window.eggCold = function (c) { load(); E.c = c ? 1 : 0; save(); return again('eggCold(' + E.c + ')'); };
    function again(call) { draw(); var b = document.querySelector('#egBody [onclick="' + call + '"]'); if (b) focusQuietly(b); return true; }
    window.eggGo = function () {
      load(); var t = secs(E.b, E.g, E.c) * 1000; E.r = { e: Date.now() + t, t: t, b: E.b, d: 0 }; save(); draw(); check(); bellCancel(BELL); bell(); bellOffer();
      var c = el('eggOverlay') && el('eggOverlay').querySelector('.ask-card'); if (c) c.scrollTop = 0; atTitle(el('eggOverlay')); if (typeof insightCount === 'function') insightCount('egg.start'); return true;
    };
    window.eggStop = function () {
      load(); var was = E.r; E.r = null; save(); bellCancel(BELL); draw(); check();
      if (was && !was.d) toastAction(waSay('The egg\u2019s timer is stopped.'), waSay('Undo'), function () { if (E.r || Date.now() >= was.e) return; E.r = was; save(); draw(); check(); bell(); });
      return true;
    };
    window.eggAgain = function () { load(); E.r = null; save(); bellCancel(BELL); draw(); check(); return true; };

    // ── the 🥚 beside a line of a recipe that boils eggs ── (the words as cowPlain leaves them: no accents, and й is и)
    var HARD = /hard.?boiled|hard.?cooked|ביצ(?:ה|ים) קש|קשות|hart ?gekocht|hart gekocht|huevos? duros?|oeufs? durs?|uov[ao] sod[eo]|kemeny|вкрутую|固ゆで|بيض مسلوق جيدا/, SOFT = /soft.?boiled|soft.?cooked|jammy|ביצ(?:ה|ים) רכ|רכות|weich ?gekocht|wachsweich|mollets?|pasados? por agua|a la coque|alla coque|barzott|lagy|всмятку|半熟|溏心|طري/;
    var BOIL = new RegExp(['(?:hard|soft|medium)[ -]?(?:boiled|cooked) eggs?\\b', '\\bboiled eggs?\\b', '\\bjammy eggs?\\b', '\\beggs?,? (?:hard|soft|medium)[ -]?(?:boiled|cooked)', '\\beggs?,? boiled\\b', '\\bboil(?:ing)? (?:the |your )?(?:\\d+ )?eggs?\\b(?! ?(?:noodle|wash|white|yolk))', 'eggs? for \\d+(?:[-–]\\d+)? min',
      'ביצ(?:ה|ים),? (?:קש|רכ|מבושל|שלוק)', 'ביצה? ?חומה|ביצים חומות|חמינדוס', '(?:לבשל|מבשלים|בשלו|שלקו|לשלוק|שולקים|הרתיחו|להרתיח|מרתיחים) (?:את )?ה?ביצ(?:ה|ים)',
      '(?:hart|weich|wachsweich) ?gekochte?[nrs]? (?:ei|eier)\\b', 'gekochte?[nrs]? (?:ei|eier)\\b', '\\beier (?:hart|weich|wachsweich|\\d+ min)', '\\beier kochen',
      'huevos? (?:duros?|cocidos?|mollets?|sancochados?|pasados? por agua)', '(?:cocer|cuece|cocemos|hervir|hierve|hervi|hervimos) (?:los |el )?huevos?\\b',
      'oeufs? (?:durs?|mollets?|cuits? dur|a la coque)', '(?:cuire|faites cuire|bouillir) les oeufs', 'uov[ao] (?:sod[eo]|barzott[eo]|bollit[eo]|lessat[eo]|alla coque)', '(?:lessa|lessate|lessare|bollire|rassoda|rassodate|rassodare) (?:le )?uova',
      'ovos? (?:bem )?cozidos?', '(?:coza|cozer|cozinhe|cozinhar|ferva|ferver) (?:os )?ovos\\b', '(?:fott|kemenyre fott|lagy|kemeny) ?tojas', 'tojasok?a?t? (?:kemenyre|fozz|megfoz|fozd)', 'kemenyre (?:fott|fozott)',
      '(?:варен|отварн|сварен)[а-я]* (?:вкрутую )?яи[цч]', 'яи[цч][а-я]*,? (?:сваренн[а-я]* |отварн[а-я]* )?(?:вкрутую|всмятку|варен|отварн|сварить|отварить)', '(?:сварить|сварите|отварить|отварите|варите) яи[цч]',
      '(?:ゆで|茹で|煮)(?:卵|たまご|玉子)', '(?:半熟|固ゆで)(?:卵|たまご|玉子)', '(?:卵|たまご)を(?:ゆで|茹で)', '(?:水煮|白煮|溏心|熟|煮)(?:鸡)?蛋', '鸡蛋煮', 'بيض(?:ه|ة|ات)? مسلوق', 'البيض المسلوق', '(?:سلق|اسلق|يسلق|نسلق|تسلق) البيض'].join('|'));
    function boils(t) { t = cowPlain(t); if (!/egg|ביצ|חמינדוס|\bei\b|eier|huevo|oeuf|uov|ovo|toja|kemeny|яи|卵|たまご|玉子|蛋|بيض/.test(t) || !BOIL.test(t)) return 0; return HARD.test(t) ? 11.5 : SOFT.test(t) ? 6.5 : 1; }
    var BTN2 = '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">' + q('M20 3C30 3 36 16 36 25C36 33 29 38 20 38C11 38 4 33 4 25C4 16 10 3 20 3Z', '#fff', 2) + o(20, 25, 8.5, '#fbab1c', 1.8) + '<path d="M15 24Q16 20 19.500 19.500" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
    function doors(modal) {
      css('eggCss', CSS5);
      [['.ingredients-list li .line-text'], ['ol.steps-list li .step-text']].forEach(function (w) {
        Array.prototype.forEach.call(modal.querySelectorAll(w[0]), function (t) {
          var li = t.parentNode, b = li.querySelector('.kt-egg') ? 0 : boils(t.textContent); if (!b) return;
          var d = document.createElement('button'); d.type = 'button'; d.className = 'kt-door kt-egg'; d.setAttribute('data-no-i18n', ''); d.setAttribute('aria-label', waSay('How long to boil the egg')); d.title = d.getAttribute('aria-label'); d.innerHTML = BTN2;
          d.onclick = function (e) { e.stopPropagation(); window.eggOpen({ over: true, b: b > 1 ? b : 0 }); }; t.insertAdjacentElement('afterend', d);
        });
      });
    }
    function phrases() { var out = [CARE]; STAGE.forEach(function (s) { out.push(s.n, s.s); }); return out.concat(['\u{1F95A} The egg', 'The egg', 'The egg, cut in half: {1}', 'It is cooking', 'From runny to hard', 'How big is the egg?', 'Where is it from?', 'The fridge', 'The counter', 'The egg is in the water: start', 'Let the water boil first, and lower the egg in on a spoon.', 'High in the mountains water boils at a lower temperature, and the egg needs a little longer.', 'The egg is done', 'Into cold water with it, so that it stops cooking. For a warm egg, half a minute is enough.', 'Another egg', 'On its way to: {1}', 'You can close this window: the time goes on, and it rings.', '\u{1F95A} The egg is ready: into cold water with it', 'The egg\u2019s timer is stopped.', 'How long to boil the egg']); }
    return { css: CSS5, STAGE: STAGE, secs: secs, stage: stage, boils: boils, doors: doors, phrases: phrases, inside: inside, bell: bell, check: check, state: load, forget: function () { E = null; } };
  })();
  window.eggTest = EGG; window.eggBell = EGG.bell;

  // ═══ 🐟 THE FISHMONGER'S STALL (v41.82) ═══
  // Tony, 1 Jan 2027, of six ideas: "I like 3 and 5". The cow's sister: 24 fish on ice, in three crates by their flesh. One of them: its names in nine
  // countries, its bones, how to cook it, which fish can take its place, the kitchen's own recipes with it. And "Is it fresh?": where to look. No AI.
  // WHERE THE FACTS COME FROM (1 Jan 2027): fresh or not, the fridge, 63 °C, freezing before eating it raw: FDA, "Selecting and Serving Fresh and Frozen
  // Seafood Safely". The fish that spoil quickly: FDA, "Scombrotoxin poisoning". Ten minutes for an inch: Clemson Cooperative Extension. What can stand in:
  // lean for lean and fat for fat (Food Network's buying guide, North Carolina Sea Grant, MSC). Names: the EU's register of fish names, FAO, the lists of
  // Brazil's ministry, Hebrew guides; a country whose name for a fish was not sure has none here. No two countries mean quite the same fish: it says so.
  var FISH = (function () {
    var CRATE = [['w', 'Mild and white', '#a8cbd8'], ['m', 'Firm and meaty', '#f7d17c'], ['o', 'Rich and oily', '#f39a83']];
    var FHOW = { p: ['\u{1F373}', 'In a pan'], o: ['\u2668\uFE0F', 'In the oven'], g: ['\u{1F525}', 'On the grill'], b: ['\u{1F372}', 'In a sauce or a soup'], k: ['\u{1F4A8}', 'Smoking'], c: ['\u{1F9C2}', 'Salted or pickled'], m: ['\u{1F95F}', 'As fish balls'] };
    var BONE = {
      pin: [2, 'A row of thin bones in the front part of the fillet. Feel for them with a finger and pull them out with tweezers.'],
      flat: [1, 'The bones lie in the middle, like a comb: the whole fillet lifts off them.'],
      few: [1, 'A steak or a fillet has hardly any.'],
      soft: [2, 'Small, fine bones. Once it is cooked, most of them are not felt.'],
      small: [3, 'They are small and thin. For children, take fillets and go over them with a finger.'],
      fork: [3, 'The most bones of all: thin, forked ones right through the flesh. Ask for it with close cuts along the fillet, or minced.']
    }, BONES = ['', 'Few bones', 'Some bones', 'Many bones'];
    var COLD = 'Keep it cold all the way from the shop to the pan. This fish turns bad faster than others, and cooking does not put that right.';
    // n: Israel, United States, Britain, Argentina, Spain, Brazil, France, Germany, Italy (as the cow's)
    var F = {
      bream: { k: 'Sea bream', f: 'w', b: 'pin', how: 'ogp', alt: 'bass snapper barramundi', s: 'Juicy and mild. Bake it or grill it whole, with lemon and herbs in its belly.', n: ['דניס', 'sea bream, dorade', 'gilt-head bream', '', 'dorada', '', 'daurade royale, dorade', 'Dorade, Goldbrasse', 'orata'] },
      bass: { k: 'Sea bass', f: 'w', b: 'pin', how: 'opg', alt: 'bream barramundi snapper', s: 'Delicate, and hard to spoil. Whole in the oven or in a salt crust; the fillets in a pan, skin side down.', n: ['לברק, סי בס', 'branzino', 'sea bass', '', 'lubina', 'robalo-europeu', 'bar, loup de mer', 'Wolfsbarsch', 'branzino, spigola'] },
      tilapia: { k: 'Tilapia', f: 'w', b: 'pin', how: 'pbo', alt: 'nileperch hake bream', s: 'Mild: a fish for somebody who does not like the taste of fish. In a pan, or in a spicy red sauce.', n: ['אמנון, מושט, סנט פיטר', 'tilapia', 'tilapia', 'tilapia', 'tilapia', 'tilápia', 'tilapia', 'Tilapia, Buntbarsch', 'tilapia'] },
      sole: { k: 'Sole', f: 'w', b: 'flat', how: 'p', alt: 'halibut tilapia', s: 'Thin and very delicate. Flour, butter in the pan, and only a few minutes.', n: ['סול, דג משה רבנו', 'sole, Dover sole', 'Dover sole', 'lenguado', 'lenguado', 'linguado', 'sole', 'Seezunge', 'sogliola'] },
      redmullet: { k: 'Red mullet', f: 'w', b: 'small', how: 'pg', alt: 'bream snapper', s: 'Small and sweet. Fry it whole, until it is crisp.', n: ['ברבוניה, מולית', 'red mullet, rouget', 'red mullet', 'trilla', 'salmonete', 'trilha', 'rouget-barbet', 'Rotbarbe', 'triglia'] },
      hake: { k: 'Hake', f: 'w', b: 'pin', how: 'bpm', alt: 'cod tilapia nileperch', s: 'Soft, and it falls into large flakes, so be gentle with it. In a sauce, in a batter, or as fish balls.', n: ['הייק, מרלוזה, בקלה', 'hake, whiting', 'hake', 'merluza', 'merluza', 'merluza', 'merlu, colin', 'Seehecht', 'nasello, merluzzo'] },
      cod: { k: 'Cod', f: 'w', b: 'pin', how: 'opbc', alt: 'hake nileperch halibut', s: 'Large, firm flakes. In the oven, in a batter for fish and chips, or in a stew. Dried and salted, it is bacalao.', n: ['קוד, בקלה', 'cod', 'cod', 'bacalao', 'bacalao', 'bacalhau', 'cabillaud; morue', 'Kabeljau, Dorsch', 'merluzzo; baccal\u00e0'] },
      nileperch: { k: 'Nile perch', f: 'w', b: 'pin', how: 'obpm', alt: 'barramundi cod tilapia', s: 'Thick fillets that stay juicy. In the oven, in a sauce, or in cubes for a stew.', n: ['נסיכת הנילוס', 'Nile perch', 'Nile perch', '', 'perca del Nilo', 'perca-do-nilo', 'perche du Nil', 'Viktoriabarsch, Nilbarsch', 'persico africano'] },
      tuna: { k: 'Tuna', f: 'm', b: 'few', how: 'gp', alt: 'bonito amberjack', cold: 1, s: 'Treat it like a steak: a very hot pan, a minute or two on each side. Cooked right through, it turns dry.', n: ['טונה', 'tuna, ahi', 'tuna', 'at\u00fan', 'at\u00fan', 'atum', 'thon', 'Thunfisch', 'tonno'] },
      grouper: { k: 'Grouper', f: 'm', b: 'pin', how: 'gbo', alt: 'snapper bass meagre', s: 'Firm and sweet, and it does not fall apart. For the grill, for soup and for a spicy sauce.', n: ['לוקוס, דקר', 'grouper', 'grouper', 'mero', 'mero, cherne', 'garoupa', 'm\u00e9rou', 'Zackenbarsch', 'cernia'] },
      barramundi: { k: 'Barramundi', f: 'm', b: 'pin', how: 'pob', alt: 'nileperch bass snapper', s: 'Thick and juicy, with a skin that turns crisp. In a pan, skin side down, or whole with ginger and spring onion.', n: ['ברמונדי', 'barramundi', 'barramundi, Asian sea bass', '', 'barramundi', 'barramundi', 'barramundi', 'Barramundi', 'barramundi'] },
      meagre: { k: 'Meagre', f: 'm', b: 'pin', how: 'gob', alt: 'grouper bass barramundi', s: 'A large fish with firm, mild flesh. Steaks for the grill, and thick fillets for the oven.', n: ['מוסר, מוסר ים', 'meagre, corvina', 'meagre, stone bass', 'corvina', 'corvina', 'corvina', 'maigre', 'Adlerfisch', 'ombrina boccadoro'] },
      amberjack: { k: 'Amberjack', f: 'm', b: 'few', how: 'gpo', alt: 'tuna meagre', cold: 1, s: 'Dense, and a little rich. Steaks for the grill; do not leave them there too long.', n: ['אינטיאס', 'amberjack', 'amberjack', 'pez lim\u00f3n', 'pez de lim\u00f3n', 'olho-de-boi', 's\u00e9riole', 'Bernsteinmakrele', 'ricciola'] },
      halibut: { k: 'Halibut', f: 'm', b: 'flat', how: 'opb', alt: 'cod sole grouper', s: 'Thick, firm and lean. In the oven or in a pan, with butter or oil: without them it turns dry.', n: ['הליבוט', 'halibut', 'halibut', '', 'flet\u00e1n, halibut', '', 'fl\u00e9tan', 'Heilbutt', 'halibut, ippoglosso'] },
      snapper: { k: 'Red snapper', f: 'm', b: 'pin', how: 'gop', alt: 'bream grouper bass', s: 'Firm and a little sweet. Whole, on the grill or in the oven; the fillets, in tacos.', n: ['', 'red snapper', 'snapper', 'pargo', 'pargo', 'vermelho, pargo', 'vivaneau', 'Schnapper, Snapper', ''] },
      carp: { k: 'Carp', f: 'm', b: 'fork', how: 'bpom', alt: 'nileperch mullet', s: 'The fish of gefilte fish. Good slowly cooked, in jelly, and sliced and fried.', n: ['קרפיון', 'carp', 'carp', 'carpa', 'carpa', 'carpa', 'carpe', 'Karpfen', 'carpa'] },
      salmon: { k: 'Salmon', f: 'o', b: 'pin', how: 'opgkc', alt: 'trout', s: 'Rich, and easy to cook. In the oven, in a pan on its skin, on the grill, smoked or cured.', n: ['סלמון', 'salmon', 'salmon', 'salm\u00f3n', 'salm\u00f3n', 'salm\u00e3o', 'saumon', 'Lachs', 'salmone'] },
      trout: { k: 'Trout', f: 'o', b: 'soft', how: 'pogk', alt: 'salmon', s: 'The smaller cousin of the salmon. Whole, in a pan with butter and almonds, or smoked.', n: ['פורל, טרוטה', 'trout', 'trout', 'trucha', 'trucha', 'truta', 'truite', 'Forelle', 'trota'] },
      mackerel: { k: 'Mackerel', f: 'o', b: 'pin', how: 'gkpc', alt: 'sardine bonito mullet', cold: 1, s: 'Rich, with a strong taste. On the grill, and something sour beside it.', n: ['מקרל', 'mackerel', 'mackerel', 'caballa', 'caballa', 'cavalinha', 'maquereau', 'Makrele', 'sgombro'] },
      sardine: { k: 'Sardine', f: 'o', b: 'soft', how: 'gpc', alt: 'herring mackerel anchovy', cold: 1, s: 'On hot coals, with salt and lemon. Eat them on the day you buy them.', n: ['סרדין', 'sardine', 'sardine, pilchard', 'sardina', 'sardina', 'sardinha', 'sardine', 'Sardine', 'sardina'] },
      herring: { k: 'Herring', f: 'o', b: 'small', how: 'ckp', alt: 'sardine mackerel', cold: 1, s: 'Mostly salted, pickled or smoked. When it is fresh, fry it in flour or in oats.', n: ['הרינג, מליח', 'herring', 'herring, kipper', 'arenque', 'arenque', 'arenque', 'hareng', 'Hering, Matjes', 'aringa'] },
      anchovy: { k: 'Anchovy', f: 'o', b: 'soft', how: 'cp', alt: 'sardine herring', cold: 1, s: 'Fresh, dipped in flour and fried. Salted, from the jar, they melt in the pan and make a sauce deeper.', n: ['אנשובי, עפיין', 'anchovy', 'anchovy', 'anchoa', 'boquer\u00f3n, anchoa', 'aliche', 'anchois', 'Sardelle, Anchovis', 'acciuga, alice'] },
      mullet: { k: 'Grey mullet', f: 'o', b: 'pin', how: 'gopm', alt: 'mackerel bass', s: 'A full taste, and it is happy on the coals. Bake it or grill it whole. Its roe, salted and dried, is bottarga.', n: ['בורי, קיפון', 'striped mullet', 'grey mullet', 'lisa', 'm\u00fajol, lisa', 'tainha', 'mulet, muge', 'Meer\u00e4sche', 'cefalo, muggine'] },
      bonito: { k: 'Bonito', f: 'o', b: 'pin', how: 'gcp', alt: 'tuna mackerel', cold: 1, s: 'Between a tuna and a mackerel. On the grill, or salted and kept in oil, as lakerda.', n: ['פלמידה', 'bonito', 'bonito', 'bonito', 'bonito', 'bonito, serra', 'bonite, p\u00e9lamide', 'Pelamide, Bonito', 'palamita'] }
    };
    // The words that say it in a recipe, as cowPlain leaves them; ? before a word: only where the line speaks of fish (bar, sole, mero, קוד)
    var WORDS = {
      bream: 'sea bream,gilthead bream,gilt-head bream,bream,?dorade,dorade royale,daurade,daurade royale,?dorada,pez dorada,?dourada,dorade vom grill,doraden,doradenfilet,goldbrasse,goldbrassen,orata,orate,aranydurbincs,דניס,دنيس,дорадо,дорада,дорады,鯛,真鯛,金头鲷,鲷鱼',
      bass: 'sea bass,seabass,branzino,branzini,bronzino,lubina,?robalo,?bar,loup de mer,bar de ligne,wolfsbarsch,wolfsbarschfilet,spigola,tengeri suger,farkassuger,לברק,סי בס,סיבס,قاروص,القاروص,сибас,сибаса,スズキの切り身,海鲈鱼,鲈鱼',
      tilapia: 'tilapia,tilapiafilet,tilapiafile,buntbarsch,אמנון,מושט,סנט פיטר,بلطي,البلطي,тилапия,тилапии,тиляпия,тиляпии,ティラピア,罗非鱼',
      sole: 'dover sole,lemon sole,?sole,lenguado,linguado,sogliola,sogliole,seezunge,seezungenfilet,nyelvhal,nyelvhalfile,דג משה רבנו,משה רבנו,?סול,سمك موسى,морскои язык,舌平目,ヒラメ,龙利鱼',
      redmullet: 'red mullet,rouget-barbet,?rouget,rougets,salmonete,salmonetes de roca,?trilla,?trilha,triglia,triglie,rotbarbe,rotbarben,vorosmarna,voros marna,ברבוניה,ברבוניות,سلطان ابراهيم,барабулька,барабульки,барабульку,ヒメジ,红鲻鱼',
      hake: 'hake,merluza,merlu,colin d\'alaska,merluzzo,nasello,seehecht,seehechtfilet,hekk,hekkfile,הייק,מרלוזה,بقلة,نازلي,хек,хека,メルルーサ,无须鳕',
      cod: 'cod,codfish,bacalao,bacalhau,cabillaud,morue,baccala,kabeljau,kabeljaufilet,dorsch,dorschfilet,skrei,tokehal,tokehalfile,?קוד,בקלה,القد,سمك قد,سمك القد,بكالاه,треска,трески,треску,鱈,真だら,生だら,タラの切り身,鳕鱼',
      nileperch: 'nile perch,lake victoria perch,perca del nilo,perca-do-nilo,perca do nilo,perche du nil,persico africano,pesce persico,viktoriabarsch,victoriabarsch,nilbarsch,nilusi suger,נסיכת הנילוס,פילה נסיכה,נסיכת נילוס,قشر بياض,فرخ النيل,нильскии окунь,нильского окуня,尼罗河鲈鱼',
      tuna: 'tuna,ahi,ahi tuna,atun,atum,thon,thon rouge,thunfisch,thunfischsteak,thunfischfilet,tonno,tonhal,tonhalsteak,טונה,تونة,تونا,тунец,тунца,マグロ,まぐろ,鮪,金枪鱼,吞拿鱼',
      grouper: 'grouper,?mero,?cherne,garoupa,merou,zackenbarsch,cernia,לוקוס,?דקר,هامور,الهامور,групер,группера,石斑鱼',
      barramundi: 'barramundi,asian sea bass,ברמונדי,باراموندي,баррамунди,バラマンディ,尖吻鲈,盲曹',
      meagre: 'meagre,stone bass,?corvina,?maigre,adlerfisch,ombrina,מוסר ים,?מוסר,горбыль,горбыля,ニベ',
      amberjack: 'amberjack,hamachi,kampachi,yellowtail,pez limon,pez de limon,serviola,olho-de-boi,seriole,bernsteinmakrele,gelbschwanzmakrele,ricciola,אינטיאס,лакедра,лакедры,カンパチ,ハマチ,ブリの切り身,章雄鱼',
      halibut: 'halibut,fletan,fletan blanc,heilbutt,heilbuttfilet,ippoglosso,alabote,oriasi laposhal,laposhal,הליבוט,هلبوت,палтус,палтуса,オヒョウ,比目鱼,大比目鱼',
      snapper: 'red snapper,snapper,pargo rojo,?pargo,huachinango,vivaneau,schnapper,rotbarsch-snapper,סנפר,סנאפר,سمك النهاش,луциан,красныи снеппер,フエダイ,红鲷鱼',
      carp: 'carp,carpa,carpas,carpe,karpfen,karpfenfilet,ponty,pontyfile,pontyszelet,קרפיון,קרפיונים,شبوط,الشبوط,карп,карпа,鲤鱼,鯉',
      salmon: 'salmon,salmao,saumon,lachs,lachsfilet,lachssteak,raucherlachs,salmone,lazac,lazacfile,lazacszelet,סלמון,سلمون,السلمون,лосось,лосося,семга,семги,семгу,サーモン,鮭,サケの切り身,三文鱼,鲑鱼',
      trout: 'trout,trucha,truta,truite,forelle,forellen,forellenfilet,trota,trote,pisztrang,pisztrangfile,פורל,טרוטה,טרוטות,طراوت,تراوت,السلمون المرقط,форель,форели,ニジマス,トラウト,虹鳟,鳟鱼',
      mackerel: 'mackerel,caballa,cavalinha,cavala,maquereau,maquereaux,makrele,makrelen,makrelenfilet,sgombro,sgombri,makrela,makrelafile,מקרל,ماكريل,الماكريل,скумбрия,скумбрии,скумбрию,サバ,さばの切り身,鯖,鲭鱼',
      sardine: 'sardine,sardina,sardinas,sardinha,sardinhas,sarde,sardinen,szardinia,סרדין,סרדינים,سردين,السردين,сардина,сардины,сардин,イワシ,いわし,鰯,沙丁鱼',
      herring: 'herring,kipper,kippers,arenque,hareng,hering,heringe,heringsfilet,matjes,matjesfilet,aringa,aringhe,הרינג,מליח,رنجة,الرنجة,сельдь,сельди,селедка,селедки,селедку,ニシン,にしん,鲱鱼',
      anchovy: 'anchovy,anchovies,anchovetta,?anchoa,anchoas,boqueron,boquerones,aliche,anchois,sardelle,sardellen,sardellenfilet,anchovis,acciuga,acciughe,alici,szardella,ajoka,אנשובי,עפיין,انشوجة,الانشوجة,انشوفة,الانشوفة,анчоус,анчоусы,анчоусов,アンチョビ,凤尾鱼,鳀鱼',
      mullet: 'grey mullet,gray mullet,striped mullet,mujol,?lisa,tainha,mulet,meerasche,cefalo,muggine,בורי,קיפון,بوري,البوري,кефаль,кефали,ボラ,鲻鱼',
      bonito: 'bonito,bonite,pelamide,palamita,lakerda,פלמידה,לקרדה,بلاميدا,пеламида,пеламиды,カツオのたたき,鲣鱼'
    };
    // …but not out of a can, a flake, a sauce or its roe: there is no fish to choose there
    var NOT = /\b(?:can|cans|tin|tins|canned|tinned|dose|dosen|lata|latas|boite|boites|scatoletta|scatolette|scatola|konzerv|enlatad[oa]s?|en conserva|en boite|in scatola|sott'olio|stock|broth|sauce|flakes|roe|caviar|paste)\b|konzerv|aus der dose|שימורי|משומר|קופס|רוטב דגים|ציר|ביצי |משחת|консерв|банк|икра|икры|معلب|علبة|بيض|缶|罐|かつお節|鰹節|削り|柴鱼|鱼子|いくら|たらこ/;
    var FISHY = /fish|fillet|filet|fisch|pescado|\bpez\b|peixe|poisson|pesce|\bhal\b|halfile|szelet|steak|lomo|lombo|\bpave|darne|entier|enter[oa]|inteir|whole|דג|פילה|פילט|סטייק|рыб|филе|стеик|سمك|فيليه|切り身|鱼|魚/;
    var names = null, S2 = { id: '', over: false, recs: [], only: null, how: '', low: 0 }, ofR = new WeakMap();
    function fishIn(t, amount) {   // the first of the longest names written in this line ("1 can" may stand in its amount)
      if (!names) { names = []; Object.keys(WORDS).forEach(function (id) { WORDS[id].split(',').forEach(function (w) { var weak = w.charAt(0) === '?'; names.push([cowPlain(weak ? w.slice(1) : w), id, weak]); }); }); names.sort(function (a, b) { return b[0].length - a[0].length; }); }
      t = cowPlain(t); if (t.length < 2 || NOT.test(t) || (amount && NOT.test(cowPlain(amount)))) return '';
      for (var i = 0; i < names.length; i++) {
        var w = names[i][0], a = t.indexOf(w); if (a < 0 || (names[i][2] && !FISHY.test(t))) continue;
        var before = (t.slice(0, a).match(/[\p{L}\p{N}]*$/u) || [''])[0], rest = t.slice(a + w.length), cjk = /[\u3040-\u30ff\u3400-\u9fff]/.test(w), after = (/^[a-z]/.test(w) ? /^(?!(?:s|es|n|en|i)(?![\p{L}\p{N}]))[\p{L}\p{N}]/u : /^(?!ים(?![\p{L}\p{N}]))[\p{L}\p{N}]/u).test(rest);
        if (cjk || (!after && (!before || (/^[\u05d0-\u05ea]/.test(w) && /^[והבלמכש]{1,3}$/.test(before)) || (/^[\u0621-\u064a]/.test(w) && /^[وبل]?(ال)?$/.test(before))))) return names[i][1];
      }
      return '';
    }
    function fishOf(r) { var l = ofR.get(r); if (!l) ofR.set(r, l = [fishIn(String(r.name || ''))].concat(allIngredients(r).map(function (i) { return fishIn(noBold(i.n || ''), String(i.a || '')); })).filter(Boolean)); return l; }
    function name(id) { var k = 'Fish: ' + F[id].k, t = waSay(k); return t === k ? F[id].k : t; }
    function nameOf(id, land) { return F[id].n[LANDS.indexOf(land)] || ''; }
    function find(q) {   // a piece of any of its names: the ones that begin with it first
      var t = cowPlain(q).trim(), out = []; if (!t) return null;
      Object.keys(F).forEach(function (id) {
        var best = null, look = function (n, land) { var p = cowPlain(n), at = p.indexOf(t); if (at < 0) return; var r = p === t ? 0 : at === 0 ? 1 : /[^\p{L}\p{N}]/u.test(p.charAt(at - 1)) ? 2 : t.length > 2 ? 3 : 9; if (r < 9 && (!best || r < best.r)) best = { id: id, r: r, by: land && p !== cowPlain(name(id)) ? n + ' \u00b7 ' + waSay(LAND[land]) : '' }; };
        look(name(id), ''); look(F[id].k, ''); lands().forEach(function (l) { nameOf(id, l).split(/[,;] /).forEach(function (n) { if (n) look(n, l); }); });
        if (!best) WORDS[id].split(',').forEach(function (w) { look(w.replace('?', ''), ''); });
        if (best) out.push(best);
      });
      return out.sort(function (a, b) { return a.r - b.r; });
    }

    // ── the fish themselves ── swimming to the left; 0 0 140 76; its middle line at 38. What each is drawn with:
    // d depth, c back, l belly, t tail (f forked, m crescent, s square, r round), fins: a list of [from, to, height] on the back; x: its own marks
    var LOOK = {
      bream: { d: 24, c: '#8494a3', l: '#eef2f4', t: 'f', fin: [[46, 92, 7]], x: 'gold spot scale' }, bass: { d: 16, c: '#77889a', l: '#f2f5f6', t: 'f', fin: [[48, 66, 9], [72, 92, 6]], x: 'line scale' },
      tilapia: { d: 24, c: '#a08f93', l: '#eadfdc', t: 's', fin: [[42, 100, 8]], x: 'bars scale' }, sole: { flat: 1, c: '#a3825b', f: '#8a6b48', x: 'blot' },
      redmullet: { d: 15, c: '#e0654f', l: '#fbd3c2', t: 'f', fin: [[46, 62, 8], [74, 90, 6]], x: 'stripe barbel scale' }, hake: { d: 13, c: '#8d8e90', l: '#eff1f2', t: 's', fin: [[42, 54, 8], [60, 104, 5]], x: 'mouth' },
      cod: { d: 18, c: '#93825a', l: '#f1ebd9', t: 's', fin: [[40, 56, 9], [60, 80, 7], [84, 102, 6]], x: 'dots pale chin' }, nileperch: { d: 20, c: '#7f97a1', l: '#eef3f4', t: 'r', hump: 1, fin: [[50, 70, 11], [74, 94, 8]], x: 'scale eyey' },
      tuna: { d: 19, c: '#2f4f76', l: '#e6edf2', t: 'm', fin: [[46, 66, 9], [70, 76, 13]], x: 'finlet sickle' }, grouper: { d: 21, c: '#8e6547', l: '#d9b896', t: 'r', fin: [[44, 98, 8]], x: 'patch mouth' },
      barramundi: { d: 20, c: '#a08a52', l: '#f3ecd2', t: 'r', hump: 1, fin: [[50, 70, 10], [74, 94, 8]], x: 'scale' }, meagre: { d: 17, c: '#8c8f93', l: '#eeebe4', t: 's', fin: [[44, 58, 9], [60, 100, 6]], x: 'goldmouth line' },
      amberjack: { d: 17, c: '#6f8fa3', l: '#eef2f0', t: 'm', fin: [[46, 56, 4], [60, 100, 7]], x: 'amber' }, halibut: { flat: 2, c: '#7c7a55', f: '#66643f', x: 'blot' },
      snapper: { d: 22, c: '#d3432f', l: '#f8cdbd', t: 'f', fin: [[42, 98, 8]], x: 'scale redeye' }, carp: { d: 22, c: '#a47f2e', l: '#f0d797', t: 'f', fin: [[50, 92, 8]], x: 'bigscale barbel' },
      salmon: { d: 18, c: '#5f7d8c', l: '#f3f1ee', t: 'f', fin: [[56, 74, 8], [92, 97, 4]], x: 'dots pinkbelly' }, trout: { d: 17, c: '#7d8a4b', l: '#f4ecd6', t: 's', fin: [[56, 74, 8], [92, 97, 4]], x: 'dots pinkband' },
      mackerel: { d: 14, c: '#2f8177', l: '#eef3f1', t: 'f', fin: [[46, 60, 8], [74, 86, 5]], x: 'waves finlet' }, sardine: { d: 12, c: '#3f7f93', l: '#eef2f3', t: 'f', fin: [[56, 70, 7]], x: 'row', k: .8 },
      herring: { d: 15, c: '#4a6b93', l: '#eff3f5', t: 'f', fin: [[58, 72, 8]], x: 'scale', k: .92 }, anchovy: { d: 9, c: '#5b8272', l: '#f3f3ec', t: 'f', fin: [[56, 68, 6]], x: 'silver snout', k: .8 },
      mullet: { d: 16, c: '#7d868a', l: '#eef0ec', t: 'f', fin: [[50, 60, 9], [78, 90, 7]], x: 'lines' }, bonito: { d: 17, c: '#3c5d80', l: '#e9eff2', t: 'm', fin: [[44, 70, 8], [74, 80, 8]], x: 'slant finlet' }
    };
    function one(id) {
      var L = LOOK[id], X = ' ' + L.x + ' ', has = function (w) { return X.indexOf(' ' + w + ' ') >= 0; }, s = '', d = L.d, w = 1.9, M = 38, cid = 'fc' + id + (one.n = (one.n || 0) + 1);
      if (L.flat) {
        var big = L.flat === 2, O = big ? 'M10 40Q24 30 40 22Q66 6 94 26Q106 35 112 37L128 27Q132 39 127 51L112 42Q104 52 92 57Q64 70 40 54Q24 47 10 40Z' : 'M8 39Q12 23 38 18Q78 12 108 32L122 27Q126 38 122 50L108 44Q80 64 40 60Q12 56 8 39Z', I = big ? 'M18 40Q30 33 44 26Q66 15 90 30Q100 36 108 39Q98 48 88 52Q64 61 44 50Q30 45 18 40Z' : 'M14 39Q18 28 40 24Q76 20 104 37Q78 56 42 54Q18 51 14 39Z';
        s = q(O, L.f, w) + q(I, L.c, 1.4) + '<path d="M' + (big ? '30 40Q62 30 108 39' : '30 39Q66 34 104 38') + '" fill="none" stroke="' + INK + '" stroke-width="1.1" opacity=".5"/>';
        [[52, 30], [66, 46], [78, 33], [90, 42], [58, 50], [72, 26]].forEach(function (p, i) { s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + (3 + i % 3) + '" ry="' + (2 + i % 2) + '" fill="#000" opacity=".16"/>'; });
        return s + o(27, 31, 3.6, '#fff', 1.5) + o(26.6, 31.6, 1.7, INK, 0) + o(30, 42, 3.6, '#fff', 1.5) + o(29.6, 42.6, 1.7, INK, 0) + q('M12 42Q16 46 20 44', '', 1.6) + '<path d="M40 27Q34 38 40 51" fill="none" stroke="' + INK + '" stroke-width="1.3" opacity=".6"/>';
      }
      // the body: a leaf with its nose at 7 and its tail-stalk at 112; a hump makes the forehead hollow
      var up = L.hump ? 'M7 ' + (M + 1) + 'C20 ' + (M - 5) + ' 27 ' + (M - 7) + ' 36 ' + (M - d * .78).toFixed(1) + 'C52 ' + (M - d * 1.16).toFixed(1) + ' 86 ' + (M - d * .8).toFixed(1) + ' 112 ' + (M - 4) : 'M7 ' + (M + 1) + 'C15 ' + (M - d * .62).toFixed(1) + ' 34 ' + (M - d * 1.02).toFixed(1) + ' 54 ' + (M - d) + 'C78 ' + (M - d * .96).toFixed(1) + ' 94 ' + (M - 6) + ' 112 ' + (M - 4);
      var body = up + 'L112 ' + (M + 4) + 'C94 ' + (M + 6) + ' 80 ' + (M + d * .86).toFixed(1) + ' 56 ' + (M + d * .9).toFixed(1) + 'C34 ' + (M + d * .92).toFixed(1) + ' 15 ' + (M + d * .55).toFixed(1) + ' 7 ' + (M + 1) + 'Z', top = function (x) { var k = (x - 7) / 105; return M - Math.max(4, d * Math.sin(Math.PI * Math.pow(k, .78)) * .99); };
      var fin = has('redeye') || id === 'redmullet' ? '#c8432f' : has('bigscale') ? '#8a6522' : mix(L.c, '#ffffff', .12), T = { f: 'M110 34Q120 24 134 16Q127 38 134 60Q120 52 110 42Q108 38 110 34Z', m: 'M110 35Q122 24 132 8Q125 38 132 68Q122 52 110 41Z', s: 'M110 34L128 23Q125 38 128 53L110 42Z', r: 'M110 34Q122 20 130 28Q135 38 130 48Q122 56 110 42Z' }[L.t];
      s += q(T, fin, w) + '<path d="M114 36L126 29M115 38.500H127M114 41L126 48" fill="none" stroke="' + INK + '" stroke-width="1" opacity=".45"/>';
      L.fin.forEach(function (f) { var a = top(f[0]) + 3, z = top(f[1]) + 3; s += q('M' + f[0] + ' ' + a.toFixed(1) + 'Q' + (f[0] + 3) + ' ' + (a - f[2] - 3).toFixed(1) + ' ' + (f[0] + (f[1] - f[0]) * .35).toFixed(1) + ' ' + (a - f[2]).toFixed(1) + 'Q' + (f[1] - 2) + ' ' + (z - f[2] * .55).toFixed(1) + ' ' + f[1] + ' ' + z.toFixed(1) + 'Z', fin, 1.6); });
      s += q('M52 ' + (M + d * .78).toFixed(1) + 'Q58 ' + (M + d + 9).toFixed(1) + ' 68 ' + (M + d + 5).toFixed(1) + 'Q66 ' + (M + d * .8).toFixed(1) + ' 64 ' + (M + d * .76).toFixed(1) + 'Z', fin, 1.6) + q('M84 ' + (M + d * .6).toFixed(1) + 'Q86 ' + (M + d * .7 + 9).toFixed(1) + ' 94 ' + (M + d * .6 + 5).toFixed(1) + 'L98 ' + (M + d * .32 + 2).toFixed(1) + 'Z', fin, 1.6);
      if (has('sickle')) s += q('M80 ' + (M + d * .6).toFixed(1) + 'Q82 ' + (M + d + 8) + ' 92 ' + (M + d + 12) + 'Q88 ' + (M + d) + ' 90 ' + (M + d * .5).toFixed(1) + 'Z', '#e5b52d', 1.5);
      if (has('finlet')) for (var i = 0; i < 4; i++) s += '<path d="M' + (86 + i * 6) + ' ' + (top(86 + i * 6) + 1).toFixed(1) + 'l5 -4l0 5ZM' + (92 + i * 5) + ' ' + (2 * M - top(92 + i * 5) - 1).toFixed(1) + 'l4 4l1 -5Z" fill="' + (id === 'tuna' ? '#e5b52d' : fin) + '" stroke="' + INK + '" stroke-width="1" stroke-linejoin="round"/>';
      s += '<defs><clipPath id="' + cid + '"><path d="' + body + '"/></clipPath><linearGradient id="' + cid + 'g" gradientUnits="userSpaceOnUse" x1="0" y1="' + (M - d) + '" x2="0" y2="' + (M + d) + '"><stop offset=".08" stop-color="' + L.c + '"/><stop offset=".42" stop-color="' + mix(L.c, L.l, .5) + '"/><stop offset=".66" stop-color="' + L.l + '"/></linearGradient></defs>' + q(body, 'url(#' + cid + 'g)', 0) + '<g clip-path="url(#' + cid + ')">';
      var line = function (p, c, k, a) { return '<path d="' + p + '" fill="none" stroke="' + c + '" stroke-width="' + k + '" stroke-linecap="round" opacity="' + (a || 1) + '"/>'; }, y, x, g;
      if (has('pinkbelly')) s += line('M36 ' + (M + 6) + 'H112', '#f2a58e', 7, .45); if (has('pinkband')) s += line('M34 ' + (M + 1) + 'Q70 ' + (M - 1) + ' 112 ' + M, '#e9899a', 7, .7); if (has('amber')) s += line('M14 ' + (M - 3) + 'Q40 ' + (M - 9) + ' 112 ' + (M - 1), '#e3a32c', 4.5, .95); if (has('stripe')) s += line('M30 ' + (M - 2) + 'Q70 ' + (M - 4) + ' 112 ' + M, '#f4c542', 3.2, .95); if (has('silver')) s += line('M26 ' + (M + 1) + 'H112', '#c9d6da', 5); if (has('pale')) s += line('M34 ' + (M - 8) + 'Q56 ' + (M - 10) + ' 72 ' + (M - 1) + 'H112', '#f7f2e2', 2.2); if (has('line')) s += line('M32 ' + (M - 5) + 'Q70 ' + (M - 7) + ' 112 ' + M, INK, 1.2, .6);
      if (has('lines')) for (y = -10; y <= 6; y += 4) s += line('M34 ' + (M + y) + 'Q74 ' + (M + y - 1) + ' 112 ' + (M + y * .3), '#4f5b61', 1.3, .6);
      if (has('slant')) for (y = 0; y < 6; y++) s += line('M' + (40 + y * 6) + ' ' + (M + 1 - y * .4) + 'L' + (74 + y * 7) + ' ' + (M - 16 + y * .6), '#22384f', 1.8, .8);
      if (has('waves')) for (x = 34; x < 108; x += 6) s += line('M' + x + ' ' + (M - 16) + 'q4 5 0 9t1 7', '#12443f', 2.2, .9);
      if (has('bars')) for (x = 42; x < 104; x += 11) s += line('M' + x + ' ' + (M - 24) + 'Q' + (x - 3) + ' ' + M + ' ' + x + ' ' + (M + 14), '#6b5a60', 3.6, .38);
      if (has('scale') || has('bigscale')) { g = has('bigscale') ? 9 : 6.5; for (x = 38; x < 108; x += g) for (y = -d; y < d * .5; y += g) s += '<path d="M' + x.toFixed(1) + ' ' + (M + y).toFixed(1) + 'q' + (g * .6).toFixed(1) + ' ' + (g / 2).toFixed(1) + ' 0 ' + g.toFixed(1) + '" fill="none" stroke="' + INK + '" stroke-width="' + (g > 7 ? 1.1 : .8) + '" opacity="' + (g > 7 ? .5 : .26) + '"/>'; }
      if (has('dots')) for (i = 0; i < 24; i++) { x = (33 + i * 3.1 + Math.sin(i * 7.3) * 1.3).toFixed(1); y = -d * (.16 + .6 * ((i * .618) % 1)) * (1 - Math.max(0, i - 15) * .045); s += '<circle cx="' + x + '" cy="' + (M + y).toFixed(1) + '" r="1.25" fill="' + INK + '" opacity=".75"/>'; }
      if (has('row')) for (x = 38; x < 92; x += 8) s += '<circle cx="' + x + '" cy="' + (M - 2) + '" r="1.5" fill="' + INK + '" opacity=".75"/>';
      if (has('patch')) [[46, -12, 7], [62, -2, 8], [78, -11, 7], [92, -2, 6], [54, 9, 6], [76, 9, 7]].forEach(function (p) { s += '<ellipse cx="' + p[0] + '" cy="' + (M + p[1]) + '" rx="' + p[2] + '" ry="' + (p[2] * .6).toFixed(1) + '" fill="#573721" opacity=".5"/>'; });
      if (has('spot')) s += '<ellipse cx="38" cy="' + (M - 6) + '" rx="3.6" ry="4.500" fill="' + INK + '" opacity=".75"/>'; if (has('gold')) s += line('M15 ' + (M - 9) + 'Q20 ' + (M - 12) + ' 23 ' + (M - 17), '#e9b92c', 4);
      s += '<path d="M' + (L.hump ? 36 : 33) + ' ' + (M - d * .7).toFixed(1) + 'Q' + (L.hump ? 42 : 40) + ' ' + M + ' 32 ' + (M + d * .7).toFixed(1) + '" fill="none" stroke="' + INK + '" stroke-width="1.7" opacity=".8"/></g>' + q(body, '', w);
      s += q('M42 ' + (M + 3) + 'Q54 ' + (M + 1) + ' 57 ' + (M + 9) + 'Q48 ' + (M + 12) + ' 42 ' + (M + 7) + 'Z', fin, 1.4);
      var ex = L.hump ? 23 : 21, ey = L.hump ? M - 1.5 : M - Math.min(5, d * .3); s += o(ex, ey, 3.9, has('eyey') ? '#f6d767' : has('redeye') ? '#f2a08f' : '#fff', 1.6) + o(ex - .4, ey + .3, 1.9, INK, 0);
      s += has('mouth') || has('goldmouth') ? q('M7 ' + (M + 1) + 'L17 ' + (M + 6), '', 1.9) + (has('goldmouth') ? line('M8.500 ' + (M + 2.6) + 'L16 ' + (M + 6.200), '#eab02c', 1.6) : '') : has('snout') ? q('M11 ' + (M + 4) + 'L21 ' + (M + 5), '', 1.5) : q('M8 ' + (M + 2.5) + 'Q12 ' + (M + 5) + ' 15 ' + (M + 4), '', 1.7);
      if (has('barbel')) s += q('M12 ' + (M + 6) + 'Q12 ' + (M + 13) + ' 17 ' + (M + 16) + 'M16 ' + (M + 8) + 'Q17 ' + (M + 13) + ' 22 ' + (M + 15), '', 1.5); if (has('chin')) s += q('M15 ' + (M + 8) + 'Q15 ' + (M + 13) + ' 18 ' + (M + 14), '', 1.5);
      return s;
    }
    function draw(id, big) {   // one fish on its own; the smallest lie in a little heap
      var few = id === 'sardine' || id === 'anchovy', k = (LOOK[id].k || 1), s = function (x, y, r, z) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ' 70 38) scale(' + z + ')">' + one(id) + '</g>'; };
      return '<svg class="fi-fish" viewBox="0 0 140 ' + (few ? 84 : 78) + '" aria-hidden="true" focusable="false">' + (few ? s(22, -4, -7, .78) + s(4, 14, 3, .82) + s(16, 30, -3, .8) : s((140 - 140 * k) / 2, (76 - 76 * k) / 2, big ? 0 : -4, k)) + '</svg>';
    }
    function pelican() {   // the fishmonger: a pelican in a cap and an apron, with a tail still sticking out of the pouch
      return '<svg class="fi-who" viewBox="0 0 190 150" aria-hidden="true" focusable="false">' + q('M70 150Q56 104 92 92Q128 82 148 108Q160 128 154 150Z', '#fffdf6') + q('M132 104Q166 108 168 142Q150 150 136 138Z', '#dfe7ea') + q('M78 150Q72 118 88 108L134 110Q142 130 138 150Z', '#2f6f8f') + q('M88 108Q90 94 96 90M134 110Q132 98 124 92', '', 3.2) + q('M96 128H124V142H96Z', '#3d85a8', 1.8)
        + q('M92 96Q82 72 90 52Q98 36 114 40Q130 46 126 66Q122 84 128 96Z', '#fffdf6') + q('M12 88l-10 -12q10 1 12 5q-1 -7 7 -11l0 16Z', '#e0654f', 2) + q('M98 58Q58 56 10 70Q4 74 12 77Q20 116 62 104Q92 94 100 74Z', '#f2a33a') + q('M98 58Q56 60 8 73Q54 74 100 72Z', '#f7c667', 2.2) + '<path d="M30 84Q40 98 58 98M46 82Q56 92 74 90" fill="none" stroke="#2f2a26" stroke-width="1.4" opacity=".45"/>'
        + o(106, 56, 6, '#fff', 2) + o(104, 57, 2.8, INK, 0) + q('M98 46q8 -5 15 0', '', 2.4) + q('M86 42Q92 22 114 26Q134 30 132 46Q108 38 86 42Z', '#fff', 2.6) + q('M84 45Q110 36 136 50Q112 46 84 45Z', '#2f6f8f', 2.4) + '</svg>';
    }
    var ICE = (function () { var s = '', c = ['#eef8fc', '#d8edf6', '#c6e2ef', '#f9fdff'], i, x, y; for (i = 0; i < 58; i++) { x = (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 * 156 - 4 | 0; y = (Math.sin(i * 78.233 + 1) * 12543.123 % 1 + 1) % 1 * 88 - 6 | 0; s += "<path d='M" + x + ' ' + (y + 7) + 'l' + (6 + i % 4) + ' -' + (6 + i % 3) + 'l' + (9 - i % 3) + ' 4l-2 ' + (8 + i % 3) + "l-9 2Z' fill='" + c[i % 4] + "' stroke='#9cc6da' stroke-width='.9'/>"; } return 'url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='160' height='90'><rect width='160' height='90' fill='#d3eaf4'/>" + s + '</svg>') + '")'; })();
    function awning() { return '<svg class="sp-awn" width="100%" height="58" aria-hidden="true" focusable="false"><defs><pattern id="fiAwn" width="76" height="58" patternUnits="userSpaceOnUse"><path d="M0 -4H38V38Q38 54 19 54Q0 54 0 38Z" fill="#2f6f8f" stroke="#2f2a26" stroke-width="2.5"/><path d="M38 -4H76V38Q76 54 57 54Q38 54 38 38Z" fill="#fff" stroke="#2f2a26" stroke-width="2.5"/></pattern></defs><rect width="100%" height="58" fill="url(#fiAwn)"/></svg>'; }
    var BTN = '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">' + q('M28 20L37 12Q34 20 37 28Z', '#5f9fbb', 2) + q('M3 20Q13 8 29 18V22Q13 32 3 20Z', '#8fc3d9', 2) + '<path d="M14 13Q17 20 14 27" fill="none" stroke="#2f2a26" stroke-width="1.5"/>' + o(9.5, 18, 2.3, '#fff', 1.4) + '</svg>';

    var W = ':is(#fishOverlay,#fishOneOverlay,#fishFreshOverlay)', CSS6 = W + ' .fb-card .ask-title{color:#0d4a68;text-align:start}' + W + ' .fb-card .pl-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:8px;margin:0;border-bottom:2.5px solid #2f2a26}'
      + '#fishOverlay{padding:0}#fishOverlay>.fb-card{width:100%;max-width:none;height:100%;max-height:100%!important;margin:0;border-radius:0;box-shadow:none;padding:0 0 calc(24px + var(--bottom-safe,0px));background:#e9f4f8}#fishOverlay .fb-card .pl-top{padding:max(10px,var(--top-safe,0px)) var(--sl-edge) 8px;background:#e9f4f8}'
      + ':is(#fishOneOverlay,#fishFreshOverlay)>.fb-card{width:94%;max-width:620px;max-height:92vh;padding:0 0 18px;border:2.6px solid #2f2a26;border-radius:18px 14px 20px 15px;background:#fffdf6}:is(#fishOneOverlay,#fishFreshOverlay) .fb-card .pl-top{background:#fffdf6;padding:10px 18px 8px}'
      + '.fi-hi{display:flex;align-items:flex-end;justify-content:center;gap:4px}.fi-who{flex:none;width:172px;height:auto;margin-bottom:-3px}.fi-hi .sp-bub{margin-inline-start:12px}.fi-hi .fi-fresh{display:block;min-height:46px;margin:6px 0 2px;padding:4px 14px;border:2px solid #2f2a26;border-radius:18px 15px 19px 14px;background:#ffe9a8;color:#2f2a26;font:inherit;font-size:22px;line-height:1.1;cursor:pointer}'
      + '.fi-in .cw-find{margin:10px auto 8px}.fi-keys{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:0 0 12px}.fi-keys .cw-key{background:#fff;min-height:44px}.fi-keys .cw-key.on{background:#0d4a68;color:#fff;box-shadow:0 0 0 2.5px #ffd84a,0 0 0 4.5px #2f2a26}'
      + '.fi-crate{border:2.6px solid #2f2a26;border-radius:6px;margin:0 0 14px;padding:0 9px 10px;background:' + ICE + ' #d3eaf4}.fi-crate:after{content:"";display:block;height:15px;margin:10px -9px -10px;border-top:2.6px solid #2f2a26;background:repeating-linear-gradient(90deg,transparent 0 94px,#2f2a2655 94px 96px),#c58a4e}'
      + '.fi-sign{display:table;margin:0 auto 6px;padding:2px 18px 4px;background:#fffdf6;border:2.3px solid #2f2a26;border-top:none;border-radius:0 0 12px 10px;font-family:Caveat,"Playpen Sans Hebrew","Playpen Sans Arabic",system-ui,sans-serif;font-size:24px;font-weight:700;line-height:1.1;color:#0d4a68;text-align:center}'
      + '.fi-row{display:flex;flex-wrap:wrap;justify-content:center;gap:12px 8px}.fi-b{flex:0 0 calc((100% - 16px)/3);min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;background:none;border:none;padding:0;margin:0;font:inherit;color:#2f2a26;cursor:pointer;-webkit-tap-highlight-color:transparent}.fi-fish{display:block;width:100%;max-width:190px;height:auto;filter:drop-shadow(0 3px 1.5px rgba(23,64,86,.35))}'
      + '.fi-tag{position:relative;max-width:100%;box-sizing:border-box;margin-top:1px;padding:3px 9px 4px;border:1.8px solid #2f2a26;border-radius:7px 5px 8px 6px;background:#fff8d6;font-size:16.5px;line-height:1.12;font-weight:700;text-align:center;overflow-wrap:break-word;-webkit-hyphens:auto;hyphens:auto}.fi-tag:lang(ja){font-size:15px;padding-inline:4px;word-break:keep-all}.fi-tag small{display:block;font-weight:400;font-size:14px}.fi-b.no{opacity:.28}'
      + '.fi-one{padding:0 18px}.fi-bed{margin:0 -18px 10px;padding:8px 18px;border-bottom:2.5px solid #2f2a26;background:' + ICE + ' #d3eaf4}.fi-bed .fi-fish{max-width:330px;margin:0 auto}.fi-bone{display:flex;gap:10px;align-items:flex-start;margin:10px 0 0;padding:8px 12px;border:2px dashed #2f2a26;border-radius:12px 9px 13px 10px;background:#f2f7f9;font-size:17.5px;line-height:1.38}.fi-bone b{display:block;color:#0d4a68}.fi-bone svg{flex:none;width:44px;height:auto;margin-top:3px}.fi-cold{background:#ffe9e0}.fi-cold b{color:#8a2e0a}'
      + '.fi-alts{display:flex;flex-wrap:wrap;gap:8px}.fi-alt{flex:0 1 calc((100% - 16px)/3);min-width:92px;display:flex;flex-direction:column;align-items:center;gap:1px;padding:6px 6px 7px;border:2px solid #2f2a26;border-radius:14px 11px 15px 12px;background:#e3f2f8;color:#2f2a26;font:inherit;font-size:17px;font-weight:700;line-height:1.1;text-align:center;cursor:pointer}.fi-alt .fi-fish{max-width:92px}.fi-alt span{overflow-wrap:anywhere}'
      + '.fi-look{position:relative;margin:10px 0 6px;border:2.3px solid #2f2a26;border-radius:14px 11px 15px 12px;background:' + ICE + ' #d3eaf4}.fi-look .fi-fish{max-width:none;width:100%;display:block}.fi-list{list-style:none;margin:0;padding:0}.fi-list li{display:flex;gap:11px;align-items:flex-start;padding:9px 0;font-size:18px;line-height:1.38}.fi-list li+li{border-top:1.7px dashed rgba(47,42,38,.4)}.fi-list b{color:#0d4a68}.fi-no{flex:none;width:30px;height:30px;border:2px solid #2f2a26;border-radius:50% 46% 52% 48%;background:#ffd84a;display:flex;align-items:center;justify-content:center;font:700 21px Caveat,cursive}'
      + '@media (hover:hover){.fi-b:hover .fi-fish{transform:translateY(-3px) rotate(-2deg)}}@media (prefers-reduced-motion:no-preference){.fi-fish{transition:transform .18s}}@media (min-width:760px){.fi-b{flex-basis:calc((100% - 24px)/4)}.fi-who{width:214px}.fi-hi .sp-bub{font-size:30px}}@media (max-width:399px){.fi-who{width:142px}.fi-tag{font-size:15.5px;padding:3px 6px 4px}.fi-hi .sp-bub{font-size:22px;padding:7px 12px 8px;margin-inline-start:8px}.fi-hi .fi-fresh{font-size:20px;padding:4px 11px}}@media (max-height:520px){#fishOverlay .fb-card .pl-top{padding-top:max(5px,var(--top-safe,0px));padding-bottom:4px}}';
    function styles() { css('fireCss', CSS3); css('cowCss', CSS); css('spiceCss', SPICE.css); css('eggCss', EGG.css); css('fishCss', CSS6); legalFonts(); }
    function put(id, title, body, z) {
      var ov = mealWindow(id, 'fb-card', mealTop(id, title) + body, S2.over ? z : 0), vw = el('viewOverlay');
      if (!S2.over && vw && vw.parentNode) vw.parentNode.insertBefore(ov, vw); else document.body.appendChild(ov);
      atTitle(ov); return ov;
    }
    function lit() {   // which fish are in the light now: null, all of them
      var q0 = el('fiQ') ? el('fiQ').value : ''; if (q0.trim()) return find(q0);
      return !S2.how ? null : Object.keys(F).filter(function (id) { return S2.how === 'few' ? BONE[F[id].b][0] === 1 : F[id].how.indexOf(S2.how) >= 0; }).map(function (id) { return { id: id, by: '' }; });
    }
    function crates() {
      var on = lit(), at = {}; if (on) on.forEach(function (x) { at[x.id] = x; });
      var b = function (id) { var x = at[id]; return '<button type="button" class="fi-b" data-fish="' + id + '" onclick="fishPick(\'' + id + '\')">' + draw(id) + '<span class="fi-tag">' + escH(name(id)).replace(/^\u30E8\u30FC\u30ED\u30C3\u30D1/, '$&<wbr>') + (x && x.by ? '<small>' + escH(x.by) + '</small>' : '') + '</span></button>'; };
      if (on && !on.length) return '<p class="cw-note" role="status">' + say('No fish has that name here. Try another language.') + '</p>';
      return CRATE.map(function (c) { var l = Object.keys(F).filter(function (id) { return F[id].f === c[0] && (!on || at[id]); }); return !l.length ? '' : '<section class="fi-crate" aria-label="' + escA(waSay(c[1])) + '"><h3 class="fi-sign">' + say(c[1]) + '</h3><div class="fi-row">' + l.map(b).join('') + '</div></section>'; }).join('');
    }
    function asked() { return !!(el('fiQ') && el('fiQ').value.trim()); }
    function keys() { return [['', 'All the fish'], ['few', 'Few bones'], ['g', FHOW.g[1]], ['p', FHOW.p[1]], ['o', FHOW.o[1]], ['b', FHOW.b[1]]].map(function (k) { var on = S2.how === k[0] && !asked(); return '<button type="button" class="cw-key' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-k="' + k[0] + '" onclick="fishHow(\'' + k[0] + '\')">' + say(k[1]) + '</button>'; }).join(''); }
    window.fishOpen = function (what) {
      what = what || {}; styles(); S2.over = !!what.over; S2.how = ''; if (typeof insightCount === 'function') insightCount('fish');
      if (what.fish) return window.fishPick(what.fish);
      put('fishOverlay', '\u{1F41F} The fishmonger\u2019s stall', awning() + '<div class="sp-in fi-in"><div class="fi-hi">' + pelican() + '<div class="sp-bub">' + say('What is it today?') + '<button type="button" class="fi-fresh" onclick="fishFresh()">' + say('Is it fresh?') + '</button></div></div>'
        + '<div class="cw-find"><input id="fiQ" type="search" autocomplete="off" enterkeyhint="search" placeholder="' + escA(waSay('A name, in any language: branzino, atún…')) + '" aria-label="' + escA(waSay('Find a fish by its name in any language')) + '" oninput="fishDraw()"></div><div class="fi-keys" id="fiKeys" role="group" aria-label="' + escA(waSay('How to cook it')) + '">' + keys() + '</div><div id="fiCrates">' + crates() + '</div>'
        + '<p class="cw-note">' + say('Every country has its own fish and its own names for them, so these are the closest names, not exact twins.') + '</p></div>', 1250); return true;
    };
    window.fishDraw = function () { var b = el('fiCrates'); if (!b) return false; if (asked()) S2.how = ''; b.innerHTML = crates(); el('fiKeys').innerHTML = keys(); return true; };
    window.fishHow = function (h) { S2.how = S2.how === h ? '' : h; if (el('fiQ')) el('fiQ').value = ''; var ok = window.fishDraw(), b = el('fiKeys').querySelector('[data-k="' + h + '"]'); if (b) focusQuietly(b); return ok; };
    var SKEL = function (n) { var c = ['', '#4f8a5b', '#b07d12', '#b23a1c'][n]; return '<svg viewBox="0 0 60 30" aria-hidden="true" focusable="false"><path d="M14 15H46M22 7V23M28 6V24M34 7V23M40 9V21M46 15l9 -8v16Z" fill="none" stroke="' + c + '" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 6Q3 9 2 15Q3 21 15 24Q18 15 15 6Z" fill="#fff" stroke="' + c + '" stroke-width="2.600"/><circle cx="9" cy="13" r="1.800" fill="' + c + '"/></svg>'; };
    window.fishPick = function (id) {
      if (!F[id]) return false; styles(); S2.id = id; var f = F[id], B = BONE[f.b];
      S2.recs = S2.over ? [] : mealCandidates().filter(function (x) { return !isCollection(x.r) && fishOf(x.r).indexOf(id) >= 0; }).slice(0, 12);
      var body = '<div class="fi-one"><div class="fi-bed">' + draw(id, 1) + '</div><p class="cw-say">' + say(f.s) + '</p><div class="cw-hows">' + f.how.split('').map(function (h) { return '<span class="cw-how"><span aria-hidden="true">' + FHOW[h][0] + '</span> ' + say(FHOW[h][1]) + '</span>'; }).join('') + '</div>'
        + '<div class="fi-bone">' + SKEL(B[0]) + '<div><b>' + say(BONES[B[0]]) + '</b>' + say(B[1]) + '</div></div>' + (f.cold ? '<div class="fi-bone fi-cold"><span aria-hidden="true">\u2744\uFE0F</span><div>' + say(COLD) + '</div></div>' : '')
        + '<h4 class="cw-sub">' + say('What can take its place') + '</h4><div class="fi-alts">' + f.alt.split(' ').map(function (a) { return '<button type="button" class="fi-alt" onclick="fishPick(\'' + a + '\')">' + draw(a) + '<span>' + escH(name(a)) + '</span></button>'; }).join('') + '</div>'
        + '<h4 class="cw-sub">' + say('At the fishmonger\u2019s') + '</h4><dl class="cw-names">' + lands().map(function (l) { var n = nameOf(id, l); return n ? '<div><dt>' + say(LAND[l]) + '</dt><dd' + (l === 'il' ? '' : ' lang="' + LANDLANG[l] + '"') + '><bdi>' + escH(n) + '</bdi></dd></div>' : ''; }).join('') + '</dl>' + (id === 'cod' || id === 'hake' ? '<p class="cw-say">' + escH(waSay('In Israel \u201c{1}\u201d is said of both cod and hake: ask which of the two it is.', 'בקלה')) + '</p>' : '')
        + (S2.over ? '' : '<h4 class="cw-sub">' + say('Your recipes with this fish') + '</h4>' + (S2.recs.length ? '<ul class="cw-recs">' + S2.recs.map(function (x, i) { return '<li><button type="button" class="cw-rec" onclick="fishRecipe(' + i + ')"><span aria-hidden="true">' + escH(x.emoji) + '</span><span dir="auto">' + escH(x.name) + (x.from ? ' \u00b7 ' + escH(x.from) : '') + '</span></button></li>'; }).join('') + '</ul>' : '<p class="cw-say">' + say('None of your recipes names this fish yet.') + '</p>'))
        + '<div class="cw-acts"><button type="button" class="cw-btn go" onclick="fishBuy()">\u{1F6D2} ' + say('Put it on the shopping list') + '</button><button type="button" class="cw-btn" onclick="fishFresh()">' + say('Is it fresh?') + '</button>' + (S2.over ? '<button type="button" class="cw-btn" onclick="fishAll()">' + say('The whole stall') + '</button>' : '') + '</div></div>';
      return !!put('fishOneOverlay', F[id].k, body, 1260) && (el('fishOneOverlayTitle').textContent = name(id), true);
    };
    window.fishClosed = function (id) { (id === 'fishOverlay' ? ['fishFreshOverlay', 'fishOneOverlay'] : id === 'fishOneOverlay' ? ['fishFreshOverlay'] : []).forEach(function (i) { var o = el(i); if (o) closeM(i); }); };   // what stood over it goes with it
    window.fishAll = function () { closeM('fishOneOverlay'); return window.fishOpen({ over: true }); };
    window.fishRecipe = function (i) { var x = S2.recs[i]; if (!x) return false; closeM('fishOneOverlay'); return planOpenRid(x.rid); };
    window.fishBuy = function () { return S2.id ? shopPutOn([{ n: name(S2.id), a: '', f: '', d: 'fish' }]) : null; };
    // ── is it fresh? ── the same fish, with a number at each place to look at
    var FRESH = [[21, 33, 'The eyes', 'Clear and shiny. Not cloudy, and not sunken.'], [35, 27, 'The gills', 'Lift the cover: red, and without a bad smell. Not brown, and not slimy.'], [70, 36, 'The flesh', 'Press it with a finger: it springs back, and no dent is left.'], [92, 52, 'The smell', 'Mild and clean, of the sea. Fishy, sour or like ammonia: leave it there.']];
    window.fishFresh = function () {
      styles(); var deg = function (c, f) { return imp() ? f : c; }, n = FRESH.map(function (x, i) { return '<g><circle cx="' + x[0] + '" cy="' + x[1] + '" r="6.500" fill="#ffd84a" stroke="#2f2a26" stroke-width="1.500"/><text x="' + x[0] + '" y="' + (x[1] + 3.4) + '" text-anchor="middle" font-family="Caveat,cursive" font-weight="700" font-size="10.500" fill="#2f2a26">' + (i + 1) + '</text></g>'; }).join('');
      var li = function (b, t) { return '<li><span class="fi-no" aria-hidden="true">' + b + '</span><span>' + t + '</span></li>'; };
      put('fishFreshOverlay', 'Is it fresh?', '<div class="fi-one"><div class="fi-look"><svg class="fi-fish" viewBox="-4 6 148 66" aria-hidden="true" focusable="false">' + one('bass') + n + '</svg></div><ol class="fi-list">' + FRESH.map(function (x, i) { return li(i + 1, '<b>' + say(x[2]) + '</b> \u2013 ' + say(x[3])); }).join('') + '</ol>'
        + '<div class="fi-bone"><div><b>' + say('Fillets') + '</b>' + say('Moist, without dark or dry edges. The fish should lie on plenty of ice.') + '</div></div><div class="fi-bone"><div><b>' + say('Was it frozen before?') + '</b>' + say('Then its eyes may be dull and its gills pale, and it can still be good: go by the smell.') + '</div></div>'
        + '<h4 class="cw-sub">' + say('At home') + '</h4><p class="cw-say">' + say('In the fridge, for two days at most. For longer, freeze it.') + '</p><p class="cw-say">' + escH(waSay('It is done when the flesh is no longer see-through and comes apart easily with a fork: {1} in the middle.', deg('63 \u00b0C', '145 \u00b0F'))) + '</p><p class="cw-say">' + escH(waSay('A rule of thumb for the oven: about 10 minutes for every {1} of thickness, at {2}.', unitSay(imp() ? 1 : 2.5, imp() ? 'inch' : 'centimeter'), deg('230 \u00b0C', '450 \u00b0F'))) + '</p>'
        + '<div class="fi-bone fi-cold"><div><b>' + say('To be eaten raw?') + '</b>' + escH(waSay('Only a fish that was frozen first, for 7 days at {1} or colder: many home freezers are not that cold, so ask the fishmonger. Lemon, salt and vinegar do not kill the parasites.', deg('\u221220 \u00b0C', '\u22124 \u00b0F'))) + '</div></div></div>', 1270);
      return true;
    };
    function doors(modal) {   // a 🐟 beside an ingredient that names a fish
      Array.prototype.forEach.call(modal.querySelectorAll('.ingredients-list li .line-text'), function (t) {
        var li = t.parentNode, id = li.querySelector('.kt-fish') ? '' : fishIn(t.textContent, li.textContent); if (!id) return;
        var d = document.createElement('button'); d.type = 'button'; d.className = 'kt-door kt-fish'; d.setAttribute('data-no-i18n', ''); d.setAttribute('aria-label', waSay('About this fish, and what can take its place')); d.title = d.getAttribute('aria-label'); d.innerHTML = BTN;
        d.onclick = function (e) { e.stopPropagation(); window.fishOpen({ over: true, fish: id }); }; t.insertAdjacentElement('afterend', d);
      });
    }
    function phrases() {
      var out = [COLD]; Object.keys(F).forEach(function (id) { out.push('Fish: ' + F[id].k, F[id].s); }); CRATE.forEach(function (c) { out.push(c[1]); }); Object.keys(FHOW).forEach(function (h) { out.push(FHOW[h][1]); }); Object.keys(BONE).forEach(function (b) { out.push(BONE[b][1]); }); FRESH.forEach(function (x) { out.push(x[2], x[3]); });
      return out.concat(BONES.slice(1), ['\u{1F41F} The fishmonger\u2019s stall', 'No fish has that name here. Try another language.', 'All the fish', 'What is it today?', 'Is it fresh?', 'A name, in any language: branzino, at\u00fan\u2026', 'Find a fish by its name in any language', 'Every country has its own fish and its own names for them, so these are the closest names, not exact twins.', 'What can take its place', 'At the fishmonger\u2019s', 'In Israel \u201c{1}\u201d is said of both cod and hake: ask which of the two it is.', 'Your recipes with this fish', 'None of your recipes names this fish yet.', 'The whole stall', 'Fillets', 'Moist, without dark or dry edges. The fish should lie on plenty of ice.', 'Was it frozen before?', 'Then its eyes may be dull and its gills pale, and it can still be good: go by the smell.', 'At home', 'In the fridge, for two days at most. For longer, freeze it.', 'It is done when the flesh is no longer see-through and comes apart easily with a fork: {1} in the middle.', 'A rule of thumb for the oven: about 10 minutes for every {1} of thickness, at {2}.', 'To be eaten raw?', 'Only a fish that was frozen first, for 7 days at {1} or colder: many home freezers are not that cold, so ask the fishmonger. Lemon, salt and vinegar do not kill the parasites.', 'About this fish, and what can take its place']);
    }
    return { F: F, HOW: FHOW, WORDS: WORDS, LOOK: LOOK, BONE: BONE, fishIn: fishIn, fishOf: fishOf, find: find, name: name, draw: draw, doors: doors, phrases: phrases, state: S2 };
  })();
  window.fishTest = FISH;

  window.recipeTools = function (modal) { if (!modal) return false; SPICE.styles(); SPICE.doors(modal); WHY.faces(modal); EGG.doors(modal); FISH.doors(modal); return true; };

  // Their phrases are listed for the translations here and not in index.html, which every device downloads at every update
  var WORDS2 = ['\u{1F9C2} The spice merchant', 'Which sack shall I open?', 'For allergies:', 'Back to the layers', 'Shake the jar', 'How big is your jar?', 'My jar', 'Just for the recipe: {1}', 'None at home? Use this:', 'One of them is not at home? Tap it.', 'What is missing: to the shopping list', 'All of it: to the shopping list', 'All the sacks', 'Your recipes with this mix', 'Every kitchen has its own version of this mix. This is a good one to start from.', 'Everything is ground or dried, and the spoons are level. Whole spices? Toast each kind by itself in a dry pan, let it cool, then grind.', 'Ground spices are at their best for 3 to 6 months. Write the date on the jar.', 'What is in it, and how to make it', 'a pinch',
    '\u{1F989} The wise owl', 'But why?', 'Tap a question.', 'Show the owl beside the steps of a recipe', 'More questions',
    'Your kitchen\u2019s own question', 'Change the question', '+ Add your own question', 'Your own question', 'The question', 'For example: why do we warm the plates?', 'The answer', 'Two short sentences are best.', 'Where does it belong?', 'Beside which steps of a recipe?', 'Write words that such a step has, with a comma between them. Or leave it empty: then it is only in this list.', 'For example: warm the plates, hot plates', 'Put it on the fridge', 'Beside:', 'Beside steps of other recipes too?', 'Write words that such a step has, with a comma between them. Or leave it empty: then it is only here, and in the owl\u2019s window.', 'It is kept. The owl is switched off on this device, so you will not see it beside recipes here.', 'Changed.', 'The owl will be there once the recipe is saved.', 'The fridge is full: {1} questions of your own. Remove one to make room.', 'Write the question.', 'Write the answer.', 'These words are too short: the owl would be beside too many steps.', 'On the fridge: {1}', 'Only the person who wrote the question, or whoever runs the kitchen, can remove it.', 'Remove this question?'];
  if (Array.isArray(window.I18N_EXTRA)) { window.firePhrases().concat(WORDS2, SPICE.phrases(), WHY.phrases(), EGG.phrases(), FISH.phrases()).forEach(function (k) { if (I18N_EXTRA.indexOf(k) < 0) I18N_EXTRA.push(k); }); if (typeof i18nRegisterExtra === 'function') i18nRegisterExtra(); }
  window._kitchenToolsLoaded = true;
  EGG.check();   // an egg that was cooking when the app was closed
})();
