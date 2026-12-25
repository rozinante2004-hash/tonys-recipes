# proc.py [clip…]: voice/<clip>/<lang>/raw/s<k>.json -> clean/s<k>.json: the end cut clean, one level for all (Jon's), a pause in
# the middle of a sentence longer than 0.3 s cut to 0.14 s, the timings mapped onto the captions (vowel marks dropped). Says
# what a listener would notice: long pauses, commas without one, a fast or slow line.
import json, subprocess, base64, re, sys, os, shutil
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from alias import alias
SR = 44100; MARK = re.compile('[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]')
T = os.environ.get('TAKE', ''); OUT = 'clean' + T
CUTS = json.load(open('cuts.json')) if os.path.exists('cuts.json') else {}   # {"17/he/s4": [["word after the pause", seconds to keep], …]}
D = json.loads(subprocess.run(['node', '-e', "const {C}=require('./spec.js');const o={};for(const n in C)o[n]=C[n].scenes.map(s=>({en:s.say[0],he:s.say[1]}));console.log(JSON.stringify(o))"], capture_output=True, text=True).stdout)
def ff(args, inp): return subprocess.run(['ffmpeg', '-v', 'error'] + args, input=inp, capture_output=True).stdout
def pcm(b, af=None): return np.frombuffer(ff(['-i', '-'] + (['-af', af] if af else []) + ['-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], b), dtype=np.int16).astype(np.float32)
def mp3(s): return ff(['-f', 's16le', '-ac', '1', '-ar', str(SR), '-i', '-', '-c:a', 'libmp3lame', '-b:a', '96k', '-f', 'mp3', '-'], np.clip(s, -32768, 32767).astype(np.int16).tobytes())
def lufs(b):
    o = subprocess.run(['ffmpeg', '-hide_banner', '-i', '-', '-af', 'ebur128=peak=true', '-f', 'null', '-'], input=b, capture_output=True).stderr.decode(errors='ignore'); return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1])
def db(x): return 20 * np.log10(max(np.max(np.abs(x)) if len(x) else 0, 1) / 32768)
def one(job):
    n, lang, i, want = job; f = f'voice/{n}/{lang}/raw/s{i}{T}.json'; d = json.load(open(f)); a = d['alignment']; raw = base64.b64decode(d['audio_base64']); say = []
    ch, st, en = list(a['characters']), list(a['character_start_times_seconds']), list(a['character_end_times_seconds'])
    keep = [j for j, c in enumerate(ch) if not MARK.match(c)]; ch = [ch[j] for j in keep]; st = [st[j] for j in keep]; en = [en[j] for j in keep]
    ch, st, en = alias(ch, st, en)
    I = lufs(raw); g = (-16.7 if lang == 'he' else -17.5) - I
    s = pcm(raw, f'volume={g:.1f}dB,alimiter=limit=0.84:level=false:attack=2:release=40')
    floor = -33 if lang == 'he' else -40; W = int(.01 * SR)
    last = max(j for j, c in enumerate(ch) if c.isalpha()); x = int((en[last] + .05) * SR); cut = len(s)
    while x + 4 * W <= len(s):
        if db(s[x:x + 4 * W]) < floor: cut = x + 2 * W; break
        x += W // 2
    s = s[:cut].copy(); F = min(int(.02 * SR), len(s)); s[-F:] *= np.linspace(1, 0, F); q = int(.006 * SR); s[:q] *= np.linspace(0, 1, q)
    words, w0 = [], None
    for j, c in enumerate(ch + [' ']):
        if c.strip() and w0 is None: w0 = j
        if not c.strip() and w0 is not None: words.append((w0, j - 1)); w0 = None
    def shorten(b0, a1, keepsec, why):
        nonlocal s
        x0, x1 = int(en[a1] * SR) - 2 * W, min(int((st[b0] + .3) * SR), len(s) - W); best, run = (0, 0), None
        for x in range(max(0, x0), x1, W):
            if db(s[x:x + W]) < floor:
                run = x if run is None else run
                if x + W - run > best[1] - best[0]: best = (run, x + W)
            else: run = None
        cutn = best[1] - best[0] - int(keepsec * SR)
        if cutn < int(.04 * SR): return False
        m = best[0] + int(keepsec * SR) // 2; B = int(.008 * SR); joined = s[m - B:m] * np.linspace(1, 0, B) + s[m + cutn - B:m + cutn] * np.linspace(0, 1, B)
        s = np.concatenate([s[:m - B], joined, s[m + cutn:]])
        for j in range(b0, len(ch)): st[j] -= cutn / SR; en[j] -= cutn / SR
        say.append(f'{why} before "{"".join(ch[b0:b0 + 12]).split(" ")[0]}": {(best[1] - best[0]) / SR:.2f} -> {keepsec:.2f}'); return True
    for (a0, a1), (b0, b1) in reversed(list(zip(words, words[1:]))):
        gap = st[b0] - en[a1]; w = ''.join(ch[b0:b1 + 1]); prev = ch[a1]
        for word, k in CUTS.get(f'{n}/{lang}/s{i}', []):
            if w.startswith(word): shorten(b0, a1, k, 'as asked'); gap = 0
        if prev.isalnum() and gap > .3: shorten(b0, a1, .14, 'mid-sentence')
        elif prev in ',:…' and gap > .5: shorten(b0, a1, .34, 'comma')
        elif prev in '.?!' and gap > .8: shorten(b0, a1, .5, 'full stop')
    got = ''.join(ch)
    if want.count(' ') < got.count(' '):   # ' —' given for a pause
        k2 = [j for j in range(len(ch)) if not (ch[j] == ' ' and j + 1 < len(ch) and ch[j + 1] == '—')]; ch = [ch[j] for j in k2]; st = [st[j] for j in k2]; en = [en[j] for j in k2]; got = ''.join(ch)
    if got != want and got.lower() == want.lower(): ch = list(want); got = want   # the voice is given a button's name without its capitals
    if got != want:
        P = set(',.…—:?!'); out = []; gi = 0
        for c in want:
            while gi < len(got) and got[gi] != c and got[gi] in P and not (c in P): gi += 1
            if gi < len(got) and (got[gi] == c or (got[gi] in P and c in P)): out.append(gi); gi += 1
            else: return f'{n}/{lang}/s{i} TIMINGS DO NOT MATCH: {got!r}'
        ch = list(want); st = [st[j] for j in out]; en = [en[j] for j in out]
    li = max(j for j, c in enumerate(ch) if c.isalpha()); sp = sum(c.isalpha() for c in ch) / max(.1, en[li] - st[0])
    os.makedirs(f'voice/{n}/{lang}/{OUT}', exist_ok=True)
    json.dump({'audio': base64.b64encode(mp3(s)).decode(), 'ch': ''.join(ch), 'st': [round(v, 3) for v in st], 'en': [round(v, 3) for v in en], 'len': len(s) / SR}, open(f'voice/{n}/{lang}/{OUT}/s{i}.json', 'w'), ensure_ascii=False)
    # the quiet really heard at each comma and stop
    heard = []
    for j, c in enumerate(ch[:-1]):
        if c not in ',.?:' or ch[j + 1] != ' ': continue
        k = j + 2; x0, x1 = int((en[j - 1] - .08) * SR), int((st[k] + .25) * SR); run = best = 0
        for x in range(max(0, x0), min(x1, len(s) - W), W): run = run + 1 if db(s[x:x + W]) < floor else 0; best = max(best, run)
        heard.append((''.join(ch[:j + 1]).split(' ')[-1], best / 100))
    odd = [f'{w} {q:.2f}' for w, q in heard if q < .06 or q > .75]
    return f'{n}/{lang}/s{i} {en[li]:.1f}s {sp:.1f} letters/s' + (' | ' + '; '.join(say) if say else '') + (' | QUIET ' + ', '.join(odd) if odd else '')
if __name__ == '__main__':
    only = sys.argv[1:]; jobs = [(n, L, i, s[L]) for n in D for L in ('en', 'he') for i, s in enumerate(D[n]) if os.path.exists(f'voice/{n}/{L}/raw/s{i}{T}.json') and (not only or n in only or f'{n}/{L}/s{i}' in only)]
    for n in ([] if T else D):
        for L in ('en', 'he'):
            os.makedirs(f'voice/{n}/{L}/clean', exist_ok=True); d = json.load(open('../clip11%s/voice/clean/narr-s7.json' % ('he' if L == 'he' else ''))); a = d['alignment']
            json.dump({'audio': d['audio_base64'], 'ch': ''.join(a['characters']), 'st': a['character_start_times_seconds'], 'en': a['character_end_times_seconds'], 'len': a['character_end_times_seconds'][-1]}, open(f'voice/{n}/{L}/clean/s7.json', 'w'), ensure_ascii=False)
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(one, jobs): print(r)
