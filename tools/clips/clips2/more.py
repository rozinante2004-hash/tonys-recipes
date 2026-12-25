import sys,glob; A=sys.argv; sys.argv=['x','none','t1.json']; import hear,takes; import numpy as np,parselmouth
SR=44100
def prep(f): s,ch,st,en=takes.load(f); return s,ch,st,en,np.percentile(np.abs(s),99.5)
def f2(f,w):   # F1/F2 every 20 ms through a word: a "y" shows as F2 climbing over 1900 with F1 falling
    s,ch,st,en,pk=prep(f); W=takes.words(ch); h=[x for x in W if takes.norm(x[2])==takes.norm(w)][0]; fm=parselmouth.Sound(s.astype(float)/32768,SR).to_formant_burg(time_step=.005,maximum_formant=5000); return ' '.join(f'{fm.get_value_at_time(1,t):.0f}/{fm.get_value_at_time(2,t):.0f}' for t in np.arange(st[h[0]],en[h[1]],.02))
def dip(f,w):   # the deepest quiet stretch inside a word before its first closure
    s,ch,st,en,pk=prep(f); W=takes.words(ch); o=[]
    for h in [x for x in W if takes.norm(x[2])==takes.norm(w)]:
        a,b=st[h[0]]-.03,en[h[1]]; x=s[int(a*SR):int(b*SR)]; n=int(.01*SR); e=np.array([np.sqrt((x[j:j+n]**2).mean())/pk for j in range(0,len(x)-n,n)]); q=e<.045; runs=[];i=0
        while i<len(q):
            if q[i]:
                j=i
                while j<len(q) and q[j]: j+=1
                if i>2: runs.append((i*10,(j-i)*10))
                i=j
            else: i+=1
        o.append(f"{en[h[1]]-st[h[0]]:.2f}s quiet "+', '.join(f'{r}ms at {p}' for p,r in runs if r>=20))
    return ' ; '.join(o)
def pitch(f,w):
    s,ch,st,en,pk=prep(f); i=''.join(ch).index(w); q=parselmouth.Sound(s.astype(float)/32768,SR).to_pitch_ac(time_step=.005,pitch_floor=55,pitch_ceiling=350,voicing_threshold=.35); v=[x for x in (q.get_value_at_time(t) for t in np.arange(st[i],en[i+len(w)-1]+.06,.005)) if x==x]; return '>'.join(f'{np.median(g):.0f}' for g in np.array_split(v,6)) if len(v)>6 else '?'
T='voice/takes/'
for f in ('wmcy_c1','wmcy_b1','xmcy_b2','xmcy_c1','t10_26-he-s2_a0'): print(f,f2(T+f+'.json','מציינת'))
for f in sorted(glob.glob(T+'*17-he-s2_*.json')): print(f[12:-5],'והקישו',dip(f,'והקישו'))
for f in sorted(glob.glob('voice/1[3-8]/he/raw/s*.json')+glob.glob('voice/2[0-7]/he/raw/s?.json')):
    s,ch,st,en=takes.load(f)
    if 'והקישו' in ''.join(ch): print(f[6:-5],dip(f,'והקישו'))
for f in ('xycu_c0','xycu_c1','xycu_c2','t14_24-he-s21_a1','t14_24-he-s21_a2','t10_24-he-s2_a1'): print(f,'מדיה',pitch(T+f+'.json','מדיה'))
for f in ('xyhn_d0','xyhn_d1','xyhn_a1','xyhn_c1'): print(f,'Notes',pitch(T+f+'.json','Notes'))
