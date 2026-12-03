#!/usr/bin/env python3
"""Deterministically build Part 4 procedure atlas from drafts/procedure-atlas-src
(upstream practical-procedure-atlas repo + batch patches applied in order).
Writes public/procedure-atlas/index.json, <slug>.json and diagrams/*.svg. No AI."""
import json, os, re, shutil, glob
S = "drafts/procedure-atlas-src"; O = "public/procedure-atlas"
urls = json.load(open(f"{S}/asset-urls.json"))
def fix(md: str) -> str:
    md = re.sub(r"/__l5e/assets-v1/([A-Za-z0-9-]+)/[^)\"\s\\]+", lambda m: urls.get(m.group(1)[:8], m.group(0)), md)
    return re.sub(r"\]\((?:\./)?diagrams/", "](/procedure-atlas/diagrams/", md)
cat = json.load(open(f"{S}/base/catalog.json"))
bodies = {os.path.basename(p)[:-5]: json.load(open(p)) for p in glob.glob(f"{S}/base/procedures/*.json")}
shutil.rmtree(O, ignore_errors=True); os.makedirs(f"{O}/diagrams")
for b in ["b6", "b8", "b9"]:
    d = f"{S}/batches/{b}"
    adds = json.load(open(glob.glob(f"{d}/catalog_additions_*.json")[0]))
    known = {c["slug"] for c in cat}
    cat += [a for a in adds if a["slug"] not in known]
    for p in glob.glob(f"{d}/sheets/*.json"): bodies[os.path.basename(p)[:-5]] = json.load(open(p))  # later batch replaces
    for p in glob.glob(f"{d}/diagrams/*.svg"): shutil.copy(p, f"{O}/diagrams/")
PLATE = {"08": "cricothyroidotomy_plate.png"}
POSTERS = {}  # owner poster illustrations (unverified), pointer files in src/assets/procedure-atlas
for f, slug in sorted(json.load(open(f"{S}/posters.json")).items()):
    POSTERS.setdefault(slug, []).append({"url": json.load(open(f"src/assets/procedure-atlas/{f}.asset.json"))["url"], "unverified": True})
index = []
for c in cat:
    body = bodies.get(c["slug"])
    if not body: continue
    secs = [{"heading": s["heading"], "md": fix(s["md"])} for s in body.get("sections", []) if s.get("md", "").strip()]
    words = sum(len(s["md"].split()) for s in secs)
    plates = [{"url": urls[PLATE.get(n, f"skin_plate_{n}.webp")]} for n in c.get("plates", []) if PLATE.get(n, f"skin_plate_{n}.webp") in urls]
    summary = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", c.get("summary") or "").strip()[:220]
    json.dump({"slug": c["slug"], "code": c["code"], "title": c["title"], "section": c["section"], "source": c.get("source"),
               "difficulty": c.get("difficulty"), "sections": secs, "checklist": body.get("checklist", []), "plates": POSTERS.get(c["slug"], []) + plates},
              open(f"{O}/{c['slug']}.json", "w"), ensure_ascii=False)
    index.append({"slug": c["slug"], "code": c["code"], "num": c["num"], "title": c["title"], "section": c["section"],
                  "summary": summary, "stub": words < 120})
json.dump(index, open(f"{O}/index.json", "w"), ensure_ascii=False)
print(len(index), "sheets;", sum(not i["stub"] for i in index), "full;", len(os.listdir(f"{O}/diagrams")), "diagrams")
