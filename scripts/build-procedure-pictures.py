#!/usr/bin/env python3
"""Attach owner-uploaded procedure diagrams to Part 4 sheets without touching the sheets or the atlas builder.
Reads drafts/procedure-atlas-src/uploaded-pictures.json (which picture goes on which procedure, plus held-back pictures)
and the CDN pointers in src/assets/procedure-atlas, and writes src/data/refs/procedure-pictures.json
({slug: [{url, caption}]}), which the server adds to a sheet's pictures when it is delivered. Deterministic, no AI."""
import json, os
S = "drafts/procedure-atlas-src/uploaded-pictures.json"; O = "src/data/refs/procedure-pictures.json"
reg = json.load(open(S))
index = {e["slug"]: e for e in json.load(open("drafts/hidden-sheets/index.json"))}
held = {h["sha256"] for h in reg["held"]}
out = {}
for slug, keys in sorted(reg["assign"].items()):
    assert slug in index, f"unknown procedure: {slug}"
    assert not index[slug].get("aliasOf"), f"consolidated record, attach to its target instead: {slug}"
    assert os.path.exists(f"drafts/hidden-sheets/{slug}.json"), f"no sheet file: {slug}"
    assert len(keys) == len(set(keys)), f"picture listed twice: {slug}"
    rows = []
    for k in keys:
        pic = reg["pictures"][k]
        assert pic["sha256"] not in held, f"held-back picture assigned: {k}"
        url = json.load(open(f"src/assets/procedure-atlas/{pic['file']}.asset.json"))["url"]
        rows.append({"url": url, "caption": pic["caption"]})
    out[slug] = rows
unused = set(reg["pictures"]) - {k for v in reg["assign"].values() for k in v}
assert not unused, f"pictures with no procedure: {sorted(unused)}"
json.dump(out, open(O, "w"), ensure_ascii=False, indent=1)
print(len(out), "procedures;", len(reg["pictures"]), "pictures;", sum(len(v) for v in out.values()), "placements;", len(reg["held"]), "held back")
