"""Consolidate all committed review drafts. Verify exact catalogue coverage and provenance."""
import json, pathlib, hashlib, collections, sys
root=pathlib.Path(".")
def load(p): return json.loads(p.read_text(encoding="utf-8"))
mapping=load(root/"src/data/presentation-numbers.json")
reverse={v:int(k) for k,v in mapping.items()}
assert len(reverse)==len(mapping), "Duplicate display mapping"
draftroot=root/"drafts/clinical-audit"
records={}; counts=collections.Counter(); flags=collections.Counter(); source_drift=[]; held=[]
for manifest in sorted(draftroot.glob("*/manifest.json")):
    for row in load(manifest)["records"]:
        n=int(row["displayNumber"][1:]); assert n not in records, f"Duplicate display P{n}"
        assert row["catalogueIds"]==[reverse[n]], f"Catalogue mismatch P{n}"
        records[n]=row
        if not row.get("draft"):
            held.append({"display":n,"status":row.get("status")});continue
        draft=load(manifest.parent/row["draft"])
        assert draft.get("number")==reverse[n], f"Draft identity mismatch P{n}"
        src=root/row["source"]
        assert src.is_file(), f"Missing source P{n}"
        if hashlib.sha256(src.read_bytes()).hexdigest()!=row["sha256"]:
            source_drift.append(n)
        counts["drafts"]+=1
        counts["changedDrafts"]+=bool(row.get("changes"))
        counts["proposals"]+=len(row.get("changes",[]))
        counts["matrixRows"]+=row.get("step11Rows",0)
        counts["completeMatrixRows"]+=row.get("completeStep11Rows",0)
        counts["remainingFlagged"]+=bool(row.get("remainingFlags"))
        flags.update(row.get("remainingFlags",[]))
missing=sorted(set(reverse)-set(records))
result={"scope":"Structural staging only. All medical recommendations and references remain subject to clinical review. No automatic promotion or deployment.","mapped":len(mapping),"records":len(records),"counts":dict(counts),"held":held,"missingDisplays":missing,"sourceChangedSinceStaging":source_drift,"flagCounts":dict(flags)}
out=root/"audit-output/catalogue-completion.json";out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(result,indent=2)+"\n")
print(json.dumps(result,indent=2))
if held or missing or counts["drafts"]!=len(mapping):sys.exit(1)
