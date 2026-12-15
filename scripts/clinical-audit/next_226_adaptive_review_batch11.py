"""Final 226-sheet adaptive review batch, draft-only, no medical sign-off."""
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
from next_200_adaptive_review_batch9 import TARGETS as NINTH_TARGETS
from next_200_adaptive_review_batch10 import TARGETS as TENTH_TARGETS

TARGETS = [2124,2125,2126,2127,2128,2129,2130,2131,2132,2133,2134,2135,2136,2137,2139,2140,2142,2143,2144,2145,2146,2147,2148,2150,2152,2153,2154,2155,2156,2158,2159,2160,2161,2162,2163,2164,2166,2167,2168,2169,2170,2171,2172,2173,2174,2175,2176,2179,2180,2181,2182,2183,2184,2185,2186,2187,2188,2189,2190,2191,2192,2193,2194,2195,2196,2197,2198,2200,2201,2202,2203,2205,2206,2207,2208,2209,2210,2212,2213,2214,2215,2216,2217,2218,2219,2221,2222,2224,2225,2226,2227,2228,2229,2231,2232,2233,2234,2236,2237,2238,2239,2240,2241,2243,2244,2245,2246,2247,2248,2249,2250,2251,2252,2253,2254,2255,2256,2257,2258,2259,2260,2262,2263,2264,2265,2266,2267,2268,2270,2273,2274,2275,2276,2277,2279,2280,2281,2282,2283,2284,2287,2289,2290,2291,2292,2293,2294,2295,2296,2297,2298,2299,2300,2301,2302,2303,2304,2305,2306,2307,2308,2309,2310,2311,2312,2313,2314,2316,2317,2318,2319,2320,2321,2322,2324,2326,2327,2328,2329,2332,2333,2334,2335,2337,2338,2339,2340,2341,2344,2345,2346,2348,2349,2350,2351,2352,2353,2354,2355,2356,2358,2359,2360,2362,2363,2364,2365,2366,2367,2368,2371,2372,2373,2374,2375,2376,2377,2378,2380,2381,2382,2383,2385,2386,2387,2388]
MANIFESTS = ("eleventh-200", "final-188")
assert len(TARGETS) == len(set(TARGETS)) == 226
assert not set(TARGETS).intersection(FIRST_TARGETS, )
assert not set(TARGETS).intersection(SECOND_TARGETS)
assert not set(TARGETS).intersection(THIRD_TARGETS)
assert not set(TARGETS).intersection(FOURTH_TARGETS)
assert not set(TARGETS).intersection(FIFTH_TARGETS)
assert not set(TARGETS).intersection(SIXTH_TARGETS)
assert not set(TARGETS).intersection(SEVENTH_TARGETS)
assert not set(TARGETS).intersection(EIGHTH_TARGETS)
assert not set(TARGETS).intersection(NINTH_TARGETS)
assert not set(TARGETS).intersection(TENTH_TARGETS)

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
    assert len(selected) == 226, "Batch identity mismatch"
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
                row.setdefault("changes",[]).append({"field":loc,"source":f"same draft answer, template.questionLinks[{i}].answers[{j}].why; verbatim existing author instruction; batch 11","condition":a["pointsTo"],"value":value,"requiresReview":True})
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
    result={"scope":"Final 226 distinct targeted draft reviews; source-derived proposals only; no clinical, medication or reference approval.","targeted":len(report),"held":sum("held" in x for x in report),"changed":sum(x["added"]>0 for x in report),"newProposals":sum(x["added"] for x in report),"structurallyClear":sum(x.get("remainingFlags")==[] for x in report),"unresolvedAnswers":sum(len(x["unresolved"]) for x in report),"manifestCounts":counts_by_manifest,"records":report}
    write(root/"audit-output/next-226-adaptive-review-batch-11.json",result)
    print(json.dumps({k:v for k,v in result.items() if k!="records"},indent=2))
    return result

if __name__=="__main__":
    process(pathlib.Path("."))
