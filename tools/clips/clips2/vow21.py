from cut27 import *
import glob
def seg(f,w,cand,which,nth=0):   # the vowel of a word, looked at closely: its length, loudness, pitch, formants through the middle
    x,ch,st,en=load(f); Z=[z for z in takes.words(ch) if takes.norm(z[2])==takes.norm(w)][nth]; P=phones(x,st[Z[0]],en[Z[1]],cand); s=parselmouth.Sound(x.astype(np.float64)/32768,SR); fm=s.to_formant_burg(time_step=.005,maximum_formant=5000); q=s.to_pitch_ac(time_step=.005,pitch_floor=55,pitch_ceiling=320,voicing_threshold=.35); o=[]
    for i in which:
        n,a,b=P[i]; T=np.arange(a+(b-a)*.2,b-(b-a)*.2+.001,.005); g=x[int(a*SR):int(b*SR)]; F=[v for t in np.arange(a,b,.005) if (v:=q.get_value_at_time(t))==v]; o.append(f'{n} {1000*(b-a):.0f}ms {20*np.log10(np.sqrt((g**2).mean())+1):.0f}dB {max(F) if F else 0:.0f}Hz {np.nanmedian([fm.get_value_at_time(1,t) for t in T]):.0f}/{np.nanmedian([fm.get_value_at_time(2,t) for t in T]):.0f}')
    return ' · '.join(o)+f' | whole {P[-1][2]-P[0][1]:.2f}s'
if __name__=='__main__':
    B='../reclip/before/clips2/voice/'
    for f,n in [(B+'20/he/clean/s0.json',0),(B+'20/he/clean/s2.json',0),(B+'21/he/clean/s0.json',0),(B+'21/he/clean/s2.json',0),(B+'25/he/clean/s0.json',0),(B+'25/he/clean/s1.json',0),(B+'14/he/clean/s0.json',0)]+[(f,0) for f in sorted(glob.glob('voice/takes/t21_2[01]-he-s0_*.json'))]:
        try: print(f[-20:-5],seg(f,'מתכונים','matkonim',[1,4,6],n))
        except Exception as e: print(f,'?',e)
    print('--- mezave: first one (right)',seg('voice/takes/ymzv2_b0.json','המזווה','hamezave',[3,5,7]))
    for v in ('c2','d4','d1','c3','a3','b4','c4','b3','a2'): print(v,seg(f'voice/takes/t21_15-he-s2_{v}.json','מזווה','mezave',[1,3,5]),'| שמור',seg(f'voice/takes/t21_15-he-s2_{v}.json','שמור','Smor',[2]))
    for v in ('b4','a3','c4','c3','b3','c2'): print('25',v,'hafox',seg(f'voice/takes/t21_25-he-s4_{v}.json','הפוך','hafox',[1,3]),'| lemat',seg(f'voice/takes/t21_25-he-s4_{v}.json','למתכון','lematkon',[1,3,6]))
