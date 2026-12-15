"""Seventh 200-sheet adaptive review batch, draft-only, no medical sign-off."""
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

TARGETS = [1147,1148,1149,1150,1152,1153,1154,1155,1156,1158,1159,1160,1161,1162,1163,1164,1166,1168,1171,1172,1173,1174,1175,1176,1177,1178,1179,1180,1181,1182,1183,1184,1186,1187,1188,1189,1190,1192,1193,1195,1197,1198,1199,1200,1201,1202,1203,1204,1205,1206,1209,1211,1212,1213,1217,1218,1219,1220,1221,1224,1225,1226,1228,1229,1230,1231,1232,1235,1236,1237,1238,1239,1240,1241,1242,1243,1245,1247,1248,1249,1250,1252,1253,1254,1256,1258,1261,1263,1264,1265,1266,1267,1269,1270,1271,1272,1273,1274,1276,1277,1279,1280,1282,1283,1285,1286,1288,1289,1290,1291,1292,1295,1296,1298,1299,1300,1301,1302,1303,1304,1305,1307,1308,1309,1310,1311,1312,1313,1314,1315,1317,1318,1319,1320,1321,1322,1323,1324,1325,1326,1327,1328,1330,1331,1332,1333,1334,1336,1338,1339,1341,1342,1343,1344,1345,1346,1351,1352,1353,1354,1356,1357,1358,1360,1361,1363,1364,1366,1367,1368,1370,1371,1372,1373,1374,1375,1376,1377,1378,1379,1380,1381,1382,1385,1386,1388,1389,1390,1391,1392,1393,1394,1395,1396,1397,1398,1399,1400,1402,1403]
MANIFESTS = ("sixth-200", "seventh-200", "eighth-200")
assert len(TARGETS) == len(set(TARGETS)) == 200
assert not set(TARGETS).intersection(FIRST_TARGETS, )
assert not set(TARGETS).intersection(SECOND_TARGETS)
assert not set(TARGETS).intersection(THIRD_TARGETS)
assert not set(TARGETS).intersection(FOURTH_TARGETS)
assert not set(TARGETS).intersection(FIFTH_TARGETS)
assert not set(TARGETS).intersection(SIXTH_TARGETS)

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
                row.setdefault("changes",[]).append({"field":loc,"source":f"same draft answer, template.questionLinks[{i}].answers[{j}].why; verbatim existing author instruction; batch 7","condition":a["pointsTo"],"value":value,"requiresReview":True})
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
    result={"scope":"Seventh 200 distinct targeted draft reviews; source-derived proposals only; no clinical, medication or reference approval.","targeted":len(report),"held":sum("held" in x for x in report),"changed":sum(x["added"]>0 for x in report),"newProposals":sum(x["added"] for x in report),"structurallyClear":sum(x.get("remainingFlags")==[] for x in report),"unresolvedAnswers":sum(len(x["unresolved"]) for x in report),"manifestCounts":counts_by_manifest,"records":report}
    write(root/"audit-output/next-200-adaptive-review-batch-7.json",result)
    print(json.dumps({k:v for k,v in result.items() if k!="records"},indent=2))
    return result

if __name__=="__main__":
    process(pathlib.Path("."))
