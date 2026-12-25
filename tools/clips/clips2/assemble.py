# assemble.py: Tony's 25 Dec notes on the Hebrew clips: the chosen takes into voice/<clip>/he/raw (a line of two halves is joined at its pause)
import json,base64,subprocess,sys,shutil
import numpy as np
A=sys.argv; sys.argv=['x','none','t1.json']; import takes; sys.argv=A
T=lambda tag,k,v:f"voice-before-he25d/{k.replace('/s','/clean/s')}.json" if tag=='now4' else f"voice-before-he25c/{k.replace('/s','/clean/s')}.json" if tag=='now3' else f"voice-before-he25b/{k.replace('/s','/clean/s')}.json" if tag=='now' else f"voice/takes/{k}_{v}.json" if tag=='z' else f"voice/takes/{tag+'_' if tag else ''}{k.replace('/','-')}_{v}.json"
PICK={'13/he/s5':[('','b0')],'14/he/s5':[('t10','b1')],'15/he/s2':[('t10','a2',None,'הראשונה,'),('z:ymzv2','b0',None,'שלי,'),('t10','a2','ורשמו','שורה.'),('t10','a1','הקישו#1',None)],'15/he/s3':[('','a0')],'16/he/s2':[('','a0')],
 '16/he/s4':[('t10','a2',None,'העבודה,'),('t11:16/he/s41','a2',None,None)],'16/he/s5':[('t10','a3',None,'לי.'),('t12:16/he/s51','b2',None,None)],
 '17/he/s0':[('t10','a1')],'17/he/s1':[('','b0',None,'באפליקציה?',.3),('t13:17/he/s11','a0',None,None)],'17/he/s2':[('z:zmzhe','b1',None,None),('t10','a0','הוא',None)],'17/he/s5':[('t10','a3',None,'מהם.'),('t10','a2','אהבתם',None)],'18/he/s4':[('','b0')],
 '20/he/s1':[('t10','a1')],'20/he/s2':[('z:zyxke','b1',None,None),('t10','a2','כדי',None)],'22/he/s1':[('t10','a0')],'22/he/s3':[('t10','a1')],'23/he/s0':[('t10','b2')],'23/he/s2':[('t11:23/he/s20','c0',None,None),('z:ybkst','a1',None,None)],
 '24/he/s0':[('t10','a0')],'24/he/s1':[('t10','a2',None,'עסיסי?'),('t13:24/he/s11','a0',None,None)],'24/he/s2':[('t10','a1')],'24/he/s3':[('','a0')],'25/he/s1':[('','a0',None,'שלכם?'),('t13:25/he/s11','a1',None,None)],'25/he/s2':[('t10:24/he/s2','a1')],'25/he/s4':[('t13:25/he/s41','a3')],'25/he/s6':[('','b0')],
 '26/he/s2':[('t10','a0')],'26/he/s4':[('t10','b1')],'26/he/s5':[('','b0')]}
PICK2={'16/he/s5':[('now','',None,'אחרת:'),('z:xbmk','a0',None,None)],
 '17/he/s2':[('z:xmzh','b0',None,None,.27),('t10','b0','הוא',None)],
 '20/he/s2':[('z:xyxk','e2',None,None,.32),('t10','a2','כדי',None)],
 '23/he/s1':[('z:xyhn','d1',None,None),('now','','בינתיים,',None)],
 '24/he/s2':[('now','',None,'צ׳אט:'),('z:vycu','a0',None,None)],
 '25/he/s2':[('now','',None,'צ׳אט:'),('z:vycu','a0',None,None)],
 '26/he/s2':[('z:vmcy','a1',None,None,.3),('now','','הקישו',None)],
 '26/he/s5':[('t15:26/he/s52','c0',None,None),('now','','פתחו',None)]}
PICK3={'16/he/s4':[('now3','',None,'העבודה,'),('z:shSk4','z0',None,None)],
 '17/he/s2':[('z:shmzh','z0',None,None,.24),('now3','','הוא',None)],
 '24/he/s0':[('z:aSl0','a1')],
 '24/he/s1':[('now3','',None,'עסיסי?'),('z:aSl1','b3',None,None)],
 '24/he/s2':[('now3','',None,'צ׳אט:'),('z:shycu','z0',None,None)],
 '24/he/s3':[('z:aSl3','a2')],
 '25/he/s2':[('now3','',None,'צ׳אט:'),('z:shycu','z0',None,None)],
 '26/he/s2':[('z:shmcy','z0',None,None,.28),('now3','','הקישו',None)],
 '26/he/s5':[('now3','',None,'נכון?'),('z:aarx','c3',None,None)]}
