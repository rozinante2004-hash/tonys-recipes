# fix27.py [key…]: 26 Dec 2026, Tony's notes on the renamed clips, from recordings already there (the voice account's limit was reached)
import sys; only=sys.argv[1:]
from cut27 import *
import subprocess
T=lambda n:f'voice/takes/{n}.json'; O=lambda n,i:f'../reclip/before2/{n}/s{i}.json'; H=lambda n,i:f'../reclip/before/clips2/voice/{n}/he/clean/s{i}.json'   # O: as he heard them last night; H: as he approved them before
def tail(p,fade=.03,quiet=.0):   # the end of a line: faded out
    x=p['x']; F=int(fade*SR); x[-F:]*=np.linspace(1,0,F); return p
def lead(p,sec,room):   # a pause before a piece, of the line's own room sound
    n=int(sec*SR); w=int(.04*SR); R=np.random.default_rng(7); h=np.hanning(w); z=np.zeros(n+2*w)
    for k in range(0,n+w,w//4): z[k:k+w]+=np.roll(room,int(R.integers(w)))[:w]*h*R.choice([-1,1])
    z=z[w:w+n]; z*=np.sqrt((room**2).mean())/(np.sqrt((z**2).mean())+1e-9); p=dict(p); p['x']=np.concatenate([z,p['x']]); p['st']=[t+sec for t in p['st']]; p['en']=[t+sec for t in p['en']]; return p
def room(f):   # the quietest 40 ms inside a line
    x=load(f)[0]; w=int(.04*SR); J=range(int(.2*SR),len(x)-int(.2*SR)-w,w//4); return x[min(J,key=lambda j:np.abs(x[j:j+w]).max()):][:w]
def longer(f,word,add):   # a longer pause after a word
    x,ch,st,en=load(f); W=takes.words(ch); i=[k for k,z in enumerate(W) if takes.norm(z[2])==takes.norm(word)][0]; q=silence(x,en[W[i][1]]-.12,st[W[i+1][0]]+.18); m=(q[0]+q[1])/2; print('    pause after',word,f'{q[1]-q[0]:.2f} -> {q[1]-q[0]+add:.2f}')
    a=dict(x=x[:int(m*SR)].copy(),ch=ch[:W[i][1]+1],st=st[:W[i][1]+1],en=[min(e,m) for e in en[:W[i][1]+1]],lv=1); b=dict(x=x[int(m*SR):].copy(),ch=ch[W[i+1][0]:],st=[max(0,t-m) for t in st[W[i+1][0]:]],en=[max(0,t-m) for t in en[W[i+1][0]:]],lv=1); return join([a,lead(b,add,room(f))],1)
def sync(a,b,B):   # b shifted by up to a voice period, so that the two waves meet in step
    n=int(.012*SR); return max(range(0,n),key=lambda k:float(np.dot(a[-B:],b[k:k+B])/(np.linalg.norm(a[-B:])*np.linalg.norm(b[k:k+B])+1e-9)))
def L13_0(): r=T('t20_13-he-s0_a1'); return join([piece(r,None,'לארוחות'),piece(H(13,0),'ממה')],piece(H(13,0))['lv'])
def L13_3(): return join([piece(T('t20_13-he-s3_'+V),None,'לארוחות'),piece(H(13,3),'הבינה')],piece(H(13,3))['lv'])
def L15_2():   # the second מזווה is the first one's own recording
    src=load(T('ymzv2_b0')); x,ch,st,en=src; z=[q for q in takes.words(ch) if takes.norm(q[2])=='המזווה'][0]; P=phones(x,st[z[0]],en[z[1]],'hamezave'); a=P[2][1]; b=P[-1][2]; nx=[q for q in takes.words(ch) if q[0]>z[1]][0]; b=weak(x,b-.02,st[nx[0]]+.02); print('    ',[(n,f'{s:.2f}-{e:.2f}') for n,s,e in P],f'taken {a:.2f}-{b:.2f}')
    y=x[int(a*SR):int(b*SR)].copy(); k=5; w=dict(x=y,ch=list('מזווה.'),st=[(b-a)*i/5 for i in range(5)]+[b-a],en=[(b-a)*(i+1)/5 for i in range(5)]+[b-a],lv=lvl(x)); d=b-a; w['x']=pitch((w['x'],0,0,0),[(0,1),(d-.17,1),(d-.02,.74),(d,.72)])[0]; return join([piece(O(15,2),None,'שמור'),tail(w,.05)],piece(O(15,2))['lv'])
def L20_3(): return join([piece(H(20,3),None,'קודם'),piece(T('t16_20-he-s3_a4'),'או')],piece(H(20,3))['lv'])
def L21_1():
    s=load(T('t16_21-he-s1_b2')); z=[q for q in takes.words(s[1]) if takes.norm(q[2])=='שלח'][0]; ph=phones(s[0],s[2][z[0]],s[3][z[1]],'Selax'); s=cutout(s,ph[1][1],ph[1][2]+.01); return join([piece(H(21,1),None,'אותו'),piece(None,'והקישו',None,s)],piece(H(21,1))['lv'])
def L21_4(): h=H(21,4); return join([piece(h,None,'שמרו'),piece('voice/17/he/raw/s4b.json','אצלם','אצלם'),lead(piece(h,'נשאר'),.22,room(h))],piece(h)['lv'])
def L22_2():
    f=T('t20_22-he-s2_b1'); x,ch,st,en=load(f); W=takes.words(ch); g=lambda w:[q for q in W if takes.norm(q[2])==w][0]; z,o=g('המנהלים'),g('הבעלים'); P=phones(x,st[z[0]],en[z[1]],'hamenahalim'); Q=phones(x,st[o[0]],en[o[1]],'habealim'); print('    ',[(n,f'{s:.2f}-{e:.2f}') for n,s,e in P],[(n,f'{s:.2f}-{e:.2f}') for n,s,e in Q])
    a=(P[7][1]+P[7][2])/2; c=(Q[4][1]+Q[4][2])/2; e=Q[-1][2]; e=weak(x,e-.015,e+.03); B=int(.012*SR); A=x[:int(a*SR)]; k=sync(A,x[int(c*SR):],B); Y=x[int(c*SR)+k:int(e*SR)].copy(); r=np.linspace(0,1,B); Y*=lvl(x[int(P[7][1]*SR):int(P[8][1]*SR)])/lvl(x[int(Q[4][1]*SR):int(Q[5][1]*SR)]); y=np.concatenate([A[:-B],A[-B:]*np.sqrt(1-r)+Y[:B]*np.sqrt(r),Y[B:]]); E=len(y)/SR
    n=z[1]+1; en2=[min(v,E) for v in en[:n]]; p=dict(x=y,ch=ch[:n],st=[min(v,E-.02) for v in st[:n]],en=en2,lv=lvl(x)); p=tail(p,.03)
    if p['ch'][-1]!='?': p['ch']=[c for c in p['ch']]
    while p['ch'][-2:]==['?','?']: p['ch'].pop(); p['st'].pop(); p['en'].pop()
    return join([p,lead(piece(H(22,2),'כשמישהו'),.38,room(H(22,2)))],piece(H(22,2))['lv'])
def L22_3(): return join([piece(O(22,3),None,'מחק'),piece(T('t16_22-he-s3_a0'),'או')],piece(O(22,3))['lv'])
def L24_0(): return join([piece(T('t16_24-he-s0_a0'),None,'שלי'),piece(H(24,0),'התשובה')],piece(H(24,0))['lv'])
def L24_1(): return join([piece(H(24,1),None,'עסיסי'),piece(T('t16_24-he-s1_a0'),'הקישו')],piece(H(24,1))['lv'])
def L24_2(): return longer(H(24,2),'צ׳אט',.32)
def L24_3(): return join([piece(T('t16_24-he-s3_a1'))],piece(H(24,3))['lv'])
def L25_2(): return longer(H(25,2),'צ׳אט',.32)
def L25_4():   # "le" of לארוחות before "matkon": a clear e
    f=T('t10_25-he-s4_a0'); x,ch,st,en=load(f); z=[q for q in takes.words(ch) if takes.norm(q[2])=='למתכון'][0]; P=phones(x,st[z[0]],en[z[1]],'lematkon'); m=weak(x,P[2][1]-.015,P[2][1]+.02)
    g=T('t20_13-he-s3_c2'); y,c2,s2,e2=load(g); z2=[q for q in takes.words(c2) if takes.norm(q[2])=='לארוחות'][0]; Q=phones(y,s2[z2[0]],e2[z2[1]],'learuxot'); a=weak(y,Q[0][1]-.03,Q[0][1]+.015); b=Q[1][2]-.004; print('    ',[(n,f'{s:.2f}-{e:.2f}') for n,s,e in P],[(n,f'{s:.2f}-{e:.2f}') for n,s,e in Q[:3]],f'le {a:.2f}-{b:.2f}, matkon from {m:.2f}')
    le=y[int(a*SR):int(b*SR)].copy(); own=x[int(P[0][1]*SR):int(P[1][2]*SR)]; le*=lvl(own)/lvl(le)*10**(-3/20); A=piece(f,'את','זה'); R=piece(f,'למתכון','למתכון'); cut=int((m-(P[0][1]))*SR); full=R['x']; off=len(full)/SR-(R['en'][-1]); B=int(.008*SR); r=np.linspace(0,1,B)
    s0=st[z[0]]; k0=s0-R['st'][0]; q=int((m-k0)*SR); N=np.concatenate([le[:-B],le[-B:]*np.sqrt(1-r)+full[q:q+B]*np.sqrt(r),full[q+B:]]); d=(len(le)-B)/SR-(m-k0); R['x']=N; R['st']=[0]+[max(.02,v+d) for v in R['st'][1:]]; R['en']=[max(.02,v+d) for v in R['en']]
    return join([piece(T('t16_25-he-s4_a2'),None,'הפוך'),A,R,piece(H(25,4),'בדקו')],piece(H(25,4))['lv'])
V='c2'
D=json.loads(subprocess.run(['node','-e',"const {C}=require('./spec.js');const o={};for(const n in C)o[n]=C[n].scenes.map(s=>s.say[1]);console.log(JSON.stringify(o))"],capture_output=True,text=True).stdout)
if __name__=='__main__':
    for n,i in [(13,0),(13,3),(15,2),(20,3),(21,1),(21,4),(22,2),(22,3),(24,0),(24,1),(24,2),(24,3),(25,2),(25,4)]:
        k=f'{n}/s{i}'
        if only and k not in only: continue
        X,C,S,E=globals()[f'L{n}_{i}'](); 
        # the end: 0.12 s after the last letter's sound at most
        while C[-1]==' ': C.pop();S.pop();E.pop()
        got=''.join(C).replace('??','?'); want=D[str(n)][i]
        if got!=want:   # punctuation the voice was given differently
            g=[c for c in got if c not in '.,?…:—']; w=[c for c in want if c not in '.,?…:—']; assert g==w,(got,want); o=[];gi=0
            for c in want:
                while gi<len(C) and C[gi]!=c and C[gi] in '.,?…:—': gi+=1
                if gi<len(C) and C[gi]==c: o.append((c,S[gi],E[gi])); gi+=1
                else: o.append((c,o[-1][2],o[-1][2]))
            C,S,E=[a[0] for a in o],[a[1] for a in o],[a[2] for a in o]
        F=int(.02*SR); X[-F:]*=np.linspace(1,0,F); save(f'voice/{n}/he/clean/s{i}.json',X,C,S,E); print(k,f'{len(X)/SR:.1f}s',''.join(C)[:60])
