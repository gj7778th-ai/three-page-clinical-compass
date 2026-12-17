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
