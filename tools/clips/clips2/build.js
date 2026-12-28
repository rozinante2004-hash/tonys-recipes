// node build.js [clip…]: spec.js + the pictures + the voices -> pub/clips/<n>-<lang>.json (played by pub/index.html)
const fs = require('fs'), { execFileSync } = require('child_process'); const { C, TAG } = require('./spec.js');
const SW = 35, SH = 75.74, SX = 32.5, SY = 4.9, PW = 390, PH = 844, pct = (v, of) => (v / of * 100).toFixed(2) + '%', only = process.argv.slice(2);
fs.mkdirSync('pub/clips', { recursive: true }); fs.mkdirSync('webp', { recursive: true }); const index = fs.existsSync('pub/list.json') ? JSON.parse(fs.readFileSync('pub/list.json')) : {};
const webp = f => { const o = 'webp/' + f.replace(/\//g, '_') + '.webp'; if (!fs.existsSync(o) || fs.statSync(o).mtimeMs < fs.statSync(f).mtimeMs) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', f, '-c:v', 'libwebp', '-quality', '80', o]); return 'data:image/webp;base64,' + fs.readFileSync(o).toString('base64'); };
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
for (const n in C) { if (only.length && !only.includes(n)) continue; for (const [Li, lang] of [[0, 'en'], [1, 'he']]) {
  { const miss = C[n].scenes.map((x, i) => i).filter(i => !fs.existsSync(`voice/${n}/${lang}/clean/s${i}.json`)); if (miss.length) { console.log(n, lang, 'NOT BUILT, no voice yet for scenes', miss.join(', ')); continue; } }
  const S = C[n], dir = `${n}/${lang}/shots/`, R = JSON.parse(fs.readFileSync(dir + 'rects.json', 'utf8')), imgs = new Set(), narr = {}, sfx = {}, hold = {}, order = []; let html = '', cur = null;
  const box = ([x, y, w, h], pad) => `left:${pct(x - pad, PW)};top:${pct(y - pad, PH)};width:${pct(w + 2 * pad, PW)};height:${pct(h + 2 * pad, PH)}`;
  const need = r => { if (!R[r]) throw new Error(`${n}/${lang}: no box ${r}`); return R[r]; };
  const zoom = (r, shot, mark, off) => { const e = need(r), t = R[r + '_t'] || e; let [x, y, w, h] = [t[0] - 9, t[1] - 8, t[2] + 18, t[3] + 16]; imgs.add(shot);
    const k = Math.min(0.2, 26.5 / w, 9.5 / h), bw = Math.max(12, w * k + 1.6), bh = Math.max(7.6, h * k + 1.6), cx = x + w / 2, cy = y + h / 2, right = cx > PW / 2;
    const left = right ? 70 : 30.2 - bw, top = Math.max(2, Math.min(80 - bh, SY + cy / PH * SH - bh / 2));
    return `<div class="zoom" data-mark="${mark}" data-off="${off}" data-bg="${shot}" style="left:${left.toFixed(1)}cqw;top:${top.toFixed(1)}cqw;width:${bw.toFixed(1)}cqw;height:${bh.toFixed(1)}cqw;background-size:${(PW * k).toFixed(2)}cqw auto;background-position:${((bw - 1.4) / 2 - cx * k).toFixed(2)}cqw ${((bh - 1.4) / 2 - cy * k).toFixed(2)}cqw"></div>`; };
  const img = (s, cls, mark, off) => { if (!fs.existsSync(dir + s + '.jpg')) throw new Error(`${n}/${lang}: no picture ${s}`); imgs.add(s); return `<img class="shot ${cls || ''}"${mark ? ` data-mark="${mark}" data-off="${off}"` : ''} data-src="${s}" alt="">`; };
  S.scenes.forEach((s, i) => { const k = 's' + i, v = JSON.parse(fs.readFileSync(`voice/${n}/${lang}/clean/s${i}.json`, 'utf8')), t = v.ch, marks = {}, fx = [], outer = []; order.push(k);
    let li = t.length - 1; while (li > 0 && !/\p{L}/u.test(t[li])) li--;
    const dur = +Math.min(v.len, v.en[li] + 0.2).toFixed(2), lines = t.split(/(?<=[.?!])\s+/), cues = []; let from = 0, last = 0; for (const l of lines) { const j = t.indexOf(l, from); cues.push(+v.st[j].toFixed(2)); from = j + l.length; }
    const inner = [];
    if (i === 0) { const T = S.title[Li], len = T.replace(/^\S+\s/, '').length, size = len <= 14 ? 10.4 : len <= 22 ? 8.6 : len <= 30 ? 7.2 : 6.4;
      html += `<section class="scene on" id="s0"><img class="logo open" data-src="@icon" alt=""><div class="title tpop" style="--d:.7s"><div class="t1">${esc(S.kicker[Li])}</div><div class="t2" style="font-size:${size}cqw">${esc(T)}</div><div class="t3">${esc(S.sub[Li])}</div></div></section>`; hold[k] = 0.05; sfx[k] = [[0.05, 'chime'], [0.7, 'pop']]; }
    else { cur = s.start || cur; inner.push(img(cur)); if (i === 1) fx.push([0.05, 'whoosh']);
      (s.steps || []).forEach((q, qi) => { const m = 'm' + qi, j = t.indexOf(q.at[Li]); if (j < 0) throw new Error(`${n}/${lang}/${k}: "${q.at[Li]}" is not in the text`); const off = q.off || 0, at = +v.st[j].toFixed(2); marks[m] = at; let end = at + off + .7;
        if (q.tap) { const [x, y, w, h] = need(q.tap), th = R[q.tap + '_t']; const tx = th && w > 200 ? th[0] + th[2] / 2 : x + w / 2; inner.push(`<div class="tap" data-mark="${m}" data-off="${(off - .15).toFixed(2)}" style="left:${pct(tx, PW)};top:${pct(y + h / 2, PH)}"></div>`); fx.push([[m, off - .15], 'tick']); if (!q.nozoom) outer.push(zoom(q.tap, q.from || q.shot || cur, m, (off - .35).toFixed(2))); }
        if (q.zoom) outer.push(zoom(q.zoom, cur, m, (off - .2).toFixed(2)));
        if (q.to) { const o = q.tap ? off + .35 : off; inner.push(img(q.to, q.slide ? 'slide' : 'swapin', m, o.toFixed(2))); cur = q.to; end = at + o + 1.15; if (!q.quiet && !q.tap) fx.push([[m, o], q.sfx || (q.slide ? 'whoosh' : 'pop')]); if (q.sfx2) fx.push([[m, o + .1], q.sfx2]); }
        if (q.ring) { inner.push(`<div class="ring fade" data-mark="${m}" data-off="${(off + (q.to ? .15 : 0)).toFixed(2)}" style="${box(need(q.ring), 5)}"></div>`); end = Math.max(end, at + off + 1.1); }
        last = Math.max(last, end); });
      const tag = s.tag ? `<div class="side">${esc(s.tag[Li])}</div>` : '';
      html += `<section class="scene" id="${k}"><div class="phone${i === 1 ? ' pin' : ''}"${i === 1 ? ' style="--d:0s"' : ''}><div class="screen">${inner.join('')}</div></div>${outer.join('')}${tag}</section>`; hold[k] = +Math.min(s.maxHold ?? 1.9, Math.max(s.rest || 0.3, last - dur)).toFixed(2); sfx[k] = fx; }
    narr[k] = { dur, lines: lines.map(l => l.replace(/-(?=[A-Za-z])/g, '-\u2060')), cues, marks, audio: 'data:audio/mpeg;base64,' + v.audio }; });
  { const v = JSON.parse(fs.readFileSync(`voice/${n}/${lang}/clean/s7.json`, 'utf8')), t = v.ch; const lines = t.split(/(?<=[.?!])\s+/), cues = []; let from = 0; for (const l of lines) { const j = t.indexOf(l, from); cues.push(+v.st[j].toFixed(2)); from = j + l.length; } let li = t.length - 1; while (!/\p{L}/u.test(t[li])) li--;
    order.push('s7'); narr.s7 = { dur: +Math.min(v.len, v.en[li] + .2).toFixed(2), lines, cues, marks: {}, audio: 'data:audio/mpeg;base64,' + v.audio }; sfx.s7 = [[0.2, 'chime']];
    html += `<section class="scene" id="s7"><img class="logo pop" data-src="@icon" alt="" style="--d:.1s"><p class="name in" style="--d:.35s" dir="ltr">My Kitchen Notes</p><p class="tag in" style="--d:.65s">${Li ? 'כל המתכונים שלכם, במקום אחד. לתמיד.' : 'All your recipes. One place. For good.'}</p></section>`; }
  const out = { n: +n, lang, who: Li ? 'Nimrod' : 'Jon', html, narr, sfx, hold, order, imgs: Object.fromEntries([...imgs].map(s => [s, webp(dir + s + '.jpg')])) };
  const LEAD = 0.3, LD = { s0: 0.85, s1: 0.35 }; const sec = order.reduce((a, k, i) => a + (LD[k] ?? LEAD) + narr[k].dur + (hold[k] || 0) + (i === order.length - 1 ? 1.45 : 0.25), 0);
  const text = JSON.stringify(out); fs.writeFileSync(`pub/clips/${n}-${lang}.json`, text); (index[n] = index[n] || {})[lang] = { title: S.title[Li], sub: S.sub[Li], group: S.kicker[Li], slug: S.slug, sec: +sec.toFixed(1) };
  console.log(n, lang, sec.toFixed(1) + ' s', Math.round(text.length / 1024) + ' KB', 'hold ' + Object.values(hold).join(' ')); } }
fs.writeFileSync('pub/list.json', JSON.stringify(index));
