# the best take of every Hebrew line: fewest commas run over, then fewest over-long pauses -> clean/ (choice.json says which)
import re, json, shutil, os
def read(f):
    o = {}
    for l in open(f, encoding='utf-8'):
        m = re.match(r'(\d+/he/s\d) ([\d.]+)s ([\d.]+)', l)
        if not m or 'TIMINGS' in l: continue
        q = re.search(r'QUIET (.*)$', l.strip()); v = [float(x) for x in re.findall(r' (\d\.\d\d)', ' ' + q.group(1))] if q else []
        o[m.group(1)] = (sum(x < .06 for x in v), sum(x > .75 for x in v), abs(float(m.group(3)) - 10.2))
    return o
T = {t: read('proc%s.log' % t) for t in ('', 'b', 'c', 'd') if os.path.exists('proc%s.log' % t)}; pick = {}
for k in T['']:
    best = min((T[t][k], t) for t in T if k in T[t]); pick[k] = best[1]
    n, L, s = k.split('/')
    if best[1]: shutil.copy(f'voice/{n}/{L}/clean{best[1]}/{s}.json', f'voice/{n}/{L}/clean/{s}.json')
json.dump(pick, open('choice.json', 'w')); left = {k: T[pick[k]][k][0] for k in pick if T[pick[k]][k][0]}
print({t or 'a': list(pick.values()).count(t) for t in T}, 'still run over:', left)
