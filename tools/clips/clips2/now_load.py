import sys,json,base64; import hear,takes; import numpy as np; from proc import pcm
def load(f):
    if '/clean' in f: d=json.load(open(f)); return pcm(base64.b64decode(d['audio'])),list(d['ch']),d['st'],d['en']
    return takes.load(f)
hear.load=load
