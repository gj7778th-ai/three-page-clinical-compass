"""Validate evidence-linked proposals; create review copies, never publish.
Review records are assertions requiring authorised human verification, not authenticated sign-off.
"""
import argparse
import collections
import copy
import datetime
import hashlib
import json
import pathlib
import re
from clinical_evidence_audit import audit

def read(p):return json.loads(p.read_text(encoding="utf-8"))
def sha(raw):return hashlib.sha256(raw).hexdigest()
def blob(raw):return hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\0"+raw).hexdigest()
def canonical(d):return json.dumps(d,sort_keys=True,ensure_ascii=False,separators=(",",":")).encode()
def nonempty(v):return isinstance(v,str) and bool(v.strip())
def date(v):
    if not nonempty(v):raise ValueError("Missing date")
    return datetime.date.fromisoformat(v)
def require(d,keys):
    if not isinstance(d,dict) or any(not nonempty(d.get(k)) for k in keys):raise ValueError("Missing required text: "+", ".join(keys))
def set_field(doc,field,old,new):
    parts=re.findall(r"[A-Za-z_][A-Za-z_0-9]*|\[\d+\]",field)
    if not parts:raise ValueError("Invalid field")
    obj=doc
    def key(v):return int(v[1:-1]) if v.startswith("[") else v
    for part in parts[:-1]:obj=obj[key(part)]
    k=key(parts[-1])
    if obj[k]!=old:raise ValueError("Original field differs")
    obj[k]=new
def check_proposal(p,doc,source_raw,draft_raw):
    require(p,("id","sourceBlobSha","draftBlobSha","author","created","rationale"))
    date(p["created"])
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,100}",p["id"]):raise ValueError("Invalid proposal ID")
    if p["sourceBlobSha"]!=blob(source_raw) or p["draftBlobSha"]!=blob(draft_raw):raise ValueError("Source or draft revision changed")
    if (doc.get("clinicalSignoff") or {}).get("status")=="approved":raise ValueError("Existing clinical approval: renewed review needed")
    claims={c["field"]:c["text"] for c in audit(doc)[1]}
    changes=p.get("changes")
    if not isinstance(changes,list) or not changes:raise ValueError("No changes")
    candidate=copy.deepcopy(doc);seen=set()
    for c in changes:
        require(c,("field","old","new"))
        field=c["field"]
        if field in seen or claims.get(field)!=c["old"] or c["new"]==c["old"]:raise ValueError("Duplicate, unknown, unchanged or stale claim")
        seen.add(field)
        evidence=c.get("evidence")
        if not isinstance(evidence,list) or not evidence:raise ValueError("No claim evidence")
        for e in evidence:
            require(e,("sourceTitle","locator","section","accessDate","support","populationJurisdiction"))
            date(e["accessDate"])
        set_field(candidate,field,c["old"],c["new"])
    return candidate
def review_status(p,decisions):
    if not decisions:return "awaiting_independent_review"
    if len(decisions)!=1:raise ValueError("Conflicting review records")
    r=decisions[0]
    require(r,("proposalId","proposalSha256","reviewer","date","decision","reason"))
    date(r["date"])
    if r["proposalSha256"]!=sha(canonical(p)) or r["reviewer"].strip().casefold()==p["author"].strip().casefold():
        raise ValueError("Stale or non-independent review record")
    if r["decision"] not in ("accept","reject","revise"):raise ValueError("Invalid review decision")
    return {"accept":"acceptance_recorded_unverified","reject":"rejected","revise":"revision_requested"}[r["decision"]]
def run(root,out):
    root=pathlib.Path(root).resolve();out=pathlib.Path(out)
    if out.resolve().is_relative_to(root/"src") or out.resolve().is_relative_to(root/"public") or out.resolve().is_relative_to(root/"drafts"):
        raise ValueError("Output must not modify source, public or committed drafts")
    index={}
    mapping={int(v):int(k) for k,v in read(root/"src/data/presentation-numbers.json").items()}
    for m in sorted((root/"drafts/clinical-audit").glob("*/manifest.json")):
        for r in read(m)["records"]:
            n=int(r["displayNumber"][1:])
            if n in index or r["catalogueIds"]!=[mapping[n]]:raise ValueError("Catalogue identity conflict")
            index[n]=(m,r)
    base=root/"drafts/clinical-evidence-review"
    proposals=[read(p) for p in sorted((base/"proposals").glob("*.json"))]
    decisions=collections.defaultdict(list)
    for path in sorted((base/"decisions").glob("*.json")):
        r=read(path);decisions[r["proposalId"]].append(r)
    ids=[p["id"] for p in proposals]
    if len(ids)!=len(set(ids)):raise ValueError("Duplicate proposal ID")
    if set(decisions)-set(ids):raise ValueError("Decision without proposal")
    overlaps=collections.Counter((p["display"],c["field"]) for p in proposals for c in p["changes"])
    ledger=[];candidates=[]
    for p in proposals:
        row={"id":p["id"],"display":p["display"],"proposalSha256":sha(canonical(p)),"status":"held","clinicalApproval":False}
        try:
            if any(overlaps[(p["display"],c["field"])]>1 for c in p["changes"]):raise ValueError("Overlapping proposals require reconciliation")
            m,r=index[p["display"]]
            source=root/r["source"];draft=m.parent/r["draft"]
            source_raw=source.read_bytes();draft_raw=draft.read_bytes();doc=json.loads(draft_raw)
            if sha(source_raw)!=r["sha256"] or doc.get("number")!=mapping[p["display"]]:raise ValueError("Source provenance or identity mismatch")
            candidate=check_proposal(p,doc,source_raw,draft_raw)
            row["status"]=review_status(p,decisions[p["id"]])
            row["fields"]=[c["field"] for c in p["changes"]]
            row["sourceSha256"]=sha(source_raw);row["draftSha256"]=sha(draft_raw)
            if row["status"] in ("awaiting_independent_review","acceptance_recorded_unverified"):
                candidate["review"]="Evidence-linked proposed corrections; clinical approval required"
                candidate["clinicalEvidenceProposal"]={"id":p["id"],"sha256":row["proposalSha256"],"status":row["status"]}
                candidates.append((p["id"],candidate))
        except (ValueError,KeyError,TypeError,IndexError,OSError) as e:row["reason"]=str(e)
        ledger.append(row)
    out.mkdir(parents=True,exist_ok=True)
    # Single aggregate file prevents stale per-proposal outputs being mistaken for current candidates.
    for name,data in (("clinical-correction-register.json",{"scope":"Proposal validation only; no clinical approval or promotion.","counts":dict(collections.Counter(r["status"] for r in ledger)),"records":ledger}),("clinical-correction-candidates.json",{"candidates":[{"id":i,"sheet":c} for i,c in candidates]})):
        (out/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({"proposals":len(ledger),"counts":dict(collections.Counter(r["status"] for r in ledger))}))
    return ledger
if __name__=="__main__":
    ap=argparse.ArgumentParser();ap.add_argument("--root",default=".");ap.add_argument("--out",default="audit-output");a=ap.parse_args()
    run(a.root,a.out)
