import json,base64,sys,io
from PIL import Image
D,O=sys.argv[1:3]
for k in ('29-en','29-he'):
    c=json.load(open(f'{D}/{k}.json'))
    print(k,c['who'],c['order'],{x:(v['dur'],len(v['audio'])) for x,v in c['narr'].items()})
    for n,u in c['imgs'].items():
        im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'); im.save(f'{O}/{k}-{n}.png'); print(n,im.size,end=' ')
    print()
