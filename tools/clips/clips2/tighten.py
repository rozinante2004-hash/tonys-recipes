# tighten.py <n/lang>… : the silences really heard inside a clip's lines (voice/<clip>/<lang>/clean), shortened where a listener
# waits: between two words of one phrase to 0.05 s (0.08 in Hebrew), after a comma to 0.34, after a full stop or a question to 0.6
# (Tony, 25 Dec 2026: "Pause too long between Suggest and Recipes"). The timings move with them.
import sys,json,base64,glob,os,subprocess
import numpy as np
from sil import pcm,SR
from proc import mp3
# (from what length, to what length)
RULE={'en':{'':(.10,.05),',':(.42,.34),'.':(.75,.58)},'he':{'':(.17,.09),',':(.55,.38),'.':(.85,.62)}}
def one(f,lang):
    d=json.load(open(f)); s=pcm(base64.b64decode(d['audio'])); ch,st,en=d['ch'],list(d['st']),list(d['en']); W=int(.005*SR); pk=np.percentile(np.abs(s),99.5); said=[]
    thr=max(pk*(.03 if lang=='en' else .065),60)   # Hebrew: a faint breath of Nimrod's fills his pauses (Tony, 25 Dec: "Pause too long", 1.2 s of it)
    q=[np.max(np.abs(s[x:x+W]))<thr for x in range(0,len(s)-W,W)]; runs=[];i=0
    while i<len(q):
        if q[i]:
            j=i
            while j<len(q) and q[j]: j+=1
            if i>8 and j<len(q)-6 and (j-i)*W/SR>=.09: runs.append((i*W,j*W))
            i=j
        else: i+=1
    for a,b in reversed(runs):
        mid=(a+b)/2/SR; k=max([x for x in range(len(ch)) if ch[x].strip() and (st[x]+en[x])/2<mid],default=0); n=k+1
        inside=n<len(ch) and ch[n].strip() and ch[n] not in ',.?!:…—'   # a stop inside a word (the p of "app")
        p=ch[k] if ch[k] in ',.?!:…—' else (ch[n] if n<len(ch) and ch[n] in ',.?!:…—' else '')
        kind='' if not p else (',' if p in ',:…—' else '.')
        lo,to=RULE[lang][kind]
        if inside: continue
        L=(b-a)/SR
        if L<=lo: continue
        cut=int((L-to)*SR); m=a+int(to*SR*(.5 if kind else .4)); B=int(.004*SR)
        j=s[m-B:m]*np.linspace(1,0,B)+s[m+cut-B:m+cut]*np.linspace(0,1,B); s=np.concatenate([s[:m-B],j,s[m+cut:]])
        for x in range(len(ch)):
            if st[x]>=a/SR+.0 and x>k: st[x]=max(st[x]-cut/SR,m/SR if st[x]*SR<m+cut else 0)
            if en[x]>m/SR and x>=k: en[x]=max(en[x]-cut/SR,m/SR)
        w0=ch.rfind(' ',0,k)+1; e2=ch.find(' ',n+1 if n<len(ch) and ch[n]==' ' else n+1); said.append(f'"{ch[w0:e2 if e2>0 else None]}" {L:.2f}->{to:.2f}')
    if said:
        for x in range(1,len(ch)): st[x]=max(st[x],st[x-1]); en[x]=max(en[x],st[x])
        d.update(audio=base64.b64encode(mp3(s)).decode(),st=[round(v,3) for v in st],en=[round(v,3) for v in en],len=len(s)/SR); json.dump(d,open(f,'w'),ensure_ascii=False)
    return said
if __name__=='__main__':
    for a in sys.argv[1:]:
        n,lang=a.split('/')[:2]
        for f in sorted(glob.glob(f'voice/{a.replace("/s","/clean/s")}.json') if '/s' in a else glob.glob(f'voice/{a}/clean/s*.json')):
            if f.endswith('s7.json'): continue
            r=one(f,lang)
            if r: print(f.replace('voice/','').replace('/clean','').replace('.json',''),' · '.join(reversed(r)))
