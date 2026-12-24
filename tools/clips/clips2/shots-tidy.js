// Clips 24–27: the screens (📱 WhatsApp, 🧹 Tidy up).  node shots-tidy.js <lang> [clip…]
const K = require('./kit.js'); const [lang, ...only] = process.argv.slice(2); const he = lang === 'he'; const T = (e, h) => he ? h : e; const fs = require('fs');
const want = n => !only.length || only.includes(String(n));
// the made-up group: what an exported chat looks like, read by the app itself
const GROUP = T('Weekend Bakers', 'אופים בסופ״ש'), L = [];
const say = (d, h, who, t) => L.push(`[${d}/11/2026, ${h}:00] ${who}: ${t}`);
if (!he) {
  say('03', '09:12', 'Dana', 'Morning everyone! Who is baking this weekend?'); say('03', '09:20', 'Noam', 'Me. Challah, and it always goes dry by Saturday evening. How do you keep challah soft?');
  say('03', '09:24', 'Ruth', 'Swap a third of the water for a boiled potato, mashed. My challah stays soft for three days.'); say('03', '09:31', 'Adam', 'I brush it with oil instead of egg, and wrap it in a towel while it is still warm.'); say('03', '09:40', 'Dana', 'Ruth’s potato trick works! Tried it last week.');
  say('08', '18:02', 'Ruth', 'My lemon cake, as promised:\nLemon cake\nIngredients:\n2 cups flour\n1 cup sugar\n3 eggs\n1/2 cup oil\n1 tsp baking powder\nzest of 2 lemons\nMethod:\nMix the eggs and the sugar, add the oil and the zest.\nAdd the flour and the baking powder and mix.\nPour into a tin and bake 45 minutes at 170C.\nLeave to cool before slicing.');
  say('09', '10:15', 'Noam', 'This one is wonderful https://summer-kitchen.example/recipes/onion-tart'); say('11', '20:41', 'Adam', 'Made this twice already https://bread-at-home.example/focaccia-with-rosemary'); say('14', '08:08', 'Dana', 'For Shabbat https://summer-kitchen.example/recipes/baked-apples');
  say('17', '19:30', 'Adam', 'Granny’s bean soup\nIngredients:\n2 cups white beans\n1 onion\n2 carrots\n3 cloves garlic\n1 tbsp tomato paste\n2 litres water\nMethod:\nSoak the beans overnight.\nFry the onion and the garlic, add the carrots.\nAdd the beans, the paste and the water, and simmer 90 minutes.\nSeason and serve hot.');
} else {
  say('03', '09:12', 'דנה', 'בוקר טוב לכולם! מי אופה בסוף השבוע?'); say('03', '09:20', 'נועם', 'אני. חלה, והיא תמיד מתייבשת עד מוצאי שבת. איך שומרים על חלה רכה?');
  say('03', '09:24', 'רות', 'מחליפים שליש מהמים בתפוח אדמה מבושל ומעוך. החלה שלי נשארת רכה שלושה ימים.'); say('03', '09:31', 'אדם', 'אני מורח שמן במקום ביצה, ועוטף במגבת כשהיא עוד חמה.'); say('03', '09:40', 'דנה', 'הטריק של רות עם תפוח האדמה עובד! ניסיתי בשבוע שעבר.');
  say('08', '18:02', 'רות', 'עוגת הלימון שלי, כמו שהבטחתי:\nעוגת לימון\nמצרכים:\n2 כוסות קמח\n1 כוס סוכר\n3 ביצים\n1/2 כוס שמן\n1 כפית אבקת אפייה\nגרידה מ-2 לימונים\nאופן ההכנה:\nמערבבים את הביצים והסוכר, מוסיפים את השמן והגרידה.\nמוסיפים את הקמח ואבקת האפייה ומערבבים.\nיוצקים לתבנית ואופים 45 דקות ב-170 מעלות.\nמצננים לפני שפורסים.');
  say('09', '10:15', 'נועם', 'זה נפלא https://summer-kitchen.example/recipes/onion-tart'); say('11', '20:41', 'אדם', 'הכנתי כבר פעמיים https://bread-at-home.example/focaccia-with-rosemary'); say('14', '08:08', 'דנה', 'לשבת https://summer-kitchen.example/recipes/baked-apples');
  say('17', '19:30', 'אדם', 'מרק השעועית של סבתא\nמצרכים:\n2 כוסות שעועית לבנה\n1 בצל\n2 גזרים\n3 שיני שום\n1 כף רסק עגבניות\n2 ליטר מים\nאופן ההכנה:\nמשרים את השעועית לילה.\nמטגנים את הבצל והשום, ומוסיפים את הגזר.\nמוסיפים את השעועית, הרסק והמים, ומבשלים 90 דקות.\nמתבלים ומגישים חם.');
}
const CHAT = L.join('\n');
const ANSWER = T('**Best answer:** Swap a third of the water for a boiled, mashed potato (Ruth, Weekend Bakers). Dana tried it and says it works: the challah stays soft for three days.\n\n**Other options mentioned:**\n• Brush with oil instead of egg, and wrap it in a towel while it is still warm (Adam).\n\nI’d start with Ruth’s potato: two people in the group have tried it.',
  '**התשובה הטובה ביותר:** להחליף שליש מהמים בתפוח אדמה מבושל ומעוך (רות, אופים בסופ״ש). דנה ניסתה ואומרת שזה עובד: החלה נשארת רכה שלושה ימים.\n\n**אפשרויות נוספות שהוזכרו:**\n• למרוח שמן במקום ביצה, ולעטוף במגבת כשהחלה עוד חמה (אדם).\n\nהייתי מתחיל מתפוח האדמה של רות: שניים בקבוצה כבר ניסו.');
