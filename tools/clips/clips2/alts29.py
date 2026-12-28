# alts29.py: the readings A, B, C of the Hebrew lines of clips 29 and 30 -> pub29/alt/<clip>-s<k>-<A|B|C>.mp3 (A is the one in the clip)
import json,os,base64,subprocess,shutil,proc,tighten
L={29:[['a2','a0','a1'],['a2','b2','b0'],['a2','b0','a0'],['a0','b0','a2'],['b2','a2','b1'],['b2','b1','a1'],['b2','a2','a0']]}
if os.path.exists('alts30.json'): L[30]=json.load(open('alts30.json'))
D=json.loads(subprocess.run(['node','-e',"const {C}=require('./spec.js');console.log(JSON.stringify({29:C[29].scenes.map(s=>s.say[1]),30:C[30].scenes.map(s=>s.say[1])}))"],capture_output=True,text=True).stdout)
def bare(a,b):   # a direction to the voice ("[surprised] ") is not said: out of the timings
    d=json.load(open(a)); g=d['alignment']; t=''.join(g['characters'])
    if t.startswith('['):
        k=t.index(']')+2
        for x in g: g[x]=g[x][k:]
    json.dump(d,open(b,'w'),ensure_ascii=False)
os.makedirs('pub29/alt',exist_ok=True); proc.T='Q'; proc.OUT='cleanQ'; proc.CUTS={}
for n in L:
    for i,F in enumerate(L[n]):
        for x,f in zip('ABC',F):
            if x=='A': d=json.load(open(f'voice/{n}/he/clean/s{i}.json'))
            else:
                src=f if '_' in f else f't30_{n}-he-s{i}_{f}'; bare(f'voice/takes/{src}.json',f'voice/{n}/he/raw/s{i}Q.json'); r=proc.one((str(n),'he',i,D[str(n)][i]));
                if 'MATCH' in r: print(r)
                tighten.one(f'voice/{n}/he/cleanQ/s{i}.json','he'); d=json.load(open(f'voice/{n}/he/cleanQ/s{i}.json'))
            open(f'pub29/alt/{n}-s{i}-{x}.mp3','wb').write(base64.b64decode(d['audio']))
print(len(os.listdir('pub29/alt')),'readings')
