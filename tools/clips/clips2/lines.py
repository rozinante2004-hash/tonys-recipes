# lines.py <file.json> [key…]: records full lines (tag T) and ranks their takes: the words said as asked (screen.fit), a word standing out over
# another (top), pauses (gap) and a question's or a comma's pitch (rise)
import sys,json,os,time
F=sys.argv[1]; TAG=os.path.basename(F)[:-5]; J=json.load(open(F)); only=sys.argv[2:]; K=[k for k in J if not only or k in only]
sys.argv=['x','t1.json','none']; import screen,hear,takes,numpy as np,subprocess,parselmouth
from concurrent.futures import ThreadPoolExecutor,ProcessPoolExecutor
P=lambda k,v,i:f"voice/takes/{TAG}_{k.replace('/','-')}_{v}{i}.json"
def rec(a):
    k,v,i,t=a; f=P(k,v,i)
    if os.path.exists(f): return ''
    json.dump({"text":t,"model_id":"eleven_v3","voice_settings":{"stability":.5,"similarity_boost":.75}},open(f+'.req','w'),ensure_ascii=False)
    for n in range(6):
        r=subprocess.run(['curl','-sS','-o',f+'.new','-w','%{http_code}','--max-time','120','-X','POST','https://api.elevenlabs.io/v1/text-to-speech/ZiofZHcEBTn5sRySe5h8/with-timestamps?output_format=mp3_44100_128','-H','xi-api-key: placeholder','-H','Content-Type: application/json','--data-binary','@'+f+'.req'],capture_output=True,text=True)
        if r.stdout!='429': break
        time.sleep(2+2*n)
    os.remove(f+'.req')
    if r.stdout!='200': return f+' '+r.stdout+' '+open(f+'.new').read()[:160]
    os.replace(f+'.new',f); return ''
def one(a):
    k,v,i=a; f=P(k,v,i)
    if not os.path.exists(f): return (k,v,i,-99,['not recorded'])
    s,ch,st,en=takes.load(f); W=takes.words(ch); T=0; o=[]
    snd=parselmouth.Sound(s.astype(np.float64)/32768,takes.SR); q=snd.to_pitch_ac(time_step=.005,pitch_floor=55,pitch_ceiling=320,voicing_threshold=.35)
    f0=lambda a,b:[x for x in (q.get_value_at_time(t) for t in np.arange(a,b,.005)) if x==x and x>0]
    def at(w): n=0; w,_,m=w.partition('#'); h=[x for x in W if takes.norm(x[2])==takes.norm(w)]; m=int(m or 0); return h[m] if len(h)>m else None
    for w,want in J[k].get('want',[]):
        p,t=screen.rate(f,w,want); T+=p; o.append(f'{w} {p:.1f}: {t}')
    for a,b in J[k].get('top',[]):
        r=[]
        for x in (at(a),at(b)):
            t0,t1=st[x[0]],en[x[1]]; g=s[int(t0*takes.SR):int(t1*takes.SR)]; p=f0(t0,t1); w=int(.05*takes.SR); lo=max(20*np.log10(np.sqrt((g[j:j+w]**2).mean())+1) for j in range(0,max(1,len(g)-w),w//2)); r.append((np.percentile(p,90) if p else 60,lo,t1-t0))
        d=12*np.log2(r[0][0]/r[1][0])/2+(r[0][1]-r[1][1]); T+=max(-5,min(4,d)); o.append(f'{a} over {b}: {d:+.1f} ({r[0][0]:.0f} vs {r[1][0]:.0f} Hz, {r[0][1]:.0f} vs {r[1][1]:.0f} dB, {r[0][2]:.2f}s)')
    for a,b in J[k].get('gap',[]):
        for x,y in zip(W,W[1:]):
            if takes.norm(x[2])==takes.norm(a) and takes.norm(y[2])==takes.norm(b): o.append(f"{a}|{b} quiet {takes.quiet(s,en[x[1]]-.12,st[y[0]]+.15):.2f}s (timed {st[y[0]]-en[x[1]]:.2f})")
    for w in J[k].get('rise',[]):
        x=at(w); p=f0(st[x[0]],en[x[1]]+.1); o.append(f'{w}: '+'>'.join(f'{np.median(g):.0f}' for g in np.array_split(p,5) if len(g)))
    return (k,v,i,T,[f'{len(s)/takes.SR:.1f}s']+o)
if __name__=='__main__':
    jobs=[(k,chr(97+v),i,t) for k in K for v,t in enumerate(J[k]['say']) for i in range(J[k]['n'])]
    with ThreadPoolExecutor(3) as ex: bad=[x for x in ex.map(rec,jobs) if x]
    print(len(jobs),'takes, not recorded',len(bad),bad[:2],flush=True)
    with ProcessPoolExecutor(4) as ex: R=list(ex.map(one,[j[:3] for j in jobs]))
    for k in K:
        print('##',k)
        for r in sorted([r for r in R if r[0]==k],key=lambda r:-r[3]): print(f'  {r[3]:6.1f} {r[1]}{r[2]} '+'\n          '.join(r[4]))