PICK4={'16/he/s4':[('now4','',None,'העבודה,'),('z:cSk','d0',None,None)],
 '16/he/s5':[('now4','',None,'לי.'),('z:shS5','z0',None,None),('now4','','פחות',None)],
 '24/he/s2':[('now4','',None,'צ׳אט:'),('z:cyc','d1',None,None)],
 '25/he/s2':[('now4','',None,'צ׳אט:'),('z:cyc','d1',None,None)]}
PICK5={'16/he/s4':[('now','',None,'העבודה,'),('z:cSk','a2',None,None)],   # his choice: B, twice; and C
 '16/he/s5':[('now','',None,'לי.'),('z:dS5','a5',None,None),('z:xbmk','a0',None,None)],
 '24/he/s2':[('now','',None,'צ׳אט:'),('z:aycu','a3',None,None)],
 '25/he/s2':[('now','',None,'צ׳אט:'),('z:aycu','a3',None,None)]}
PICK6={'26/he/s2':[('z:bmcy','b2',None,None,.28),('now3','','הקישו',None)]}   # his choice of four: C, the recording as it came
if __name__=='__main__':
    only=sys.argv[1:]; SR=takes.SR; ALL={**PICK,**PICK2,**PICK3,**PICK4,**PICK5,**PICK6}; PICK=PICK6 if '--round6' in only else PICK5 if '--round5' in only else PICK4 if '--round4' in only else PICK3 if '--round3' in only else PICK2 if '--round2' in only else PICK; only=[x for x in only if x[0]!='-']; json.dump({k:[list(p) for p in v] for k,v in ALL.items()},open('picked-he-dec25.json','w'),ensure_ascii=False,indent=1)
    for k,parts in PICK.items():
        if only and k not in only: continue
        n,l,s=k.split('/'); out=f'voice/{n}/{l}/raw/{s}.json'; fs=[]
        for p in parts: tag,_,kk=p[0].partition(':'); fs.append(T(tag,kk or k,p[1]))
        if len(parts)==1: shutil.copy(fs[0],out); continue
        S=[];C=[];ST=[];EN=[]; ref=None
        for f,p in zip(fs,parts):
            x,ch,st,en=takes.load(f); W=takes.words(ch)
            def at(w): w,_,m=w.partition('#'); h=[i for i,q in enumerate(W) if takes.norm(q[2])==takes.norm(w)]; return h[int(m or 0)]
            i0=at(p[2]) if p[2] else 0; i1=at(p[3]) if p[3] else len(W)-1
            a=0 if not p[2] else max(0,st[W[i0][0]]-.05); b=len(x)/SR if i1==len(W)-1 else st[W[i1+1][0]]-.04
            y=x[int(a*SR):int(b*SR)].copy(); act=y[np.abs(y)>np.percentile(np.abs(y),60)]; lv=np.sqrt((act**2).mean()); ref=ref or lv; y*=ref/lv
            if len(p)>4 and p[4]:   # a longer pause after this piece: its own quietest 40 ms, repeated both ways
                w=int(.04*SR); t=y[-int(.25*SR):]; q=min(range(0,len(t)-w,w//4),key=lambda i:np.abs(t[i:i+w]).max()); c=t[q:q+w]; n=int(p[4]*SR); R=np.random.default_rng(7); H=np.hanning(w); z0=np.zeros(n+2*w)
                for k in range(0,n+w,w//4): z0[k:k+w]+=np.roll(c,int(R.integers(w)))*H*R.choice([-1,1])   # irregular: a repeated 40 ms hums
                z0=z0[w:w+n]; z0*=min(np.sqrt((c**2).mean()),10**(-38/20)*np.percentile(np.abs(y),99.5))/(np.sqrt((z0**2).mean())+1e-9); X=int(.03*SR); u=np.linspace(0,1,X); y[-X:]*=np.sqrt(1-u); y=np.concatenate([y[:-X],y[-X:]+z0[:X]*u,z0[X:]])
            F=int(.012*SR); y[:F]*=np.linspace(0,1,F); y[-F:]*=np.linspace(1,0,F); base=sum(len(q) for q in S)/SR-a
            if C: C.append(' '); ST.append(EN[-1]); EN.append(st[W[i0][0]]+base)
            for j in range(W[i0][0],W[i1][1]+1): C.append(' ' if ch[j].isspace() else ch[j]); ST.append(st[j]+base); EN.append(en[j]+base)
            S.append(y)
        z=np.concatenate(S); mp3=subprocess.run(['ffmpeg','-v','error','-f','s16le','-ac','1','-ar',str(SR),'-i','-','-c:a','libmp3lame','-b:a','192k','-f','mp3','-'],input=np.clip(z,-32768,32767).astype(np.int16).tobytes(),capture_output=True).stdout
        json.dump({'audio_base64':base64.b64encode(mp3).decode(),'alignment':{'characters':C,'character_start_times_seconds':ST,'character_end_times_seconds':EN}},open(out,'w'),ensure_ascii=False); print('joined',k,''.join(C))
