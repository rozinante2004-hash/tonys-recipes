# fix28b.py: Tony's notes on clip 28 (26 Dec): line 2 with a clear f in תפריט, line 6 with a clear r in ברשימה and a question that rises.
# Whole sentences only, met at full stops. A goes into the clip; B and C are for choosing (the r and the question apart).
from cut27 import *
import subprocess,tighten
D=json.loads(subprocess.run(['node','-e',"const {C}=require('./spec.js');console.log(JSON.stringify(C[28].scenes.map(s=>s.say[1])))"],capture_output=True,text=True).stdout)
T=lambda k:f'voice/takes/{k}.json'; OLD=lambda i:f'voice/28/he/before/s{i}.json'; ref={i:piece(OLD(i))['lv'] for i in (1,5)}
def short(p,keep):   # no more quiet than this after the last letter
    n=int((p['en'][-1]+keep)*SR); p['x']=p['x'][:n]; return p
def finish(P,i,out,text):
    X,C,S,E=join(P,ref[i]); got=''.join(C); assert re.sub(r'[^\u05D0-\u05EA ]','',got)==re.sub(r'[^\u05D0-\u05EA ]','',text),(got,text)
    # the caption's own letters and marks, on the times of the letters heard
    li=[k for k,c in enumerate(C) if re.match('[\u05D0-\u05EA]',c)]; n=0; st=[];en=[]
    for c in text:
        if re.match('[\u05D0-\u05EA]',c): k=li[n]; n+=1; st.append(S[k]); en.append(E[k])
        else: st.append(en[-1] if en else 0); en.append(st[-1])
    B=int(.02*SR); last=int((en[max(k for k,c in enumerate(text) if re.match('[\u05D0-\u05EA]',c))]+.28)*SR); X=X[:max(1,min(len(X),last))].copy(); X[-B:]*=np.linspace(1,0,B); X=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','s16le','-ac','1','-ar',str(SR),'-i','-','-af','alimiter=limit=0.84:level=false:attack=2:release=40','-f','s16le','-'],input=np.clip(X,-32768,32767).astype(np.int16).tobytes(),capture_output=True).stdout,dtype=np.int16).astype(np.float64)[:len(X)]   # the peaks as in every other line
    save(out,X,list(text),st,en); said=tighten.one(out,'he'); print(out[-24:],f'{len(X)/SR:.1f}s',said or '')
s1,s2,s3,s4=[x for x in re.split(r'(?<=[.?]) ',D[5])]
os.makedirs('voice/28/he/alt',exist_ok=True); A=lambda n:f'voice/28/he/alt/{n}.json'
for x,k in zip('ABC',('u1_a1','u1_d1','u1_a0')): finish([piece(T(k))],1,A('s1-'+x),D[1])
one=lambda k:piece(T(k),None,'אחת#0'); q=lambda k:short(piece(T(k),'בשתי','טחון'),.40); tail4=lambda:piece(OLD(5),'שורה')
for x,k in zip('ABC',('u5_b1','u5_b0','u5_a0')): finish([one(k)],5,A('s5-'+x),s1+' '+s2)
for x,k in zip('ABC',('u5_d0','u5_a2','u5_d2')): finish([q(k)],5,A('s5q-'+x),s3)
PICK={'s1':'A','s5':'C','s5q':'B'}   # Tony's choices, 26 Dec
finish([one(dict(zip('ABC',('u5_b1','u5_b0','u5_a0')))[PICK['s5']]),q(dict(zip('ABC',('u5_d0','u5_a2','u5_d2')))[PICK['s5q']]),tail4()],5,'voice/28/he/clean/s5.json',D[5]); import shutil; shutil.copy(A('s1-'+PICK['s1']),'voice/28/he/clean/s1.json')
for n in ('s1','s5','s5q'):
    for x in 'ABC': open(f'pub28/alt/28-{n}-{x}.mp3','wb').write(base64.b64decode(json.load(open(A(f'{n}-{x}')))['audio']))
