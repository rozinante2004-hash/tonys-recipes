# rec.py <en|he> [clip[:scene]…]: the voices. English: Jon (eleven_multilingual_v2, the neighbours' text given); Hebrew: Nimrod
# (eleven_v3, spec.js's spellings). voice/<clip>/<lang>/raw/s<k>.json; the tagline is clip 1's take.
import json, subprocess, sys, os, re, shutil
from concurrent.futures import ThreadPoolExecutor
lang, only = sys.argv[1], sys.argv[2:]; tag = os.environ.get('TAKE', '')
D = json.loads(subprocess.run(['node', '-e', "const {C,sayHe}=require('./spec.js');const o={};for(const n in C)o[n]=C[n].scenes.map((s,i)=>({en:s.say[0],he:s.say[1],say:sayHe(n,i,s.say[1])}));console.log(JSON.stringify(o))"], capture_output=True, text=True).stdout)
jobs = []; ELL = json.load(open('ell.json')) if tag else {}
MK = '[\u0591-\u05C7]*'
def ell(key, t):
    for w in ELL.get(key, []):
        p = MK.join(re.escape(c) for c in w[:-1]) + MK + re.escape(w[-1])
        t, k = re.subn(r'(?<![\u05D0-\u05EA])' + p, lambda m: m.group(0)[:-1] + {'d': ' —', 'e': '…,'}.get(tag, '…'), t, count=1)
        if not k: print('no', w, 'in', key)
    return t
for n in D:
    os.makedirs(f'voice/{n}/{lang}/raw', exist_ok=True)
    shutil.copy('../clip11%s/voice/narr-s7.json' % ('he' if lang == 'he' else ''), f'voice/{n}/{lang}/raw/s7.json')
    for i, s in enumerate(D[n]):
        if only and str(n) not in only and f'{n}:{i}' not in only: continue
        f = f'voice/{n}/{lang}/raw/s{i}{tag}.json'
        if not only and os.path.exists(f): continue
        if tag and f'{n}/{lang}/s{i}' not in ELL: continue
        if lang == 'en':
            b = {"text": s['en'], "model_id": "eleven_multilingual_v2", "voice_settings": {"stability": 0.5, "similarity_boost": 0.75}}
            if i: b["previous_text"] = D[n][i - 1]['en']
            b["next_text"] = D[n][i + 1]['en'] if i + 1 < len(D[n]) else "My Kitchen Notes. All your recipes, in one place, for good."
            v = 'Cz0K1kOv9tD8l0b5Qu53'
        else: b = {"text": ell(f'{n}/{lang}/s{i}', s['say']), "model_id": "eleven_v3", "voice_settings": {"stability": 0.5, "similarity_boost": 0.75}}; v = 'ZiofZHcEBTn5sRySe5h8'
        jobs.append((f, v, b))
def one(j):
    f, v, b = j; q = f + '.req'; json.dump(b, open(q, 'w'), ensure_ascii=False)
    for t in range(4):
        r = subprocess.run(['curl', '-sS', '-o', f + '.new', '-w', '%{http_code}', '--max-time', '120', '-X', 'POST', f'https://api.elevenlabs.io/v1/text-to-speech/{v}/with-timestamps?output_format=mp3_44100_128',
            '-H', 'xi-api-key: placeholder', '-H', 'Content-Type: application/json', '--data-binary', '@' + q], capture_output=True, text=True)
        if r.stdout == '200': break
        if r.stdout != '429': break
        import time; time.sleep(3 + 3 * t)
    os.remove(q)
    if r.stdout != '200': return f + ' HTTP ' + r.stdout + ' ' + open(f + '.new').read()[:200]
    os.replace(f + '.new', f); return ''
with ThreadPoolExecutor(3) as ex: bad = [x for x in ex.map(one, jobs) if x]
print(lang, len(jobs), 'takes;', len(bad), 'failed'); print('\n'.join(bad[:5]))
