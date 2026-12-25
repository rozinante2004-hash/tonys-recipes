# join16.py [key…]: 26 Dec 2026: button names in the masculine singular. Each approved Hebrew line keeps its approved halves; only the part with the
# button's name is new (t16–t18). The new takes are finished as proc.py finishes a line, then joined at the pauses, at the approved line's level.
import json,base64,os,sys,re
import numpy as np
only=sys.argv[1:]; sys.argv=['x','none','t1.json']; import takes,proc; proc.CUTS={'15/he/s2':[['על',.05]]}
SR=44100; B='../reclip/before/'
NEW={'13/he/s3':'הקישו על מצא רעיונות לארוחות. הבינה המלאכותית תציע ארוחות שמשתמשות בהם.','14/he/s3':'בחרו כמה הצעות, והקישו על הצע מתכונים.','15/he/s2':'הקישו על שמור מזווה.',
'20/he/s3':'הקישו על הצצה כדי לראות אותו קודם, או על שמור למתכונים שלי, והוא שלכם.','21/he/s1':'כדי לשלוח מתכון, פתחו אותו, והקישו על שתף, ועל שלח למטבח אחר.','22/he/s1':'במטבח משותף, רק הבעלים והמנהלים יכולים למחוק מתכונים. כל השאר מקישים על בקש מהמנהל למחוק, ועל שליחת הבקשה.',
'22/he/s3':'רואים איזה מתכון, ומי ביקש. הקישו על מחק, או על שמור.','22/he/s4':'מחקתם בטעות? הקישו על בטל.','23/he/s4':'בחרו את שפת ההזמנה, והקישו על שלח את הבקשה.','24/he/s0':'שאל בקבוצות הווטסאפ שלי. התשובה כבר שם.',
'24/he/s1':'הקישו על עוד, על ווטסאפ, ועל שאל בקבוצות הווטסאפ שלי.','24/he/s3':'כתבו את השאלה, והקישו על שאל.','25/he/s4':'הקישו על הפוך את זה למתכון, בדקו אותו, והוא שלכם.',
'3/he/s4':'לא מוצאים אותו? הקישו על ״הוא לא מופיע בתפריט השיתוף שלי״, ואז על ״הוסף אותו לתפריט השיתוף שלי״, ועל הוספת קיצור דרך. ואז בדקו שוב.','7/he/s1':'ספר בישול, מגזין, כרטיס בכתב יד? הקישו על הוספת מתכון, סריקת מתכון, וצלם עכשיו.','10/he/s1':'מתכונים במסמך? הקישו על קבצים, ואז על מקובץ, ובחרו אותו.'}
# (from the approved line 'O' or the new take 'N', first word or None, last word or None): word#n = its n-th time in the line, from 0
P={'13/he/s3':('t16:a1',[('N',None,'לארוחות.'),('O','הבינה',None)]),'14/he/s3':('t16:a2',[('O',None,'הצעות,'),('N','והקישו',None)]),'15/he/s2':('t18:c0',[('O',None,'שורה.'),('N',None,None)]),
'20/he/s3':('t16:a0',[('O',None,'קודם,'),('N','או',None)]),'21/he/s1':('t16:b1',[('O',None,'אותו,'),('N','והקישו',None)]),'22/he/s1':('t16:a0',[('O',None,'מתכונים.'),('N','כל',None)]),
'22/he/s3':('t16:a1',[('O',None,'ביקש.'),('N','הקישו',None)]),'22/he/s4':('t17:b1',[('O',None,'בטעות?'),('N','הקישו',None)]),'23/he/s4':('t16:b1',[('O',None,'ההזמנה,'),('N','והקישו',None)]),
'24/he/s0':('t16:c0',[('N',None,'שלי.'),('O','התשובה',None)]),'24/he/s1':('t17:c0',[('O',None,'עסיסי?'),('N',None,None)]),'24/he/s3':('t17:b0',[('O',None,'השאלה,'),('N','והקישו',None)]),
'25/he/s4':('t16:a2',[('N',None,'למתכון,'),('O','בדקו',None)]),'3/he/s4':('t16:a0',[('O',None,'אותו?'),('N','הקישו',None)]),'7/he/s1':('t16:a0',[('O',None,'מתכון,#1'),('N','וצלם',None)]),
'10/he/s1':('t19:a0',[('O',None,'במסמך?'),('N','הקישו','קבצים,'),('O','ואז',None)])}
def words(ch): return takes.words(list(ch))
def load(f):
    d=json.load(open(f))
    if 'ch' in d: return proc.pcm(base64.b64decode(d['audio'])),d['ch'],d['st'],d['en']
    a=d['alignment']; return proc.pcm(base64.b64decode(d['audio_base64'])),''.join(a['characters']),a['character_start_times_seconds'],a['character_end_times_seconds']
def old(k):
    n,_,s=k.split('/'); return B+(f'clips2/voice/{n}/he/clean/{s}.json' if int(n)>12 else f'clip{n}he/voice/clean/narr-{s}.json')
def fresh(k,tag):   # the new take, finished as proc.py does: level, end, over-long pauses, timings on the caption's letters
    g,v=tag.split(':'); n,l,s=k.split('/'); os.makedirs(f'voice/{n}/{l}/raw',exist_ok=True); r=f'voice/{n}/{l}/raw/{s}J.json'; d=json.load(open(f"voice/takes/{g}_{k.replace('/','-')}_{v}.json"))
    if n in ('3','7','10'):   # given with an ellipsis or a dash where the caption has a comma
        a=d['alignment']; a['characters']=[',' if c in '…—' else c for c in a['characters']]
    json.dump(d,open(r,'w'),ensure_ascii=False); proc.T='J'; proc.OUT='cleanJ'; o=proc.one((n,l,int(s[1:]),NEW[k])); print('  ',o); return f'voice/{n}/{l}/cleanJ/{s}.json'
