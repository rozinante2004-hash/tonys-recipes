from cut27 import *
x=proc.pcm(open('../witch/pic/27.mp3','rb').read()); y,ch,st,en=load('../witch/takes/a1.json'); W=takes.words(ch); i=[k for k,z in enumerate(W) if takes.norm(z[2])=='שמור'][0]
Q=phones(y,st[W[i][0]],en[W[i][1]],'Smor'); a=Q[0][1]; print([(n,round(p,2),round(q,2)) for n,p,q in Q]); c=weak(x,6.94,7.02); d=weak(y,a-.03,a+.03)
last=en[W[-1][1]]; e=int((last+.05)*SR); w=int(.04*SR); pk=np.percentile(np.abs(y),99.5)
while e+w<len(y) and np.abs(y[e:e+w]).max()>pk*.03: e+=w//4
N=y[int(d*SR):e+w].copy()*(lvl(x)/lvl(y)); N[-w:]*=np.linspace(1,0,w); B=int(.012*SR); r=np.linspace(0,1,B); O=x[:int(c*SR)]; Z=np.concatenate([O[:-B],O[-B:]*np.sqrt(1-r)+N[:B]*np.sqrt(r),N[B:]]); mp=proc.mp3(Z)
open('../witch/s3new.mp3','wb').write(mp); dur=(c-.012)+(last-d); json.dump({'dur':round(dur+.05,2)},open('../witch/s3new.json','w')); print(f'old cut {c:.2f}, new from {d:.2f}, whole {len(Z)/SR:.2f}s, last sound {dur:.2f}s; levels {20*np.log10(lvl(x)/32768):.1f} / {20*np.log10(lvl(Z[int(c*SR):])/32768):.1f}')
f='voice/try/w3.json'; T='הקליקי על שמור מתכון בדפדפן'; 
z=Z; import hear
for w0,t0,t1,C in (('שמור',c,c+(en[W[i][1]]-d),['Smor','Semor','Samor','Simru']),): r_=hear.closest(z,t0,t1,C); print(w0,' '.join(f'{k}:{(s-r_[0][0])*1000:.0f}' for s,k in r_))
