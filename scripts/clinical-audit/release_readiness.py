"""Create a clinical release queue without treating structural success as approval."""
import hashlib,json,pathlib,re,collections,sys
root=pathlib.Path(".")
load=lambda p:json.loads(p.read_text(encoding="utf-8"))
urgent=re.compile(r"suicid|self.harm|sepsis|anaphyla|shock|stroke|chest pain|strangul|assault|pregnan|neonat|infant|overdos|poison|bleed|fracture|vision loss|button battery",re.I)
queue=[]
for manifest in sorted((root/"drafts/clinical-audit").glob("*/manifest.json")):
    for row in load(manifest)["records"]:
        flags=list(row.get("remainingFlags") or [])
        if not row.get("draft"):
            queue.append({"display":row["displayNumber"],"priority":0,"blockers":["missing draft"]});continue
        path=manifest.parent/row["draft"]
        draft=load(path)
        signoff=draft.get("clinicalSignoff") or {}
        content_hash=hashlib.sha256((root/row["source"]).read_bytes()).hexdigest()
        signed=(signoff.get("sourceSha256")==content_hash and signoff.get("status")=="approved" and all(isinstance(signoff.get(k),str) and signoff[k].strip() for k in ("reviewer","date","referenceVerification","medicationVerification")))
        blockers=list(flags)
        if not signed: blockers.append("clinical_reference_medication_signoff_required")
        if row.get("changes"):blockers.append("proposed_changes_need_disposition")
        if content_hash!=row.get("sha256"):blockers.append("source_changed_since_staging")
        if blockers:
            queue.append({"display":row["displayNumber"],"id":row["catalogueIds"][0],"title":row.get("title",""),"priority":0 if urgent.search(row.get("title","")) else 1 if flags else 2,"blockers":blockers,"source":row["source"],"draft":str(path),"sourceSha256":content_hash})
queue.sort(key=lambda r:(r["priority"],int(r["display"][1:])))
report={"releaseReady":not queue,"blocked":len(queue),"blockers":dict(collections.Counter(b for r in queue for b in r["blockers"])),"queue":queue,"note":"Review status is not inferred from completed structural tests. This report does not publish or promote files."}
out=root/"audit-output/release-readiness.json";out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({k:v for k,v in report.items() if k!="queue"},indent=2))
if "--require-ready" in sys.argv and queue:sys.exit(1)
