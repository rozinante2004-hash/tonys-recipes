import sys; sys.argv=['x','t1.json','none']
import screen, glob, numpy as np
sys.argv=['x']; import now_load as N, rate28b as Q
from concurrent.futures import ProcessPoolExecutor
SR=44100
def dip(f):   # how deep and how noisy the r is between its two vowels
    s,a,b=Q.word(f,'ברשימה'); pk=np.percentile(np.abs(s),99.5); L=[]
    for t in np.arange(a,b,.01):
        g=s[int(t*SR):int((t+.014)*SR)]; F=np.abs(np.fft.rfft(g*np.hanning(len(g))))**2; fr=np.fft.rfftfreq(len(g),1/SR); hi=10*np.log10(F[(fr>2500)&(fr<9000)].sum()/F.sum()+1e-9); L.append((20*np.log10(np.sqrt((g**2).mean())/pk+1e-6),hi,t))
    sh=next((i for i in range(8,len(L)-3) if all(x[1]>-10 for x in L[i:i+4])),len(L)); D=[x[0] for x in L[:sh]]; best=(0,0,0)
    for i in range(3,len(D)-3):
        l=max(D[max(0,i-12):i]); r=max(D[i+1:i+13]) if D[i+1:i+13] else -99; d=min(l,r)-D[i]
        if d>best[0] and l>-20 and r>-22: best=(d,L[i][1],i)
    return best
def one(a):
    f,W=a; o=[]; T=0
    for w,want in W:
        p,t=screen.rate(f,w,want); T+=max(-15,p); o.append(f'{w} {p:.0f}')
    x=''
    if 'u5' in f or 's5' in f: d=dip(f); x=f' | r: dip {d[0]:.0f} dB, noise {d[1]:.0f}'; 
    return f,T,' '.join(o)+x
W1=[('תפריט','tafrIt'),('אוכלים','oxlIm')]; W5=[('המצרכים','hamicraxIm'),('הכמות','hakamUt'),('הכוללת','hakolElet'),('טחון','taxUn'),('קניות','kniyOt'),('ברשימה','bereSimA')]
J=[(f,W1) for f in sorted(glob.glob('voice/takes/u1_[ad]*.json'))]+[(f,W5) for f in sorted(glob.glob('voice/takes/u5_*.json'))+['voice/28/he/clean/s5.json']]
with ProcessPoolExecutor(4) as ex:
    for f,T,t in ex.map(one,J): print(f[6:],f'{T:.0f}',t)
