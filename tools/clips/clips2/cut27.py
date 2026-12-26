# cut27.py: tools for joining at a word (not only at a pause): pieces of recordings, cut where the sound is weakest, one level, short blends
import sys; sys.argv=['x','none','t1.json']; import hear,takes,json,base64,os,re,numpy as np,parselmouth
from parselmouth.praat import call
import proc
SR=44100
def load(f):   # a finished line, a take or a raw line: samples, letters, times
    d=json.load(open(f))
    if 'ch' in d: return proc.pcm(base64.b64decode(d['audio'])),list(d['ch']),list(d['st']),list(d['en'])
    x,ch,st,en=takes.load(f); return x,list(ch),list(st),list(en)
hear.load=load
def lvl(y): a=y[np.abs(y)>np.percentile(np.abs(y),60)]; return np.sqrt((a**2).mean())
def weak(x,a,b,w=.010):   # the weakest moment between two
    W=int(w*SR); J=range(max(0,int(a*SR)),min(len(x)-W,int(b*SR)),W//4); return (min(J,key=lambda j:(x[j:j+W]**2).mean())+W//2)/SR
def silence(x,a,b):   # the longest quiet stretch between two moments, or None
    h=int(.005*SR); pk=np.percentile(np.abs(x),99.5)*.07; best=run=0; z=0
    for j in range(max(0,int(a*SR)),min(int(b*SR),len(x)-h),h):
        run=run+1 if np.abs(x[j:j+h]).max()<pk else 0
        if run>best: best,z=run,j+h
    return ((z-best*h)/SR,z/SR) if best*.005>=.08 else None
def piece(f,w0=None,w1=None,src=None):   # words w0..w1 (None = from the start / to the end); word#n = its n-th time
    x,ch,st,en=src or load(f); W=takes.words(ch)
    def at(q): q,_,m=q.partition('#'); return [i for i,z in enumerate(W) if takes.norm(z[2])==takes.norm(q)][int(m or 0)]
    i0=at(w0) if w0 else 0; i1=at(w1) if w1 else len(W)-1
    def edge(i,end):   # before word i
        q=silence(x,en[W[i-1][1]]-.12,st[W[i][0]]+.18)
        if q: return q[1]-.02 if end else q[1]-min(.05,(q[1]-q[0])*.6)
        return weak(x,st[W[i][0]]-.045,st[W[i][0]]+.045)
    a=edge(i0,0) if w0 and i0 else 0; b=edge(i1+1,1) if w1 and i1+1<len(W) else len(x)/SR
    c0,c1=W[i0][0],W[i1][1]; y=x[int(a*SR):int(b*SR)].copy(); return dict(x=y,ch=ch[c0:c1+1],st=[max(0,t-a) for t in st[c0:c1+1]],en=[min(b-a,max(0,t-a)) for t in en[c0:c1+1]],lv=lvl(x))
def join(P,ref,blend=.010):   # pieces one after the other
    X=np.zeros(0); C=[];S=[];E=[]; B=int(blend*SR); r=np.linspace(0,1,B)
    for p in P:
        y=p['x']*(ref/p['lv'])*10**(p.get('gain',0)/20)
        if len(X): X[-B:]=X[-B:]*np.sqrt(1-r)+y[:B]*np.sqrt(r); off=(len(X)-B)/SR; X=np.concatenate([X,y[B:]]); C.append(' '); S.append(E[-1]); E.append(max(E[-1],p['st'][0]+off))
        else: off=0; X=y.copy()
        C+=p['ch']; S+=[t+off for t in p['st']]; E+=[t+off for t in p['en']]
    return X,C,S,E
def phones(x,t0,t1,cand):   # where each sound of a word is, by the recogniser
    import tempfile
    from pocketsphinx import Decoder
    f=tempfile.NamedTemporaryFile('w',suffix='.dict',delete=False); f.write(f'w0 {hear.phones(cand)}\n'); f.close()
    d=Decoder(hmm=os.path.join(hear.M,'en-us/en-us'),dict=f.name,lm=None,logfn='/dev/null',beam=1e-80,wbeam=1e-60,pbeam=1e-80); pad=.03
    y=x[max(0,int((t0-pad)*SR)):int((t1+pad)*SR)]; z=np.zeros(int(.12*SR)); b=hear.to16(np.concatenate([z,y,z])+np.random.default_rng(1).normal(0,8,len(y)+2*len(z)))
    d.set_align_text('w0'); d.start_utt(); d.process_raw(b,full_utt=True); d.end_utt(); d.set_alignment(); d.start_utt(); d.process_raw(b,full_utt=True); d.end_utt(); base=max(0,t0-pad)-.12
    return [(p.name,base+p.start*.01,base+(p.start+p.duration)*.01) for w in d.get_alignment() if w.name[0]=='w' for p in w]
def cutout(src,a,b,blend=.008):   # a stretch taken out
    x,ch,st,en=src; B=int(blend*SR); i,j=int(a*SR),int(b*SR); r=np.linspace(0,1,B); y=np.concatenate([x[:i-B],x[i-B:i]*np.sqrt(1-r)+x[j-B:j]*np.sqrt(r),x[j:]]); d=(j-i)/SR; T=lambda v:[t if t<=a else max(a,t-d) for t in v]; return y,ch,T(st),T(en)
def noschwa(src,w,cand,nth=0,keep=.0):   # she-lach -> shlach: the vowel between the first two consonants out
    x,ch,st,en=src; Wd=[z for z in takes.words(ch) if takes.norm(z[2])==takes.norm(w)][nth]; t0,t1=st[Wd[0]],en[Wd[1]]; P=phones(x,t0,t1,cand); a,b=P[1][1]+keep,P[1][2]; print('   ',w,[(n,f'{s:.2f}-{e:.2f}') for n,s,e in P],f'out {b-a:.3f}s'); return cutout(src,a,b)
def pitch(src,pts):   # another melody: [(time, factor)…] on the pitch there is
    x,ch,st,en=src; s=parselmouth.Sound(x.astype(np.float64)/32768,SR); m=call(s,'To Manipulation',.01,60,320); t=call(m,'Extract pitch tier'); n=call(t,'Get number of points'); T=[(call(t,'Get time from index',i),call(t,'Get value at index',i)) for i in range(1,n+1)]; q=call('Create PitchTier','p',0,len(x)/SR); X=[p[0] for p in pts]; Y=[p[1] for p in pts]
    for a,v in T: call(q,'Add point',a,v*float(np.exp(np.interp(a,X,np.log(Y)))))
    call([q,m],'Replace pitch tier'); y=call(m,'Get resynthesis (overlap-add)').values[0]*32768; y=y[:len(x)]; return np.pad(y,(0,len(x)-len(y))),ch,st,en
def save(f,X,C,S,E):
    json.dump({'audio':base64.b64encode(proc.mp3(X)).decode(),'ch':''.join(C),'st':[round(float(v),3) for v in S],'en':[round(float(v),3) for v in E],'len':len(X)/SR},open(f,'w'),ensure_ascii=False)
def says(f,w,C,nth=0):
    s,t0,t1=hear.span(f,w,nth); r=hear.closest(s,t0,t1,C); V=hear.vowels(s,t0,t1,r[0][1]); return ' '.join(f'{c}:{(x-r[0][0])*1000:.0f}' for x,c in r[:4])+' | '+' '.join(f"{v['v']}{v['d']}ms {v['dB']:.0f}dB {v['f0']:.0f}Hz {v['F1']:.0f}/{v['F2']:.0f}" for v in V)
