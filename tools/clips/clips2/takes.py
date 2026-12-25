# takes.py record <file.json> | show <file.json>: several takes of a line, measured, to choose from by numbers
# file: { "14/en/s3": { "say": ["text for the voice", …], "n": 3, "gap": [["Suggest","Recipes"],…], "rise": ["app"], "stress": [["Like","one"]] } }
import json,sys,os,subprocess,base64,re
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from alias import alias
SR=44100; mode,F=sys.argv[1:3]; J=json.load(open(F)); only=sys.argv[3:]
D=json.loads(subprocess.run(['node','-e',"const {C}=require('./spec.js');const o={};for(const n in C)o[n]=C[n].scenes.map(s=>({en:s.say[0],he:s.say[1]}));console.log(JSON.stringify(o))"],capture_output=True,text=True).stdout)
TAG="My Kitchen Notes. All your recipes, in one place, for good."
os.makedirs('voice/takes',exist_ok=True)
def path(k,v,i): return f"voice/takes/{k.replace('/','-')}_{v}{i}.json"
def rec(a):
    k,v,i,text,prev=a; n,L,s=k.split('/'); s=int(s[1:]); f=path(k,v,i)
    if os.path.exists(f): return ''
    if L=='en':
        b={"text":text,"model_id":"eleven_multilingual_v2","voice_settings":{"stability":J[k].get('stab',.5),"similarity_boost":.75}}
        if s and prev!='none': b["previous_text"]=D[n][s-1]['en']
        b["next_text"]=D[n][s+1]['en'] if s+1<len(D[n]) else TAG
        vo='Cz0K1kOv9tD8l0b5Qu53'
    else: b={"text":text,"model_id":"eleven_v3","voice_settings":{"stability":.5,"similarity_boost":.75}}; vo='ZiofZHcEBTn5sRySe5h8'
    json.dump(b,open(f+'.req','w'),ensure_ascii=False)
    for t in range(5):
        r=subprocess.run(['curl','-sS','-o',f+'.new','-w','%{http_code}','--max-time','120','-X','POST',f'https://api.elevenlabs.io/v1/text-to-speech/{vo}/with-timestamps?output_format=mp3_44100_128','-H','xi-api-key: placeholder','-H','Content-Type: application/json','--data-binary','@'+f+'.req'],capture_output=True,text=True)
        if r.stdout!='429': break
        import time; time.sleep(3+3*t)
    os.remove(f+'.req')
    if r.stdout!='200': return f+' HTTP '+r.stdout+' '+open(f+'.new').read()[:200]
    os.replace(f+'.new',f); return ''
def pcm(b): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','-','-f','s16le','-ac','1','-ar',str(SR),'-'],input=b,capture_output=True).stdout,dtype=np.int16).astype(np.float32)
MARK=re.compile('[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]')
def load(f):
    d=json.load(open(f))
    if 'ch' in d: return pcm(base64.b64decode(d['audio'])),list(d['ch']),list(d['st']),list(d['en'])   # a finished line (clean/)
    a=d['alignment']; ch=a['characters']; st=a['character_start_times_seconds']; en=a['character_end_times_seconds']; q=[i for i,c in enumerate(ch) if not MARK.match(c)]
    t=''.join(ch); B=[i for m in re.finditer(r'\[[a-z ]+\]\s*',t) for i in range(*m.span())]; q=[i for i in q if i not in B]   # BRACKET: a direction to the voice is not said
    return (pcm(base64.b64decode(d['audio_base64'])),)+alias([ch[i] for i in q],[st[i] for i in q],[en[i] for i in q])
def words(ch):
    o=[];w=None
    for i,c in enumerate(ch+[' ']):
        if c.strip() and w is None: w=i
        if not c.strip() and w is not None: o.append((w,i-1,''.join(ch[w:i]))); w=None
    return o
def norm(w): return re.sub(r'[^\w’\']','',MARK.sub('',w)).lower()
def quiet(s,x0,x1,thr=.07):   # the longest stretch below 3.5 % of the line's loudest, between two moments
    W=int(.005*SR); pk=np.percentile(np.abs(s),99.5); run=best=0
    for x in range(max(0,int(x0*SR)),min(int(x1*SR),len(s)-W),W): run=run+1 if np.max(np.abs(s[x:x+W]))<pk*thr else 0; best=max(best,run)
    return best*.005
