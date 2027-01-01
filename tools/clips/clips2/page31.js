// node page31.js: the review page of clips that have no voice yet (silent.js) -> pub31/index.html; made from page29.js
const fs = require('fs'); let e = fs.readFileSync('../clip11he/engine1.js', 'utf8').replace(/^<script>\n?/, '').replace(/<\/script>\s*$/, '');
const put = (a, b) => { if (!e.includes(a)) throw new Error('no place for ' + a); e = e.replace(a, () => b); };
put('(function () {\n', 'function mountClip(C) {\n  var KILL = new AbortController(), TIMERS = [];\n');
put('/*NARR*/{}', 'C.narr'); put('/*SFX*/{}', 'C.sfx'); put('/*HOLD*/{}', 'C.hold'); put("['s1', 's2', 's3', 's4', 's5', 's6', 's7']", 'C.order'); put('TAIL = 0.35', 'TAIL = 0.25'); put('TAIL_LAST = 1.7', 'TAIL_LAST = 1.45'); put('{ s1: 2.55 }', '{ s0: 0.85, s1: 0.35 }');
put("  $('len').textContent = Math.round(TOTAL);\n", '');
put("'Playing, with Jon’s voice.'", "'Playing. There is no voice yet: the words are under the picture.'");
put('setInterval(fill, 250);', 'TIMERS.push(setInterval(fill, 250));');
put("if (document.hidden) pause(); });", "if (document.hidden) pause(); }, { signal: KILL.signal });");
put("window.addEventListener('pagehide', function () { pause(); if (au) { try { au.removeAttribute('src'); au.load(); } catch (e) {} } });", "window.addEventListener('pagehide', function () { pause(); if (au) { try { au.removeAttribute('src'); au.load(); } catch (e) {} } }, { signal: KILL.signal });");
put("  function show(id) { ORDER.forEach", "  function show(id) { if (C.onScene) C.onScene(id); ORDER.forEach");
const tail = e.lastIndexOf('})();'); e = e.slice(0, tail) + `  return { total: TOTAL, starts: starts, lead: LD, go: function (t) { var was = state === 'playing' || state === 'loading'; pos = Math.max(0, Math.min(TOTAL, t)); if (was) startAt(pos); else { state = 'paused'; $('go').hidden = false; place(pos, false); buttons(); } },
    kill: function () { stopAll(); KILL.abort(); TIMERS.forEach(clearInterval); if (au) { try { au.removeAttribute('src'); au.load(); } catch (e) {} } if (urls) { URL.revokeObjectURL(urls.all); URL.revokeObjectURL(urls.voice); } } };
}
`;
const css = f => fs.readFileSync('../clip11he/' + f, 'utf8'); let base = css('css_base.txt'); base = base.slice(base.indexOf('.stage {')); let tailCss = css('css_tail.txt').split('\n').filter(l => !/^\.(ctl|note|card2|wrap)|^\.capture \.wrap/.test(l)).join('\n');
const icon = 'data:image/png;base64,' + fs.readFileSync('/home/user/tonys-recipes/icons/icon-512.png').toString('base64');
const old = JSON.parse(fs.readFileSync('pub/list.json', 'utf8')); fs.mkdirSync('pub31/clips', { recursive: true });
// [key, title, the scenes whose line is new, what to say about it, the lines with three readings]
const { C: SPEC } = require('./spec.js'), DONE = k => fs.existsSync(`pub/clips/${k}.json`);
const ABOUT = { 31: '🧰 Tools → 🐄 Butcher’s cow: find a cut on the drawing, its name in other countries, your own recipes with it, and onto the shopping list.', 32: '🧰 Tools → 🏺 Slow projects: start one, the shelf, its diary, and a reminder on this phone.', 33: 'From the red button on a recipe to the answer, and then advice of your own, on the floor it belongs to.', 34: '🛒 Shopping list: a second list, the + at the end of the bars, and a department of your own with its picture and colour.', 35: '🧰 Tools → 🧂 Spice merchant: what is in a mix, spoons for your own jar, what to use when a spice is missing, and the small sack in a recipe.', 36: 'The owl beside a step, all its questions on the fridge, and a question of your own. New pictures: the Hebrew is now as you wrote it in the form.', 37: 'In the recipe editor: the owl beside B and the link button, a question of your own for one ingredient or one step, and back to the recipe.', 38: 'The page a recipe was scanned from: 📸 Show Original, for the whole kitchen, and inside a collection too.', 39: 'The small keys that come up for a number: change all of it or only the end, a fraction in the shopping list, and where else they come.', 40: '🧰 Tools → 🐟 The fishmonger’s stall: fish on ice, those with few bones, one fish from top to bottom, is it fresh, and the small fish in a recipe.', 41: '🧰 Tools → 🥚 The egg: from runny to hard, its size and where it comes from, the time that runs at the top, and the small egg in a recipe.', 29: 'The Hebrew of the shopping list clip that is already in the app in English. Its pictures are new; only its voice is missing.', 30: 'The Hebrew of the clip about the list’s own icon. Its pictures are new; only its voice is missing.' };
const readings = (n, only) => Object.fromEntries(SPEC[n].scenes.map((x, i) => ['s' + i, x.say[1]]).filter(([k]) => !only || only.includes(k)));
const NEW = [31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 29, 30].flatMap(n => (n < 31 ? ['he'] : ['en', 'he']).map(l => [n + '-' + l, 0, {}, ABOUT[n], {}])).filter(x => DONE(x[0]));
const LIST = NEW.map(([key, title, lines, did, alts]) => { const [n, lang] = key.split('-'); fs.copyFileSync(`pub/clips/${key}.json`, `pub31/clips/${key}.json`);
  const C = JSON.parse(fs.readFileSync(`pub31/clips/${key}.json`, 'utf8'));
  const LD = { s0: .85, s1: .35 }, sec = C.order.reduce((a, k, i) => a + (LD[k] ?? .3) + C.narr[k].dur + (C.hold[k] || 0) + (i === C.order.length - 1 ? 1.45 : .25), 0); return { key, n: +n, lang, title: title || old[n][lang].title, lines, did, alts, sec: +sec.toFixed(1) }; });
