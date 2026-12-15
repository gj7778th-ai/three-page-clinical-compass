"""Stage a displayed batch of GP Atlas presentations, without paid APIs.
Draft only: do not apply to src/data or present as clinical sign-off.
"""
import argparse, copy, hashlib, json, pathlib, re
from collections import Counter
from step2_step11 import inspect, filled, FIELDS, TIERS

def read(p): return json.loads(p.read_text(encoding="utf-8"))
def norm(s): return re.sub(r"[^a-z0-9]+"," ",s.lower()).strip() if isinstance(s,str) else ""
def write(p,o):
    p.parent.mkdir(parents=True,exist_ok=True)
    p.write_text(json.dumps(o,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
def complete(row):
    return isinstance(row,dict) and row.get("tier") in TIERS and all(filled(row.get(k)) for k in FIELDS)

def build(doc):
    draft=copy.deepcopy(doc); t=draft.get("template")
    if not isinstance(t,dict): t={};draft["template"]=t
    category=doc.get("presentationCategory") or {"A":"A","B":"C","C":"B"}.get(t.get("template"),"unknown")
    professional=category=="C" or (category=="B" and bool(t.get("decisionRows")) and not t.get("ddxRows"))
    matrix=t.get("decisionRows" if professional else "ddxRows") or []
    by={}
    for row in matrix:
        if complete(row): by.setdefault(norm(row["condition"]),[]).append(row)
    links=t.get("questionLinks")
    if not isinstance(links,list): links=[]
    proposals=[]
    for i,q in enumerate(links):
        if not isinstance(q,dict):continue
        for j,a in enumerate(q.get("answers") or []):
            if not isinstance(a,dict) or filled(a.get("nextQuestion")) or filled(a.get("action")):continue
            if not all(filled(a.get(k)) for k in ("answer","pointsTo","why")):continue
            matches=by.get(norm(a["pointsTo"]),[])
            if len(matches)!=1:continue
            row=matches[0]
            # Existing condition-specific disposition only; no new dose or invented advice.
            a["action"]=row["disposition"]
            proposals.append({"field":f"template.questionLinks[{i}].answers[{j}].action","source":"template decision matrix, exact full condition-name match","condition":row["condition"],"value":row["disposition"],"requiresReview":True})
    # Add existing discriminating questions only where their exact diagnosis matches
    # a complete authored row. Preserve original questions and avoid duplicates.
    known={norm(q.get("q")) for q in links if isinstance(q,dict)}
    if not professional and category!="unknown":
        for i,d in enumerate(doc.get("discriminators") or []):
            if not isinstance(d,dict) or not all(filled(d.get(k)) for k in ("question","positive","cause")):continue
            k=norm(d["question"])
            if not k or k in known:continue
            matches=by.get(norm(d["cause"]),[])
            if len(matches)!=1:continue
            row=matches[0]
            # Use existing clue and disposition verbatim; do not import legacy drug actions.
            reason=row.get("discriminator") or row["features"]
            links.append({"q":d["question"],"answers":[{"answer":d["positive"],"pointsTo":row["condition"],"why":reason,"action":row["disposition"]}]})
            known.add(k)
            proposals.append({"field":f"template.questionLinks[{len(links)-1}]","source":f"discriminators[{i}] + exact authored Step 11 condition","condition":row["condition"],"requiresReview":True})
    if links: t["questionLinks"]=links
    # Never create disease rows for a professional consultation or infer a missing cell.
    # The full original sheet remains in the draft for editorial review.
    _,flags,h,q,m=inspect(draft)
    if proposals:
        draft["review"]="AI-assisted draft; source-derived proposed changes, clinical review required"
        ai=draft.get("aiDrafted")
        draft["aiDrafted"]=list(dict.fromkeys((ai if isinstance(ai,list) else [])+["template"]))
    return draft,proposals,flags,category,len(matrix),sum(complete(x) for x in matrix),len(links)

def stage(root,out,start,end):
    nums=read(root/"src/data/presentation-numbers.json")
    reverse={}
    for k,v in nums.items():
        if isinstance(v,int): reverse.setdefault(v,[]).append(int(k))
    manifest=[];counts=Counter()
    for pnum in range(start,end+1):
        ids=reverse.get(pnum,[])
        rec={"displayNumber":f"P{pnum}","catalogueIds":ids,"clinicalReview":"not_verified","referenceReview":"not_verified"}
        if len(ids)!=1:
            rec["status"]="held_identity_mapping";manifest.append(rec);counts["held"]+=1;continue
        ident=ids[0];candidates=[root/"src/data"/folder/f"{ident:04}.json" for folder in ("pres","cardio")]
        source=next((p for p in candidates if p.exists()),None)
        if source is None:
            rec["status"]="held_missing_source";manifest.append(rec);counts["held"]+=1;continue
        raw=source.read_bytes()
        try:
            d=json.loads(raw)
            if d.get("number")!=ident:raise ValueError("number mismatch")
            draft,proposals,flags,category,nrows,validrows,nlinks=build(d)
        except (ValueError,TypeError,AttributeError,KeyError) as e:
            rec.update(status="held_source_shape",error=str(e));manifest.append(rec);counts["held"]+=1;continue
        fn=f"P{pnum:04}-{ident:04}.json"
        write(out/"sheets"/fn,draft)
        rec.update(source=source.relative_to(root).as_posix(),sha256=hashlib.sha256(raw).hexdigest(),draft=f"sheets/{fn}",title=d.get("presentation"),category=category,sourceOverlap=sum(p.exists() for p in candidates)>1,status="draft_with_proposals" if proposals else "draft_for_review",changes=proposals,remainingFlags=flags,step11Rows=nrows,completeStep11Rows=validrows,adaptiveQuestions=nlinks)
        manifest.append(rec);counts["drafts"]+=1;counts["changedDrafts"]+=bool(proposals);counts["proposals"]+=len(proposals);counts["remainingFlagged"]+=bool(flags);counts["matrixRows"]+=nrows;counts["completeMatrixRows"]+=validrows
    result={"scope":"Existing clinical data restructured into review drafts only. Not newly authored or independently medically verified. No source or published sheets changed.","start":start,"end":end,"requested":end-start+1,"counts":dict(counts),"records":manifest}
    write(out/"manifest.json",result)
    print(json.dumps({k:v for k,v in result.items() if k!="records"},indent=2))
    return result
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--root",default=".");p.add_argument("--out",required=True);p.add_argument("--start",type=int,default=1);p.add_argument("--end",type=int,default=200);a=p.parse_args()
    if a.start<1 or a.end<a.start or a.end-a.start>=200:p.error("at most 200 displayed presentations")
    stage(pathlib.Path(a.root).resolve(),pathlib.Path(a.out),a.start,a.end)
