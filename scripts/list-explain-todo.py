# Lists repaired Exam Studio items (refit/pad records) still lacking per-option notes; writes /tmp/explain-todo.json for scripts/explain-exam-items.mjs.
import json,glob,sys
sys.path.insert(0,'scripts')
FILL="Plausible but not the best choice here."
keys={'mcq':set(),'kfp':set(),'emq':set()}
for f in glob.glob('drafts/ai-generated/exam/refit-*.json'):
    for r in json.load(open(f)).get('refit',[]): keys.setdefault(r['fmt'],set()).add(str(r['key']))
for fmt in ('mcq','kfp','emq'):
    for f in glob.glob(f'drafts/ai-generated/exam/pad-{fmt}-*.json'):
        for r in json.load(open(f)).get('pad',[]): keys[fmt].add(str(r['key']))
def pk(it): return (str(it.get("title",""))+"|"+str(it.get("scenario",""))[:120])[:200]
out={}
for fmt in ('mcq','kfp','emq'):
    todo=[]
    for p in sorted(glob.glob(f'exam-bank/exam-studio/{fmt}-*.json')):
        for it in json.load(open(p))['items']:
            k=it.get('tk') if fmt=='emq' else it.get('repair_key')
            if not (str(k) in keys[fmt] or (fmt!='emq' and pk(it) in keys[fmt])): continue
            if fmt=='emq':
                if any(not v.get('nearest_miss') for v in it['vignettes']): todo.append(it)
            else:
                o=it.get('option_by_option_v4')
                if not isinstance(o,list) or len(o)!=len(it['options']) or FILL in o: todo.append(it)
    out[fmt]=todo; print(fmt,len(todo))
json.dump(out,open('/tmp/explain-todo.json','w'))