def lvl(y): a=y[np.abs(y)>np.percentile(np.abs(y),60)]; return np.sqrt((a**2).mean())
def cut(x,st,en,W,i,end):   # inside the quiet before word i, wherever the voice really pauses (the timings run a little early)
    h=int(.005*SR); pk=np.percentile(np.abs(x),99.5)*.07; r0,r1=en[W[i-1][1]]-.12,st[W[i][0]]+.18; best=run=0; z=0
    for j in range(int(r0*SR),min(int(r1*SR),len(x)-h),h):
        run=run+1 if np.abs(x[j:j+h]).max()<pk else 0
        if run>best: best,z=run,(j+h)/SR
    if best*.005<.09: print('   NO PAUSE before',W[i][2],f'{best*.005:.2f}')
    return z-(.02 if end else min(.05,best*.005*.6))
def squeeze(src,w0,keep):   # a hesitation in the middle of a name's sentence: the quiet after the word w0 cut to `keep` seconds, from its middle
    x,ch,st,en=src; W=words(ch); i=[j for j,z in enumerate(W) if z[2]==w0][0]; h=int(.005*SR); pk=np.percentile(np.abs(x),99.5)*.07; best=run=z=0
    for j in range(int((en[W[i][1]]-.15)*SR),int((st[W[i+1][0]]+.2)*SR),h):
        run=run+1 if np.abs(x[j:j+h]).max()<pk else 0
        if run>best: best,z=run,j+h
    c=best*h-int(keep*SR)
    if c<=0: return src
    m=z-best*h//2; a,b=m-c//2,m-c//2+c; B=int(.01*SR); r=np.linspace(0,1,B); y=np.concatenate([x[:a-B],x[a-B:a]*np.sqrt(1-r)+x[b-B:b]*np.sqrt(r),x[b:]]); T=lambda v:[t if t*SR<=a else max(a/SR,t-c/SR) for t in v]; print('   quiet after',w0,f'{best*.005:.2f} -> {keep:.2f}'); return y,ch,T(st),T(en)
def join(k):
    tag,parts=P[k]; src={'O':load(old(k)),'N':load(fresh(k,tag))}
    if k=='15/he/s2': src['N']=squeeze(src['N'],'הקישו',.05)
    S=[];C='';ST=[];EN=[]; ref=None
    pieces=[]
    for w,f,t in parts:
        x,ch,st,en=src[w]; W=words(ch)
        def at(q): q,_,m=q.partition('#'); h=[i for i,z in enumerate(W) if z[2]==q]; return h[int(m or 0)]
        i0=at(f) if f else 0; i1=at(t) if t else len(W)-1; a=0 if not f else cut(x,st,en,W,i0,0); b=len(x)/SR if i1==len(W)-1 else cut(x,st,en,W,i1+1,1)
        pieces.append((w,x[int(a*SR):int(b*SR)].copy(),a,W[i0][0],W[i1][1],ch,st,en))
    ref=lvl(next(p[1] for p in pieces if p[0]=='O')); g0=[]
    for w,y,a,c0,c1,ch,st,en in pieces:
        g=ref/lvl(y) if w=='N' else 1; g0.append(20*np.log10(g)); y=y*g; F=int(.012*SR); y[:F]*=np.linspace(0,1,F); y[-F:]*=np.linspace(1,0,F); base=sum(map(len,S))/SR-a
        if C: C+=' '; ST.append(EN[-1]); EN.append(max(EN[-1],st[c0]+base))
        C+=ch[c0:c1+1]; ST+=[v+base for v in st[c0:c1+1]]; EN+=[v+base for v in en[c0:c1+1]]; S.append(y)
    z=np.concatenate(S); ST=[round(max(0,v),3) for v in ST]; EN=[round(max(0,v),3) for v in EN]; return z,C,ST,EN,g0,[len(s)/SR for s in S]
if __name__=='__main__':
    D=json.loads(__import__('subprocess').run(['node','-e',"const {C}=require('./spec.js');const o={};for(const n in C)o[n]=C[n].scenes.map(s=>s.say[1]);console.log(JSON.stringify(o))"],capture_output=True,text=True).stdout)
    for k in P:
        if only and k not in only: continue
        z,C,ST,EN,g,L=join(k); n,_,s=k.split('/'); want=D[n][int(s[1:])] if int(n)>12 else NEW[k]; assert C==want,(C,want); mp3=base64.b64encode(proc.mp3(z)).decode()
        if int(n)>12: json.dump({'audio':mp3,'ch':C,'st':ST,'en':EN,'len':len(z)/SR},open(f'voice/{n}/he/clean/{s}.json','w'),ensure_ascii=False)
        else:
            f=f'../clip{n}he/voice/clean/narr-{s}.json'; json.dump({'audio_base64':mp3,'alignment':{'characters':list(C),'character_start_times_seconds':ST,'character_end_times_seconds':EN}},open(f,'w'),ensure_ascii=False); q=f'../clip{n}he/voice/clean/narr.json'; N=json.load(open(q)); N[s]=C; json.dump(N,open(q,'w'),ensure_ascii=False,indent=0); q=f'../clip{n}he/voice/narr.json'; N=json.load(open(q)); N[s]=C; json.dump(N,open(q,'w'),ensure_ascii=False,indent=0)
        print(k,f'{len(z)/SR:.1f}s','parts',' + '.join(f'{x:.1f}' for x in L),'gain',' '.join(f'{x:+.1f}' for x in g))
