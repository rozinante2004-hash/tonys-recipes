// ─── 🐄 THE BUTCHER'S COW, 🏺 SLOW PROJECTS (v41.67) ──────────────────────────
// Tony, 30 Dec 2026: "I like #2 and 3. Please make them happen". Fetched by loadKitchenTools (index.html) the first time either is
// opened, and kept for offline (sw.js). It uses the app's own functions (waSay, mealWindow, closeM…). Its words are in I18N_EXTRA there.
(function () {
  'use strict';
  var say = function () { return escH(waSay.apply(null, arguments)); };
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
  window._kitchenToolsLoaded = true;
})();
