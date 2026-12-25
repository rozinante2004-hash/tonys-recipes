# shape.py: the stress moved inside one word of a take: a stretch made louder or softer, higher or lower, longer or shorter (Praat's
# overlap-add, on the word alone; the rest of the line is the recording, untouched), or the start of a sound cut
# SHAPES: new take -> (take, word, [(first 20 ms step, last step (as trace.py counts them), dB, semitones, times as long)], cut-before (seconds from the word's trace start) or None)
import sys,json,base64,subprocess; A=sys.argv; sys.argv=['x','none','t1.json']; import takes; sys.argv=A
import numpy as np,parselmouth
from parselmouth.praat import call
SR=44100
SHAPES={
 'shSk4':('bSk4_b3','השקט',[(14,20,-2.0,-1.0,.85),(24,31,3.0,3.0,1.15)],None),
 'shmcy':('bmcy_a0','מציינת',[(16,21,-4.0,-3.5,.80),(21,25,-2.0,-4.0,1.0),(29,36,2.5,4.0,1.35)],None),
 'shmzh':('xmzh_c1','המזהה',[(19,24,-1.5,0,.95),(24,30,2.0,1.0,1.1)],None),
 'shycu':('vycu_a0','ייצאו',[],.08),
 'shS5':('cS5_a0','השקט',[(13,17,-3.5,-2.0,.8),(24,31,5.0,6.5,1.2)],None),
 'mcyA':('emcy_d0','מציינת',[(14,18,-3.0,-3.0,.9),(25,31,2.5,3.0,1.0)],None),   # clip 26, his third note: short, no second e
 'mcyB':('emcy_e0','מציינת',[(18,23,-3.5,-3.0,.85),(28,35,2.5,3.0,1.0)],None),
 'mcyD':('emcy_d1','מציינת',[(14,19,-3.5,-3.0,.85),(24,31,1.5,3.0,1.0)],None),
 'shSkC':('bSk4_b3','השקט',[(14,20,-5.0,-3.0,.65),(24,31,4.0,6.0,1.45)],None),
}
def where(f,w):
    s,ch,st,en=takes.load(f); W=takes.words(ch); h=[x for x in W if takes.norm(x[2])==takes.norm(w)][0]; c=[j for j in range(h[0],h[1]+1) if ch[j].isalpha()]; return s,ch,list(st),list(en),max(0,st[c[0]]-.04),en[c[-1]],c
def shape(name):
    src,w,parts,cut=SHAPES[name]; f=f'voice/takes/{src}.json'; s,ch,st,en,t0,t1,c=where(f,w); P=[(t0+a*.02,t0+b*.02,g,p,d) for a,b,g,p,d in parts]
    if P:
        x0=max(0,P[0][0]-.12); x1=min(len(s)/SR,P[-1][1]+.12); seg=s[int(x0*SR):int(x1*SR)]; S=parselmouth.Sound(seg.astype(float)/32768,SR); M=call(S,'To Manipulation',.005,60,330)
        pt=call(M,'Extract pitch tier'); dt=call('Create DurationTier','d',0,S.duration); n=call(pt,'Get number of points'); L=.012
        def at(t):   # the pitch change at a moment, eased in and out over 25 ms
            v=0
            for a,b,g,p,d in P:
                a-=x0; b-=x0; k=min(1,max(0,(t-a+.012)/.025),1)*min(1,max(0,(b+.012-t)/.025)); v+=p*k
            return v
        pts=[(call(pt,'Get time from index',i+1),call(pt,'Get value at index',i+1)) for i in range(n)]; np2=call('Create PitchTier','p',0,S.duration)
        for t,v in pts: call(np2,'Add point',t,v*2**(at(t)/12))
        call(dt,'Add point',0,1)
        for a,b,g,p,d in P:
            a-=x0; b-=x0; call(dt,'Add point',a,1); call(dt,'Add point',a+.008,d); call(dt,'Add point',b-.008,d); call(dt,'Add point',b,1)
        call(dt,'Add point',S.duration,1); call([np2,M],'Replace pitch tier'); call([dt,M],'Replace duration tier'); y=call(M,'Get resynthesis (overlap-add)').values[0]*32768
        def warp(t):   # a moment of the old word in the new one
            r=0; q=0
            for a,b,g,p,d in P:
                a-=x0; b-=x0
                if t<=a: return r+(t-q)
                r+=a-q; q=a
                if t<=b: return r+(t-q)*d
                r+=(b-a)*d; q=b
            return r+(t-q)
        G=np.ones(len(y)); T=np.arange(len(y))/SR
        for a,b,g,p,d in P:
            u,v=warp(a-x0),warp(b-x0); k=np.clip((T-u+.015)/.03,0,1)*np.clip((v+.015-T)/.03,0,1); G*=10**(g*k/20)
        y=y*G; B=int(.015*SR); r=np.linspace(0,1,B); i0,i1=int(x0*SR),int(x1*SR); y[:B]=s[i0:i0+B]*(1-r)+y[:B]*r; y[-B:]=y[-B:]*(1-r)+s[i1-B:i1]*r
        dl=len(y)/SR-(i1-i0)/SR; m=lambda t: t if t<=x0 else t+dl if t>=x1 else x0+warp(t-x0); s=np.concatenate([s[:i0],y,s[i1:]]); st=[m(t) for t in st]; en=[m(t) for t in en]
    if cut:   # the pause before the word stays: only the start of its first sound goes
        a=t0+cut; k0=int((t0+.0)*SR); k1=int(a*SR); q=max(0,k0-int(.02*SR)); B=int(.010*SR); y=s[k1:].copy(); y[:B]*=np.linspace(0,1,B); h=s[:k0].copy(); h[-B:]*=np.linspace(1,0,B); g=(k1-k0)/SR; s=np.concatenate([h,y]); st=[t if t<=t0 else max(t0,t-g) for t in st]; en=[t if t<=t0 else max(t0,t-g) for t in en]
    mp3=subprocess.run(['ffmpeg','-v','error','-f','s16le','-ac','1','-ar',str(SR),'-i','-','-c:a','libmp3lame','-b:a','192k','-f','mp3','-'],input=np.clip(s,-32768,32767).astype(np.int16).tobytes(),capture_output=True).stdout
    json.dump({'audio_base64':base64.b64encode(mp3).decode(),'alignment':{'characters':ch,'character_start_times_seconds':[float(t) for t in st],'character_end_times_seconds':[float(t) for t in en]}},open(f'voice/takes/{name}_z0.json','w'),ensure_ascii=False)
if __name__=='__main__':
    import trace as _t
    for n in sys.argv[1:] or SHAPES: shape(n)
