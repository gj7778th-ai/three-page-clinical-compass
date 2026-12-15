"""Second 100-sheet adaptive review batch, draft-only, no medical sign-off."""
import collections
import hashlib
import json
import pathlib
from step2_step11 import inspect, filled
from next_100_adaptive_review import candidate, TARGETS as FIRST_TARGETS

TARGETS = [167,168,169,170,171,173,174,175,176,177,178,179,180,181,183,184,185,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,236,238,240,241,242,243,245,246,247,249,250,253,254,255,256,257,258,260,262,263,264,265,266,267,269,270,272,273,274,275,276,277,278,281,282,283,284]
MANIFESTS = ("first-200", "second-200")
assert len(TARGETS) == len(set(TARGETS)) == 100
assert not set(TARGETS).intersection(FIRST_TARGETS)

def read(path):
    return json.loads(path.read_text(encoding="utf-8"))

def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")

def process(root):
    root = pathlib.Path(root)
    base = root/"drafts/clinical-audit"
    selected = {}
    manifests = {}
    for name in MANIFESTS:
        path = base/name/"manifest.json"
        data = read(path)
        manifests[path] = data
        for row in data["records"]:
            if int(row["displayNumber"][1:]) in TARGETS:
                assert row["displayNumber"] not in selected, "Duplicate target"
                selected[row["displayNumber"]] = (path, row)
    assert len(selected) == 100, "Batch identity mismatch"
    report = []
    changed_manifests = set()
    for display,(manifest,row) in sorted(selected.items(), key=lambda x:int(x[0][1:])):
        status = {"display":display,"title":row.get("title"),"added":0,"unresolved":[]}
        report.append(status)
        if not row.get("draft") or not row.get("source"):
            status["held"]="missing draft/source";continue
        source = root/row["source"]
        if not source.is_file() or hashlib.sha256(source.read_bytes()).hexdigest()!=row.get("sha256"):
            status["held"]="source drift; refresh before review";continue
        path = manifest.parent/row["draft"]
        doc = read(path)
        assert doc.get("number")==row["catalogueIds"][0], display
        if (doc.get("clinicalSignoff") or {}).get("status")=="approved":
            status["held"]="existing approved content";continue
        links = (doc.get("template") or {}).get("questionLinks") or []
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
                row.setdefault("changes",[]).append({"field":loc,"source":f"same draft answer, template.questionLinks[{i}].answers[{j}].why; verbatim existing author instruction; batch 2","condition":a["pointsTo"],"value":value,"requiresReview":True})
                status["added"]+=1
        _,flags,*_=inspect(doc)
        status["remainingFlags"]=flags
        if status["added"]:
            doc["review"]="AI-assisted review draft; verbatim source-derived adaptive action proposals; clinical review required"
            doc["aiDrafted"]=list(dict.fromkeys((doc.get("aiDrafted") if isinstance(doc.get("aiDrafted"),list) else [])+["template"]))
            row["remainingFlags"]=flags
            row["status"]="draft_with_proposals"
            row["clinicalReview"]="not_verified"
            row["referenceReview"]="not_verified"
            write(path,doc)
            changed_manifests.add(manifest)
    counts_by_manifest = {}
    for path,data in manifests.items():
        counts=collections.Counter()
        for r in data["records"]:
            if not r.get("draft"):counts["held"]+=1;continue
            counts["drafts"]+=1
            counts["changedDrafts"]+=bool(r.get("changes"))
            counts["proposals"]+=len(r.get("changes",[]))
            counts["remainingFlagged"]+=bool(r.get("remainingFlags"))
            counts["matrixRows"]+=r.get("step11Rows",0)
            counts["completeMatrixRows"]+=r.get("completeStep11Rows",0)
        counts_by_manifest[path.parent.name]=dict(counts)
        if path in changed_manifests:
            data["counts"]=dict(counts)
            write(path,data)
    result={"scope":"Second 100 distinct targeted draft reviews; source-derived proposals only; no clinical, medication or reference approval.","targeted":len(report),"held":sum("held" in x for x in report),"changed":sum(x["added"]>0 for x in report),"newProposals":sum(x["added"] for x in report),"structurallyClear":sum(x.get("remainingFlags")==[] for x in report),"unresolvedAnswers":sum(len(x["unresolved"]) for x in report),"manifestCounts":counts_by_manifest,"records":report}
    write(root/"audit-output/next-100-adaptive-review-batch-2.json",result)
    print(json.dumps({k:v for k,v in result.items() if k!="records"},indent=2))
    return result

if __name__=="__main__":
    process(pathlib.Path("."))
