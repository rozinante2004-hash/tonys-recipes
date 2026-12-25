# pauses.py <clip…>: every pause in a clip's Hebrew lines (quieter than 6.5 % of the loudest), where it is and how long; '!' = longer than a listener expects
import sys,json,base64,glob,numpy as np
from proc import pcm
SR=44100; W=int(.005*SR); EX={'':.13,',':.42,'.':.7}
def runs(f):
    d=json.load(open(f)); s=pcm(base64.b64decode(d['audio'])); ch,st,en=d['ch'],d['st'],d['en']; thr=np.percentile(np.abs(s),99.5)*.075; e=np.array([np.max(np.abs(s[x:x+W])) for x in range(0,len(s)-W,W)]); e=np.convolve(e,np.ones(3)/3,'same'); q=e<thr; o=[]; i=0
    while i<len(q):
        if q[i]:
            j=i
            while j<len(q) and (q[j] or (j+3<len(q) and q[j+1:j+4].all())): j+=1
            if (j-i)*W/SR>=.08 and i>8 and j<len(q)-6:
                a,b=i*W/SR,j*W/SR; m=(a+b)/2; k=max([x for x in range(len(ch)) if ch[x].strip() and (st[x]+en[x])/2<m],default=0); w0=ch.rfind(' ',0,k)+1; n=ch.find(' ',k+1); e2=ch.find(' ',n+1) if n>=0 else -1
                p=ch[k] if ch[k] in ',.?!:' else (ch[k+1] if k+1<len(ch) and ch[k+1] in ',.?!:' else ''); inside=k+1<len(ch) and ch[k+1].strip() and not p
                if not inside: kind='' if not p else (',' if p in ',:' else '.'); o.append((ch[w0:e2 if e2>0 else None],a,b-a,kind))
            i=j
        else: i+=1
    # a comma or a stop without any pause
    return d,o
if __name__=='__main__':
    for n in sys.argv[1:]:
        t=0
        for f in sorted(glob.glob(f'voice/{n}/he/clean/s[0-6].json')):
            d,o=runs(f); print(f"{n} {f[-7:-5]} {d['len']:.1f}s",' | '.join(f"{'!' if L>EX[k] else ''}{w} {L:.2f}" for w,a,L,k in o if k or L>EX[k]))
