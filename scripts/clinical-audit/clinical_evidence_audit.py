"""Read-only medication, treatment matching and claim-evidence triage.
Flags are review candidates, not findings of clinical error or proof of safety.
No network, AI calls, clinical edits, sign-off or publication.
"""
import argparse
import collections
import hashlib
import json
import pathlib
import re

FIELDS = ("drug", "indication", "dose", "sideEffects", "contraindications", "interactions", "monitoring")
MGMT = ("condition", "medicines", "sideEffects", "contraindications", "monitoring")
HIGH_RISK = re.compile(r"\b(?:insulin|methotrexate|warfarin|heparin|enoxaparin|apixaban|rivaroxaban|dabigatran|lithium|digoxin|opioid|morphine|fentanyl|oxycodone|adrenaline|epinephrine|ketamine|midazolam|clozapine|valproate|gentamicin|colchicine|baclofen|pregabalin|gabapentin)\b", re.I)
URGENT = re.compile(r"sepsis|anaphyla|stroke|chest pain|shock|suicid|overdos|poison|pregnan|neonat|infant|bleed|vision loss|strangul", re.I)
AMBIGUOUS = re.compile(r"(?<![\w.])\.\d+\s*(?:mg|g|mL|micrograms?|mcg)\b|\b\d+\.0+\s*(?:mg|g|mL|micrograms?|mcg)\b|\b\d+\s*[uU]\b|(?:\d+)\s*(?:µg|μg)\b|\b(?:QD|QOD)\b")
DAILY = re.compile(r"\b(?:daily|once a day|every day|OD|BD|TDS|QID)\b", re.I)
DOSE = re.compile(r"\d+(?:\.\d+)?\s*(?:mg|g|mcg|micrograms?|µg|μg|mL|units?|IU|tablets?|capsules?|sachets?)\b", re.I)
URL = re.compile(r"https?://[^\s]+", re.I)
PLACEHOLDER = re.compile(r"^(?:tbd|todo|unknown|not specified|to be completed|pending|see above|as above|refer to guideline|per guideline)[.! ]*$", re.I)
def read(p):
    return json.loads(p.read_text(encoding="utf-8"))
def digest(raw):
    return hashlib.sha256(raw).hexdigest()
def filled(v):
    return isinstance(v,str) and bool(v.strip()) and not PLACEHOLDER.fullmatch(v.strip())
def norm(v):
    # Preserve qualifiers, numbers and word order. Do not use partial matches.
    return re.sub(r"\s+", " ", str(v or "").casefold().strip())
def rows(v):
    return v if isinstance(v,list) else []