const OWN = '.stage[lang="he"] { --display: \'Frank Ruhl Libre\', \'Playfair Display\', Georgia, serif; --body: \'Heebo\', \'DM Sans\', system-ui, sans-serif }\n.stage[lang="he"] .name { font-family: \'Playfair Display\', Georgia, serif; direction: ltr } .stage[lang="he"] .cap { font-size: 3.6cqw }\n.stage .title { left: 4cqw; right: 4cqw } #s0 .title .t2 { font-size: inherit; line-height: 1.12; text-wrap: balance } .stage .t1 { text-transform: none; letter-spacing: 0 }\n.side { position: absolute; left: 2.2cqw; top: 6cqw; width: 26cqw; text-align: center; background: var(--brown); color: var(--cream); font: 700 3.1cqw/1.25 var(--body); padding: 1.8cqw 1.4cqw; border-radius: 2.4cqw }\n.zoom { overflow: hidden }\n', OWNHE = '\n';
const page = `<title>New clips before the voices</title>
<meta name="claude:search" content="A review page for short how-to videos of a recipe app, in English and in Hebrew, before their voices are recorded: a butcher’s cow, slow projects such as pickles and biltong, a kitchen fire brigade, more shopping lists, a spice stall, an owl that says why, a question of one’s own beside an ingredient, the handwritten page a recipe was scanned from, small number keys, a fishmonger’s stall, and an egg timer. Play a clip, read its words under the picture, jump to any line, then tick it as approved or write what to change. Dark brown, like a small screening room.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Frank+Ruhl+Libre:wght@500;700&family=Heebo:wght@400;500;700&family=Playfair+Display:wght@600;700&display=swap">
<style>
:root { color-scheme: dark; --bg: #2A1B14; --fg: #F7EEE2; --muted: #CDB9A6; --line: #52392C; --accent: #E8703A; --panel: #38261D; --on-accent: #22140D;
  --cream: #FAF7F2; --ink: #1C1A18; --terra: #C1440E; --brown: #5C3D2E; --gold: #DDB354; --card: #FFFFFF; --green: #2E7D32; --st-muted: #6F6A60; --st-line: #E8E0D5; --tint: #FBEADF; --bezel: #2A211C;
  --shade: rgba(60, 35, 20, .22); --wash: rgba(193, 68, 14, .2); --display: 'Playfair Display', Georgia, 'Times New Roman', serif; --body: 'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif; --ease: cubic-bezier(.2, .8, .2, 1) }
* { box-sizing: border-box; min-width: 0 }
body { background: var(--bg); color: var(--fg); font: 16px/1.5 var(--body); overflow-x: clip }
.page { max-width: 1180px; margin: 0 auto; padding-block: 22px 48px; padding-left: max(4vw, 16px, env(safe-area-inset-left, 0px)); padding-right: max(4vw, 16px, env(safe-area-inset-right, 0px)) }
.top { display: flex; flex-wrap: wrap; gap: 12px 20px; align-items: center; justify-content: space-between; margin-bottom: 16px }
h1 { font: 700 clamp(1.6rem, 4.6vw, 2.3rem)/1.1 var(--display); margin: 0; text-wrap: balance }
.seg { display: flex; border: 1.5px solid var(--line); border-radius: 999px; padding: 3px }
.seg button { font: 700 15px/1 var(--body); color: var(--fg); background: none; border: 0; border-radius: 999px; min-height: 40px; padding: 0 18px; cursor: pointer }
.seg button[aria-pressed=true] { background: var(--gold); color: #2A1B14 }
.cols { display: grid; grid-template-columns: minmax(0, 1fr); gap: 22px }
@media (min-width: 900px) { .cols { grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: 34px } .play { position: sticky; top: 16px; align-self: start } }
.play { display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 640px; justify-self: center }
.ctl { display: flex; flex-wrap: wrap; gap: 10px 14px; align-items: center }
.ctl button { font: 700 16px/1 var(--body); background: var(--accent); color: var(--on-accent); border: 0; border-radius: 999px; min-height: 44px; padding: 0 20px; cursor: pointer }
.ctl button.ghost { background: transparent; color: var(--fg); border: 1.5px solid var(--line) }
.ctl label { display: flex; gap: 8px; align-items: center; color: var(--muted); min-height: 44px } .ctl input { width: 20px; height: 20px; accent-color: var(--accent) }
.ctl .next { margin-inline-start: auto }
.note { margin: 0; color: var(--muted); font-size: 14px; min-height: 1.5em }
h2 { font: 700 1.15rem/1.2 var(--body); margin: 22px 0 6px } .lists h2:first-child { margin-top: 0 }
.lists button { display: flex; width: 100%; gap: 12px; align-items: baseline; justify-content: space-between; text-align: start; font: 500 16px/1.35 var(--body); color: var(--fg); background: none; border: 0; border-top: 1px solid var(--line); padding: 12px 10px; min-height: 48px; cursor: pointer }
.lists button b { font-weight: 500 } .lists button i { font-style: normal; color: var(--muted); font-variant-numeric: tabular-nums; flex: none; font-size: 14px }
.lists em { font: 700 13px/1 var(--body); padding: 3px 8px; border-radius: 999px; margin-inline-start: 6px; white-space: nowrap } .lists em.ok { color: #BFE3B4; border: 1px solid #5F8A57 } .lists em.new { color: #2A1B14; background: var(--gold) }
.lists button[aria-current=true] { background: var(--panel); box-shadow: inset 0 0 0 2px var(--gold); border-radius: 10px; border-top-color: transparent } .lists button[aria-current=true] b { font-weight: 700 }
.said { margin: 6px 0 0; padding: 0; list-style: none } .said button { display: grid; grid-template-columns: 3.2em minmax(0, 1fr); gap: 8px; width: 100%; text-align: start; font: 400 15.5px/1.5 var(--body); color: var(--fg); background: none; border: 0; padding: 7px 4px; cursor: pointer; border-radius: 8px }
.said button span { color: var(--gold); font-variant-numeric: tabular-nums } .said .now { background: var(--panel) }
.said[lang=he] button { font-family: 'Heebo', var(--body) }
.lists button.done b::after { content: ' ✓'; color: #9BD08C; font-weight: 700 }
@media (max-width: 899px) { .cols > section:last-child { order: -1 } .lists h2 { display: none } }
.lead { margin: 0 0 18px; color: var(--muted); max-width: 60ch }
.said button.fresh { background: rgba(221, 179, 84, .13); box-shadow: inset 0 0 0 1.5px var(--gold) } .said button.fresh.now { background: rgba(221, 179, 84, .24) } .said li + li { margin-top: 3px } .said button { padding-inline: 10px } .said mark { background: var(--gold); color: #2A1B14; border-radius: 4px; padding: 0 4px }
.word { background: var(--panel); border-radius: 14px; padding: 14px 16px 16px; margin-top: 14px; display: grid; gap: 10px } .word label.ok { display: flex; gap: 12px; align-items: center; font-weight: 700; min-height: 44px; cursor: pointer } .word input { width: 26px; height: 26px; accent-color: #6DA85C; flex: none }
.word .did { margin: 0 } .alts { display: grid; gap: 12px } .alts h3 { font: 700 16px/1.45 'Heebo', var(--body); margin: 0 0 6px } .alts div { display: flex; flex-wrap: wrap; gap: 8px } .alts span { display: flex; align-items: center; border: 1.5px solid var(--line); border-radius: 999px; padding-inline-start: 4px } .alts span:has(input:checked) { border-color: var(--gold); background: rgba(221, 179, 84, .16) } .alts button { min-width: 44px; min-height: 44px; font: 700 16px/1 var(--body); color: var(--gold); background: none; border: 0; border-radius: 999px; cursor: pointer; padding: 0 10px } .alts label { display: flex; align-items: center; gap: 8px; min-height: 44px; padding-inline-end: 14px; cursor: pointer; font-size: 15px } .alts input { width: 20px; height: 20px; accent-color: var(--gold) }
.film { width: 100%; height: 100%; display: block; background: #FAF7F2 } .wait progress { display: block; width: 46cqw; margin: 2cqw auto 0; accent-color: #C1440E } .word textarea { width: 100%; min-height: 76px; font: 16px/1.45 'Heebo', var(--body); color: var(--fg); background: var(--bg); border: 1.5px solid var(--line); border-radius: 10px; padding: 10px 12px; resize: vertical } .word .kept { color: var(--muted); font-size: 14px; min-height: 1.4em; margin: 0 }
.pick { background: var(--panel); border-radius: 16px; padding: 16px 18px 18px; margin-bottom: 22px } .pick h2 { margin: 0 0 2px } .pick p { margin: 0 0 10px; color: var(--muted) }
.words { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr)); gap: 14px 28px } .words h3 { font: 700 17px/1.3 var(--body); margin: 0 0 4px }
.words button { display: grid; grid-template-columns: 40px minmax(0, 1fr); gap: 12px; align-items: center; width: 100%; min-height: 48px; padding: 5px 4px; text-align: start; font: 500 16px/1.35 var(--body); color: var(--fg); background: none; border: 0; border-top: 1px solid var(--line); cursor: pointer }
.words button b { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; border: 1.5px solid var(--gold); color: var(--gold); font-weight: 700 } .words button.on b { background: var(--gold); color: #2A1B14 }
button:focus-visible, input:focus-visible { outline: 3px solid var(--gold); outline-offset: 2px }
@media (hover: hover) { .lists button:hover, .said button:hover { background: var(--panel) } }
.wait { position: absolute; inset: 0; display: grid; place-items: center; color: var(--brown); font: 700 4.4cqw var(--body) }
${base}
</style>
<style id="clipcss"></style>
<div class="page" id="page">
  <header class="top"><h1>New clips, before the voices</h1></header>
  <p class="lead">Nine new clips in English and in Hebrew, and the Hebrew of two that are already in the app. There is no voice yet: the words stand under the picture for about as long as it takes to say them, and the voices are recorded later in January. Tap a line to go to it. Nothing has to be ticked now: Approved is for when you have heard them. Notes are welcome at any time.</p>
  <div class="cols">
    <section class="play" aria-label="The clip">
      <div class="stage" id="stage"><div class="wait">Opening the clip…</div></div>
      <div id="controls"></div>
      <div class="word" id="word" hidden><p class="did"><b>About it.</b> <span id="did" dir="auto"></span></p><div class="alts" id="alts" hidden></div><label class="ok" for="okTick"><input type="checkbox" id="okTick"> <span>Approved</span></label><textarea id="okNote" dir="auto" aria-label="What to change in this clip" placeholder="What to change, if anything"></textarea><p class="kept" id="kept" role="status"></p></div>
    </section>
    <section>
      <nav class="lists" id="lists" aria-label="The clips"></nav>
    </section>
  </div>
</div>
<script>
${e}
{
  const LIST = ${JSON.stringify(LIST)}, ICON = '${icon}', $ = id => document.getElementById(id), mmss = t => Math.floor(t / 60) + ':' + ('0' + Math.floor(t % 60)).slice(-2);
  const CSS11 = ${JSON.stringify(css('css_clip11.txt'))}, TAIL = ${JSON.stringify(tailCss + OWNHE)}, TAILNEW = ${JSON.stringify(OWN)};
  let cur = LIST[0], live = null, job = 0, words = {}, db = null; const kept = new Map(), waiting = {};
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;'), at = key => LIST.find(c => c.key === key);
  function lists() { const row = c => '<button type="button" data-k="' + c.key + '" lang="' + c.lang + '" dir="' + (c.lang === 'he' ? 'rtl' : 'ltr') + '"' + (c === cur ? ' aria-current="true"' : '') + ' class="' + (!c.did || (words[c.key] || {}).ok ? 'done' : '') + '"><b>' + c.n + ' · ' + esc(c.title) + '</b><i>' + mmss(c.sec) + '</i></button>'; $('lists').innerHTML = '<h2>The clips</h2>' + LIST.map(row).join(''); }
  const st0 = c => { $('stage').lang = c.lang; $('stage').dir = 'ltr'; };
  const get = key => { if (!kept.has(key)) { const p = fetch('clips/' + key + '.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }); p.catch(() => kept.delete(key)); kept.set(key, p); if (kept.size > 3) kept.delete(kept.keys().next().value); } return kept.get(key); };
  function word() { const w = words[cur.key] || {}; $('word').hidden = !cur.did; $('did').textContent = cur.did || ''; alts(); $('okTick').checked = !!w.ok; if (document.activeElement !== $('okNote')) $('okNote').value = w.note || ''; }
  // two more readings of a new line: hear each, choose one (A is the one in the clip)
  let ear = null; const hush = () => { if (ear) { ear.pause(); ear = null; } $('alts').querySelectorAll('button').forEach(b => { b.textContent = '▶'; }); };
  function alts() { const w = words[cur.key] || {}, A = Object.entries(cur.alts || {}), box = $('alts'); box.hidden = !A.length; if (box.dataset.k !== cur.key) { box.dataset.k = cur.key; box.innerHTML = A.map(([s, t]) => '<section><h3 dir="rtl" lang="he">' + esc(t) + '</h3><div role="radiogroup" aria-label="Which reading">' + ['A', 'B', 'C'].map(x => '<span><button type="button" data-s="' + s + '" data-x="' + x + '" aria-label="Play reading ' + x + '">▶</button><label for="r' + s + x + '"><input type="radio" name="r' + s + '" id="r' + s + x + '" value="' + x + '"> ' + (x === 'A' ? 'A, in the clip' : x) + '</label></span>').join('') + '</div></section>').join(''); }
    A.forEach(([s]) => { const r = $('r' + s + ((w.pick || {})[s] || 'A')); if (r) r.checked = true; }); }
  $('alts').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const on = b.textContent === '■'; hush(); if (on) return; if (live && /Pause/.test(($('play') || {}).textContent || '')) $('play').click(); b.textContent = '■'; const a = ear = new Audio('alt/' + cur.n + '-' + b.dataset.s + '-' + b.dataset.x + '.mp3'); a.onended = () => { if (ear === a) hush(); }; a.onerror = () => { if (ear === a) { hush(); $('kept').textContent = 'This reading did not open. Try again.'; } }; a.play().catch(() => { if (ear === a) hush(); }); };
  $('alts').onchange = () => change(0);
  const picks = () => { const p = {}; Object.keys(cur.alts || {}).forEach(s => { const r = $('alts').querySelector('input[name=r' + s + ']:checked'); p[s] = r ? r.value : 'A'; }); return p; };
  // an ordinary video: brought in whole first (some phones will not play it piece by piece from here), with its progress; else straight from its address
  async function film(c, id) { const st = $('stage'), wait = st.querySelector('.wait'); wait.innerHTML = '<div>Opening the video…<progress max="1" value="0"></progress></div>'; let src = c.film;
    if (!films.has(c.key)) { try { const r = await fetch(c.film); if (!r.ok) throw new Error(r.status); const all = +c.bytes, R = r.body.getReader(), parts = []; let got = 0; for (;;) { const { done, value } = await R.read(); if (done) break; parts.push(value); got += value.length; const p = wait.querySelector('progress'); if (p) p.value = Math.min(1, got / all); } films.set(c.key, URL.createObjectURL(new Blob(parts, { type: 'video/mp4' }))); } catch (e) {} }
    if (id !== job) return; src = films.get(c.key) || c.film; st.innerHTML = '<video class="film" id="film" controls playsinline preload="auto" poster="' + c.poster + '" src="' + src + '"></video>'; $('controls').innerHTML = '<p class="note">Read by Danit. Press ▶ on the picture.</p>'; }
  const films = new Map();
  async function open(c, quiet) {
    hush();
    keepNow(); cur = c; const id = ++job; lists(); word(); $('kept').textContent = ''; if (!quiet) { try { history.replaceState(null, '', '#clip' + c.key); } catch (e) {} }
    if (live) { live.kill(); live = null; }
    $('stage').innerHTML = '<div class="wait">Opening the clip…</div>'; $('controls').innerHTML = '';
    if (c.film) { $('clipcss').textContent = ''; st0(c); return film(c, id); }
    let C; try { C = await get(c.key); } catch (e) { if (id === job) $('stage').innerHTML = '<div class="wait">This clip did not open. Choose it again to retry.</div>'; return; }
    if (id !== job) return;
    $('clipcss').textContent = C.css ? C.css + TAIL : CSS11 + TAIL + TAILNEW;
    const st = $('stage'); st.lang = c.lang; st.dir = c.lang === 'he' ? 'rtl' : 'ltr';
    st.innerHTML = C.html + '<div class="cap" id="cap" aria-live="polite"></div><div class="bar"><i id="bar"></i></div><button class="go" id="go" type="button" aria-label="Play the clip"><span>▶</span></button>';
    st.querySelectorAll('[data-src]').forEach(i => { i.src = i.dataset.src === '@icon' ? ICON : C.imgs[i.dataset.src]; }); st.querySelectorAll('[data-bg]').forEach(z => { z.style.backgroundImage = 'url(' + C.imgs[z.dataset.bg] + ')'; });
    const k = Object.keys(c.lines).length;
    $('controls').innerHTML = '<div class="seekrow"><input type="range" id="pos" min="0" max="100" step="0.01" value="0" aria-label="Where in the clip"><span id="time" class="time">0:00</span></div>'
      + '<div class="ctl"><button type="button" id="play">▶ Play</button><button type="button" id="stop" class="ghost">■ Stop</button><button type="button" id="hear" class="ghost">' + (k > 1 ? 'Hear the first changed line' : 'Hear the changed line') + '</button><label for="snd"><input type="checkbox" id="snd" checked> Music and effects</label></div>'
      + '<p class="note" id="msg">No voice yet, only music and effects. Tap a line to go to it.</p><ol class="said" id="said" lang="' + c.lang + '" dir="' + st.dir + '"></ol>';
    if (!k) $('hear').remove();
    let rows = []; C.onScene = s => { rows.forEach(r => r.el && r.el.classList.toggle('now', r.k === s)); };
    live = mountClip(C);
    C.order.forEach((k2, i) => rows.push({ k: k2, t: live.starts[i], text: C.narr[k2].lines.join(' ') }));
    const show = r => { let h = esc(r.text); (c.lines[r.k] || []).forEach(w => { const i = h.lastIndexOf(w); h = h.slice(0, i) + '<mark>' + w + '</mark>' + h.slice(i + w.length); }); return h; };
    $('said').innerHTML = rows.map((r, i) => '<li><button type="button" data-i="' + i + '"' + (c.lines[r.k] ? ' class="fresh"' : '') + '><span>' + mmss(r.t) + '</span><div>' + show(r) + '</div></button></li>').join('');
    [...$('said').querySelectorAll('button')].forEach((b, i) => { rows[i].el = b; }); rows[0].el.classList.add('now');
    const from = i => { if (!live) return; const on = /Pause/.test($('play').textContent); live.go(rows[i].t + (i ? 0.05 : 0)); if (!on) $('play').click(); };
    $('said').onclick = ev => { const b = ev.target.closest('button'); if (b) from(+b.dataset.i); };
    if ($('hear')) $('hear').onclick = () => { from(rows.findIndex(r => c.lines[r.k])); $('stage').scrollIntoView({ block: 'nearest' }); };
  }
  $('lists').onclick = ev => { const b = ev.target.closest('button'); if (b) { open(at(b.dataset.k)); $('stage').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } };
  // The word on each clip: kept for this page (its database); without one, only on this device
  const mine = () => { try { return JSON.parse(localStorage.getItem('clip31a') || '{}'); } catch (e) { return {}; } };
  let timer = 0, key = '';
  function keepNow() { if (!timer) return; clearTimeout(timer); timer = 0; save(key); }
  function save(k) { const w = words[k]; try { localStorage.setItem('clip31a', JSON.stringify(words)); } catch (e) {} if (!db) { if (k === cur.key) $('kept').textContent = 'Kept on this device only.'; return; }
    waiting[k] = (waiting[k] || Promise.resolve()).then(() => db.doc('clip31a/' + k).set({ ok: !!w.ok, note: w.note || '', pick: w.pick || {} })).then(() => { if (k === cur.key) $('kept').textContent = 'Saved.'; }, () => { if (k === cur.key) $('kept').textContent = 'Not saved. Try again.'; }); }
  function change(ms) { key = cur.key; words[key] = { ok: $('okTick').checked, note: $('okNote').value.trim(), pick: picks() }; $('kept').textContent = 'Saving…'; clearTimeout(timer); timer = setTimeout(() => { timer = 0; save(key); }, ms); }
  $('okTick').onchange = () => { change(0); lists(); }; $('okNote').oninput = () => change(800); $('okNote').onblur = keepNow; addEventListener('pagehide', keepNow);
  words = mine();
  (async () => { try { db = window.claude && await claude.use('db'); if (!db) return; db.collection('clip31a').onSnapshot(s => { s.docs.forEach(d => { if (!(timer && key === d.id)) { const v = d.data(); words[d.id] = { ok: !!v.ok, note: String(v.note || ''), pick: v.pick || {} }; } }); lists(); word(); }); } catch (e) { db = null; } })();
  const fromHash = () => { const m = /^#clip(\\d+-(?:en|he))$/.exec(location.hash); return m && at(m[1]); };
  addEventListener('hashchange', () => { const h = fromHash(); if (h && h !== cur) open(h, true); });
  open(fromHash() || cur, true);
}
</script>
`;
const cut = page.indexOf('</style>\n<style id="clipcss">'), whole = '<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n' + page.slice(0, cut) + 'body { margin: 0; padding-top: env(safe-area-inset-top, 0px); padding-bottom: env(safe-area-inset-bottom, 0px) } [hidden] { display: none !important }\n' + page.slice(cut).replace('<div class="page"', '</head><body>\n<div class="page"') + '</body></html>';
fs.writeFileSync('pub31/index.html', whole);
fs.writeFileSync('pub31/test.html', whole);
console.log('page', Math.round(page.length / 1024) + ' KB');
