"""Ninth 200-sheet adaptive review batch, draft-only, no medical sign-off."""
import collections
import hashlib
import json
import pathlib
from step2_step11 import inspect, filled
from next_100_adaptive_review import candidate, TARGETS as FIRST_TARGETS
from next_100_adaptive_review_batch2 import TARGETS as SECOND_TARGETS
from next_100_adaptive_review_batch3 import TARGETS as THIRD_TARGETS
from next_200_adaptive_review_batch4 import TARGETS as FOURTH_TARGETS
from next_200_adaptive_review_batch5 import TARGETS as FIFTH_TARGETS
from next_200_adaptive_review_batch6 import TARGETS as SIXTH_TARGETS
from next_200_adaptive_review_batch7 import TARGETS as SEVENTH_TARGETS
from next_200_adaptive_review_batch8 import TARGETS as EIGHTH_TARGETS

TARGETS = [1649,1650,1651,1652,1653,1654,1655,1656,1657,1658,1659,1660,1661,1662,1663,1664,1665,1666,1667,1668,1669,1670,1671,1672,1673,1674,1675,1676,1677,1678,1679,1681,1682,1683,1684,1685,1687,1688,1689,1690,1691,1692,1693,1694,1695,1696,1697,1698,1699,1700,1701,1702,1703,1704,1705,1706,1707,1708,1709,1710,1711,1712,1713,1714,1715,1716,1717,1718,1719,1720,1721,1722,1723,1724,1725,1726,1727,1728,1729,1730,1731,1732,1733,1734,1735,1736,1737,1738,1739,1740,1741,1742,1744,1746,1748,1750,1751,1752,1753,1754,1755,1756,1757,1759,1760,1764,1765,1766,1768,1769,1770,1771,1772,1773,1774,1775,1776,1777,1778,1779,1780,1782,1783,1784,1785,1789,1790,1791,1792,1794,1795,1796,1798,1799,1800,1801,1802,1803,1804,1805,1806,1807,1808,1810,1813,1814,1819,1820,1821,1822,1823,1825,1827,1828,1830,1831,1832,1833,1835,1838,1839,1840,1841,1842,1844,1845,1848,1849,1851,1853,1854,1855,1856,1858,1859,1860,1861,1862,1863,1864,1865,1866,1867,1868,1869,1870,1871,1872,1873,1874,1875,1876,1877,1878,1879,1880,1882,1883,1884,1885]
MANIFESTS = ("ninth-200", "tenth-200")
assert len(TARGETS) == len(set(TARGETS)) == 200
assert not set(TARGETS).intersection(FIRST_TARGETS, )
assert not set(TARGETS).intersection(SECOND_TARGETS)
assert not set(TARGETS).intersection(THIRD_TARGETS)
assert not set(TARGETS).intersection(FOURTH_TARGETS)
assert not set(TARGETS).intersection(FIFTH_TARGETS)
assert not set(TARGETS).intersection(SIXTH_TARGETS)
assert not set(TARGETS).intersection(SEVENTH_TARGETS)
assert not set(TARGETS).intersection(EIGHTH_TARGETS)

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
                row.setdefault("changes",[]).append({"field":loc,"source":f"same draft answer, template.questionLinks[{i}].answers[{j}].why; verbatim existing author instruction; batch 9","condition":a["pointsTo"],"value":value,"requiresReview":True})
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
    result={"scope":"Ninth 200 distinct targeted draft reviews; source-derived proposals only; no clinical, medication or reference approval.","targeted":len(report),"held":sum("held" in x for x in report),"changed":sum(x["added"]>0 for x in report),"newProposals":sum(x["added"] for x in report),"structurallyClear":sum(x.get("remainingFlags")==[] for x in report),"unresolvedAnswers":sum(len(x["unresolved"]) for x in report),"manifestCounts":counts_by_manifest,"records":report}
    write(root/"audit-output/next-200-adaptive-review-batch-9.json",result)
    print(json.dumps({k:v for k,v in result.items() if k!="records"},indent=2))
    return result

if __name__=="__main__":
    process(pathlib.Path("."))
