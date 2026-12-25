import sys,json; A=sys.argv; sys.argv=['x','none','t1.json']; import hear,takes; sys.argv=A
R='voice/%s/he/raw/%s.json'
for k,w,c,nth in [('15 s2','המזווה',['hamezave','hamazve','hamzave','hamizve','hamezuve'],0),('15 s2','מזווה',['mezave','mezuva','mzave','mizve','mezuve'],0),('16 s4','השקט',['haSaket','haSeket','heSeket','heSaket'],0),('16 s5','השקט',['haSaket','haSeket','heSeket','heSaket'],0),('16 s5','סדר',['sader','seder','sedar','sadar'],0),
 ('17 s2','המזהה',['hamezahe','hamizhe','hamzahe','hamazhe'],0),('20 s2','יחכה',['yexake','yixke','yaxke','yexke'],0),('22 s1','בקשו',['bakSu','bikSu','bukSu'],0),('22 s3','מחקו',['mixku','maxku','maxaku'],0),('22 s3','שמרו',['Simru','Samru','Semaru'],0),
 ('23 s0','בקשת',['bakaSat','bakSat','bakeSet','bikSat','bakeSat'],0),('23 s2','בקשת',['bakaSat','bakSat','bakeSet','bikSat','bakeSat'],0),('24 s0','שאלו',['Saalu','Salu','Seelu','Sialu'],0),('24 s1','שאלו',['Saalu','Salu','Seelu','Sialu'],0),('24 s3','שאלו',['Saalu','Salu','Seelu','Sialu'],0),
 ('24 s0','הווטסאפ',['hawocap','havatsap','hauotsap'],0),('24 s1','ווטסאפ',['wocap','vatsap','uotsap'],0),('24 s2','בווטסאפ',['bewocap','bevatsap','beuotsap'],0),('25 s1','ווטסאפ',['wocap','vatsap','uotsap'],0),('24 s2','והביאו',['vehaviu','vehiviu','veheviu'],0),('25 s2','והביאו',['vehaviu','vehiviu','veheviu'],0),
 ('25 s4','הפכו',['hifXu','hifxu','hifku','hafxu','hafku','hefexu'],0),('13 s5','מתווסף',['mitvasef','metavsef','mitvesef'],0),('25 s6','יתווסף',['yitvasef','yetavsef','yitvesef'],0),('18 s4','מעדכנת',['meadkenet','madkenet','maadkenet'],0),('26 s2','מציינת',['mecayenet','mecinet','meceyenet'],0),('16 s2','מבערים',['maverim','mevarim','mavirim'],0)]:
    n,s=k.split(); print(k,end=''); 
    try: hear.say(R%(n,s),w,c,nth)
    except Exception as e: print(' ?',w,e)
