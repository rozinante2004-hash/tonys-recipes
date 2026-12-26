# fix28.py: 26 Dec 2026, Tony's second notes: whole sentences recorded again, met with the approved ones only at a full stop. Three of each: A in the clip, B and C to choose from
from cut27 import *
import subprocess
H=lambda n,i:f'../reclip/before/clips2/voice/{n}/he/clean/s{i}.json'; T=lambda n:f'voice/takes/{n}.json'
D=json.loads(subprocess.run(['node','-e',"const {C}=require('./spec.js');const o={};for(const n in C)o[n]=C[n].scenes.map(s=>s.say[1]);console.log(JSON.stringify(o))"],capture_output=True,text=True).stdout)
# line: (takes A B C, the approved line's part kept: up to this word, the take's part from this word)
L={(15,2):(['t21_15-he-s2_d1','t21_15-he-s2_c3','t21_15-he-s2_c2'],'שורה','הקישו'),(20,0):(['t22_20-he-s0_b1','t21_20-he-s0_a3','t22_20-he-s0_b2'],None,None),(21,0):(['t22_21-he-s0_a2','t22_21-he-s0_c2','t22_21-he-s0_b1'],None,None),
 (21,4):(['t21_21-he-s4_b2','t21_21-he-s4_a1','t21_21-he-s4_a0'],'השליחה','מה'),(25,4):(['t21_25-he-s4_b4','t21_25-he-s4_a3','t21_25-he-s4_c4'],None,None)}
def fin(f,want,key):   # a take finished as every line is (level, end, over-long pauses), on the caption's letters
    n,i=key; d=json.load(open(f)); os.makedirs(f'voice/{n}/he/raw',exist_ok=True); json.dump(d,open(f'voice/{n}/he/raw/s{i}K.json','w'),ensure_ascii=False); proc.T='K'; proc.OUT='cleanK'; proc.CUTS={}; print('   ',proc.one((str(n),'he',i,want))); return f'voice/{n}/he/cleanK/s{i}.json'
PICK={(15,2):'C',(25,4):'B'}   # Tony's choices, 26 Dec; A for the rest
if __name__=='__main__':
    os.makedirs('pub26/alt',exist_ok=True)
    for (n,i),(F,w0,w1) in L.items():
        full=D[str(n)][i]
        for j,f in enumerate(F):
            want=full if not w1 else ({15:'פריט בכל שורה. ',21:''}[n]+full[full.index(w1+' ' if n==15 else w1+' שכבר') if n==21 else full.rindex(w1):])
            g=fin(T(f),want,(n,i)); N=piece(g,(w1+'#0') if w1 and n==15 else None)
            X,C,S,E=join([piece(H(n,i),None,w0),N],piece(H(n,i))['lv']) if w0 else join([N],piece(H(n,i))['lv'])
            got=''.join(C); assert got==full,(got,full); B=int(.02*SR); X[-B:]*=np.linspace(1,0,B); out=f'voice/{n}/he/clean/s{i}.json' if 'ABC'[j]==PICK.get((n,i),'A') else None
            if out: save(out,X,C,S,E)
            open(f'pub26/alt/{n}-s{i}-{"ABC"[j]}.mp3','wb').write(proc.mp3(X)); q=silence(X,E[len(C)-1]-3 if False else 0,0) if False else None; print(n,i,'ABC'[j],f'{len(X)/SR:.1f}s')