import parselmouth
_P={}
def f0(s,t0,t1):   # Praat's pitch, between two moments
    k=id(s)
    if k not in _P: _P.clear(); q=parselmouth.Sound(s.astype(np.float64)/32768,SR).to_pitch_ac(time_step=.005,pitch_floor=55,pitch_ceiling=320,voicing_threshold=.35); _P[k]=(q.xs(),q.selected_array['frequency'])
    x,f=_P[k]; return [(a,b) for a,b in zip(x,f) if t0<=a<=t1 and b>0]
def st12(a,b): return 12*np.log2(a/b)
def show(k,f):
    _P.clear(); s,ch,st,en=load(f); W=words(ch); r=[]; E=len(s)/SR
    def find(w,after=0):
        for i,x in enumerate(W):
            if i>=after and norm(x[2])==norm(w): return i
        return None
    for a,b in J[k].get('gap',[]):
        for i in range(len(W)-1):
            if norm(W[i][2])==norm(a) and norm(W[i+1][2])==norm(b): r.append(f'{a}|{b} {quiet(s,en[W[i][1]]-.12,st[W[i+1][0]]+.15):.2f}')
    for w in J[k].get('rise',[]):   # pitch: the last word against the line before it
        if find(w) is None: continue
        i=find(w); t0,t1=st[W[i][0]],en[W[i][1]]+.12; p=f0(s,t0,t1); q=f0(s,max(0,t0-1.2),t0)
        c=[y[1] for y in p]; r.append(f'{w}: '+('>'.join(f'{np.median(g):.0f}' for g in np.array_split(c,max(1,min(5,len(c)))) if len(g)) or 'no pitch')+f' Hz (line {np.median([y[1] for y in q]) if q else 0:.0f})')
    for w in J[k].get('hiss',[]):   # is the s heard: the loudness above 3.5 kHz at the word's last letter, against the line's
        i=find(w); x0,x1=int((st[W[i][1]]-.05)*SR),int((en[W[i][1]]+.06)*SR); g=s[x0:x1]; F=np.abs(np.fft.rfft(g*np.hanning(len(g)))); fr=np.fft.rfftfreq(len(g),1/SR); r.append(f'{w} hiss {10*np.log10((F[(fr>3500)&(fr<9000)]**2).sum()/((F[fr<9000]**2).sum()+1e-9)):.0f} dB, {en[W[i][1]]-st[W[i][1]]:.2f}s')
    for a,b in J[k].get('stress',[]):
        i=find(a); 
        for x in (W[i],W[i+1]):
            p=f0(s,st[x[0]],en[x[1]]+.05); g=s[int(st[x[0]]*SR):int(en[x[1]]*SR)]; r.append(f'{x[2]} {en[x[1]]-st[x[0]]:.2f}s {20*np.log10(np.sqrt((g**2).mean())/32768+1e-9):.0f}dB top {max([y[1] for y in p],default=0):.0f}Hz med {np.median([y[1] for y in p]) if p else 0:.0f}')
    print('  ',os.path.basename(f)[:-5],f'{E:.1f}s',' · '.join(r))
if __name__=='__main__':
    if mode=='record':
        jobs=[(k,chr(97+v),i,t,J[k].get('prev')) for k in J if not only or k in only for v,t in enumerate(J[k]['say']) for i in range(J[k].get('n',2))]
        with ThreadPoolExecutor(3) as ex: bad=[x for x in ex.map(rec,jobs) if x]
        print(len(jobs),'takes',bad[:4])
    for k in J:
        if only and k not in only: continue
        print(k)
        if os.path.exists(f'voice/{k.rsplit("/",1)[0]}/raw/{k.rsplit("/",1)[1]}.json'):
            try: show(k,f'voice/{k.rsplit("/",1)[0]}/raw/{k.rsplit("/",1)[1]}.json')
            except Exception as e: print('   old: ',e)
        for v,t in enumerate(J[k]['say']):
            print('  ',chr(97+v),t)
            for i in range(J[k].get('n',2)):
                f=path(k,chr(97+v),i)
                if os.path.exists(f): show(k,f)
