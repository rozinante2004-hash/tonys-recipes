# screen.py <file.json>: short phrases, each with several spellings of one word: is the word said as asked (its vowels, and which is stressed)?
# file: { "id": { "phrase": "ואת הזמן X, כשהאוכל מתבשל.", "word": "השקט", "want": "haSakEt" (capital = the stress; S = sh), "try": ["הַשָׁאקֵט", …], "n": 2 } }
import sys,json,os,re
F=sys.argv[1]; Z=json.load(open(F)); only=sys.argv[2:]
sys.argv=['x','none','t1.json']
import takes,hear
import numpy as np
from concurrent.futures import ThreadPoolExecutor,ProcessPoolExecutor
os.makedirs('voice/takes',exist_ok=True); VM={'a':(590,1330),'e':(455,1680),'i':(320,1880),'o':(520,1000),'u':(340,1150)}
def low(w): return re.sub('[AEIOU]',lambda m:m.group(0).lower(),w)
def fit(s,t0,t1,want):
    V=hear.vowels(s,t0,t1,low(want)); o=[]; W=[c for c in want if c.lower() in 'aeiou']
    if len(V)!=len(W): return None,'',-99
    pts=0; txt=[]; P=[]
    for v,c in zip(V,W):
        d={k:((v['F1']-m[0])/90)**2+((v['F2']-m[1])/260)**2 for k,m in VM.items()}; near=min(d,key=d.get); c0=c.lower()
        pts-=min(6,max(0,d[c0]-d[near]))+(1.5 if v['d']<=30 else 0); P.append(v['dB']+6*np.log2(max(60,v['f0'] or 60)/80)+5*np.log10(v['d']/50)); txt.append(f"{c}{'' if near==c0 else '('+near+')'} {v['d']}ms {v['dB']:.0f}dB {v['f0']:.0f}Hz {v['F1']:.0f}/{v['F2']:.0f}")
    k=[i for i,c in enumerate(W) if c.isupper()]; lead=0
    if k: lead=P[k[0]]-max([p for i,p in enumerate(P) if i!=k[0]] or [0]); pts+=max(-6,min(3,lead))
    return V,' · '.join(txt)+(f' | stress lead {lead:+.1f}' if k else ''),pts
def rate(f,w,want,nth=0,c=None,mx=None):
    s,t0,t1=hear.span(f,w,nth)
    if t0 is None: return -99,'?'
    try: _,txt,p=fit(s,t0,t1,want)
    except Exception as e: return -99,str(e)
    if mx and t1-t0>mx: p-=min(8,(t1-t0-mx)*40); txt+=f' | long {t1-t0:.2f}s'   # drawn out: a listener hears more syllables than there are
    if c:   # and is it closer to what was asked than to the other ways of saying it?
        r=dict((y,x) for x,y in hear.closest(s,t0,t1,[low(want)]+c)); b=max(r.values()); d=(r[low(want)]-b)*1000; near=max(r,key=r.get); p+=max(-8,d/4); txt+=f' | heard as {near}'+(f' ({d:.0f})' if d<0 else '')
    return p,f'{t0:.2f}-{t1:.2f} '+txt
def one(a):
    k,v,i=a; z=Z[k]; f=f'voice/takes/{k}_{chr(97+v)}{i}.json'
    if not os.path.exists(f): return (k,v,i,-99,'not recorded')
    p,t=rate(f,z['word'],z['want'],c=z.get('c'),mx=z.get('max')); return (k,v,i,p,t)
if __name__=='__main__':
    K=[k for k in Z if not only or k in only]; takes.J={f'{k}':{'say':[]} for k in Z}; jobs=[]
    for k in K:
        for v,w in enumerate(Z[k]['try']):
            for i in range(Z[k].get('n',2)): jobs.append((k,v,i))
    def go(a):
        k,v,i=a; f=f'voice/takes/{k}_{chr(97+v)}{i}.json'
        if os.path.exists(f): return ''
        takes.path=lambda *_:f; return rec(f,Z[k]['phrase'].replace('X',Z[k]['try'][v]))
    import subprocess,time
    def rec(f,text):
        json.dump({"text":text,"model_id":"eleven_v3","voice_settings":{"stability":.5,"similarity_boost":.75}},open(f+'.req','w'),ensure_ascii=False)
        for t in range(6):
            r=subprocess.run(['curl','-sS','-o',f+'.new','-w','%{http_code}','--max-time','120','-X','POST','https://api.elevenlabs.io/v1/text-to-speech/ZiofZHcEBTn5sRySe5h8/with-timestamps?output_format=mp3_44100_128','-H','xi-api-key: placeholder','-H','Content-Type: application/json','--data-binary','@'+f+'.req'],capture_output=True,text=True)
            if r.stdout!='429': break
            time.sleep(2+2*t)
        os.remove(f+'.req')
        if r.stdout!='200': return f+' '+r.stdout+' '+open(f+'.new').read()[:160]
        os.replace(f+'.new',f); return ''
    with ThreadPoolExecutor(3) as ex: bad=[x for x in ex.map(go,jobs) if x]
    print(len(jobs),'takes,',sum(len(Z[k]['phrase'])*Z[k].get('n',2)*len(Z[k]['try']) for k in K),'characters, not recorded',len(bad),bad[:2])
    with ProcessPoolExecutor(4) as ex: R=list(ex.map(one,jobs))
    for k in K:
        print('##',k,Z[k]['word'],Z[k]['want'])
        for r in sorted([r for r in R if r[0]==k],key=lambda r:-r[3]): print(f'  {r[3]:6.1f} {chr(97+r[1])}{r[2]} {Z[k]["try"][r[1]]}  {r[4]}')
