"""Read-only GP Atlas Step 2/11 inventory. No API calls or clinical approval."""
import argparse, collections, json, pathlib, hashlib, re
def load(p): return json.loads(p.read_text(encoding="utf-8"))
def filled(x): return isinstance(x,str) and bool(x.strip())
RISK=re.compile(r"suicid|self.harm|sepsis|anaphylax|shock|stroke|chest pain|strangul|assault|pregnan|neonat|infant|overdos|poison|bleed|fracture",re.I)
FIELDS=("condition","features","tests","expected","management","disposition")
TIERS={"common","uncommon","rare","veryRare","mustNotMiss","masquerade"}
def inspect(d):
    t=d.get("template") or {}
    flags=[]
    category=d.get("presentationCategory")
    kind=category if category in ("A","B","C") else {"A":"A","B":"C","C":"B"}.get(t.get("template"),"unknown")
    if kind=="unknown": flags.append("classification_needs_review")
    h=t.get("historyQuestions") or []
    if not h or any(not isinstance(x,dict) or not all(filled(x.get(k)) for k in ("area","q","why")) for x in h): flags.append("step2_tailored_questions")
    q=t.get("questionLinks") or []
    if kind in ("A","B","C","unknown") and (not q or any(not isinstance(x,dict) or not filled(x.get("q")) or not x.get("answers") or any(not isinstance(a,dict) or not all(filled(a.get(k)) for k in ("answer","pointsTo","why")) or not(filled(a.get("nextQuestion")) or filled(a.get("action"))) for a in x["answers"]) for x in q)): flags.append("step2_adaptive_branches")
    if kind in ("A","B","unknown") and not d.get("discriminators") and not q: flags.append("step2_discriminators")
    rows=t.get("ddxRows") or []
    if kind=="A" or (kind in ("B","unknown") and (rows or "differentials" in (d.get("activatedModules") or []))):
        if not rows: flags.append("step11_authored_matrix")
        elif any(not isinstance(x,dict) or x.get("tier") not in TIERS or not all(filled(x.get(k)) for k in FIELDS) for x in rows): flags.append("step11_incomplete_rows")
        if rows and not any(x.get("tier")=="mustNotMiss" for x in rows if isinstance(x,dict)): flags.append("step11_review_urgent_conditions")
        if rows and not any(x.get("tier")=="masquerade" for x in rows if isinstance(x,dict)): flags.append("step11_review_masquerades")
        # Missing a category is a review prompt, never evidence a disease must be invented.
    elif kind=="C":
        professional=t.get("decisionRows") or []
        if not professional and not rows: flags.append("step11_professional_matrix")
        elif professional and any(not isinstance(x,dict) or x.get("tier") not in TIERS or not all(filled(x.get(k)) for k in FIELDS) for x in professional): flags.append("step11_professional_incomplete")
    if rows:
        names=[re.sub(r"\W+"," ",str(x.get("condition","")).lower()).strip() for x in rows if isinstance(x,dict)]
        if len(names)!=len(set(names)): flags.append("step11_duplicate_names")
    if not d.get("references"): flags.append("references_missing")
    return kind,flags,len(h),len(q),len(rows)
def scan(root):
    cat=load(root/"src/data/catalogue.json")
    if isinstance(cat,dict):cat=cat["items"]
    names={x["n"]:x["t"] for x in cat}
    nums=load(root/"src/data/presentation-numbers.json")
    records=[]; seen=collections.Counter()
    for folder in ("pres","cardio"):
        for p in sorted((root/"src/data"/folder).glob("*.json")):
            if not p.stem.isdigit():continue
            n=int(p.stem);seen[n]+=1;raw=p.read_bytes();title=names.get(n,"")
            try:
                d=json.loads(raw);kind,flags,h,q,m=inspect(d)
                if d.get("number")!=n or not title:flags.append("identity_review")
            except (ValueError,TypeError,AttributeError,KeyError):kind,flags,h,q,m="unknown",["invalid_json_or_shape"],0,0,0
            records.append({"id":n,"displayNumber":nums.get(str(n)),"title":title,"category":kind,"file":p.relative_to(root).as_posix(),"sha256":hashlib.sha256(raw).hexdigest(),"historyQuestions":h,"adaptiveQuestions":q,"matrixRows":m,"flags":flags,"clinicalReview":"not_verified","referenceReview":"not_verified"})
    for x in records:
        if seen[x["id"]]>1:x["flags"].append("duplicate_id")
        x["priority"]=100*bool(RISK.search(x["title"]))+10*len(x["flags"])
    records.sort(key=lambda x:(-x["priority"],x["id"],x["file"]))
    totals=collections.Counter(f for r in records for f in r["flags"])
    return {"scope":"Source JSON only. Counts measure data structure, not clinical accuracy; owner overrides and hidden content excluded.","filesScanned":len(records),"distinctIds":len(seen),"flagged":sum(bool(r["flags"]) for r in records),"missingMappedIds":sum(int(n) not in seen for n in nums),"flagCounts":dict(totals),"records":records}
if __name__=="__main__":
    ap=argparse.ArgumentParser();ap.add_argument("--root",default=".");ap.add_argument("--out",default="audit-output/step2-step11.json");a=ap.parse_args()
    r=scan(pathlib.Path(a.root).resolve());p=pathlib.Path(a.out);p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(r,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({k:v for k,v in r.items() if k!="records"},indent=2))
