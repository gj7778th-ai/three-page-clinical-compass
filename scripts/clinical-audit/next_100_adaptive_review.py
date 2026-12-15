"""Review-only batch of 100 existing flagged presentations.
Copy explicit authored assessment instructions, not new clinical advice.
Never change source files, invent doses, or grant sign-off.
"""
import collections
import hashlib
import json
import pathlib
import re
from step2_step11 import inspect, filled

TARGETS = [31,35,36,37,38,39,40,42,45,46,47,48,71,72,73,74,75,76,77,80,82,83,84,85,86,87,88,89,90,91,92,93,95,96,97,98,99,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,153,154,155,156,157,158,159,160,161,162,163,164,165,166]
# Only an explicit action at the beginning of a sentence, or a clause
# explicitly requiring/warranting a clinical assessment, investigation or referral.
IMPERATIVE = re.compile(r"^(?:assess|arrange|check|consider|contact|call|refer|obtain|measure|review|offer|confirm|investigate|seek|advise|avoid|do not|document|apply|follow|perform|repeat|exclude|test|examine|discuss|provide|treat|screen|monitor|record|stop)\b", re.I)
REQUIRED = re.compile(r"\b(?:requires?|needs?|warrants?)\s+(?:(?:an?|the|immediate|urgent|prompt|emergency|same-day|clinical|further|targeted|appropriate|specialist|hospital|cardiac|medical|diagnostic|objective|respiratory|vascular|neurological|surgical|maternity|timely|formal|careful|confidential)\s+)*(?:assessment|evaluation|review|investigation|testing|referral|transfer|imaging|examination|care|management|attention|monitoring|blood tests|blood cultures|ECG|endoscopy|ultrasound|assessment and treatment)\b", re.I)
# Exclude statements giving medication doses or unqualified prescribing instructions.
DOSE = re.compile(r"\b\d+(?:\.\d+)?\s*(?:mg|mcg|micrograms?|g/kg|units?|mL/kg)\b", re.I)
PRESCRIBE = re.compile(r"\b(?:prescribe|administer|commence|initiate|increase|decrease|withhold|cease|start|stop|treat)\b", re.I)
NEGATED = re.compile(r"\b(?:does not|do not|doesn't|not necessarily|does not routinely|not required|no need|may not|not warrant|not require)\s+(?:require|need|warrant|indicate|justify|assessment|evaluation|testing|referral)", re.I)
CONDITIONAL = re.compile(r"\b(?:if|unless|when|only|until|except|after|before|where|once|pending|without|rather than)\b", re.I)

def candidate(why):
    if not filled(why) or DOSE.search(why) or PRESCRIBE.search(why) or NEGATED.search(why):
        return None
    # Preserve the full authored text, including caveats and qualifiers.
    # Never convert an association ("suggests") into a new diagnosis or action.
    if IMPERATIVE.match(why.strip()) or REQUIRED.search(why):
        return why.strip()
    # Some authors give a second explicit imperative following the rationale.
    if any(IMPERATIVE.match(s.strip()) for s in re.split(r"(?<=[.!?])\s+", why)[1:]):
        return why.strip()
    return None

def process(root):
    root=pathlib.Path(root)
    target=root/"drafts/clinical-audit/first-200"
    manifest=target/"manifest.json"
    data=json.loads(manifest.read_text(encoding="utf-8"))
    selected={r["displayNumber"]:r for r in data["records"] if int(r["displayNumber"][1:]) in TARGETS}
    assert len(selected)==100, "Batch identity mismatch"
    report=[]
    for display,r in selected.items():
        status={"display":display,"title":r.get("title"),"added":0,"unresolved":[]}
        report.append(status)
        if not r.get("draft") or not r.get("source"):
            status["held"]="missing draft/source";continue
        source=root/r["source"]
        if hashlib.sha256(source.read_bytes()).hexdigest()!=r.get("sha256"):
            status["held"]="source drift; refresh before reviewing";continue
        path=target/r["draft"]
        doc=json.loads(path.read_text(encoding="utf-8"))
        assert doc.get("number")==r["catalogueIds"][0], display
        if (doc.get("clinicalSignoff") or {}).get("status")=="approved":
            status["held"]="existing approved content; do not modify";continue
        links=(doc.get("template") or {}).get("questionLinks") or []
        for i,q in enumerate(links):
            if not isinstance(q,dict):continue
            for j,a in enumerate(q.get("answers") or []):
                if not isinstance(a,dict):continue
                if filled(a.get("action")) or filled(a.get("nextQuestion")):continue
                loc=f"template.questionLinks[{i}].answers[{j}].action"
                value=candidate(a.get("why")) if all(filled(a.get(k)) for k in ("answer","pointsTo","why")) else None
                if not value:
                    status["unresolved"].append({"field":loc,"question":q.get("q"),"answer":a.get("answer"),"condition":a.get("pointsTo"),"why":a.get("why")})
                    continue
                a["action"]=value
                r.setdefault("changes",[]).append({"field":loc,"source":f"same draft answer, template.questionLinks[{i}].answers[{j}].why; verbatim existing author instruction","condition":a["pointsTo"],"value":value,"requiresReview":True})
                status["added"]+=1
        _,flags,*_=inspect(doc)
        status["remainingFlags"]=flags
        if status["added"]:
            doc["review"]="AI-assisted review draft; verbatim source-derived adaptive action proposals; clinical review required"
            doc["aiDrafted"]=list(dict.fromkeys((doc.get("aiDrafted") if isinstance(doc.get("aiDrafted"),list) else [])+["template"]))
            r["remainingFlags"]=flags
            r["status"]="draft_with_proposals"
            r["clinicalReview"]="not_verified"
            r["referenceReview"]="not_verified"
            path.write_text(json.dumps(doc,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    counts=collections.Counter()
    for r in data["records"]:
        if not r.get("draft"):counts["held"]+=1;continue
        counts["drafts"]+=1
        counts["changedDrafts"]+=bool(r.get("changes"))
        counts["proposals"]+=len(r.get("changes",[]))
        counts["remainingFlagged"]+=bool(r.get("remainingFlags"))
        counts["matrixRows"]+=r.get("step11Rows",0)
        counts["completeMatrixRows"]+=r.get("completeStep11Rows",0)
    data["counts"]=dict(counts)
    manifest.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    result={"scope":"100 targeted draft reviews; new fields copy existing explicit instructions verbatim. No clinical, medication or reference approval.","targeted":len(report),"held":sum("held" in x for x in report),"changed":sum(x["added"]>0 for x in report),"newProposals":sum(x["added"] for x in report),"structurallyClear":sum(x.get("remainingFlags")==[] for x in report),"unresolvedAnswers":sum(len(x["unresolved"]) for x in report),"manifestCounts":dict(counts),"records":report}
    out=root/"audit-output/next-100-adaptive-review.json"
    out.parent.mkdir(parents=True,exist_ok=True)
    out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({k:v for k,v in result.items() if k!="records"},indent=2))
    return result

if __name__=="__main__":
    process(pathlib.Path("."))
