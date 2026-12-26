from vow21 import *
from fix28 import L,T
V=lambda n,i:f'voice/{n}/he/clean/s{i}.json'
def go(f,w,c,which,nth=0):
    try: return seg(f,w,c,which,nth)
    except Exception as e: return '? '+str(e)[:60]
def sy(f,w,C,nth=0):
    try: return says(f,w,C,nth)
    except Exception as e: return '? '+str(e)[:60]
print('20 s0',go(V(20,0),'מתכונים','matkonim',[1,4,6]),sy(V(20,0),'מתכונים',['matkonim','matkunim','matkenim']))
print('21 s0',go(V(21,0),'מתכונים','matkonim',[1,4,6]),sy(V(21,0),'מתכונים',['matkonim','matkunim','matkenim']))
for n in (20,21): print(n,'s2',go(V(n,2),'מתכונים','matkonim',[1,4,6]),sy(V(n,2),'מתכונים',['matkonim','matkunim','matkenim']))
print('21 s4',go(V(21,4),'אצלם','eclam',[0,3]),sy(V(21,4),'אצלם',['eclam','acalam','ecelam','calam']))
print('25 s4',go(V(25,4),'הפוך','hafox',[1,3]),go(V(25,4),'למתכון','lematkon',[1,3,6]),sy(V(25,4),'למתכון',['lematkon','lamatkon','limtkon']))
print('15 s2',go(V(15,2),'מזווה','mezave',[1,3,5]),sy(V(15,2),'שמור',['Smor','Semor','Samur']))
# the sounded gap between shmor and mezave, and level across the join
for (n,i),w in (((15,2),'שמור'),((25,4),'את')):
    x,ch,st,en=load(V(n,i)); W=takes.words(ch); k=[j for j,z in enumerate(W) if takes.norm(z[2])==w][0]; a,b=W[k],W[k+1]; print(n,'between',a[2],b[2],round(st[b[0]]-en[a[1]],3))
for (n,i) in L:
    x,ch,st,en=load(V(n,i)); print(n,i,'len',round(len(x)/SR,2),'peak dB',round(20*np.log10(abs(x).max()/32768),1),'words',[ (z[2],round(en[z[1]]-st[z[0]],2)) for z in takes.words(ch)][-7:])
