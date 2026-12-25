# choice.py: the versions of a word Tony chooses from, for the page's "Which one is right?" (pub/words/1a.mp3 …): each a take, cut after a word, at the clips' level
import sys,re,subprocess,os; A=sys.argv; sys.argv=['x','none','t1.json']; import takes; sys.argv=A
import numpy as np
V={'1a':('mcyA_z0','תזונה'),'1b':('mcyB_z0','תזונה'),'1c':('bmcy_b2','תזונה'),'1d':('fmre_a0','תזונה')}
os.makedirs('pub/words',exist_ok=True); SR=takes.SR
for k,(f,w) in V.items():
    s,ch,st,en=takes.load(f'voice/takes/{f}.json'); W=takes.words(ch); h=[x for x in W if takes.norm(x[2])==takes.norm(w)]; e=en[h[0][1]]+.25 if h else len(s)/SR; x=np.concatenate([np.zeros(int(.05*SR)),np.asarray(s[:int(e*SR)],float)]); x[-int(.08*SR):]*=np.linspace(1,0,int(.08*SR))
    raw=x.astype(np.int16).tobytes(); F=['ffmpeg','-hide_banner','-f','s16le','-ac','1','-ar',str(SR),'-i','-']
    L=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(F+['-af','ebur128','-f','null','-'],input=raw,capture_output=True).stderr.decode())[-1])
    subprocess.run(F+['-y','-af',f'volume={-16.7-L:.2f}dB,alimiter=limit=.93:level=false','-ar','44100','-c:a','libmp3lame','-b:a','96k',f'pub/words/{k}.mp3'],input=raw,capture_output=True,check=True); print(k,f,round(len(x)/SR,2),'s',L)
