import sys; A=sys.argv[1:]; sys.argv=['x','none','t1.json']
import now_load as N, hear, takes, numpy as np, parselmouth, glob, os
from concurrent.futures import ProcessPoolExecutor
SR=44100
def word(f,w,nth=0):
    s,ch,st,en=N.load(f); x=[x for x in takes.words(ch) if takes.norm(x[2])==takes.norm(w)][nth]; return s,st[x[0]],en[x[1]]
def noise(s,a,b):   # the longest stretch of f-like noise (energy above 2.5 kHz), in ms, and how loud it is
    pk=np.percentile(np.abs(s),99.5); run=best=0; lv=[]; L=-99
    for t in np.arange(a+.05,b-.08,.01):   # past the burst of the ת, before the last ט
        g=s[int(t*SR):int((t+.012)*SR)]; F=np.abs(np.fft.rfft(g*np.hanning(len(g))))**2; fr=np.fft.rfftfreq(len(g),1/SR); hi=10*np.log10(F[(fr>2500)&(fr<9000)].sum()/F.sum()+1e-9); d=20*np.log10(np.sqrt((g**2).mean())/pk+1e-6)
        if hi>-13 and d>-36: run+=1; lv.append(d)
        else: run=0; lv=[]
        if run>best: best=run; L=np.mean(lv)
    return best*10,L
def rise(f,w):   # a question: the highest pitch in the last quarter second of the word where it is still loud, against the sentence before it
    s,a,b=word(f,w); q=parselmouth.Sound(s.astype(float)/32768,SR).to_pitch_ac(time_step=.005,pitch_floor=55,pitch_ceiling=350,voicing_threshold=.3); pk=np.percentile(np.abs(s),99.5)
    v=[(q.get_value_at_time(t),20*np.log10(np.sqrt((s[int(t*SR):int((t+.02)*SR)]**2).mean())/pk+1e-6)) for t in np.arange(max(a,b-.28),b+.08,.01)]; v=[x for x in v if x[0]==x[0] and x[0]>0 and x[1]>-12]
    m=[q.get_value_at_time(t) for t in np.arange(max(0,a-1.2),a,.01)]; m=[x for x in m if x==x and x>0]; return (max(x[0] for x in v) if v else 0), (np.median(m) if m else 0), (v[-1][0] if v else 0)
def one(f):
    try:
        if '/u1_' in f or f.endswith('s1.json'):
            s,a,b=word(f,'תפריט'); c=dict((y,x) for x,y in hear.closest(s,a,b,['tafrit','taprit'])); ms,lv=noise(s,a,b); r=rise(f,'השבוע'); return f,c['tafrit']-c['taprit'],f'f noise {ms} ms {lv:.0f} dB | f over p {1000*(c["tafrit"]-c["taprit"]):+.0f} | whole {b-a:.2f}s | question {r[0]:.0f} Hz, end {r[2]:.0f} (line {r[1]:.0f}) | {len(s)/SR:.1f}s'
        s,a,b=word(f,'ברשימה'); c=dict((y,x) for x,y in hear.closest(s,a,b,['bereSima','beleSima','birSima','bilSima','breSima','bleSima'])); R=max(c['bereSima'],c['birSima'],c['breSima']); L=max(c['beleSima'],c['bilSima'],c['bleSima']); best=max(c,key=c.get); r=rise(f,'טחון')
        return f,R-L,f'r over l {1000*(R-L):+.0f}, nearest {best} | bere over birS {1000*(c["bereSima"]-c["birSima"]):+.0f} | whole {b-a:.2f}s | question {r[0]:.0f} Hz, end {r[2]:.0f} (line {r[1]:.0f}) | {len(s)/SR:.1f}s'
    except Exception as e: return f,-99,'? '+str(e)[:80]
if __name__=='__main__':
    F=A or sorted(glob.glob('voice/takes/u[15]_*.json'))+['voice/28/he/clean/s1.json','voice/28/he/clean/s5.json']; F=[f for f in F if not f.endswith('.req')]
    with ProcessPoolExecutor(4) as ex: R=list(ex.map(one,F))
    for r in sorted(R,key=lambda r:(('u5' in r[0] or 's5' in r[0]),-r[1])): print(r[0].replace('voice/',''),r[2])
