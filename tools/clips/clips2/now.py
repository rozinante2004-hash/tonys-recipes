import sys,json,base64; A=sys.argv; sys.argv=['x','none','t1.json']; import hear,takes; import numpy as np,parselmouth; from proc import pcm
def load(f):
    if '/clean/' in f: d=json.load(open(f)); return pcm(base64.b64decode(d['audio'])),list(d['ch']),d['st'],d['en']
    return takes.load(f)
hear.load=load
C=lambda k:f'voice/{k.split("/")[0]}/he/clean/{k.split("/")[1]}.json'
for k,w,c in [('16/s5','במקום',['bimkom','bamakom','bimekom','bemakom','bamkom','bemkom']),('17/s2','המזהה',['hamezahe','hamizahe','hamizhe','hamzahe','hamazhe']),('20/s2','יחכה',['yexake','yixake','yaxake','yexke','yixke','yaxke']),
  ('23/s1','שייהנה',['Seyehene','Seyehane','Seyeyehane','Seyehne','Seyihane','Siyehane']),('24/s2','ייצאו',['yacu','yecu','yeceu','yicu','yiceu','yayceu']),('25/s2','ייצאו',['yacu','yecu','yeceu','yicu','yiceu','yayceu']),('26/s2','מציינת',['mecayenet','mecinet','mecaynet','mecaenet','macayenet','meciyenet'])]:
    print(k,end=''); 
    try: hear.say(C(k),w,c)
    except Exception as e: print(' ?',w,e)
def inside(f,w,nth=0):   # the loudness through a word in 15 ms steps (a dip = a break inside it)
    s,ch,st,en=load(f); W=takes.words(ch); h=[x for x in W if takes.norm(x[2])==takes.norm(w)][nth]; a,b=st[h[0]]-.05,en[h[1]]; x=s[int(a*44100):int(b*44100)]; W2=int(.015*44100); pk=np.percentile(np.abs(s),99.5); return ' '.join(f'{20*np.log10(np.sqrt((x[j:j+W2]**2).mean())/pk+1e-6):.0f}' for j in range(0,len(x)-W2,W2))
for k in ('17/s2','17/s3','18/s2','19/s3'): print(k,'והקישו',inside(C(k),'והקישו'))
def tail(f,w):   # a question: pitch and loudness over the word's end, 20 ms steps
    s,ch,st,en=load(f); i=''.join(ch).index(w); a,b=st[i],en[i+len(w)-1]+.12; q=parselmouth.Sound(s.astype(float)/32768,44100).to_pitch_ac(time_step=.005,pitch_floor=55,pitch_ceiling=350,voicing_threshold=.3); pk=np.percentile(np.abs(s),99.5); o=[]
    for t in np.arange(a,b,.025): g=s[int(t*44100):int((t+.025)*44100)]; v=q.get_value_at_time(t+.012); o.append(f"{'--' if v!=v else round(v)}/{20*np.log10(np.sqrt((g**2).mean())/pk+1e-6):.0f}")
    return ' '.join(o)
print('17 q',tail(C('17/s1'),'באפליקציה')); print('26 q',tail(C('26/s5'),'נכון')); print('22 q',tail(C('22/s4'),'בטעות')); print('13 q',tail(C('13/s4'),'טעים'))