def audit(doc):
    flags=[]; claims=[]
    def flag(rule,path,detail,severity="review"):
        flags.append({"rule":rule,"field":path,"detail":detail,"priority":severity})
    def claim(path, value, kind, condition=None):
        if filled(value):
            claims.append({"field":path,"text":value,"kind":kind,"condition":condition})
    drugs=rows(doc.get("drugs"))
    if doc.get("drugs") is not None and not isinstance(doc["drugs"],list):
        flag("invalid_drug_table","drugs","Expected list; inspect original schema.")
    for i,d in enumerate(drugs):
        p=f"drugs[{i}]"
        if not isinstance(d,dict):
            flag("invalid_drug_row",p,"Expected object.");continue
        for k in FIELDS:
            if not filled(d.get(k)):
                flag("missing_medication_field",p+"."+k,"Verify and complete or explicitly justify non-applicability.")
            claim(p+"."+k,d.get(k),"medication",d.get("drug"))
        name=str(d.get("drug",""));dose=str(d.get("dose",""))
        if HIGH_RISK.search(name):
            flag("high_risk_medication",p,"Verify indication, formulation, route, frequency, dose, adjustment and monitoring.","high")
        if AMBIGUOUS.search(dose):
            flag("ambiguous_dose_notation",p+".dose","Check unsafe or ambiguous dose notation in context.","high")
        if re.search(r"\bmethotrexate\b",name,re.I) and DAILY.search(dose):
            flag("methotrexate_daily_frequency",p+".dose","Urgently verify frequency against indication and specialist protocol; daily use may be inappropriate.","high")
    t=doc.get("template") or {}
    if not isinstance(t,dict):t={}
    matrix=rows(t.get("ddxRows"))
    index=collections.defaultdict(list)
    for i,r in enumerate(matrix):
        if not isinstance(r,dict):continue
        name=r.get("condition")
        if filled(name):index[norm(name)].append(i)
        for k in ("features","tests","expected","management","disposition"):
            claim(f"template.ddxRows[{i}].{k}",r.get(k),"differential",name)
        if r.get("tier")=="mustNotMiss" and filled(r.get("disposition")):
            # Not an emergency classification: reviewer must interpret in context.
            flag("not_to_miss_disposition_review",f"template.ddxRows[{i}].disposition","Check escalation timing and qualifiers against the clinical context.","high")
    copied=collections.defaultdict(list)
    for i,r in enumerate(rows(doc.get("conditionMgmt"))):
        p=f"conditionMgmt[{i}]"
        if not isinstance(r,dict):
            flag("invalid_management_row",p,"Expected object.");continue
        for k in MGMT:
            if not filled(r.get(k)):flag("missing_management_field",p+"."+k,"Verify completeness or explicit non-applicability.")
            if k!="condition":claim(p+"."+k,r.get(k),"management",r.get("condition"))
        name=norm(r.get("condition"));medicine=norm(r.get("medicines"))
        if name and len(medicine)>25:copied[medicine].append((i,name))
        if name and matrix and len(index.get(name,[]))!=1:
            flag("management_not_uniquely_linked",p+".condition","No unique exact matrix match; verify separate indication or condition before linking.")
        if HIGH_RISK.search(medicine) or AMBIGUOUS.search(medicine):
            flag("management_medication_review",p+".medicines","Verify dose and applicability in this exact condition.","high")
    for entries in copied.values():
        if len({n for _,n in entries})>1:
            for i,_ in entries:flag("reused_treatment_text",f"conditionMgmt[{i}].medicines","Identical treatment across distinct condition labels; check for legitimate overlap or copy error.")
    for i,q in enumerate(rows(t.get("questionLinks"))):
        if not isinstance(q,dict):continue
        for j,a in enumerate(rows(q.get("answers"))):
            if not isinstance(a,dict):continue
            for k in ("why","action","nextQuestion"):
                claim(f"template.questionLinks[{i}].answers[{j}].{k}",a.get(k),"adaptive",a.get("pointsTo"))
    # Retain field-level claim paths for both free-text and structured legacy sections.
    def visit(value,path):
        if isinstance(value,str):claim(path,value,"clinical_context")
        elif isinstance(value,list):
            for i,v in enumerate(value):visit(v,f"{path}[{i}]")
        elif isinstance(value,dict):
            for k,v in value.items():visit(v,f"{path}.{k}")
    for k in ("triage","investigations","pathway","interactionAlerts","specialPopulations","referral","followUp","safetyNet","procedures"):
        visit(doc.get(k),k)
    references=doc.get("references")
    if not isinstance(references,list) or not references:
        flag("references_missing","references","No list of supporting references found.")
    else:
        for i,r in enumerate(references):
            p=f"references[{i}]"
            if not isinstance(r,(str,dict)) or not str(r).strip() or r=={}:
                flag("reference_invalid",p,"Check source identity.");continue
            if not URL.search(json.dumps(r,ensure_ascii=False)):
                flag("reference_locator_missing",p,"No explicit web locator; check edition, section and access manually.")
        # Even a URL is not proof of validity or of a claim being supported.
        flag("claim_evidence_review_required","references","Reference presence is not claim-level verification.")
    return flags,claims

