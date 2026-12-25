# hear.py: which way of saying a word is a take closest to? A small offline recogniser (pocketsphinx, English sounds: a=AA e=EH i=IY
# o=AO u=UW) scores each candidate over the word; and the syllables: each vowel's length, loudness, pitch and formants (Praat).
import sys,json,os,re,subprocess,tempfile
import numpy as np, parselmouth
from pocketsphinx import Decoder,get_model_path
_a=sys.argv; sys.argv=['x','none','t1.json']   # (takes.py reads its own arguments)
from takes import load,words,norm,SR,MARK
sys.argv=_a
M=get_model_path()
P={'a':'AA','e':'EH','i':'IY','o':'AO','u':'UW','b':'B','v':'V','g':'G','d':'D','h':'HH','z':'Z','x':'K HH','t':'T','y':'Y','k':'K','l':'L','m':'M','n':'N','s':'S','f':'F','p':'P','c':'T S','r':'R','S':'SH','w':'W','C':'CH','X':'HH','A':'AE'}
def phones(t): return ' '.join(P[c] for c in t if c in P)
_D={}
def dec(cands):
    k='|'.join(cands)
    if k in _D: return _D[k]
    f=tempfile.NamedTemporaryFile('w',suffix='.dict',delete=False)
    for i,c in enumerate(cands): f.write(f'w{i} {phones(c)}\n')
    f.close(); out=[]
    for i,c in enumerate(cands):
        d=Decoder(hmm=os.path.join(M,'en-us/en-us'),dict=f.name,lm=None,logfn=os.environ.get('PSLOG','/dev/null'),beam=1e-80,wbeam=1e-60,pbeam=1e-80,lw=1); d.add_jsgf_string('g',f'#JSGF V1.0; grammar g; public <x> = w{i};'); d.activate_search('g'); out.append(d)
    _D[k]=out; return out
def to16(s):
    p=subprocess.run(['ffmpeg','-v','error','-f','s16le','-ac','1','-ar',str(SR),'-i','-','-f','s16le','-ar','16000','-ac','1','-'],input=np.clip(s,-32768,32767).astype(np.int16).tobytes(),capture_output=True).stdout; return p
def closest(s,t0,t1,cands,pad=.03):
    x=s[max(0,int((t0-pad)*SR)):int((t1+pad)*SR)]; z=np.zeros(int(.12*SR)); b=to16(np.concatenate([z,x,z])+np.random.default_rng(1).normal(0,8,len(x)+2*len(z))); r=[]
    for c,d in zip(cands,dec(cands)):
        d.start_utt(); d.process_raw(b,full_utt=True); d.end_utt(); h=d.hyp(); r.append((h.score if h else -10**9,c))
    r.sort(reverse=True); return r
