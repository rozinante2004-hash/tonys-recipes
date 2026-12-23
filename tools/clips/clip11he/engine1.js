<script>
(function () {
  var NARR = /*NARR*/{};                       // per scene: dur, lines, cues (when each sentence starts), marks (when a word is said), audio
  var SFX = /*SFX*/{};                         // per scene: [seconds into the scene, name] or [[a word's mark, seconds after it], name]
  var ORDER = ['s1', 's2', 's3', 's4', 's5', 's6', 's7'], LEAD = 0.3, TAIL = 0.35, TAIL_LAST = 1.7, FADE = 0.35;
  // the opening waits longer before the first words: the logo alone, then the title (the first frame is the logo)
  var LEADS = { s1: 2.55 }; function LD(k) { return LEADS[k] != null ? LEADS[k] : LEAD; }
  var $ = function (id) { return document.getElementById(id); };
  var starts = [], durs = [], TOTAL = 0;
  // the newer model reads faster: a short scene holds a little longer after her last word, so its result is seen (and
  // the cat's wink after "Probably." finishes before the end screen)
  var HOLD = /*HOLD*/{};
  ORDER.forEach(function (k, i) { var d = LD(k) + NARR[k].dur + (HOLD[k] || 0) + (i === ORDER.length - 1 ? TAIL_LAST : TAIL); starts.push(TOTAL); durs.push(d); TOTAL += d; });
  // every picture that waits for a word gets its delay from when Jon says it
  ORDER.forEach(function (k) {
    Array.prototype.forEach.call($(k).querySelectorAll('[data-mark]'), function (el) {
      var t = NARR[k].marks[el.getAttribute('data-mark')]; if (t == null) return;
      el.style.setProperty('--d', Math.max(0, LD(k) + t + parseFloat(el.getAttribute('data-off') || 0)).toFixed(2) + 's');
    });
  });
  $('len').textContent = Math.round(TOTAL);
  var EVENTS = [];
  ORDER.forEach(function (k, i) { (SFX[k] || []).forEach(function (f) { EVENTS.push([starts[i] + (typeof f[0] === 'number' ? f[0] : LD(k) + NARR[k].marks[f[0][0]] + f[0][1]), f[1]]); }); });
  // the tune: bright all through
  var SWITCH = -1;   // one bright tune all through

  // ── sound: Jon's recording, and a tune and effects made here from plain tones ──
  function graph(ctx) {
    var A = { ctx: ctx, voice: ctx.createGain(), fx: ctx.createGain(), music: ctx.createGain(), wet: ctx.createGain(), rev: ctx.createConvolver() };
    var n = Math.floor(ctx.sampleRate * 1.8), ir = ctx.createBuffer(2, n, ctx.sampleRate), seed = 7;
    for (var c = 0; c < 2; c++) { var d = ir.getChannelData(c); for (var i = 0; i < n; i++) { seed = (seed * 16807) % 2147483647; d[i] = ((seed / 2147483647) * 2 - 1) * Math.pow(1 - i / n, 2.6); } }
    A.rev.buffer = ir; A.wet.gain.value = 0.22;
    A.out = ctx.createDynamicsCompressor(); A.out.threshold.value = -1.5; A.out.knee.value = 1.5; A.out.ratio.value = 20; A.out.attack.value = 0.002; A.out.release.value = 0.08; A.out.connect(ctx.destination);
    A.voice.connect(A.out); A.fx.connect(A.out); A.music.connect(A.out);
    A.fx.connect(A.rev); A.music.connect(A.rev); A.rev.connect(A.wet); A.wet.connect(A.out);
    A.fx.gain.value = 0.45; A.music.gain.value = 0.22; A.voice.gain.value = 1.15;
    return A;
  }
  function tone(A, at, f, dur, type, vol, f2, dest, attack) {
    var o = A.ctx.createOscillator(), g = A.ctx.createGain(), a = attack || 0.012;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + dur);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + a); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g); g.connect(dest || A.fx); o.start(at); o.stop(at + dur + 0.05);
  }
  function noise(A, t, dur, type, f1, f2, vol, q) {
    var n = Math.floor(A.ctx.sampleRate * dur), buf = A.ctx.createBuffer(1, n, A.ctx.sampleRate), d = buf.getChannelData(0), seed = 11;
    for (var i = 0; i < n; i++) { seed = (seed * 16807) % 2147483647; d[i] = (seed / 2147483647) * 2 - 1; }
    var s = A.ctx.createBufferSource(), f = A.ctx.createBiquadFilter(), g = A.ctx.createGain();
    s.buffer = buf; f.type = type; f.Q.value = q || 1.2; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.06, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(A.fx); s.start(t);
  }
  var FX = {
    pop: function (A, t) { tone(A, t, 520, 0.12, 'sine', 0.2, 260); },
    tick: function (A, t) { tone(A, t, 1400, 0.05, 'triangle', 0.1); },
    thud: function (A, t) { tone(A, t, 120, 0.4, 'sine', 0.5, 50); noise(A, t, 0.25, 'lowpass', 900, 200, 0.25); },
    ding: function (A, t) { tone(A, t, 988, 0.8, 'sine', 0.15); tone(A, t + 0.02, 1480, 0.6, 'sine', 0.08); },
    chime: function (A, t) { [523, 659, 784, 1047].forEach(function (f, i) { tone(A, t + i * 0.12, f, 1.1, 'sine', 0.12); }); },
    whoosh: function (A, t) { noise(A, t, 0.55, 'bandpass', 350, 2600, 0.14); },
    bubble: function (A, t) { tone(A, t, 260, 0.14, 'sine', 0.12, 720); tone(A, t + 0.18, 320, 0.12, 'sine', 0.08, 820); },
    burp: function (A, t) { tone(A, t, 150, 0.38, 'sawtooth', 0.05, 70); tone(A, t + 0.02, 300, 0.2, 'sine', 0.08, 140); },
    sneeze: function (A, t) { tone(A, t, 420, 0.22, 'triangle', 0.06, 700); noise(A, t + 0.26, 0.22, 'highpass', 2500, 4500, 0.2); },
    shutter: function (A, t) { noise(A, t, 0.05, 'highpass', 3000, 5000, 0.2); noise(A, t + 0.08, 0.05, 'highpass', 3000, 5000, 0.15); },
    poof: function (A, t) { noise(A, t, 0.8, 'lowpass', 2200, 160, 0.3, 0.7); tone(A, t, 110, 0.6, 'sine', 0.22, 55); },
    sparkle: function (A, t) { [1760, 2349, 2637, 3136, 3520].forEach(function (f, i) { tone(A, t + i * 0.06, f, 0.45, 'triangle', 0.05); }); },
    pad: function (A, t) { [0, 0.25, 0.5, 0.75, 1.0].forEach(function (d) { tone(A, t + d, 220, 0.06, 'triangle', 0.05, 160); }); }
  };
  // the tune: four chords going round under a plucked pattern — C major all through (SWITCH -1)
  var WITCHY = [[220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [196.0, 246.94, 293.66], [164.81, 207.65, 246.94]];
  var SUNNY = [[261.63, 329.63, 392.0], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [196.0, 246.94, 293.66]];
  var ARP = [0, 1, 2, 1, 0, 2, 1, 2], STEP = 0.26, M0 = 0.1;
  function tune(A, base, from, to) {
    var end = TOTAL - 2.4;
    for (var n = Math.max(0, Math.ceil((from - M0) / STEP)); M0 + n * STEP < Math.min(to, end); n++) {
      var at0 = M0 + n * STEP, t = base + at0, set = at0 < SWITCH ? WITCHY : SUNNY, ch = set[Math.floor(n / 8) % 4];
      tone(A, t, ch[ARP[n % 8]] * 2, 0.5, set === WITCHY ? 'square' : 'triangle', set === WITCHY ? 0.018 : 0.045, 0, A.music);
      if (n % 8 === 0) { tone(A, t, ch[0] / 2, 2.0, 'sine', 0.07, 0, A.music); ch.forEach(function (f) { tone(A, t, f, 2.3, 'sine', 0.022, 0, A.music, 0.5); }); }
    }
    if (from <= end && end < to) [261.63, 329.63, 392.0, 523.25].forEach(function (f, i) { tone(A, base + end + i * 0.09, f, 2.6, 'sine', 0.05, 0, A.music, 0.02); });
  }
  function bytes(dataUri) { var b = atob(dataUri.split(',')[1]), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; }
  function decode(ctx, buf) { return new Promise(function (ok, no) { var p = ctx.decodeAudioData(buf, ok, no); if (p && p.catch) p.catch(no); }); }

  // ── the whole sound as one recording: Jon, and (if wanted) the tune and the effects, made on one clock ──
  function render(ctx) { return new Promise(function (ok, no) { ctx.oncomplete = function (e) { ok(e.renderedBuffer); }; var p = ctx.startRendering(); if (p && p.then) p.then(ok, no); }); }
  async function mix(extras, rate) {
    var OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, sr = rate || 44100;
    var ctx = new OC(1, Math.ceil(sr * (TOTAL + 0.3)), sr), A = extras ? graph(ctx) : lite(ctx);
    for (var i = 0; i < ORDER.length; i++) { var s = ctx.createBufferSource(); s.buffer = await decode(ctx, bytes(NARR[ORDER[i]].audio)); s.connect(A.voice); s.start(starts[i] + LD(ORDER[i])); }
    if (extras) { tune(A, 0, 0, TOTAL); EVENTS.forEach(function (e) { FX[e[1]](A, e[0]); }); }
    return render(ctx);
  }

  // Jon alone needs no echo for the effects: only her level and the same limiter
  function lite(ctx) {
    var A = { ctx: ctx, voice: ctx.createGain(), out: ctx.createDynamicsCompressor() };
    A.out.threshold.value = -1.5; A.out.knee.value = 1.5; A.out.ratio.value = 20; A.out.attack.value = 0.002; A.out.release.value = 0.08;
    A.voice.gain.value = 1.15; A.voice.connect(A.out); A.out.connect(ctx.destination); return A;
  }
  // made while the page opens (no tap is needed to make it, only to play it), so ▶ seldom waits
  var mixing = null;
  function prepare() {
    if (!mixing) mixing = (async function () { var v = await mix(false), a = await mix(true); return { all: a, voice: v }; })();
    mixing.catch(function () { mixing = null; });
    return mixing;
  }

  // ── playing it here (10 Dec 2026, Tony: "if I play one of the clips and pause it in the middle, I cannot re-watch it.
  //    It gets stuck on the 1st frame. Once that happens, I cannot run any other clip" — ▶ showed ❚❚ Pause and nothing
  //    moved: the browser's live sound engine had stalled, its clock stood still, and the pictures waited for it).
  //    The sound is made once, as two recordings (with the tune and the effects, and Jon alone), and plays through the
  //    page's own audio player, which pauses, resumes and jumps by itself. The pictures run on the page's clock, kept in
  //    step with the recording; if the sound will not start, or stops on its own, the clip goes on with captions only
  //    and says so — it never stands still ──
  function within(p, ms) { return Promise.race([p, new Promise(function (ok, no) { setTimeout(function () { no(new Error('too slow')); }, ms); })]); }
  function wav(out, sr, gain) {
    var n = out.length, g = gain || 1, v = new DataView(new ArrayBuffer(44 + n * 2)), w = function (o, s) { for (var q = 0; q < s.length; q++) v.setUint8(o + q, s.charCodeAt(q)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    for (var m = 0; m < n; m++) v.setInt16(44 + m * 2, Math.max(-1, Math.min(1, out[m] * g)) * 32767, true);
    return v.buffer;
  }
  // a hundredth of a second of silence: a phone lets a page's sound start only at a tap, so the tap starts the player
  // on this when the recording is not made yet
  var SILENCE = (function () { var u = new Uint8Array(wav(new Float32Array(441), 44100)), s = ''; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return 'data:audio/wav;base64,' + btoa(s); })();
  var urls = null, making = null, au = null;
  function soundUrls() {
    if (urls) return Promise.resolve(urls);
    if (!making) {
      making = within(prepare(), 25000).then(function (m) {
        var mk = function (b) { return URL.createObjectURL(new Blob([wav(b.getChannelData(0), b.sampleRate)], { type: 'audio/wav' })); };
        urls = { all: mk(m.all), voice: mk(m.voice) }; return urls;
      });
      making.catch(function () { making = null; });
    }
    return making;
  }
  function wanted() { return urls && ($('snd').checked ? urls.all : urls.voice); }
  function player() {
    if (au) return au;
    au = new Audio(); au.preload = 'auto';
    // stopped from outside (the keyboard's media keys, a call, headphones pulled out): the clip pauses with it
    au.addEventListener('pause', function () { if (state === 'playing' && voiceOK && synced && !swapping) pause(); });
    return au;
  }
  function loaded(a) {
    if (a.readyState >= 1) return Promise.resolve();
    return within(new Promise(function (ok, no) { a.addEventListener('loadedmetadata', ok, { once: true }); a.addEventListener('error', no, { once: true }); }), 6000);
  }
  // made while the page opens, and put in the player, so that ▶ starts the sound at the tap itself
  setTimeout(function () { soundUrls().then(function () { var a = player(); if (!a.getAttribute('src')) a.src = wanted(); }).catch(function () {}); }, 300);

  var run = 0, raf = 0, anchor = 0, synced = false, swapping = false;
  function clock() { return (performance.now() - anchor) / 1000; }
  function stopAll() { run++; cancelAnimationFrame(raf); synced = false; if (au) { try { au.pause(); } catch (e) {} } }
  function show(id) { ORDER.forEach(function (k) { $(k).classList.toggle('on', k === id); }); }
  // no caption until the first words (the first frame: the logo, over the empty band — Tony, 17 Nov 2026: "No need to
  // hide the band")
  var FIRST = starts[0] + LD(ORDER[0]) + NARR[ORDER[0]].cues[0] - 0.08;
  function setCap(T) { var c = $('cap'), t = caption(T); if (c.textContent !== t) c.textContent = t; }
  function caption(T) {
    var k = 0; for (var i = 0; i < ORDER.length; i++) if (T >= starts[i]) k = i;
    // the first frame is the logo alone (Tony, 16 Nov 2026: "It should appear only once Danit starts talking. The 1st
    // frame is reserved for the logo only"): no caption until the first words
    if (T < FIRST) return '';
    var n = NARR[ORDER[k]], j = 0; for (var c = 0; c < n.cues.length; c++) if (T >= starts[k] + LD(ORDER[k]) + n.cues[c] - 0.08) j = c;
    return n.lines[j];
  }
  // ── the player: ▶ / ❚❚, ■, and a timeline to drag (Tony: "add controls, so I could pause or stop it, and to drag
  //    the timeline back and forth"). The clip is at `pos` seconds when it is not playing. Moving to a moment shows that
  //    scene with its pictures where they are at that moment. A tap on the picture pauses; the big ▶ comes back on it ──
  var state = 'idle', pos = 0, voiceOK = true, cur = -1, dragging = false, wasPlaying = false;
  var fmt = function (t) { t = Math.max(0, Math.round(t)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); };
  $('pos').max = TOTAL.toFixed(2);
  function setPos(T) { if (!dragging) $('pos').value = T.toFixed(2); $('time').textContent = fmt(T) + ' / ' + fmt(TOTAL); $('bar').style.width = Math.min(100, T / TOTAL * 100) + '%'; }
  function sceneAt(T) { var k = 0; for (var i = 0; i < ORDER.length; i++) if (T >= starts[i]) k = i; return k; }
  function place(T, running) {
    var k = sceneAt(T); cur = k; show(ORDER[k]); void $('stage').offsetWidth;
    $(ORDER[k]).getAnimations({ subtree: true }).forEach(function (a) { try { a.currentTime = Math.max(0, (T - starts[k]) * 1000); if (running) a.play(); else a.pause(); } catch (e) {} });
    setCap(T); setPos(T);
  }
  function now() { return state === 'playing' ? Math.min(TOTAL, clock()) : pos; }
  function buttons() { $('play').textContent = state === 'playing' ? '❚❚ Pause' : state === 'loading' ? '⏳ Getting ready…' : state === 'ended' ? '⟲ Play again' : state === 'paused' ? '▶ Resume' : '▶ Play'; }
  function halt(st, msg) { stopAll(); state = st; buttons(); place(pos, false); $('go').hidden = false; $('msg').textContent = msg; }
  async function startAt(T) {
    stopAll(); var id = run, a = player(), want = wanted(), started;
    if (T >= TOTAL - 0.05) T = 0;
    pos = T; state = 'loading'; buttons(); $('go').hidden = true; place(T, false); $('msg').textContent = 'Getting the sound ready…';
    // the sound starts at the tap itself when it can (a phone allows nothing later)
    try {
      if (want && a.getAttribute('src') === want && a.readyState >= 1) { a.currentTime = T; started = a.play(); }
      else { if (!a.getAttribute('src')) a.src = SILENCE; started = a.play(); }
    } catch (e) { started = Promise.reject(e); }
    voiceOK = true;
    try {
      await within(Promise.resolve(started), 3000);
      if (id !== run) return;
      if (!want || a.getAttribute('src') !== want) {
        await soundUrls(); if (id !== run) return;
        swapping = true; a.pause(); a.src = wanted(); await loaded(a); if (id !== run) return;
        a.currentTime = T; await within(a.play(), 3000);
      }
    } catch (e) { if (id !== run) return; voiceOK = false; try { a.pause(); } catch (x) {} }
    finally { swapping = false; }
    if (id !== run) return;
    $('msg').textContent = voiceOK ? 'Playing, with Jon’s voice.' : 'The sound did not start on this device, so the clip is playing with captions only. ▶ again tries the sound.';
    anchor = performance.now() - T * 1000; synced = voiceOK;
    state = 'playing'; buttons(); place(T, true);
    var lastAt = voiceOK ? a.currentTime : 0, lastMove = performance.now();
    var frame = function () {
      if (id !== run) return;
      var t = clock(), pn = performance.now();
      if (voiceOK && synced) {
        var at = a.currentTime;
        if (at !== lastAt) {
          lastAt = at; lastMove = pn;
          if (!a.seeking && Math.abs(at - t) > 0.25) { anchor = pn - at * 1000; t = at; }   // kept in step with the sound
        } else if (pn - lastMove > 1500 && t < TOTAL - 0.6) {
          // the sound stopped by itself: the pictures go on, with the captions
          voiceOK = false; synced = false; try { a.pause(); } catch (e) {}
          $('msg').textContent = 'The sound stopped on this device, so the clip goes on with captions only. Pause and ▶ again to try the sound.';
        }
      }
      if (t >= TOTAL) { stopAll(); state = 'ended'; pos = TOTAL; place(TOTAL - 0.001, false); setPos(TOTAL); buttons(); $('go').hidden = false; $('msg').textContent = 'That was ' + Math.round(TOTAL) + ' seconds.'; return; }
      var k = sceneAt(t); if (k !== cur) place(t, true);
      setCap(t); setPos(t); raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }
  function pause() { if (state !== 'playing') return; pos = now(); halt('paused', 'Paused.'); }
  function stop() { pos = 0; halt('idle', 'Stopped.'); }
  $('go').addEventListener('click', function () { startAt(state === 'ended' ? 0 : pos); });
  $('stage').addEventListener('click', function (e) { if (state === 'playing' && !e.target.closest('#go')) pause(); });
  $('play').addEventListener('click', function () {
    if (state === 'playing') pause();
    else if (state === 'loading') halt('paused', 'Paused.');
    else startAt(state === 'ended' ? 0 : pos);
  });
  $('stop').addEventListener('click', stop);
  $('pos').addEventListener('input', function () {
    if (!dragging) { dragging = true; wasPlaying = state === 'playing' || state === 'loading'; if (state === 'playing') pos = now(); if (wasPlaying) { stopAll(); state = 'paused'; } }
    pos = Math.min(TOTAL, Math.max(0, +$('pos').value)); if (state === 'ended' || state === 'idle') state = 'paused';
    $('go').hidden = false; place(pos, false); buttons();
  });
  $('pos').addEventListener('change', function () { dragging = false; pos = +$('pos').value; if (wasPlaying) startAt(pos); else place(pos, false); wasPlaying = false; });
  // 18 Dec 2026 (Tony: "very difficult to move the position slider on the phone as the entire page moves with it"): a
  // finger on the slider is the slider's alone — the page never scrolls with it — and a touch anywhere along it (not only
  // on the knob) moves the clip there, then follows the finger. A mouse keeps the slider's own behaviour.
  (function () {
    var r = $('pos'), id = null;
    function fill() { r.style.setProperty('--fill', (+r.value / TOTAL * 100).toFixed(2) + '%'); }
    function at(e) { var b = r.getBoundingClientRect(), f = (e.clientX - b.left) / b.width; if (getComputedStyle(r).direction === 'rtl') f = 1 - f;
      r.value = (Math.max(0, Math.min(1, f)) * TOTAL).toFixed(2); r.dispatchEvent(new Event('input', { bubbles: true })); }
    r.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') return; e.preventDefault(); id = e.pointerId; try { r.setPointerCapture(id); } catch (x) {} at(e); });
    r.addEventListener('pointermove', function (e) { if (id === null || e.pointerId !== id) return; e.preventDefault(); at(e); });
    function end(e) { if (id === null || e.pointerId !== id) return; id = null; r.dispatchEvent(new Event('change', { bubbles: true })); }
    r.addEventListener('pointerup', end); r.addEventListener('pointercancel', end);
    ['touchstart', 'touchmove'].forEach(function (t) { r.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false }); });
    r.addEventListener('input', fill); setInterval(fill, 250); fill();
  })();
  // the tune and the effects on or off: the other recording, from the same moment
  $('snd').addEventListener('change', function () {
    var want = wanted(); if (!want || !au || au.getAttribute('src') === want) return;
    var playing = state === 'playing' && voiceOK, id = run;
    swapping = true; synced = false; au.src = want;
    loaded(au).then(function () {
      if (id !== run) return;
      au.currentTime = now();
      if (playing) return within(au.play(), 5000).then(function () { if (id === run) { synced = true; anchor = performance.now() - au.currentTime * 1000; } });
    }).catch(function () { if (id === run && state === 'playing') { voiceOK = false; $('msg').textContent = 'The sound stopped on this device, so the clip goes on with captions only. Pause and ▶ again to try the sound.'; } })
      .then(function () { swapping = false; });
  });
  // another tab, or the page put away: the clip pauses, and the player lets go of the sound
  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
  window.addEventListener('pagehide', function () { pause(); if (au) { try { au.removeAttribute('src'); au.load(); } catch (e) {} } });
  place(0, false);   // the opening picture (the logo), still, until ▶

  // ── for the video: the picture at any moment of the clock, and the whole sound as one recording ──
  function seek(T) {
    var k = 0; for (var i = 0; i < ORDER.length; i++) if (T >= starts[i]) k = i;
    var p = k === 0 ? 1 : Math.min(1, (T - starts[k]) / FADE);
    ORDER.forEach(function (id, i) {
      var el = $(id), on = i === k || (i === k - 1 && p < 1);
      el.classList.toggle('on', on);
      el.style.opacity = on ? (i === k ? p : 1 - p) : ''; el.style.visibility = on ? 'visible' : '';
    });
    void $('stage').offsetWidth;
    ORDER.forEach(function (id, i) {
      if (!$(id).classList.contains('on')) return;
      $(id).getAnimations({ subtree: true }).forEach(function (a) { a.pause(); a.currentTime = (T - starts[i]) * 1000; });
    });
    setCap(T);
  }
  async function soundtrack(rate) {
    var sr = rate || 44100;
    var out = (await mix(true, sr)).getChannelData(0), n = out.length, peak = 0;
    for (var j = 0; j < n; j++) peak = Math.max(peak, Math.abs(out[j]));
    var u = new Uint8Array(wav(out, sr, peak > 0.97 ? 0.97 / peak : 1)), b64 = '', CH = 0x6000;
    for (var x = 0; x < u.length; x += CH) b64 += btoa(String.fromCharCode.apply(null, u.subarray(x, x + CH)));
    return { peak: peak, seconds: n / sr, wav: b64 };
  }
  window.__clip = { total: TOTAL, starts: starts, narr: NARR, seek: seek, soundtrack: soundtrack, capture: function () { stopAll(); document.body.classList.add('capture'); } };
})();
</script>