def scan(root,limit=200,skip=0):
    root=pathlib.Path(root).resolve()
    mapping=read(root/"src/data/presentation-numbers.json")
    inverse={int(v):int(k) for k,v in mapping.items()}
    if len(inverse)!=len(mapping):raise ValueError("Duplicate display number")
    records=[];manifest_seen=set()
    for manifest in sorted((root/"drafts/clinical-audit").glob("*/manifest.json")):
        for row in read(manifest)["records"]:
            display=int(row["displayNumber"][1:])
            if display in manifest_seen or row["catalogueIds"]!=[inverse[display]]:
                raise ValueError(f"Duplicate or mismatched identity P{display}")
            manifest_seen.add(display)
            rec={"display":display,"title":row.get("title",""),"source":row.get("source"),"draft":None,"clinicalStatus":"unverified"}
            if not row.get("source") or not row.get("draft"):
                rec.update(held="missing source or draft",priority=0,flags=[],claimCount=0)
                records.append(rec);continue
            source=root/row["source"];draft=manifest.parent/row["draft"]
            if not source.is_file() or not draft.is_file():
                rec.update(held="missing source or draft file",priority=0,flags=[],claimCount=0)
                records.append(rec);continue
            raw=source.read_bytes();draft_raw=draft.read_bytes()
            doc=json.loads(draft_raw)
            if doc.get("number")!=inverse[display]:
                raise ValueError(f"Draft identity mismatch P{display}")
            flags,claims=audit(doc)
            rec.update(draft=draft.relative_to(root).as_posix(),sourceSha256=digest(raw),draftSha256=digest(draft_raw),flags=flags,claimCount=len(claims))
            if rec["sourceSha256"]!=row.get("sha256"):
                rec["held"]="source drift; refresh before correction"
            if (doc.get("clinicalSignoff") or {}).get("status")=="approved":
                rec["held"]="existing signoff; do not modify without renewed review"
            high=sum(f["priority"]=="high" for f in flags)
            rec["priority"]=0 if URGENT.search(rec["title"]) else 1 if high else 2
            rec["highRiskFlags"]=high
            records.append(rec)
    missing=sorted(set(inverse)-manifest_seen)
    records.sort(key=lambda r:(r["priority"],-r.get("highRiskFlags",0),r["display"]))
    selected=[r for r in records if not r.get("held")][skip:skip+limit]
    packets=[]
    for r in selected:
        raw=(root/r["draft"]).read_bytes()
        if digest(raw)!=r["draftSha256"]:raise ValueError("Draft changed while scanning")
        doc=json.loads(raw);_,claims=audit(doc)
        packets.append({"display":r["display"],"title":r["title"],"source":r["source"],"draft":r["draft"],"sourceSha256":r["sourceSha256"],"draftSha256":r["draftSha256"],"flags":r["flags"],"references":doc.get("references"),"claims":claims,"requiredEvidenceFields":["claimField","sourceTitle","locatorOrEditionSection","accessDate","supportingExplanation","populationAndJurisdiction","reviewerDecision"],"clinicalStatus":"unverified"})
    report={"scope":"Read-only triage, not clinical or medication verification. Flags may be false positives; absence of flags does not establish safety.","mapped":len(mapping),"scanned":len(records),"missingDisplays":missing,"held":sum("held" in r for r in records),"flagCounts":dict(collections.Counter(f["rule"] for r in records for f in r["flags"])),"selected":len(selected),"skip":skip,"records":records}
    return report,packets

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--root",default=".")
    ap.add_argument("--out",default="audit-output")
    ap.add_argument("--limit",type=int,default=200)
    ap.add_argument("--skip",type=int,default=0)
    args=ap.parse_args()
    if not 1<=args.limit<=200 or args.skip<0:ap.error("limit must be 1..200; skip must be non-negative")
    report,packets=scan(args.root,args.limit,args.skip)
    out=pathlib.Path(args.out);out.mkdir(parents=True,exist_ok=True)
    for name,data in (("clinical-evidence-inventory.json",report),("clinical-evidence-review-packets.json",packets)):
        (out/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({k:v for k,v in report.items() if k!="records"},indent=2))
    if report["missingDisplays"]:raise SystemExit(1)

if __name__=="__main__":main()
