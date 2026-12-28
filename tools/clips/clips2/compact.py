import re,sys
k2=None
for l in open(sys.argv[1],encoding='utf-8'):
    l=l.rstrip()
    if l.startswith('##'): print('\n'+l,end=''); k2=None; continue
    m=re.match(r'\s+(-?[\d.]+) ([a-d]\d) ([\d.]+s|not)',l)
    if m:
        k2=None if m[3]=='not' else 1
        if k2: print(f'\n  {m[1]:>6} {m[2]} {m[3]}',end=' ')
        continue
    if not k2: continue
    m=re.match(r'\s+([\u05D0-\u05EA]+) (-?[\d.]+): (.*)',l)
    if m:
        lead=re.search(r'stress lead ([+-][\d.]+)',m[3]); print(f"{m[1]} {m[2]}{'/'+lead[1] if lead else ''}",end=' · '); continue
    print('['+l.strip()[:60]+']',end=' ')
print()
