import sys,json,base64; A=sys.argv; sys.argv=['x','none','t1.json']; import hear,takes; sys.argv=A; import numpy as np,parselmouth; from proc import pcm
def load(f):
    if '/clean/' in f: d=json.load(open(f)); return pcm(base64.b64decode(d['audio'])),list(d['ch']),d['st'],d['en']
    return takes.load(f)
hear.load=load
C=lambda k:f'voice/{k.split("/")[0]}/he/clean/{k.split("/")[1]}.json'
def tail(f,w):   # a question: pitch and loudness over the word's end, 20 ms steps
    s,ch,st,en=load(f); i=''.join(ch).index(w); a,b=st[i],en[i+len(w)-1]+.12; q=parselmouth.Sound(s.astype(float)/32768,44100).to_pitch_ac(time_step=.005,pitch_floor=55,pitch_ceiling=350,voicing_threshold=.3); pk=np.percentile(np.abs(s),99.5); o=[]
    for t in np.arange(a,b,.025): g=s[int(t*44100):int((t+.025)*44100)]; v=q.get_value_at_time(t+.012); o.append(f"{'--' if v!=v else round(v)}/{20*np.log10(np.sqrt((g**2).mean())/pk+1e-6):.0f}")
    return ' '.join(o)

import glob
for f in sorted(glob.glob('voice/takes/'+sys.argv[1])):
    t=tail(f,sys.argv[2]); v=[tuple(x.split('/')) for x in t.split()]; v=[(float(a) if a!='--' else 0,float(b)) for a,b in v]; hi=[a for a,b in v if a and b>=-13]; best=max([ (sum(1 for a,b in v if a>=h and b>=-13)*25,h) for h in (110,120,130,140,150,170,190)],key=lambda x:(x[0]>=50)*x[1]+x[0]/1000)
    print(f[12:-5],f'loud above {best[1]} Hz for {best[0]} ms' if best[0] else 'no loud rise','|',t)
