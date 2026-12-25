// node page.js: the engine of the first twelve clips, made to be mounted for any clip, in one page -> pub/index.html
const fs = require('fs'); let e = fs.readFileSync('../clip11he/engine1.js', 'utf8').replace(/^<script>\n?/, '').replace(/<\/script>\s*$/, '');
const put = (a, b) => { if (!e.includes(a)) throw new Error('no place for ' + a); e = e.replace(a, () => b); };
put('(function () {\n', 'function mountClip(C) {\n  var KILL = new AbortController(), TIMERS = [];\n');
put('/*NARR*/{}', 'C.narr'); put('/*SFX*/{}', 'C.sfx'); put('/*HOLD*/{}', 'C.hold'); put("['s1', 's2', 's3', 's4', 's5', 's6', 's7']", 'C.order'); put('TAIL = 0.35', 'TAIL = 0.25'); put('TAIL_LAST = 1.7', 'TAIL_LAST = 1.45'); put('{ s1: 2.55 }', '{ s0: 0.85, s1: 0.35 }');
put("  $('len').textContent = Math.round(TOTAL);\n", '');
put("'Playing, with Jon’s voice.'", "'Playing, with ' + C.who + '’s voice.'");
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
const PICK = fs.existsSync('pub/words');   // "Which one is right?": versions of a word to choose from (pub/words/1a.mp3 …), while there are any
const list = JSON.parse(fs.readFileSync('pub/list.json', 'utf8'));
const STATE = JSON.parse(fs.readFileSync('state.json', 'utf8'));   // Tony's word on each clip, by language
const page = `<title>New how-to clips</title>
<meta name="claude:search" content="A viewer for fifteen short how-to videos of a recipe app, each in English and Hebrew: meal ideas, the work planner, sharing with other kitchens and family, recipes found in group chats, and tidying up the collection. Pick a clip from the list, play, pause and drag through it, and read what the narrator says line by line. Dark brown, like a small screening room.">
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
.pick { background: var(--panel); border-radius: 16px; padding: 16px 18px 18px; margin-bottom: 22px } .pick h2 { margin: 0 0 2px } .pick p { margin: 0 0 10px; color: var(--muted) }
.words { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr)); gap: 14px 28px } .words h3 { font: 700 17px/1.3 var(--body); margin: 0 0 4px }
.words button { display: grid; grid-template-columns: 40px minmax(0, 1fr); gap: 12px; align-items: center; width: 100%; min-height: 48px; padding: 5px 4px; text-align: start; font: 500 16px/1.35 var(--body); color: var(--fg); background: none; border: 0; border-top: 1px solid var(--line); cursor: pointer }
.words button b { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; border: 1.5px solid var(--gold); color: var(--gold); font-weight: 700 } .words button.on b { background: var(--gold); color: #2A1B14 }
button:focus-visible, input:focus-visible { outline: 3px solid var(--gold); outline-offset: 2px }
@media (hover: hover) { .lists button:hover, .said button:hover { background: var(--panel) } }
.wait { position: absolute; inset: 0; display: grid; place-items: center; color: var(--brown); font: 700 4.4cqw var(--body) }
${base}
${css('css_clip11.txt')}
${tailCss}
.stage[lang="he"] { --display: 'Frank Ruhl Libre', 'Playfair Display', Georgia, serif; --body: 'Heebo', 'DM Sans', system-ui, sans-serif }
.stage[lang="he"] .name { font-family: 'Playfair Display', Georgia, serif; direction: ltr } .stage[lang="he"] .cap { font-size: 3.6cqw }
.stage .title { left: 4cqw; right: 4cqw } #s0 .title .t2 { font-size: inherit; line-height: 1.12; text-wrap: balance } .stage .t1 { text-transform: none; letter-spacing: 0 }
.side { position: absolute; left: 2.2cqw; top: 6cqw; width: 26cqw; text-align: center; background: var(--brown); color: var(--cream); font: 700 3.1cqw/1.25 var(--body); padding: 1.8cqw 1.4cqw; border-radius: 2.4cqw }
.zoom { overflow: hidden }
</style>
<div class="page" id="page">
  <header class="top"><h1>New how-to clips</h1>
    <div class="seg" role="group" aria-label="Language of the clips"><button type="button" id="en" aria-pressed="true">English</button><button type="button" id="he" aria-pressed="false" lang="he">עברית</button></div></header>
${PICK ? `  <section class="pick" id="pick" hidden aria-labelledby="pickh">
    <h2 id="pickh">Two words: which one is right?</h2>
    <p>Tap to listen, and tell me the letter for each. A is what the clips say now.</p>
    <div class="words">
      <div><h3>Clip 16 · <bdi lang="he">השקט</bdi></h3>
        <button type="button" data-w="1a"><b>A</b><span>In the clip now</span></button>
        <button type="button" data-w="1b"><b>B</b><span>Shorter, with a very strong last syllable</span></button>
        <button type="button" data-w="1c"><b>C</b><span>Slower, the last syllable long and high</span></button>
        <button type="button" data-w="1d"><b>D</b><span>Other words: <bdi lang="he">ואת זמן השקט</bdi> (ha-she-ket)</span></button></div>
      <div><h3>Clips 24 and 25 · <bdi lang="he">ייצאו</bdi></h3>
        <button type="button" data-w="2a"><b>A</b><span>In the clips now</span></button>
        <button type="button" data-w="2b"><b>B</b><span>Hardly any vowel before the “ts”</span></button>
        <button type="button" data-w="2c"><b>C</b><span>Another recording</span></button>
        <button type="button" data-w="2d"><b>D</b><span>Other words: <bdi lang="he">הקישו על ייצוא צ׳אט</bdi></span></button></div>
    </div>
  </section>` : ''}
  <div class="cols">
    <section class="play" aria-label="The clip">
      <div class="stage" id="stage"><div class="wait">Opening the clip…</div></div>
      <div id="controls"></div>
    </section>
    <section>
      <nav class="lists" id="lists" aria-label="The clips"></nav>
    </section>
  </div>
</div>
<script>
${e}
{
  const LIST = ${JSON.stringify(list)}, ICON = '${icon}', NS = Object.keys(LIST).map(Number), $ = id => document.getElementById(id), mmss = t => Math.floor(t / 60) + ':' + ('0' + Math.floor(t % 60)).slice(-2);
  const STATE = ${JSON.stringify(STATE)};
  let n = NS[0], lang = 'en', live = null, job = 0; const kept = new Map();
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let word = null; const hush = () => { if (word) { word.a.pause(); word.b.classList.remove('on'); word = null; } };   // the two words' versions: one at a time, the clip stopped
  if ($('pick')) $('pick').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const same = word && word.b === b; hush(); if (same) return; const st = $('stop'); if (st) st.click();
    const w = word = { b: b, a: new Audio('words/' + b.dataset.w + '.mp3') }; b.classList.add('on'); const done = () => { if (word === w) hush(); }; w.a.onended = done; w.a.onerror = done; const q = w.a.play(); if (q) q.catch(done); };
  $('controls').addEventListener('click', hush);
  function lists() { const groups = {}; NS.forEach(k => { const c = LIST[k][lang]; (groups[c.group] = groups[c.group] || []).push(k); });
    $('lists').lang = lang; $('lists').dir = lang === 'he' ? 'rtl' : 'ltr';
    $('lists').innerHTML = Object.entries(groups).map(([g, ks]) => '<h2>' + esc(g) + '</h2>' + ks.map(k => '<button type="button" data-n="' + k + '"' + (k === n ? ' aria-current="true"' : '') + '><b>' + k + ' · ' + esc(LIST[k][lang].title) + (STATE[lang][k] ? ' <em class="' + (STATE[lang][k] === 'Approved' ? 'ok' : 'new') + '" dir="ltr">' + STATE[lang][k] + '</em>' : '') + '</b><i>' + mmss(LIST[k][lang].sec) + '</i></button>').join('')).join('');
    $('en').setAttribute('aria-pressed', lang === 'en'); $('he').setAttribute('aria-pressed', lang === 'he'); if ($('pick')) $('pick').hidden = lang !== 'he'; if (lang !== 'he') hush(); }
  const get = key => { if (!kept.has(key)) { const p = fetch('clips/' + key + '.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }); p.catch(() => kept.delete(key)); kept.set(key, p); if (kept.size > 4) kept.delete(kept.keys().next().value); } return kept.get(key); };
  async function open(k, L, quiet) {
    n = k; lang = L; const id = ++job; lists(); if (!quiet) { try { history.replaceState(null, '', '#clip' + n + '-' + lang); } catch (e) {} }
    if (live) { live.kill(); live = null; }
    $('stage').innerHTML = '<div class="wait">Opening the clip…</div>'; $('controls').innerHTML = '';
    let C; try { C = await get(n + '-' + lang); } catch (e) { if (id === job) $('stage').innerHTML = '<div class="wait">This clip did not open. Choose it again to retry.</div>'; return; }
    if (id !== job) return;
    const st = $('stage'); st.lang = lang; st.dir = lang === 'he' ? 'rtl' : 'ltr';
    st.innerHTML = C.html + '<div class="cap" id="cap" aria-live="polite"></div><div class="bar"><i id="bar"></i></div><button class="go" id="go" type="button" aria-label="Play the clip"><span>▶</span></button>';
    st.querySelectorAll('[data-src]').forEach(i => { i.src = i.dataset.src === '@icon' ? ICON : C.imgs[i.dataset.src]; }); st.querySelectorAll('[data-bg]').forEach(z => { z.style.backgroundImage = 'url(' + C.imgs[z.dataset.bg] + ')'; });
    const nx = NS[(NS.indexOf(n) + 1) % NS.length];
    $('controls').innerHTML = '<div class="seekrow"><input type="range" id="pos" min="0" max="100" step="0.01" value="0" aria-label="Where in the clip"><span id="time" class="time">0:00</span></div>'
      + '<div class="ctl"><button type="button" id="play">▶ Play</button><button type="button" id="stop" class="ghost">■ Stop</button><label for="snd"><input type="checkbox" id="snd" checked> Music and effects</label><button type="button" id="next" class="ghost next">Next clip</button></div>'
      + '<p class="note" id="msg">Sketch ' + n + ', read by ' + C.who + '.</p><ol class="said" id="said" lang="' + lang + '" dir="' + st.dir + '"></ol>';
    let rows = []; C.onScene = s => { rows.forEach(r => r.el && r.el.classList.toggle('now', r.k === s)); };
    live = mountClip(C);
    C.order.forEach((k2, i) => rows.push({ k: k2, t: live.starts[i], text: C.narr[k2].lines.join(' ') }));
    $('said').innerHTML = rows.map((r, i) => '<li><button type="button" data-i="' + i + '"><span>' + mmss(r.t) + '</span>' + esc(r.text) + '</button></li>').join('');
    [...$('said').querySelectorAll('button')].forEach((b, i) => { rows[i].el = b; }); rows[0].el.classList.add('now');
    $('said').onclick = ev => { const b = ev.target.closest('button'); if (b && live) live.go(rows[b.dataset.i].t + (b.dataset.i === '0' ? 0 : 0.05)); };
    $('next').onclick = () => { open(nx, lang); $('stage').scrollIntoView({ block: 'nearest' }); };
  }
  $('lists').onclick = ev => { const b = ev.target.closest('button'); if (b) { open(+b.dataset.n, lang); $('stage').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } };
  $('en').onclick = () => open(n, 'en'); $('he').onclick = () => open(n, 'he');
  const fromHash = () => { const m = /^#clip(\\d+)-(en|he)$/.exec(location.hash); return m && LIST[m[1]] ? [+m[1], m[2]] : null; };
  addEventListener('hashchange', () => { const h = fromHash(); if (h && (h[0] !== n || h[1] !== lang)) open(h[0], h[1], true); });
  const h = fromHash(); open(h ? h[0] : n, h ? h[1] : lang, true);
}
</script>
`;
fs.writeFileSync('pub/index.html', page); fs.mkdirSync('serve', { recursive: true });
fs.writeFileSync('pub/test.html', '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>body{margin:0}[hidden]{display:none!important}</style></head><body>' + page + '</body></html>');
console.log('page', Math.round(page.length / 1024) + ' KB');