const chatIn = p => p.evaluate(async ([text, group]) => {   // the chat, put in as an import puts it
  document.documentElement.setAttribute('data-env-copy', 'beta'); const msgs = waParse(text, group);
  window.waLoadAllMessages = async o => { return { messages: msgs.map(m => Object.assign({ chat: 'local:a' }, m)), chats: [{ id: 'local:a', group, count: msgs.length }], problems: [] }; };
  waSaveIndex([{ id: 'local:a', group, source: 'local', file: 'a.txt', size: text.length, count: msgs.length, first: msgs[0].date, last: msgs[msgs.length - 1].date, addedAt: Date.now() }]); updateWaMenuLabel(); return msgs.length; }, [CHAT, GROUP]);
const none = p => p.evaluate(() => { document.documentElement.setAttribute('data-env-copy', 'beta'); waSaveIndex([]); updateWaMenuLabel(); });
(async () => {
  const all = {};
  if (want(24)) { const k = await K.start({ lang, out: `24/${lang}/shots` }), { p } = k;
    await none(p); await k.menu('whatsapp', '#waAskItem');
    await p.evaluate(() => openWaAsk()); await k.snap('empty', 700); await k.box('addChat', '#waAskEmpty .help-btn');
    await p.evaluate(() => openWaSetup()); await k.snap('setup', 600); await k.box('file', '#waSetupOverlay button[onclick*="waFileIn"]');
    console.log(lang, 'messages', await chatIn(p)); await p.evaluate(() => { renderWaSources(); }); await k.scrollTo('#waSourceList', 420); await k.snap('loaded'); await k.box('chatRow', '#waSourceList > div');
    await p.evaluate(() => { closeM('waSetupOverlay'); document.getElementById('waAskEmpty').style.display = 'none'; document.getElementById('waAskCount').textContent = waAskCountLabel(); }); await k.snap('ask0'); await k.box('q', '#waAskInput'); await k.box('ask', '#waAskOverlay .help-btn[onclick="waAsk()"]');
    await p.evaluate(t => { document.getElementById('waAskInput').value = t; }, T('How do I keep challah soft?', 'איך שומרים על חלה רכה?')); await k.snap('ask1');
    await p.evaluate(a => { window.aiCall = () => new Promise(r => { window.__answer = () => r(a); }); waAsk(); }, ANSWER); await k.snap('reading', 600);
    await p.evaluate(() => window.__answer()); await k.snap('answer', 700); await k.box('answerBox', '#waAskAnswer > div'); await k.box('based', '#waAskAnswer details:last-of-type summary');
    await p.evaluate(() => { document.querySelector('#waAskAnswer details:last-of-type').open = true; }); await k.scrollTo('#waAskAnswer details:last-of-type', 330); await k.snap('messages'); await k.box('msgs', '#waAskAnswer details:last-of-type > div');
    all[24] = await k.done(); }
  if (want(25)) { const k = await K.start({ lang, out: `25/${lang}/shots` }), { p } = k;
    await chatIn(p); await k.menu('whatsapp', '#waLinksItem');
    await p.evaluate(() => { window.waHarvestSave = async () => {}; window.waHarvestLoad = async () => null; _waHarvest.loaded = false; });
    await p.evaluate(() => { document.getElementById('waLinksOverlay').classList.add('open'); _waScan.status = 'running'; _waScan.done = 1240; _waScan.total = 3180; _waScan.startedAt = Date.now() - 4000; _waScan.found = 1; const f = document.querySelector('#waLinksOverlay'); renderWaHarvest(); }); await k.snap('reading');
    await p.evaluate(async () => { _waScan.status = 'idle'; await openWaLinks(); await new Promise(r => setTimeout(r, 900)); _waScan.done = 3180; _waScan.startedAt = Date.now() - 9000; _waScan.savedAt = new Date().toISOString(); renderWaHarvest(); }); await k.snap('texts', 600);
    await k.box('tabs', '#waLinksBody .wa-tabs'); await k.box('row1', '#waLinksBody .wa-row'); await k.box('linksTab', '#waLinksBody .wa-tab:nth-child(2)'); await k.box('parse', '#waLinksBody .wa-row .wa-ctl.primary');
    const L2 = await p.evaluate(() => ({ t: _waHarvest.texts.length, l: _waHarvest.links.length })); console.log(lang, 'found', JSON.stringify(L2));
    await p.evaluate(() => waHarvestTab('links')); await k.snap('links'); await k.box('linkRow', '#waLinksBody .wa-row'); await k.box('import1', '#waLinksBody .wa-row .wa-ctl.primary'); await k.box('notInt', '#waLinksBody .wa-row .wa-acts .wa-ctl:last-child'); await k.box('tick1', '#waLinksBody .wa-row .wa-pick input'); await k.box('tick2', '#waLinksBody .wa-row:nth-of-type(n+2) .wa-pick input');
    await p.evaluate(() => { waToggleSel('link', 0); waToggleSel('link', 1); }); await k.snap('ticked'); await k.box('selbar', '#waLinksBody .wa-selbar'); await k.box('importSel', '#waLinksBody .wa-selbar .wa-ctl.primary');
    await p.evaluate(() => { waClearSel(); waHarvestTab('texts'); }); await k.snap('texts2'); await p.evaluate(() => waImportTextRecipe(0)); await k.snap('paste', 700); await k.box('parseBtn', '#freehandOverlay .btn-submit');
    await p.evaluate(({ r }) => { closeM('freehandOverlay'); document.getElementById('waLinksOverlay').classList.remove('open'); recipes.unshift(normalizeRecipe(Object.assign({ id: 990001, uid: 'uLemon', photo: '', updatedAt: Date.now(), createdAt: Date.now() }, r))); renderGrid(); openView(990001); }, { r: T({ name: 'Lemon cake', category: 'Dessert', time: '1 hr', prep: '1 hr', servings: '10', difficulty: 'Easy', ingredients: [['2 cups', 'flour'], ['1 cup', 'sugar'], ['3', 'eggs'], ['1/2 cup', 'oil'], ['1 tsp', 'baking powder'], ['', 'zest of 2 lemons']].map(x => ({ a: x[0], n: x[1] })), steps: ['Mix the eggs and the sugar, add the oil and the zest.', 'Add the flour and the baking powder and mix.', 'Pour into a tin and bake 45 minutes at 170 °C.', 'Leave to cool before slicing.'], notes: '' },
      { name: 'עוגת לימון', category: 'Dessert', time: 'שעה', prep: 'שעה', servings: '10', difficulty: 'Easy', ingredients: [['2 כוסות', 'קמח'], ['1 כוס', 'סוכר'], ['3', 'ביצים'], ['1/2 כוס', 'שמן'], ['1 כפית', 'אבקת אפייה'], ['', 'גרידה מ-2 לימונים']].map(x => ({ a: x[0], n: x[1] })), steps: ['מערבבים את הביצים והסוכר, מוסיפים את השמן והגרידה.', 'מוסיפים את הקמח ואבקת האפייה ומערבבים.', 'יוצקים לתבנית ואופים 45 דקות ב־170 מעלות.', 'מצננים לפני שפורסים.'], notes: '' }) }); await k.snap('open', 900);
    all[25] = await k.done(); }
  if (want(26)) { const k = await K.start({ lang, out: `26/${lang}/shots` }), { p } = k;
    await p.evaluate(() => { recipes.forEach(r => { r.diets = []; }); }); await k.menu('tidy', 'button[onclick*="aiTagAllDiets"]');
    p.evaluate(() => { aiTagAllDiets(); }).catch(() => {}); await k.snap('ask', 700); await k.box('ok', '#askOk'); await k.box('title', '#askOverlay .ask-title');
    await p.evaluate(() => { document.querySelectorAll('#askOverlay').forEach(o => o.remove()); window.__keepToast = 1; const n = recipes.length; toast('Tagging ' + n + ' recipes...', 60000); }); await k.snap('tagging', 600); await k.box('toast', '#toast');
    await p.evaluate(() => { const D = { 800031: ['Omnivore'], 800016: ['Carnivore', 'Keto'], 800011: ['Vegan', 'Vegetarian', 'Keto'] }; recipes.forEach(r => { const meat = /beef|cabbage rolls|רוסטביף|כרוב ממולאים/i.test(r.name); r.diets = D[r.id] || (meat ? ['Omnivore'] : ['Vegan', 'Vegetarian']); }); renderFilters(); renderGrid(); toast('\u2705 Tagged ' + recipes.length + ' recipes!', 60000); }); await k.snap('done', 600); await k.box('toast', '#toast');
    await p.evaluate(() => { const t = document.getElementById('toast'); t.classList.remove('show'); window.__keepToast = 0; });
    await k.snap('grid1'); await k.box('dietBtn', '#mobileDietBtn'); await p.evaluate(() => toggleMobilePanel('mobileDietPanel', 'mobileDietBtn')); await k.snap('dietOpen', 500); await k.box('veg', '#mobileDietPanel .mobile-check-item', T('Vegetarian', 'צמחוני'));
    await p.evaluate(() => { const c = document.querySelectorAll('#mobileDietPanel .mobile-check-item input')[2]; c.checked = true; toggleDietFilter('Vegetarian'); }); await k.snap('vegOn', 400); await p.evaluate(() => { const pn = document.getElementById('mobileDietPanel'); if (pn && getComputedStyle(pn).display !== 'none') toggleMobilePanel('mobileDietPanel', 'mobileDietBtn'); }); await k.snap('vegOnly', 500);
    await p.evaluate(() => { activeDiets.clear(); renderFilters(); renderGrid(); openView(recipes[1].id); }); await k.snap('view', 800); await k.scrollTo('#viewOverlay .recipe-actions', 560); await k.snap('view'); await k.box('editBtn', '#viewOverlay .recipe-actions button', T('Edit', 'עריכה')); await p.evaluate(() => { const id = recipes[1].id; try { closeM('viewOverlay'); } catch (e) {} openAddModal(id); }); await k.snap('edit', 700); await k.scrollTo('#f-diets', 420); await k.snap('edit'); await k.box('diets', '#f-diets');
    all[26] = await k.done(); }
  if (want(27)) { const k = await K.start({ lang, out: `27/${lang}/shots` }), { p } = k;
    const blank = [1, 2, 5];
    await k.menu('tidy', 'button[onclick*="autoFetchMissingPhotos"]'); await p.evaluate(b => { window.idbGetAll = async () => []; window.hydratePhotosFromIDB = async () => {}; window.recipesWithNoPhoto = async () => recipes.filter(r => !r.photo); window.__photos = recipes.map(r => r.photo); b.forEach(i => { recipes[i].photo = ''; }); renderGrid(); __tidy(); }, blank);
    await k.snap('grid0'); await p.evaluate(() => toggleDrop('moreDrop')); await p.evaluate(() => { document.querySelectorAll('#moreDrop .set-group').forEach(g => g.classList.remove('open')); }); await k.snap('more1'); await p.evaluate(() => moreGroup('tidy')); await k.snap('more2'); await p.evaluate(() => closeDrop('moreDrop'));
    await k.box('blank1', '.recipe-card, .card', K.HH[lang][1][0]);
    p.evaluate(() => { autoFetchMissingPhotos(); }).catch(() => {}); await k.snap('ask', 900); await k.box('ok', '#askOk'); await k.box('names', '#askOverlay .ask-body');
    await p.evaluate(t => { document.querySelectorAll('#askOverlay').forEach(o => o.remove()); window.__keepToast = 1; toastAction('🔍 1/3: ' + t, '\u23f9 Stop', () => {}, 60000); }, 'summer ratatouille'); await k.snap('search', 600); await k.box('stop', '#toast button');
    for (let i = 0; i < 3; i++) { await p.evaluate(([i, b, t]) => { recipes[b[i]].photo = window.__photos[b[i]]; renderGrid(); if (i < 2) toastAction('🔍 ' + (i + 2) + '/3: ' + t, '\u23f9 Stop', () => {}, 60000); else document.getElementById('toast').classList.remove('show'); }, [i, blank, ['', 'stuffed peppers', 'pickled cucumbers'][i + 1]]); await k.snap('got' + (i + 1), 500); }
    await p.evaluate(() => { window.__keepToast = 0; showNote('📸', waSay('✅ Fetched all {1} photos.', 3), waSay('Not what you wanted? ⚙️ → 💾 Backups and photos → “↩︎ Undo last auto-fetch” puts every one of them back.')); }); await k.snap('done', 600);
    await p.evaluate(() => { const o = document.querySelector('.modal-overlay.open, #askOverlay, #serviceErrorOverlay'); document.querySelectorAll('.modal-overlay.open').forEach(x => x.classList.remove('open')); document.querySelectorAll('#askOverlay').forEach(x => x.remove()); }); await k.snap('grid1'); await k.box('gear', 'button[onclick*="settingsDrop"]');
    await p.evaluate(() => { document.querySelectorAll('#settingsDrop .set-group').forEach(g => g.classList.remove('open')); toggleDrop('settingsDrop'); document.getElementById('autoFetchUndoItem').style.display = 'block'; }); await k.snap('set1'); await k.box('data', '#settingsDrop button[onclick*="settingsGroup(\'data\')"]');
    await p.evaluate(() => { settingsGroup('data'); document.getElementById('autoFetchUndoItem').style.display = 'block'; }); await k.snap('set2'); await k.box('undo', '#autoFetchUndoItem');
    all[27] = await k.done(); }
  console.log(lang, 'English left:', JSON.stringify(all, null, 1));
})().catch(e => { console.error(lang, e); process.exit(1); });
