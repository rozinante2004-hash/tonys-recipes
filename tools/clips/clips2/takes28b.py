# takes28b.py: Tony, 26 Dec, on clip 28: "Tap-rit instead of Taf-rit", "Beleshima instead of bereshima", no question heard at "בשר טחון?".
# Whole lines 1 and 5 again, in several spellings; ranked by the f of תפריט, the r of ברשימה, and the question's rise.
import json,os,subprocess,sys,time
from concurrent.futures import ThreadPoolExecutor
K='הַקִּישׁוּ'
S1=[f"מה אוכלים השבוע?? {K} על עוד, על כלים, ועל {w} שבועי." for w in ('תפריט','תַּפֿרִיט','תַף־רִיט','tafrít')]
Q=['בִּשְׁתֵּי מָנוֹת יש בשר טָחוּן??','[surprised] בשתי מנות יש בשר טָחוּן??','[curious] יש בשר טחון בשתי מנות??']
def L(r,q): return f"עכשיו, {K} על רשימת קניות לַשבוע. הַמִּצְרָכִים של כל המנות, {r} אחת. {q} שורה אחת, עם הכמות הַכּוֹלֶלֶת."
S5=[L('בְּרֶשִׁימָה',Q[1]),L('בֶּרֶשִׁימָה',Q[1]),L('בֶּ־רֶשִׁימָה',Q[0]),L('בִּרְשִׁימָה',Q[1]),L('be-reshimá',Q[1])]
JOBS=[(f'voice/takes/u1_{chr(97+i)}{n}.json',t) for i,t in enumerate(S1) for n in range(3)]+[(f'voice/takes/u5_{chr(97+i)}{n}.json',t) for i,t in enumerate(S5) for n in range(3)]
def rec(a):
    f,t=a
    if os.path.exists(f): return ''
    json.dump({"text":t,"model_id":"eleven_v3","voice_settings":{"stability":.5,"similarity_boost":.75}},open(f+'.req','w'),ensure_ascii=False)
    for n in range(6):
        r=subprocess.run(['curl','-sS','-o',f+'.new','-w','%{http_code}','--max-time','120','-X','POST','https://api.elevenlabs.io/v1/text-to-speech/ZiofZHcEBTn5sRySe5h8/with-timestamps?output_format=mp3_44100_128','-H','xi-api-key: placeholder','-H','Content-Type: application/json','--data-binary','@'+f+'.req'],capture_output=True,text=True)
        if r.stdout!='429': break
        time.sleep(2+2*n)
    os.remove(f+'.req')
    if r.stdout!='200': return f+' '+r.stdout+' '+open(f+'.new').read()[:200]
    os.replace(f+'.new',f); return ''
if __name__=='__main__':
    print(len(JOBS),'takes',sum(len(t) for _,t in JOBS),'characters')
    with ThreadPoolExecutor(3) as ex: print([x for x in ex.map(rec,JOBS) if x][:3])
