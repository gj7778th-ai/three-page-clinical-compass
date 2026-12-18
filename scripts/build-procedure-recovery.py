#!/usr/bin/env python3
"""Recover original compendium drafts without promoting them to verified clinical sheets."""
import json,re
from pathlib import Path
ROOT=Path("drafts")
O=ROOT/"hidden-sheets"
def write(p,v): p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+"\n")
inventory=[]
pattern=re.compile(r"^#{2,6}\s+(?:\*\*)?Procedure\s+(\d+)\s*[:.–—-]\s*(.+)$",re.M|re.I)
for p in sorted((ROOT/"chat-extracts/raw/2026-12-05-procedure-compendium").glob("*.md")):
    text=p.read_text(); hits=list(pattern.finditer(text)); assert hits
    chunk=f"compendium-{int(hits[0][1]):03}"; entries={}
    for i,m in enumerate(hits):
        n=int(m[1]); title=m[2].replace("**","").strip()
        body=text[m.end():hits[i+1].start() if i+1<len(hits) else len(text)].strip(); assert len(body)>=50
        inventory.append({"n":n,"title":title,"chunk":chunk})
        entries[str(n)]={"n":n,"title":title,"body_md":body,"source":str(p),"review":"Recovered historical AI draft; not clinically verified."}
    write(O/f"{chunk}.json",entries)
inventory.sort(key=lambda x:x["n"])
assert [e["n"] for e in inventory]==list(range(1,701))
write(O/"compendium-index-a.json",inventory[:240])
write(O/"compendium-index-b.json",inventory[240:])
print(len(inventory),"recovered compendium entries")

# Retain the separate Aussie Procedure Atlas chapters as review drafts, linked to canonical sheets.
source_dir=ROOT/"procedure-atlas-src/aussie-source"
plan_path=ROOT/"procedure-atlas-src/aussie-merge-plan.json"
if source_dir.exists():
    chapters=[c for p in sorted(source_dir.glob("chapters-*.json")) for c in json.loads(p.read_text())]
    assert [c["number"] for c in chapters]==list(range(1,62))
    plan={x["sourceChapter"]:x for x in json.loads(plan_path.read_text())["chapters"]}
    current={x["slug"] for x in json.loads((O/"index.json").read_text()) if not x["stub"]}
    source_index=[]
    for c in chapters:
        n=c["number"]; p=plan[n]; key=f"aussie-source-{n:03d}"
        canonical=p["existingSlug"] if p["existingSlug"] in current else None
        source_index.append({"n":n,"title":c["title"],"volume":c["volume"],"specialty":c["specialty"],"canonical":canonical,"group":p["relatedSourceChapter"] or n,"status":"draft_pending_review","key":key})
        write(O/f"{key}.json",{**c,"review":"Original Aussie Procedure Atlas source draft; clinical and illustration review pending. Do not use as a patient-care protocol."})
    write(O/"aussie-source-index.json",source_index)
    print(len(source_index),"Aussie source review chapters")
