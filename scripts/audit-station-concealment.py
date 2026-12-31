#!/usr/bin/env python3
"""Read-only audit: station briefs that name the diagnosis (title words) or use giveaway phrasing."""
import json, glob, re, sys
STOP=set("with without after before acute chronic adult child patient review station adaptation stamps case management assessment from that this into suspected possible".split())
GIVE=re.compile(r"\b(diagnos(ed|is) of|consistent with|suggestive of|in keeping with|confirms?|known to have a new|red flags?|differential)\b",re.I)
def brief(it): return str(it.get('brief') or it.get('scenario') or it.get('context') or '')
out={}
for fmt in ['cce','osce','stamps']:
    rows=[]
    for f in sorted(glob.glob(f'exam-bank/exam-studio/{fmt}-*.json')):
        for it in json.load(open(f))['items']:
            t=re.sub(r'—.*','',str(it.get('title','')))
            words=[w for w in re.findall(r'[a-z]{6,}',t.lower()) if w not in STOP]
            b=brief(it); bl=b.lower()
            hit=[w for w in words if w in bl]
            if GIVE.search(b) or len(hit)>=2 or (words and len(hit)==len(words)): rows.append((it.get('sid'),t,b[:160],hit))
    out[fmt]=rows
for fmt in ['cbd','pesci']:
    rows=[]
    for f in sorted(glob.glob(f'exam-bank/exam-studio/{fmt}/*.json')):
        c=json.load(open(f)); b=' '.join(str(c.get(k,'')) for k in ('context','complaint'))
        words=[w for w in re.findall(r'[a-z]{6,}',str(c.get('title','')).lower()) if w not in STOP]
        hit=[w for w in words if w in b.lower()]
        if GIVE.search(b) or len(hit)>=2: rows.append((c.get('id'),c.get('title'),b[:160],hit))
    out[fmt]=rows
for k,v in out.items():
    print(k,len(v))
    for r in v[:int(sys.argv[1]) if len(sys.argv)>1 else 3]: print('  ',r)
json.dump({k:[r[0] for r in v] for k,v in out.items()},open('/tmp/concealment-flags.json','w'))
