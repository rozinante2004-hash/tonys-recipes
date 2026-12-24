# sil.py <n/lang/sK|n/lang>…: every silence inside a line (in the clean take), by what is really heard: between which words, how long
import json,base64,subprocess,sys,glob,os
import numpy as np
SR=44100
def pcm(b): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','-','-f','s16le','-ac','1','-ar',str(SR),'-'],input=b,capture_output=True).stdout,dtype=np.int16).astype(np.float32)
def quiet(f,floor=-38,least=.09):
    d=json.load(open(f)); s=pcm(base64.b64decode(d['audio'])); W=int(.01*SR); e=np.array([20*np.log10(max(np.max(np.abs(s[x:x+W])),1)/32768) for x in range(0,len(s)-W,W)])
    out=[];i=0
    while i<len(e):
        if e[i]<floor:
            j=i
            while j<len(e) and e[j]<floor: j+=1
            if (j-i)*.01>=least and i>5 and j<len(e)-3: out.append((i*.01,(j-i)*.01))
            i=j
        else: i+=1
    ch,st,en=d['ch'],d['st'],d['en']; r=[]
    for t,l in out:
        mid=t+l/2; k=max([a for a in range(len(ch)) if ch[a].strip() and (st[a]+en[a])/2<mid],default=0)
        a=k
        while a>0 and ch[a-1].strip(): a-=1
        nx=k+1
        while nx<len(ch) and ch[nx].strip(): nx+=1
        w1=ch[a:nx]; b=nx+1; e2=b
        while e2<len(ch) and ch[e2].strip(): e2+=1
        r.append((round(t,2),round(l,2),w1,ch[b:e2]))
    return r
if __name__=='__main__':
    for a in sys.argv[1:]:
        for f in sorted(glob.glob('voice/'+a.replace('/s','/clean/s')+'.json') if '/s' in a else glob.glob('voice/'+a+'/clean/s*.json')):
            if f.endswith('s7.json'): continue
            print(f.replace('voice/','').replace('/clean',''), ' '.join(f'{w1}|{l:.2f}|{w2}' for t,l,w1,w2 in quiet(f)))
