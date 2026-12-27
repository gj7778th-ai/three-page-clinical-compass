"""Apply the reviewed plate placements in scripts/plate-regroup.json to public/data/uploaded-clinical-plates.json.

Deterministic and idempotent: only where a plate is shown changes (group, extra groups, title of an untitled
plate, or removal of a non-clinical screenshot from the clinical plates). Picture files and pointers are untouched.
Called at the end of build-uploaded-plate-index.py; run alone after editing the map."""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
MAP = json.loads((ROOT / "scripts/plate-regroup.json").read_text())
P = ROOT / "public/data/uploaded-clinical-plates.json"
plates = json.loads(P.read_text()); out = []; moved = retitled = removed = 0
for r in plates:
    m = MAP.get(r["sha256"])
    if m:
        if m.get("exclude"): removed += 1; continue
        if m.get("group") and r["group"] != m["group"]: r["group"] = m["group"]; moved += 1
        if m.get("also"): r["also"] = m["also"]
        if m.get("title") and r["title"] != m["title"]: r["title"] = m["title"]; r["bannered"] = False; retitled += 1
    out.append(r)
missing = [k for k, m in MAP.items() if not m.get("exclude") and k not in {r["sha256"] for r in out}]
assert not missing, missing
P.write_text(json.dumps(out, ensure_ascii=False))
print(f"{len(out)} plates; moved {moved}, retitled {retitled}, removed from display {removed}")
