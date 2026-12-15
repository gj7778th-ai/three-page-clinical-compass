"""Fifth 200-sheet adaptive review batch, draft-only, no medical sign-off."""
import collections
import hashlib
import json
import pathlib
from step2_step11 import inspect, filled
from next_100_adaptive_review import candidate, TARGETS as FIRST_TARGETS
from next_100_adaptive_review_batch2 import TARGETS as SECOND_TARGETS
from next_100_adaptive_review_batch3 import TARGETS as THIRD_TARGETS
from next_200_adaptive_review_batch4 import TARGETS as FOURTH_TARGETS

TARGETS = [679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,696,697,698,699,700,701,702,703,704,709,710,711,712,714,715,716,718,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735,737,738,739,740,741,742,743,744,745,746,747,749,751,752,753,754,755,756,757,758,759,760,761,762,763,764,765,766,767,769,770,771,772,773,774,775,776,777,779,780,781,782,783,786,787,788,789,791,792,794,795,796,797,798,799,801,802,803,804,805,806,807,808,809,810,811,812,813,814,815,816,817,818,819,822,823,824,825,826,827,828,829,830,831,832,833,834,835,836,837,838,839,840,841,842,843,844,845,846,847,852,853,854,855,856,857,858,859,860,861,862,863,864,865,866,867,868,869,870,871,872,873,874,875,876,877,878,879,880,881,882,883,884,885,886,887,888,889,890,891,892,893,894,895,896,897,898,901,902,903]
MANIFESTS = ("fourth-200", "fifth-200")
assert len(TARGETS) == len(set(TARGETS)) == 200
assert not set(TARGETS).intersection(FIRST_TARGETS, )
assert not set(TARGETS).intersection(SECOND_TARGETS)
assert not set(TARGETS).intersection(THIRD_TARGETS)
assert not set(TARGETS).intersection(FOURTH_TARGETS)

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
    assert len(selected) == 200, "Batch identity mismatch"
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
                row.setdefault("changes",[]).append({"field":loc,"source":f"same draft answer, template.questionLinks[{i}].answers[{j}].why; verbatim existing author instruction; batch 5","condition":a["pointsTo"],"value":value,"requiresReview":True})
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
    result={"scope":"Fifth 200 distinct targeted draft reviews; source-derived proposals only; no clinical, medication or reference approval.","targeted":len(report),"held":sum("held" in x for x in report),"changed":sum(x["added"]>0 for x in report),"newProposals":sum(x["added"] for x in report),"structurallyClear":sum(x.get("remainingFlags")==[] for x in report),"unresolvedAnswers":sum(len(x["unresolved"]) for x in report),"manifestCounts":counts_by_manifest,"records":report}
    write(root/"audit-output/next-200-adaptive-review-batch-5.json",result)
    print(json.dumps({k:v for k,v in result.items() if k!="records"},indent=2))
    return result

if __name__=="__main__":
    process(pathlib.Path("."))
