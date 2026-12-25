# trim.py: the pauses Tony (or pauses.py) found too long, each cut to the length given; the middle of the pause goes, both edges stay
import json,base64,sys,numpy as np
from proc import mp3
from pauses import runs
SR=44100
def trim(k,pair,to):
    f=f"voice/{k.replace('/s','/clean/s')}.json"; d,o=runs(f); h=[x for x in o if x[0]==pair]
    if not h: print('NOT FOUND',k,pair,[x[0] for x in o]); return
    w,a,L,_=max(h,key=lambda x:x[2]); cut=L-to
    if cut<=.01: return
    from proc import pcm
    s=pcm(base64.b64decode(d['audio'])); m0=a+to*.55; x0,x1=int(m0*SR),int((m0+cut)*SR); B=int(.012*SR); r=np.linspace(0,1,B); s=np.concatenate([s[:x0-B],s[x0-B:x0]*np.sqrt(1-r)+s[x1-B:x1]*np.sqrt(r),s[x1:]])
    mid=m0+cut/2
    for v in (d['st'],d['en']):
        for i,t in enumerate(v): v[i]=round(t-cut if t>=m0+cut else m0 if t>m0 else t,3)
    # a letter whose timing began inside the pause but belongs after it starts with the sound
    j=d['ch'].index(pair)+pair.index(' ')+1; d['st'][j]=round(max(d['st'][j],a+to-.02),3)
    for i in range(1,len(d['st'])): d['st'][i]=max(d['st'][i],d['st'][i-1]); d['en'][i]=max(d['en'][i],d['st'][i])
    d.update(audio=base64.b64encode(mp3(s)).decode(),len=len(s)/SR); json.dump(d,open(f,'w'),ensure_ascii=False); print(k,pair,f'{L:.2f} -> {to:.2f}')
if __name__=='__main__':
    for k,p,t in json.load(open('trims.json')): trim(k,p,t)
