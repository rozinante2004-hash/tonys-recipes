# trace.py <file> <word> [nth]: a word in 20 ms steps — loudness / pitch / F1 / F2 (— = no voice)
import sys; A=sys.argv; sys.argv=['x','none','t1.json']; import takes; sys.argv=A
import numpy as np,parselmouth
def trace(f,w,nth=0,pad=.04):
    s,ch,st,en=takes.load(f); W=takes.words(ch); h=[x for x in W if takes.norm(x[2])==takes.norm(w)][nth]; c=[j for j in range(h[0],h[1]+1) if ch[j].isalpha()]; a,b=st[c[0]]-pad,en[c[-1]]+pad
    S=parselmouth.Sound(s.astype(float)/32768,44100); fm=S.to_formant_burg(time_step=.005,maximum_formant=5000); q=S.to_pitch_ac(time_step=.005,pitch_floor=55,pitch_ceiling=350,voicing_threshold=.35); pk=np.percentile(np.abs(s),99.5); o=[]
    for t in np.arange(max(0,a),b,.02):
        g=s[int(t*44100):int((t+.02)*44100)]; p=q.get_value_at_time(t+.01); d=20*np.log10(np.sqrt((g**2).mean())/pk+1e-6); o.append(f"{d:.0f}/{'—' if p!=p else round(p)}/{fm.get_value_at_time(1,t+.01):.0f}/{fm.get_value_at_time(2,t+.01):.0f}" if d>-28 else '.')
    return f'{b-a-2*pad:.2f}s '+' '.join(o)
if __name__=='__main__':
    for x in sys.argv[1:]:
        f,w=x.split('@'); f=f if '/' in f else f'voice/takes/{f}.json'; f=f'voice/{f.replace("/s","/he/clean/s")}.json' if f[:2].isdigit() else f; print(x.split('/')[-1],trace(f,w))
