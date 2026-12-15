"""Process one explicitly requested batch of up to 100 distinct review sheets.
Deterministic screening and narrow terminology proposals; no clinical certification.
Persist only on the designated review branch. Never change live or staged sheet bytes.
"""
import argparse
import collections
import json
import pathlib
import re
from clinical_evidence_audit import scan,audit,digest
from clinical_corrections import blob,check_proposal,run as validate_register

# Restrict changes to explicit numeric microgram quantities in medication dose fields.
# No calculation, dose adjustment, ambiguous U/IU interpretation or frequency inference.
MICRO=re.compile(r"(?<![\w.])(\d+(?:\.\d+)?)[ \t]*(?:mcg|µg|μg)(?!\w)")
EVIDENCE={"sourceTitle":"ACSQHC Recommendations for safe use of medicines terminology (2024)","locator":"https://www.safetyandquality.gov.au/resources/recommendations-safe-use-medicines-terminology","section":"Table 3: Dose designations; Best Practice Principle 11","accessDate":"2026-12-16","support":"Use clear metric dose designations; spell out microgram(s). This proposal only expands explicit microgram abbreviations, without changing numerical dose or frequency.","populationJurisdiction":"Australian medicines documentation; notation only, not clinical dosing validation."}
def read(p):return json.loads(p.read_text(encoding="utf-8"))
def write(p,d,exclusive=False):
    p.parent.mkdir(parents=True,exist_ok=True)
    with p.open("x" if exclusive else "w",encoding="utf-8") as f:
        json.dump(d,f,ensure_ascii=False,indent=2);f.write("\n")
def normalise(s):
    return MICRO.sub(lambda m:m.group(1)+" "+("microgram" if m.group(1)=="1" else "micrograms"),s)
def choose(records,excluded,limit):
    return [r for r in records if not r.get("held") and r["display"] not in excluded][:limit]
def process(root,out,persist=False):
    root=pathlib.Path(root).resolve();out=pathlib.Path(out).resolve()
    if out.is_relative_to(root/"src") or out.is_relative_to(root/"public") or out.is_relative_to(root/"drafts"):
        raise ValueError("Invalid output location")
    base=root/"drafts/clinical-evidence-review"
    request=read(base/"batch-request.json")
    num=request["batch"];limit=request["limit"]
    if type(num)!=int or num<1 or type(limit)!=int or not 1<=limit<=100:raise ValueError("Invalid batch request")
    name=f"batch-{num:04d}"
    target=base/"batches"/(name+".json")
    if target.exists():
        result=read(target)
        write(out/(name+"-summary.json"),result)
        print(json.dumps({"batch":num,"already_recorded":True,"counts":result["counts"]}))
        return result
    previous=sorted((base/"batches").glob("batch-*.json"))
    if len(previous)!=num-1 or [p.stem for p in previous]!=[f"batch-{i:04d}" for i in range(1,num)]:raise ValueError("Batch sequence gap")
    prior=set()
    for p in previous:
        batch=read(p)
        for r in batch["records"]:
            if r["display"] in prior:raise ValueError("Repeated presentation in batch ledger")
            prior.add(r["display"])
    existing=[read(p) for p in sorted((base/"proposals").glob("*.json"))]
    # Target new presentations. Earlier proposals and prior screened batches remain separate.
    excluded=prior|{p["display"] for p in existing}
    inventory,_=scan(root,limit=1)
    if inventory["missingDisplays"]:raise ValueError("Incomplete catalogue")
    selected=choose(inventory["records"],excluded,limit)
    summaries=[];packets=[];proposals=[]
    for r in selected:
        src=(root/r["source"]).read_bytes();raw=(root/r["draft"]).read_bytes()
        if digest(src)!=r["sourceSha256"] or digest(raw)!=r["draftSha256"]:raise ValueError("Source drift during batch")
        doc=json.loads(raw);flags,claims=audit(doc)
        changes=[]
        for c in claims:
            if not re.fullmatch(r"drugs\[\d+\]\.dose|conditionMgmt\[\d+\]\.medicines",c["field"]):continue
            old=c["text"];new=normalise(old)
            if new!=old:changes.append({"field":c["field"],"old":old,"new":new,"evidence":[dict(EVIDENCE)]})
        proposal_id=None
        if changes:
            proposal_id=f"P{r['display']}-medicines-terminology-{num:04d}"
            p={"id":proposal_id,"display":r["display"],"sourceBlobSha":blob(src),"draftBlobSha":blob(raw),"author":"GP Atlas deterministic terminology audit","created":request["date"],"rationale":"Expand explicit numeric microgram abbreviations only; clinical regimen remains unverified.","changes":changes}
            check_proposal(p,doc,src,raw)
            proposals.append(p)
        summaries.append({"display":r["display"],"title":r["title"],"sourceSha256":r["sourceSha256"],"draftSha256":r["draftSha256"],"claims":len(claims),"flags":len(flags),"highRiskFlags":r["highRiskFlags"],"flagCounts":dict(collections.Counter(f["rule"] for f in flags)),"notationChanges":len(changes),"proposalId":proposal_id,"clinicalStatus":"unverified"})
        packets.append({"display":r["display"],"title":r["title"],"source":r["source"],"draft":r["draft"],"sourceSha256":r["sourceSha256"],"draftSha256":r["draftSha256"],"references":doc.get("references"),"flags":flags,"claims":claims,"clinicalStatus":"unverified"})
    counts={"screened":len(summaries),"claimsExtracted":sum(r["claims"] for r in summaries),"reviewFlags":sum(r["flags"] for r in summaries),"highRiskFlags":sum(r["highRiskFlags"] for r in summaries),"notationProposalSheets":len(proposals),"notationFieldChanges":sum(r["notationChanges"] for r in summaries),"clinicalApprovals":0,"previousBatchSheets":len(prior),"excludedPriorProposals":len({p["display"] for p in existing}),"eligibleRemaining":sum(not r.get("held") and r["display"] not in excluded for r in inventory["records"])-len(selected)}
    result={"batch":num,"requested":limit,"scope":"Automated screening of distinct presentations. Terminology proposals only; no clinical dose, guideline, or whole-sheet verification.","counts":counts,"records":summaries}
    write(out/(name+"-summary.json"),result);write(out/(name+"-review-packets.json"),packets);write(out/(name+"-notation-proposals.json"),proposals)
    if persist:
        # Fail before writing on any conflicting path; never overwrite.
        paths=[base/"proposals"/(p["id"]+".json") for p in proposals]
        if any(p.exists() for p in paths) or target.exists():raise ValueError("Batch output already exists")
        for path,p in zip(paths,proposals):write(path,p,exclusive=True)
        ledger=validate_register(root,out)
        validated={r["id"]:r["status"] for r in ledger}
        if any(validated.get(p["id"])!="awaiting_independent_review" for p in proposals):
            raise ValueError("New proposal failed validation; do not commit outputs")
        write(target,result,exclusive=True)
    print(json.dumps({"batch":num,"persist":persist,"counts":counts}))
    return result
if __name__=="__main__":
    ap=argparse.ArgumentParser();ap.add_argument("--root",default=".");ap.add_argument("--out",default="audit-output");ap.add_argument("--persist",action="store_true");a=ap.parse_args()
    process(a.root,a.out,a.persist)
