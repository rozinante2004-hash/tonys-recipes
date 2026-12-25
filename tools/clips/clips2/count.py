# count.py: how many syllables does a word have in a recording? Peaks of loudness between 250 and 3500 Hz, with a real dip between them; and how long it is
import sys,json,base64; A=sys.argv; sys.argv=['x','none','t1.json']; import takes; sys.argv=A
import numpy as np; from proc import pcm
SR=44100
def env(s):   # the vowels' band, 5 ms steps, dB
    n=len(s); F=np.fft.rfft(s); fr=np.fft.rfftfreq(n,1/SR); F[(fr<250)|(fr>3500)]=0; y=np.fft.irfft(F,n); h=int(.005*SR); w=int(.02*SR); e=np.array([np.sqrt((y[max(0,i-w//2):i+w//2]**2).mean()) for i in range(0,n,h)]); return 20*np.log10(e+1)
def span(f,w,nth=0):
    s,ch,st,en=takes.load(f); W=takes.words(ch); h=[x for x in W if takes.norm(x[2])==takes.norm(w)][nth]; c=[j for j in range(h[0],h[1]+1) if ch[j].isalpha()]; return s,st[c[0]],en[c[-1]]
def syl(f,w,nth=0,dip=2.0):
    s,a,b=span(f,w,nth); a=max(0,a-.02); b+=.03; E=env(s)[int(a/.005):int(b/.005)]; top=E.max(); P=[]; i=0
    for i in range(1,len(E)-1):
        if E[i]>=E[i-1] and E[i]>E[i+1] and E[i]>top-20: P.append(i)
    ch=True
    while ch and len(P)>1:   # join two peaks without a dip between them
        ch=False
        for k in range(len(P)-1):
            lo=E[P[k]:P[k+1]+1].min()
            if min(E[P[k]],E[P[k+1]])-lo<dip: P.pop(k if E[P[k]]<E[P[k+1]] else k+1); ch=True; break
    return len(P),b-a,[(round(a+p*.005,2),round(E[p]-top)) for p in P]
if __name__=='__main__':
    C=lambda k:f'voice/{k.split("/")[0]}/he/clean/{k.split("/")[1]}.json'
    print('known:'); 
    for k,w,n in [('19/s3','שיחה',2),('27/s2','תמונה',3),('19/s4','המטבח',3),('21/s3','מתכון',2),('13/s2','המרכיבים',4),('19/s4','אימייל',2),('21/s4','הקישור',3),('27/s5','תמונה',3),('13/s1','הקישו',3),('19/s2','המטבחים',4),('20/s2','יחכה',3),('23/s1','שייהנה',4),('22/s3','מחקו',2),('22/s3','שמרו',2),('16/s5','במקום',2),('23/s0','בקשת',3),('15/s2','המזווה',4),('21/s4','העתיקו',4)]: print(f'  {w} {n}:',*syl(C(k),w))
    print('judged wrong:')
    for k,w,n in [('17/s2','המזהה',4),('25/s2','ייצאו',2),('26/s2','מציינת',4),('26/s5','עריכה',3),('16/s4','השקט',3),('16/s5','השקט',3),('24/s0','שאלו',2),('24/s1','שאלו',2),('24/s3','שאלו',2)]: print(f'  {k} {w} {n}:',*syl(C(k),w))
