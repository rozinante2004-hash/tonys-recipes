// Clip 1's video (Import from URL), the witch clip's renderer (the first clip's render.js; every picture decoded first): every frame set by the clip's own clock and photographed, the sound rendered from the same clock, joined by ffmpeg.
// node render.js <out.mp4> [size=1080] [fps=30]
const { chromium } = require('/opt/node22/lib/node_modules/playwright'); const fs = require('fs'); const { spawn } = require('child_process');
(async () => {
  const KEY = process.argv[5], W = KEY + '.wav', out = process.argv[2], size = +process.argv[3] || 1080, fps = +process.argv[4] || 30;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8171/test.html#clip' + KEY); await p.waitForFunction(() => window.__clip, null, { timeout: 20000 }); await p.evaluate(() => document.fonts.ready); await p.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {})))); await p.waitForTimeout(1000);
  const total = await p.evaluate(() => { __clip.capture(); return __clip.total; });
  const snd = await p.evaluate(() => __clip.soundtrack(44100));
  fs.writeFileSync(W, Buffer.from(snd.wav, 'base64')); console.log('sound', snd.seconds.toFixed(2), 's, peak', snd.peak.toFixed(2));
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-i', W,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise(r => ff.on('close', r));
  const n = Math.ceil(total * fps), t0 = Date.now();
  for (let i = 0; i < n; i++) {
    await p.evaluate(t => __clip.seek(t), i / fps);
    const buf = await p.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 300 === 0) console.log('frame', i, 'of', n, Math.round((Date.now() - t0) / 1000) + ' s');
  }
  ff.stdin.end(); const code = await done; await b.close();
  console.log('ffmpeg exit', code, errs.length ? 'PAGE ERRORS: ' + errs.join(' | ') : 'no page errors', 'frames', n, 'in', Math.round((Date.now() - t0) / 1000), 's');
})();
