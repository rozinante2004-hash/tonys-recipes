// The app's real screens for the witch clip: "The Witch's Kitchen", her recipes with the drawn photos (photos/*.jpg).
// node wshots.js <out-dir> [he]   (the app served on 8137; Firebase and the server refused, a stand-in signed-in owner)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const OUT = process.argv[2], HE = process.argv[3] === 'he'; fs.mkdirSync(OUT, { recursive: true });
const photo = n => 'data:image/jpeg;base64,' + fs.readFileSync(`${__dirname}/photos/${n}.jpg`).toString('base64');
// name, category, photo, time, servings, ingredients, steps, id (higher = added later), source
const R_EN = [
  ['Eye of Newt Salad', 'Lunch', 'salad', '15m', 4, [['1', 'cucumber'], ['2 handfuls', 'green leaves'], ['8', 'mozzarella pearls ("eyes")'], ['8', 'olive slices'], ['2 tbsp', 'olive oil']], ['Tear the leaves and slice the cucumber.', 'Give each mozzarella pearl an olive "pupil".', 'Dress with the oil and serve, staring back.'], 900098],
  ['Toadstool Tart', 'Lunch', 'tart', '45m', 6, [['1', 'puff pastry sheet'], ['6', 'cherry tomatoes, halved'], ['6', 'small mozzarella balls'], ['1 tbsp', 'cream cheese, for the spots']], ['Bake the pastry until golden.', 'Stand each tomato cap on a mozzarella stalk.', 'Dot with cream cheese.'], 900099],
  ['Dragon Pepper Chili', 'Dinner', 'chili', '1h', 6, [['500 g', 'kidney beans'], ['2', 'red peppers'], ['1', 'dragon pepper (a chilli will do)'], ['400 g', 'crushed tomatoes'], ['1 tsp', 'cumin']], ['Soften the peppers.', 'Add everything else and simmer for 40 minutes.', 'Stand back.'], 900100],
  ['Moonlight Elixir', 'Snack', 'moon', '10m', 2, [['3 drops', 'moonlight'], ['1 pinch', 'dragon pepper'], ['1 cup', 'rainwater, collected on a Tuesday'], ['1 tsp', 'honey']], ['Warm the rainwater; never let it boil.', 'Add the moonlight, one drop at a time.', 'Stir anticlockwise until it hums.'], 900102],
  ['Midnight Brew', 'Snack', 'brew', '15m', 2, [['2 cups', 'fog'], ['1', 'moonbeam, finely sliced'], ['1 spoon', 'starlight'], ['1 stick', 'cinnamon']], ['Gather the fog before midnight.', 'Simmer with the moonbeam and the cinnamon.', 'Sprinkle with starlight and serve.'], 900103, 'https://cauldron-corner.example/midnight-brew'],
  ['Bubbling Bat Broth', 'Soup', 'bat', '40m', 6, [['1 l', 'green vegetable stock'], ['2', 'leeks'], ['200 g', 'spinach'], ['12', 'bat-shaped crackers'], ['1 tbsp', 'olive oil']], ['Soften the leeks in the oil.', 'Add the stock and simmer for 20 minutes.', 'Stir in the spinach and blend until bright green.', 'Float the crackers on top just before serving.'], 900104, 'https://witchtube.example/bubbling-bat-broth'],
  ['Pumpkin Spell Pie', 'Dessert', 'pie', '1h 30m', 8, [['1', 'pie crust'], ['500 g', 'pumpkin purée'], ['2', 'eggs'], ['150 ml', 'cream'], ['100 g', 'brown sugar'], ['1 tsp', 'cinnamon']], ['Whisk the filling.', 'Pour into the crust.', 'Bake for 50 minutes, until it barely wobbles.'], 900105, 'https://cauldron-corner.example/pumpkin-spell-pie'],
  ['Scroll of Sweet Dreams', 'Dessert', 'dream', '1h', 10, [['200 g', 'flour'], ['150 g', 'butter'], ['3', 'eggs'], ['4 tbsp', 'honey'], ['1 tsp', 'dried lavender']], ['Cream the butter and the honey.', 'Beat in the eggs, then fold in the flour and lavender.', 'Bake in layers; fill with honey cream.'], 900106],
  ['Nightshade Tea', 'Snack', 'tea', '5m', 1, [['1 pot', 'moonlit water'], ['3', 'mint leaves'], ['', 'a whisper of honey']], ['Pour the water over the leaves.', 'Wait for three owl hoots.', 'Stir in the honey.'], 900107],
  ['French onion soup', 'Soup', 'soup', '1h 15m', 4, [['6', 'onions, thinly sliced'], ['50 g', 'butter'], ['1 l', 'beef stock'], ['4 slices', 'baguette'], ['150 g', 'Gruyère, grated']], ['Cook the onions in the butter, slowly, until deep brown.', 'Add the stock and simmer for 20 minutes.', 'Top with the bread and cheese, and grill until bubbling.'], 900108],
];
// the same kitchen in Hebrew (Tony approved the names and the texts, 16 Nov 2026)
const R_HE = [
  ['סלט עין טריטון', 'Lunch', 'salad', '15 דק׳', 4, [['1', 'מלפפון'], ['2 חופנים', 'עלים ירוקים'], ['8', 'כדורי מוצרלה ("עיניים")'], ['8', 'פרוסות זית'], ['2 כפות', 'שמן זית']], ['קורעים את העלים ופורסים את המלפפון.', 'לכל כדור מוצרלה מוסיפים "אישון" מזית.', 'מתבלים בשמן ומגישים, כשהם מביטים בחזרה.'], 900098],
  ['טארט זבוביות', 'Lunch', 'tart', '45 דק׳', 6, [['1', 'עלה בצק עלים'], ['6', 'עגבניות שרי, חצויות'], ['6', 'כדורי מוצרלה קטנים'], ['1 כף', 'גבינת שמנת, לנקודות']], ['אופים את הבצק עד שהוא מזהיב.', 'מעמידים כל כובע עגבנייה על רגל של מוצרלה.', 'מנקדים בגבינת שמנת.'], 900099],
  ["צ'ילי פלפל דרקון", 'Dinner', 'chili', 'שעה', 6, [['500 גרם', 'שעועית אדומה'], ['2', 'פלפלים אדומים'], ['1', "פלפל דרקון (צ'ילי יספיק)"], ['400 גרם', 'עגבניות מרוסקות'], ['1 כפית', 'כמון']], ['מאדים את הפלפלים.', 'מוסיפים את כל השאר ומבשלים 40 דקות.', 'מתרחקים.'], 900100],
  ['שיקוי אור ירח', 'Snack', 'moon', '10 דק׳', 2, [['3 טיפות', 'אור ירח'], ['קורט', 'פלפל דרקון'], ['1 כוס', 'מי גשם, שנאספו ביום שלישי'], ['1 כפית', 'דבש']], ['מחממים את מי הגשם, בלי להביא לרתיחה.', 'מוסיפים את אור הירח, טיפה אחר טיפה.', 'בוחשים נגד כיוון השעון עד שהשיקוי מזמזם.'], 900102],
  ['שיקוי חצות', 'Snack', 'brew', '15 דק׳', 2, [['2 כוסות', 'ערפל'], ['1', 'קרן ירח, פרוסה דק'], ['1 כף', 'אור כוכבים'], ['1', 'מקל קינמון']], ['אוספים את הערפל לפני חצות.', 'מבשלים עם קרן הירח והקינמון.', 'מפזרים אור כוכבים ומגישים.'], 900103, 'https://cauldron-corner.example/midnight-brew'],
  ['מרק עטלפים מבעבע', 'Soup', 'bat', '40 דק׳', 6, [['1 ליטר', 'ציר ירקות'], ['2', 'כרישות'], ['200 גרם', 'תרד'], ['12', 'קרקרים בצורת עטלף'], ['1 כף', 'שמן זית']], ['מאדים את הכרישות בשמן.', 'מוסיפים את הציר ומבשלים 20 דקות.', 'מוסיפים את התרד וטוחנים עד שהמרק ירוק ובוהק.', 'מניחים את הקרקרים על המרק רגע לפני ההגשה.'], 900104, 'https://witchtube.example/bubbling-bat-broth'],
  ['פאי דלעת מכושף', 'Dessert', 'pie', 'שעה וחצי', 8, [['1', 'בצק פאי'], ['500 גרם', 'מחית דלעת'], ['2', 'ביצים'], ['150 מ"ל', 'שמנת'], ['100 גרם', 'סוכר חום'], ['1 כפית', 'קינמון']], ['טורפים את המלית.', 'יוצקים אל הבצק.', 'אופים 50 דקות, עד שהמלית כמעט לא רוטטת.'], 900105, 'https://cauldron-corner.example/pumpkin-pie'],
  ['מגילת חלומות מתוקים', 'Dessert', 'dream', 'שעה', 10, [['200 גרם', 'קמח'], ['150 גרם', 'חמאה'], ['3', 'ביצים'], ['4 כפות', 'דבש'], ['1 כפית', 'לבנדר מיובש']], ['מקציפים את החמאה עם הדבש.', 'מוסיפים את הביצים, ומקפלים פנימה את הקמח והלבנדר.', 'אופים בשכבות וממלאים בקרם דבש.'], 900106],
  ['תה בלדונה', 'Snack', 'tea', '5 דק׳', 1, [['1 קנקן', 'מים לאור ירח'], ['3', 'עלי נענע'], ['', 'לחישה של דבש']], ['יוצקים את המים על העלים.', 'מחכים לשלוש קריאות של ינשוף.', 'מערבבים פנימה את הדבש.'], 900107],
  ['מרק בצל צרפתי', 'Soup', 'soup', 'שעה ורבע', 4, [['6', 'בצלים, פרוסים דק'], ['50 גרם', 'חמאה'], ['1 ליטר', 'ציר בקר'], ['4 פרוסות', 'באגט'], ['150 גרם', 'גבינת גרוייר מגורדת']], ['מבשלים את הבצל בחמאה, לאט, עד שהוא משחים עמוק.', 'מוסיפים את הציר ומבשלים 20 דקות.', 'מכסים בלחם ובגבינה, וצולים עד שמבעבע.'], 900108],
];
const R = HE ? R_HE : R_EN;
const L = HE ? { kitchen: 'המטבח של המכשפה', free: 'שיקוי חצות\n\n2 כוסות ערפל\n1 קרן ירח, פרוסה דק\n1 כף אור כוכבים\n1 מקל קינמון\n\nאוספים את הערפל לפני חצות. מבשלים עם קרן הירח והקינמון. מפזרים אור כוכבים ומגישים.',
    pie: 'https://cauldron-corner.example/pumpkin-pie' }
  : { kitchen: "The Witch's Kitchen", free: 'Midnight Brew\n\n2 cups of fog\n1 moonbeam, finely sliced\n1 spoon of starlight\n1 cinnamon stick\n\nGather the fog before midnight. Simmer with the moonbeam and the cinnamon. Sprinkle with starlight and serve.' };
