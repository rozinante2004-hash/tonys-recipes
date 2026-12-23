#!/usr/bin/env python3
# The narration's edges made clean, and the pause Tony asked for (16 Nov: "add a small pause between 'not a witch' and
# 'probably'").  Each take as ElevenLabs gave it (voice/narr-<k>.json) -> voice/clean/narr-<k>.json, same shape:
#  - what comes after the last word's own sound (a burst of the next scene's opening, a breath) is cut, ending in a fade;
#  - each take starts with a short fade, so it never starts with a click;
#  - GAPS: silence put in at a quiet moment before a word, and the timings after it moved on by as much;
#  - TIGHT (11 Dec 2026, Tony: "a long pause between 'Tap' and 'Add recipe', which should not be there"): the voice stops
#    before a button's name as if it were a heading; a pause in the middle of a sentence (the word before it has no
#    punctuation) longer than 0.3 s is cut down to 0.14 s at its quietest part, and the timings after it moved back.
import json, sys, os, subprocess, struct, math, base64
SR = 44100
GAPS = {'s10': [('not', 0.35)]}   # Tony: a pause between "So," and "not a witch" (take D pauses ~1 s before "Probably" itself)
def pcm(mp3):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], input=mp3, capture_output=True).stdout
    return list(struct.unpack('<%dh' % (len(raw) // 2), raw))
def mp3(samples):
    raw = struct.pack('<%dh' % len(samples), *samples)
    return subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-i', '-', '-c:a', 'libmp3lame', '-b:a', '128k', '-f', 'mp3', '-'], input=raw, capture_output=True).stdout
def peak_db(xs): p = max((abs(x) for x in xs), default=0); return 20 * math.log10(p / 32768) if p else -99
SRC, DST = (sys.argv[1], sys.argv[2]) if len(sys.argv) > 2 else ('voice', 'voice/clean'); ONLY = sys.argv[3:]
os.makedirs(DST, exist_ok=True)
G = json.load(open(SRC + '/gain.json')) if os.path.exists(SRC + '/gain.json') else {}
report = {}
for k in (ONLY or json.load(open('voice/narr.json'))):
    d = json.load(open('%s/narr-%s.json' % (SRC, k))); a = d['alignment']; ch = a['characters']; st = list(a['character_start_times_seconds']); en = list(a['character_end_times_seconds'])
    s = pcm(base64.b64decode(d['audio_base64'])); n0 = len(s)
    # the end: from just after the last letter, the first 40 ms that is quiet (below -42 dB) is where the take ends
    last = max(i for i, c in enumerate(ch) if c.isalpha()); i = int((en[last] + 0.06) * SR); W = int(0.04 * SR); cut = len(s)
    while i + W <= len(s):
        if peak_db(s[i:i + W]) < -42: cut = i + int(0.02 * SR); break
        i += int(0.005 * SR)
    cut = min(cut, len(s)); s = s[:cut]; F = int(0.015 * SR)
    for j in range(min(F, len(s))): s[len(s) - 1 - j] = int(s[len(s) - 1 - j] * j / F)
    for j in range(int(0.006 * SR)): s[j] = int(s[j] * j / (0.006 * SR))
    # the pauses
    for word, add in GAPS.get(k, []):
        t = ''.join(ch); w = t.index(word) if not word.islower() else t.index(' ' + word) + 1; prev = max(i for i in range(w) if ch[i].strip() and ch[i].isalpha())
        # the quietest 20 ms between the end of the word before and the start of this one
        a0, a1 = int(en[prev] * SR), int((st[w] + 0.15) * SR); best, at = 99, (a0 + a1) // 2   # (the newer model's timings run a little early)
        for x in range(a0, a1 - 882, 220):
            v = peak_db(s[x:x + 882])
            if v < best: best, at = v, x + 441
        s = s[:at] + [0] * int(add * SR) + s[at:]
        for i in range(w, len(ch)): st[i] += add; en[i] += add
        report.setdefault(k, []).append('%.1f s of silence before "%s" at %.2f s (%.0f dB there)' % (add, word, at / SR, best))
    # the pauses in the middle of a sentence, made short
    words = []; w0 = None
    for i, c in enumerate(ch + [' ']):
        if c.strip() and w0 is None: w0 = i
        if not c.strip() and w0 is not None: words.append((w0, i - 1)); w0 = None
    for (a0, a1), (b0, b1) in reversed(list(zip(words, words[1:]))):
        if not ch[a1].isalnum() or st[b0] - en[a1] <= 0.3: continue
        # the longest quiet stretch (10 ms windows under -45 dB) from the end of the word before to just after the next one's start
        x0, x1, W = int(en[a1] * SR), int((st[b0] + 0.12) * SR), int(0.01 * SR); run, best = None, (0, 0)
        for x in range(x0, min(x1, len(s) - W), W):
            if peak_db(s[x:x + W]) < -45:
                run = run if run is not None else x
                if x + W - run > best[1] - best[0]: best = (run, x + W)
            else: run = None
        keep = int(0.14 * SR); cutn = (best[1] - best[0]) - keep
        if cutn < int(0.05 * SR): continue
        m = best[0] + keep // 2; s = s[:m] + s[m + cutn:]; dt = cutn / SR
        for i in range(b0, len(ch)): st[i] -= dt; en[i] -= dt
        report.setdefault(k, []).append('%.2f s of a pause cut before "%s"' % (dt, ''.join(ch[b0:b1 + 1])))
    # one level for the whole narration (SRC/gain.json, dB: "*" for every scene, or by scene): the newer model's one take
    # is louder than the takes before it, and take D (scene 10, made on its own) is quieter than the take around it
    if G: g = 10 ** (G.get(k, G.get('*', 0)) / 20); s = [max(-32768, min(32767, int(v * g))) for v in s]
    out = mp3(s); a['character_start_times_seconds'] = st; a['character_end_times_seconds'] = en; d['audio_base64'] = base64.b64encode(out).decode()
    json.dump(d, open('%s/narr-%s.json' % (DST, k), 'w'))
    report.setdefault(k, []).insert(0, 'cut %.2f s off the end (%.2f -> %.2f s), last letter ends %.2f s' % ((n0 - cut) / SR, n0 / SR, cut / SR, en[last]))
for k, v in report.items(): print(k, '; '.join(v))
