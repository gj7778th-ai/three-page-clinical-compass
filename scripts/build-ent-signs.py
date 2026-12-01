#!/usr/bin/env python3
"""Deterministic: turn the uploaded ENT/oral atlas reconstruction (entries 0122-0171) into public/signs/ent-oral.json.
Copies the source words; drops picture-site captions; images left null until the archive arrives."""
import json, re, sys
src = sys.argv[1] if len(sys.argv) > 1 else "/mnt/user-uploads/projects/f532aeb2-2279-410b-b067-df582344f277/go_Grand_Illustrated_Medical_Atlas_pasted.md"
L = [l.strip() for l in open(src, encoding="utf-8")]
sec_re, ent_re = re.compile(r"^([1-8])\. (.+)$"), re.compile(r"^(01[2-7]\d)\. (.+)$")
sections, cur, entry = [], None, None
i = 0
while i < len(L):
    l = L[i]
    if m := sec_re.match(l):
        cur = {"n": int(m[1]), "title": m[2], "entries": []}; sections.append(cur); entry = None
        if m[1] == "8": break
    elif m := ent_re.match(l):
        entry = {"num": m[1], "title": m[2], "findings": [], "alerts": [], "image": None}; cur["entries"].append(entry)
    elif cur and cur["n"] == 7 and l and i + 2 < len(L) and L[i + 1] == "" and L[i + 2] and not L[i + 2].startswith(("Image", "File")) and len(l) < 40 and " | " not in l and L[i+2].endswith("."):
        entry = {"num": None, "title": l, "findings": [], "alerts": [], "image": None}; cur["entries"].append(entry)
    elif entry and l and l.endswith(".") and " | " not in l:
        (entry["alerts"] if re.match(r"^(Emergency|Red flag|Urgent)|requires (immediate|urgent|investigation)", l) else entry["findings"]).append(l)
    i += 1
# comparison table (section 8): Finding / Principal differential diagnoses pairs
j = L.index("8. Important diagnostic comparisons") + 1
cells = []
for l in L[j:]:
    if l == "Scientific references": break
    if l: cells.append(l)
rows = [cells[k:k + 2] for k in range(2, len(cells) - 1, 2)]
k = L.index("Scientific references") + 1; refs = []
cells = [l for l in L[k:] if l][2:]
for a in range(0, len(cells) - 1, 2):
    if cells[a].startswith("Reconstruction progress"): break
    refs.append(cells[a:a + 2])
out = {"title": "Oral cavity, lips, tongue, teeth, gums, pharynx, salivary glands and neck", "range": "0122–0171",
       "sections": [s for s in sections if s["n"] < 8], "comparison": {"head": ["Finding", "Principal differential diagnoses"], "rows": rows}, "references": refs,
       "note": "Reconstructed entries; pictures pending verification and licensing."}
json.dump(out, open("public/signs/ent-oral.json", "w"), ensure_ascii=False, indent=1)
n = sum(1 for s in out["sections"] for e in s["entries"] if e["num"])
print(n, "numbered entries;", sum(len(s["entries"]) for s in out["sections"]) - n, "plates;", len(rows), "comparison rows;", len(refs), "refs")
