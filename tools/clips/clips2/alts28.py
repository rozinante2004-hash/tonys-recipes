# alts28.py: the readings A, B, C of clip 28's Hebrew lines -> pub28/alt/28-s<k>-<A|B|C>.mp3 (A is the one in the clip)
import json,os,base64,subprocess,shutil,proc,tighten
T='voice/takes/'
L={2:['t28_28-he-s2_b1','t28_28-he-s2_b2','t28_28-he-s2_a1'],3:['t28_28-he-s3_a1','t28_28-he-s3_b2','t28_28-he-s3_a0'],4:['t29_28-he-s4_b0','t28_28-he-s4_a1','t29_28-he-s4_a2'],5:['t29_28-he-s5_a4','t29_28-he-s5_a2','t29_28-he-s5_a1'],6:['t29_28-he-s6_a2','t29_28-he-s6_b1','t29_28-he-s6_b2']}
D=json.loads(subprocess.run(['node','-e',"const {C}=require('./spec.js');console.log(JSON.stringify(C[28].scenes.map(s=>s.say[1])))"],capture_output=True,text=True).stdout)
os.makedirs('pub28/alt',exist_ok=True)
for i,F in L.items():
    for x,f in zip('ABC',F):
        if x=='A': d=json.load(open(f'voice/28/he/clean/s{i}.json'))
        else:
            shutil.copy(T+f+'.json',f'voice/28/he/raw/s{i}Q.json'); proc.T='Q'; proc.OUT='cleanQ'; proc.CUTS={}; print(proc.one(('28','he',i,D[i].replace('Bring!, ','Bring! ') if '_b' in f and i==6 else D[i]))); tighten.one(f'voice/28/he/cleanQ/s{i}.json','he'); d=json.load(open(f'voice/28/he/cleanQ/s{i}.json'))
        open(f'pub28/alt/28-s{i}-{x}.mp3','wb').write(base64.b64decode(d['audio']))