def vowels(s,t0,t1,cand,pad=.03):   # each vowel of the word as it is really laid out: length, loudness, top pitch (the stress), F1/F2
    k='A'+cand
    if k not in _D:
        f=tempfile.NamedTemporaryFile('w',suffix='.dict',delete=False); f.write(f'w0 {phones(cand)}\n'); f.close()
        _D[k]=Decoder(hmm=os.path.join(M,'en-us/en-us'),dict=f.name,lm=None,logfn='/dev/null',beam=1e-80,wbeam=1e-60,pbeam=1e-80)
    d=_D[k]; x=s[max(0,int((t0-pad)*SR)):int((t1+pad)*SR)]; z=np.zeros(int(.12*SR)); b=to16(np.concatenate([z,x,z])+np.random.default_rng(1).normal(0,8,len(x)+2*len(z)))
    d.set_align_text('w0'); d.start_utt(); d.process_raw(b,full_utt=True); d.end_utt(); d.set_alignment(); d.start_utt(); d.process_raw(b,full_utt=True); d.end_utt(); al=d.get_alignment(); o=[]
    if not al: return o
    snd=parselmouth.Sound(s.astype(np.float64)/32768,SR); q=snd.to_pitch_ac(time_step=.005,pitch_floor=55,pitch_ceiling=320,voicing_threshold=.35); fm=snd.to_formant_burg(time_step=.005,maximum_formant=5000); base=max(0,t0-pad)-.12
    for w in al:
        if w.name[0]!='w': continue
        for p in w:
            if p.name.split('(')[0] not in ('AA','EH','IY','AO','UW','AE'): continue
            a=base+p.start*.01; e=a+p.duration*.01; g=s[int(a*SR):int(e*SR)]; T=np.arange(a,e,.005); F=[q.get_value_at_time(t) for t in T]; F=[v for v in F if v==v and v>0]; m=T[len(T)//4:max(len(T)//4+1,3*len(T)//4)]
            o.append(dict(v={'AA':'a','EH':'e','IY':'i','AO':'o','UW':'u','AE':'A'}[p.name],t=a,d=p.duration*10,dB=20*np.log10(np.sqrt((g**2).mean())+1) if len(g) else 0,f0=max(F) if F else 0,F1=np.nanmedian([fm.get_value_at_time(1,t) for t in m]),F2=np.nanmedian([fm.get_value_at_time(2,t) for t in m])))
    return o
def syll(s,t0,t1):   # the vowels heard: peaks of loudness below 1 kHz, each with length, dB, Hz, F1/F2
    snd=parselmouth.Sound(s.astype(np.float64)/32768,SR); it=snd.to_intensity(minimum_pitch=100,time_step=.005); q=snd.to_pitch_ac(time_step=.005,pitch_floor=55,pitch_ceiling=320,voicing_threshold=.35); fm=snd.to_formant_burg(time_step=.005,max_number_of_formants=5,maximum_formant=5000)
    T=np.arange(t0,t1,.005); I=np.array([it.get_value(t) or 0 for t in T]); I=np.nan_to_num(I,nan=0); F=np.array([q.get_value_at_time(t) or 0 for t in T]); F=np.nan_to_num(F); out=[]
    K=np.ones(5)/5; J=np.convolve(I,K,'same'); pk=[i for i in range(2,len(J)-2) if J[i]>=max(J[max(0,i-8):i+9]) and J[i]>J.max()-18 and F[max(0,i-2):i+3].max()>0]; m=[]
    for i in pk:
        if m and min(J[m[-1]:i+1])>min(J[m[-1]],J[i])-1.2: 
            if J[i]>J[m[-1]]: m[-1]=i
            continue
        m.append(i)
    for n,i in enumerate(m):
        a=i; 
        while a>0 and J[a-1]>J[i]-6 and (n==0 or a-1>m[n-1]): a-=1
        b=i
        while b<len(J)-1 and J[b+1]>J[i]-6 and (n==len(m)-1 or b+1<m[n+1]): b+=1
        tt=T[a+(b-a)//4:b-(b-a)//4+1]; g=lambda k:np.nanmedian([fm.get_value_at_time(k,t) for t in tt]); ff=F[a:b+1]; ff=ff[ff>0]
        out.append(dict(t=T[i],d=(b-a+1)*.005,dB=J[i],f0=float(np.median(ff)) if len(ff) else 0,top=float(ff.max()) if len(ff) else 0,F1=g(1),F2=g(2)))
    return out
def span(f,w,nth=0):
    s,ch,st,en=load(f); W=words(ch); h=[x for x in W if norm(x[2])==norm(w)]
    if len(h)<=nth: return s,None,None
    a,b,_=h[nth]; c=[j for j in range(a,b+1) if ch[j].isalpha()]; return s,st[c[0]],en[c[-1]]
def say(f,w,cands,nth=0,out=True):
    s,t0,t1=span(f,w,nth)
    if t0 is None: return None
    r=closest(s,t0,t1,cands); y=0
    V=vowels(s,t0,t1,r[0][1])
    if out: print('  ',os.path.basename(f)[:-5],w,f'{t0:.2f}-{t1:.2f}',' '.join(f'{c}:{(x-r[0][0])*1000:.0f}' for x,c in r[:4]),'|',' '.join(f"{v['v']} {v['d']}ms {v['dB']:.0f}dB {v['f0']:.0f}Hz F{v['F1']:.0f}/{v['F2']:.0f};" for v in V))
    return r,y
if __name__=='__main__':
    R='voice/%s/he/raw/s%s.json'
    for k,w,c,nth in [
      ('15 2','המזווה',['hamezave','hamizve','hamzave','hamizave','hamazve','hamezuve'],0),('15 2','מזווה',['mezave','mizve','mzave','mizave','mazve','mezuve'],0),
      ('16 4','השקט',['haSaket','haSeket','heSeket','heSaket','haSakat','hasaket'],0),('16 5','השקט',['haSaket','haSeket','heSeket','heSaket','haSakat','hasaket'],0),
      ('17 2','המזהה',['hamezahe','hamizhe','hamzahe','hamezohe','hamazhe','hamizahe'],0),
      ('22 1','בקשו',['bakSu','bikSu','bakeSu','bakaSu','bukSu'],0),('22 3','מחקו',['mixku','maxaku','maxku','mixeku'],0),('22 3','שמרו',['Simru','Samru','Semaru','Simeru'],0),
      ('23 0','בקשת',['bakaSat','bakeSet','bikSat','bakSat','bakaSet'],0),('23 2','בקשת',['bakaSat','bakeSet','bikSat','bakSat','bakaSet'],0),
      ('24 0','שאלו',['Saalu','Seelu','Salu','Sialu','Seelo'],0),('24 1','שאלו',['Saalu','Seelu','Salu','Sialu','Seelo'],0),('24 3','שאלו',['Saalu','Seelu','Salu','Sialu','Seelo'],0),
      ('24 0','הווטסאפ',['hawocap','havatsap','havetesap','hevtesap','haotsap'],0),('24 1','ווטסאפ',['wocap','vatsap','vetesap','vtesap','votsap'],0),('24 2','בווטסאפ',['bewocap','bevatsap','bavetsap','bevtesap','buotsap'],0),
      ('24 2','והביאו',['vehaviu','vehiviu','vehabiu','veheviu'],0),('25 2','והביאו',['vehaviu','vehiviu','vehabiu','veheviu'],0),('25 4','הפכו',['hifxu','hafxu','hafku','hefexu','hafaxu'],0),
      ('21 1','שתפו',['Satfu','Sitfu','Setafu','Sutfu'],0),('19 3','שיחה',['sixa','saxa','sexa','suxa'],0),('27 2','תמונה',['tmuna','tamuna','temana','timuna'],0),('21 4','העתיקו',['haatiku','heetiku','hitiku','hatiku'],0),('19 4','המטבח',['hamitbax','hametbax','hamatbax','hamutbax'],0)]:
        n,i=k.split(); print(k,end=''); say(R%(n,i),w,c,nth)
