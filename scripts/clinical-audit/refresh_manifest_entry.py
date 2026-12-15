"""Replace exactly one staged draft and manifest entry, preserving other drafts."""
import json, pathlib, shutil, sys
from collections import Counter
target, update = map(pathlib.Path, sys.argv[1:3])
def load(p): return json.loads(p.read_text(encoding="utf-8"))
old, new = load(target/"manifest.json"), load(update/"manifest.json")
assert len(new["records"])==1 and new["counts"].get("drafts")==1
rec=new["records"][0]
matches=[i for i,r in enumerate(old["records"]) if r["displayNumber"]==rec["displayNumber"]]
assert len(matches)==1 and old["records"][matches[0]]["catalogueIds"]==rec["catalogueIds"]
previous=old["records"][matches[0]]
if previous.get("draft"):
    assert previous["draft"]==rec["draft"]
else:
    assert previous["status"]=="held_source_shape" and previous.get("error")=="number mismatch"
    assert not (target/rec["draft"]).exists()
(target/rec["draft"]).parent.mkdir(parents=True,exist_ok=True)
shutil.copyfile(update/rec["draft"],target/rec["draft"])
old["records"][matches[0]]=rec
c=Counter()
for r in old["records"]:
    if not r.get("draft"): c["held"]+=1; continue
    c["drafts"]+=1
    c["changedDrafts"]+=bool(r.get("changes"))
    c["proposals"]+=len(r.get("changes",[]))
    c["remainingFlagged"]+=bool(r.get("remainingFlags"))
    c["matrixRows"]+=r.get("step11Rows",0)
    c["completeMatrixRows"]+=r.get("completeStep11Rows",0)
old["counts"]=dict(c)
(target/"manifest.json").write_text(json.dumps(old,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print(json.dumps({"refreshed":rec["displayNumber"],"counts":old["counts"],"remainingFlags":rec["remainingFlags"]}))
