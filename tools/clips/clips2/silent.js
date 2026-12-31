// node silent.js <clip-lang> …: a clip without a voice yet. For each line a silent sound as long as it takes to say it, at the pace measured in
// clips 28–30 (English 0.0585 s a character, Hebrew 0.076; a comma 0.22 s, a full stop 0.55 s), and when each letter falls: what build.js needs.
// A line that already has a voice is left alone; the voices, when recorded, take these files' place.
const fs = require('fs'), { execFileSync } = require('child_process'), { C, TAG } = require('./spec.js');
for (const key of process.argv.slice(2)) { const [n, lang] = key.split('-'), L = lang === 'he' ? 1 : 0, dir = `voice/${n}/${lang}/clean/`; fs.mkdirSync(dir, { recursive: true }); let sum = 0;
  [...C[n].scenes.map(s => s.say[L]), TAG[lang]].forEach((t, i) => { const f = `${dir}s${i === C[n].scenes.length ? 7 : i}.json`; if (fs.existsSync(f) && !JSON.parse(fs.readFileSync(f)).silent) { console.log(key, 's' + i, 'has a voice'); return; }
    let x = 0.08; const st = [], en = []; for (let j = 0; j < t.length; j++) { st.push(+x.toFixed(3)); x += /[.?!:]/.test(t[j]) && /\s|$/.test(t[j + 1] || ' ') ? 0.55 : t[j] === ',' ? 0.22 : L ? 0.076 : 0.0585; en.push(+x.toFixed(3)); }
    let li = t.length - 1; while (!/\p{L}/u.test(t[li])) li--; const len = +(en[li] + 0.3).toFixed(2); sum += len;
    const mp3 = execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', String(len), '-b:a', '32k', '-f', 'mp3', '-'], { maxBuffer: 1e7 });
    fs.writeFileSync(f, JSON.stringify({ silent: true, ch: t, st, en, len, audio: mp3.toString('base64') })); }); console.log(key, sum.toFixed(1) + ' s of lines'); }
