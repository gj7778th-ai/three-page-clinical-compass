"""Repair missing number only for held records with independently matching identities.
Never change a conflicting number or invent missing clinical content.
"""
import json, pathlib, re, sys
root=pathlib.Path(".")
def load(p): return json.loads(p.read_text(encoding="utf-8"))
def norm(v): return re.sub(r"[^a-z0-9]","",re.sub(r"^doctor,\s*","",str(v or "").lower()))
catalog={x["n"]:x["t"] for x in load(root/"src/data/catalogue.json")}
mapping=load(root/"src/data/presentation-numbers.json")
records=[]
for folder in ("tenth-200","eleventh-200"):
    for rec in load(root/"drafts/clinical-audit"/folder/"manifest.json")["records"]:
        if rec.get("status")!="held_source_shape" or rec.get("error")!="number mismatch": continue
        ids=rec.get("catalogueIds",[])
        if len(ids)!=1: continue
        ident=ids[0]; display=int(rec["displayNumber"][1:])
        p=root/"src/data/pres"/f"{ident:04}.json"
        if not p.exists():
            records.append({"display":display,"id":ident,"status":"held_missing_source","folder":folder});continue
        j=load(p)
        ok=(j.get("number") is None and (j.get("id") in (f"p-{ident}",str(ident),ident) or j.get("n")==ident) and bool(norm(catalog.get(ident))) and norm(j.get("presentation"))==norm(catalog[ident]) and mapping.get(str(ident))==display)
        if ok:
            j["number"]=ident
            p.write_text(json.dumps(j,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
        records.append({"display":display,"id":ident,"status":"repaired" if ok else "held_identity_not_verified","folder":folder,"source":p.as_posix()})
out=root/"audit-output/recovered-numbers.json";out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(records,indent=2)+"\n")
print(json.dumps({"repaired":sum(r["status"]=="repaired" for r in records),"held":[r for r in records if r["status"]!="repaired"]}))
