# alias.py: words the voice is given in other letters than the caption's (an extra א for a vowel it swallows, WhatsApp in Latin letters):
# the timings of such a word are spread over the caption's letters
import re
WORDS={'המזאווה':'המזווה','מזאווה':'מזווה','השאקט':'השקט','המזאהה':'המזהה','יחאכה':'יחכה','בקאשת':'בקשת','והאביאו':'והביאו','הפחו':'הפכו','מצאיינת':'מציינת','מצאיינט':'מציינת',
 'ה-WhatsApp':'הווטסאפ','ב-WhatsApp':'בווטסאפ','WhatsApp':'ווטסאפ','בק־שו':'בקשו','המזאוה':'המזווה','מזאוה':'מזווה'}
import json,os
if os.path.exists('spellings.json'): WORDS.update(json.load(open('spellings.json')))
PHRASES=json.load(open('phrases.json')) if os.path.exists('phrases.json') else {}
def alias(ch,st,en):
    t=''.join(ch); out=[]; i=0
    for m in re.finditer(r'[A-Za-z\u05D0-\u05EA׳־-]+',t):
        w=m.group(0)
        if w not in WORDS: continue
        out.append((m.start(),m.end(),WORDS[w]))
    for k in PHRASES:   # a word given as two ("יץ או"), or in Latin letters with an accent
        for m in re.finditer(r"(?<![A-Za-z\u05D0-\u05EA])"+re.escape(k)+r"(?![A-Za-z\u05D0-\u05EA])",t): out.append((m.start(),m.end(),PHRASES[k]))
    out.sort()
    for a,b,w in reversed(out):
        x0,x1=st[a],en[b-1]; n=len(w); src=[(st[j],en[j]) for j in range(a,b)]
        # letter k of the caption takes the time of the letter at the same share of the word
        q=[src[min(len(src)-1,int(k*len(src)/n))][0] for k in range(n)]+[x1]; q[0]=x0
        ch[a:b]=list(w); st[a:b]=q[:n]; en[a:b]=q[1:]
    return ch,st,en