const N = i => R[i][0];   // by place: 0 salad … 9 soup
const ID = Object.fromEntries(R.map(r => [r[0], r[7]]));
const FIX = ({ recs, upTo, kitchen }) => {
  const l = document.getElementById('loginScreen'); if (l) l.style.display = 'none';
  window._fbUser = { uid: 'uMe', email: 'cook.one@example.com', displayName: 'Cook One', emailVerified: true, providerData: [{ providerId: 'google.com' }], getIdToken: async () => 'tok' };
  window._household = { hid: 'hW', role: 'owner', name: kitchen, code: 'MKN-W1TC-HK1T', ownerUid: 'uMe', ownerName: 'Cook One', links: [], asking: [] };
  window.cloudLayout = () => 'households';
  try { localStorage.removeItem('recent_views'); localStorage.removeItem('recent_views_at'); } catch (e) {}
  recipes.length = 0;
  recs.filter(r => r[7] <= upTo).forEach(r => recipes.push(normalizeRecipe({ id: r[7], uid: 'u' + r[7], name: r[0], category: r[1], photo: r[2], time: r[3], servings: r[4], difficulty: 'Easy',
    ingredients: r[5].map(x => ({ a: x[0], n: x[1] })), steps: r[6], notes: '', source: r[8] || '', updatedAt: Date.now() - (900110 - r[7]) * 3600e3, createdAt: Date.now() - (900110 - r[7]) * 3600e3 })));
  try { if (typeof setView === 'function') setView('grid'); renderFilters(); renderGrid(); householdBrand(); } catch (e) {}
  try { const d = document.getElementById('dsText'); if (d && d.parentElement) d.parentElement.style.visibility = 'hidden'; const sb = document.getElementById('saveStatusBar'); if (sb) sb.textContent = ''; } catch (e) {}
  window.backupIsOverdue = () => false; window.chimePlay = () => {};
  document.querySelectorAll('.recent-box, #recentRow, #pwaIosBanner, #pwaInstallBanner, #feedbackFab, #appVersionBadge, #offlineBanner, #refreshBanner, #askOverlay, #setupWiz, #tourOverlay, #deviceOfferOverlay').forEach(e => e.style.display = 'none');
  [...document.querySelectorAll('header *, .header *')].filter(x => x.children.length === 0 && /^v\d+\.\d+$/.test(x.textContent.trim())).forEach(x => x.style.visibility = 'hidden');
};
(async () => {
  const b = await chromium.launch(); const recs = R.map(r => { const c = r.slice(); c[2] = photo(r[2]); return c; }); const rects = {};
  const open = async (w, h, dsf, mobile) => { const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: dsf, colorScheme: 'light', locale: HE ? 'he-IL' : 'en-US' }); const p = await c.newPage();
    if (HE) await p.addInitScript(() => { try { localStorage.setItem('tonys_ui_lang', 'he'); } catch (e) {} });
    p.on('pageerror', e => console.log('page error:', e.message.slice(0, 160)));
    await p.route(/firebasejs|gstatic|googleapis|workers\.dev|accounts\.google/, r => r.fulfill({ status: 503, body: '' }));
    await p.goto('http://127.0.0.1:8168/index.html', { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => typeof openView === 'function' && typeof normalizeRecipe === 'function', null, { timeout: 30000 });
    await p.waitForTimeout(HE ? 3000 : 900); return p; };
  const kitchen = async (p, upTo) => { await p.evaluate(() => { document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open')); document.querySelectorAll('.drop-menu.open, .drop-menu.show').forEach(m => m.classList.remove('open', 'show')); });
    await p.evaluate(FIX, { recs, upTo, kitchen: L.kitchen }); await p.waitForTimeout(900); await p.evaluate(() => window.scrollTo(0, 0)); };
  const snap = async (p, n) => { await p.waitForTimeout(350); await p.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 84 }); };
  // a thing's middle, as a share of the screen (for the taps)
  const at = (p, sel, text) => p.evaluate(([sel, text]) => { const e = [...document.querySelectorAll(sel)].find(x => x.offsetParent && x.getBoundingClientRect().width && (!text || x.textContent.trim().startsWith(text))); if (!e) return null;
    const r = e.getBoundingClientRect(); return { x: +((r.left + r.width / 2) / innerWidth * 100).toFixed(1), y: +((r.top + r.height / 2) / innerHeight * 100).toFixed(1), w: +(r.width / innerWidth * 100).toFixed(1), h: +(r.height / innerHeight * 100).toFixed(1) }; }, [sel, text]);
  const view = async (p, name) => { await p.evaluate(id => openView(id), ID[name]); await p.waitForTimeout(900); await p.evaluate(() => { const o = document.getElementById('viewOverlay'); o.scrollTop = 0; const m = o.querySelector('.modal'); if (m) m.scrollTop = 0; }); };
  const P = await open(390, 800, 1.5, true);
  // 2 — the spellbook: + Add Recipe ▾ → 📷 Scan recipe → the Scan window → the recipe
  await kitchen(P, 900100); await P.evaluate(() => toggleDrop('addDrop')); await snap(P, 's2-menu');
  rects.scan = await at(P, '#addDrop .drop-item', '📷'); rects.importUrl = await at(P, '#addDrop .drop-item', '🔗'); rects.paste = await at(P, '#addDrop .drop-item', '✍️'); rects.manual = await at(P, '#addDrop .drop-item', '✏️');
  await P.evaluate(() => { closeDrop('addDrop'); openCameraImport(); }); await snap(P, 's2-choice'); rects.takePhoto = await at(P, '#cameraChoiceOverlay button', '📸');
  await kitchen(P, 900102); await view(P, N(3)); await snap(P, 's2-view');
  // 3 — the website: the menu, Import from URL with its link, Paste free-hand text with its text, the recipe
  await kitchen(P, 900102); await P.evaluate(() => toggleDrop('addDrop')); await snap(P, 's3-menu');
  await P.evaluate(() => { closeDrop('addDrop'); openUrlImportModal('https://cauldron-corner.example/midnight-brew'); }); await snap(P, 's3-url');
  await P.evaluate(t => { closeM('urlImportOverlay'); openFreehandModal(t); }, L.free); await snap(P, 's3-paste');
  await kitchen(P, 900103); await view(P, N(4)); await snap(P, 's3-view');
  // 4 — the video: the kitchen, its link in Import from URL, the recipe
  await kitchen(P, 900103); await snap(P, 's4-grid');
  await P.evaluate(() => openUrlImportModal('https://witchtube.example/bubbling-bat-broth')); await snap(P, 's4-url');
  await kitchen(P, 900104); await view(P, N(5)); await snap(P, 's4-view');
  // 5 — shared from a chat: what opens in the app
  await kitchen(P, 900105); await view(P, N(6)); await snap(P, 's5-view');
  // 6 — a file: the kitchen, 📁 Files ▾ open, the recipe
  await kitchen(P, 900105); await snap(P, 's6-grid'); rects.files = await at(P, 'button', '📁');
  await P.evaluate(() => toggleDrop('importExportDrop')); await snap(P, 's6-files'); rects.fromFile = await at(P, '#importExportDrop .drop-item', '📁');
  await kitchen(P, 900106); await view(P, N(7)); await snap(P, 's6-view');
  // 7 — by hand: the menu, the form as it fills, the recipe
  await kitchen(P, 900106); await P.evaluate(() => toggleDrop('addDrop')); await snap(P, 's7-menu');
  await P.evaluate(() => { closeDrop('addDrop'); openAddModal(null); }); await P.waitForTimeout(500);
  const toName = (id, y) => P.evaluate(([id, y]) => { const f = document.getElementById(id || 'f-name'); const o = document.getElementById('editOverlay'); const m = o.querySelector('.modal') || o; const sc = [m, o].find(x => x.scrollHeight > x.clientHeight) || m; sc.scrollTop += f.getBoundingClientRect().top - (y || 150); }, [id, y]);
  await toName(); await snap(P, 's7-form0');
  await P.evaluate(n => { document.getElementById('f-name').value = n; }, N(8)); await toName(); await snap(P, 's7-form1');
  const ings = R[8][5];
  // in Hebrew the Method box's hint stays English in the app (data-i18n-skip-attrs) — her method is typed in instead
  if (HE) await P.evaluate(t => { document.getElementById('f-steps').value = t; }, R[8][6].join('\n'));
  for (let i = 1; i <= 3; i++) { await P.evaluate(l => loadIngsTable(l.map(x => ({ a: x[0], n: x[1] }))), ings.slice(0, i)); await toName('ingsRows', 230); await snap(P, 's7-form' + (i + 1)); }
  rects.save = await at(P, '#editSubmitBtn', '');
  await P.evaluate(() => closeM('editOverlay'));
  await kitchen(P, 900107); await view(P, N(8)); await snap(P, 's7-view');
  // 9 — everything, on the phone and on the computer
  await kitchen(P, 900108); await snap(P, 's9-phone'); rects.soupPhone = await at(P, '.recipe-card, .card', N(9)) || await at(P, '[onclick*="900108"]', '');
  await P.context().close();
  const PC = await open(1280, 750, 1.5, false); await kitchen(PC, 900108); await snap(PC, 's9-pc'); rects.soupPc = await at(PC, '.recipe-card, .card', N(9)) || await at(PC, '[onclick*="900108"]', '');
  await PC.context().close();
  fs.writeFileSync(`${OUT}/rects.json`, JSON.stringify(rects, null, 1)); console.log(JSON.stringify(rects));
  await b.close();
})();
