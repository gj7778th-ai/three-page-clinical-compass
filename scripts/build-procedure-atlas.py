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
# Owner (3 Dec 2026): no book/author names or reference lists on procedure sheets; long prose becomes dot points.
DROP_HEAD = re.compile(r"^(references?|sources?|further reading|bibliography|references and further reading|acknowledg\w*)$", re.I)
NAMES = re.compile(r"(South African|Family Practice Manual|Skin Surgery Master Handbook|Colourful Revision Notes|Murtagh|Mash\b|Oxford Handbook|source manual|original (?:handbook|wording|text)|uploaded (?:handbook|PDF|material)|handbook chapter|Chapter \d+)", re.I)
CITE = re.compile(r"\s*\((?:[A-Z][A-Za-z-]+(?: et al\.?| and [A-Z][A-Za-z-]+)?,? \d{4}[a-z]?;?\s*)+\)|\s*\[\d+(?:[,–-]\d+)*\]")
def tidy(md: str) -> str:
    out = []
    for block in re.split(r"\n{2,}", md):
        b = CITE.sub("", block).strip()
        if not b: continue
        if NAMES.search(b) and (b.startswith(">") or len(b.split()) < 40):
            continue  # attribution notes and source lines
        if NAMES.search(b):
            b = " ".join(x for x in re.split(r"(?<=[.!?])\s+", b) if not NAMES.search(x))
            if not b: continue
        if not re.match(r"^\s*([-*+>|#!]|\d+[.)])", b) and len(b.split()) > 45:
            sents = [x.strip() for x in re.split(r"(?<=[.!?])\s+(?=[A-Z])", b) if x.strip()]
            b = "\n".join("- " + x for x in sents)
        out.append(b)
    return "\n\n".join(out)
cat = json.load(open(f"{S}/base/catalog.json"))
bodies = {os.path.basename(p)[:-5]: json.load(open(p)) for p in glob.glob(f"{S}/base/procedures/*.json")}
shutil.rmtree(O, ignore_errors=True); os.makedirs(f"{O}/diagrams")
for b in ["b6", "b8", "b9", "b10", "b11"]:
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
    secs = [{"heading": s["heading"], "md": tidy(fix(s["md"]))} for s in body.get("sections", []) if s.get("md", "").strip() and not DROP_HEAD.match(s["heading"].strip())]
    secs = [x for x in secs if x["md"].strip() and not (x["heading"] == "Status" and NAMES.search(x["md"]))]
    words = sum(len(s["md"].split()) for s in secs)
    plates = [{"url": urls[PLATE.get(n, f"skin_plate_{n}.webp")]} for n in c.get("plates", []) if PLATE.get(n, f"skin_plate_{n}.webp") in urls]
    summary = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", c.get("summary") or "").strip()
    summary = "" if NAMES.search(summary) else summary[:220]
    json.dump({"slug": c["slug"], "code": c["code"], "title": c["title"], "section": c["section"], "source": None,
               "difficulty": c.get("difficulty"), "sections": secs, "checklist": body.get("checklist", []), "plates": POSTERS.get(c["slug"], []) + plates},
              open(f"{O}/{c['slug']}.json", "w"), ensure_ascii=False)
    index.append({"slug": c["slug"], "code": c["code"], "num": c["num"], "title": c["title"], "section": c["section"],
                  "summary": summary, "stub": words < 120})
json.dump(index, open(f"{O}/index.json", "w"), ensure_ascii=False)
print(len(index), "sheets;", sum(not i["stub"] for i in index), "full;", len(os.listdir(f"{O}/diagrams")), "diagrams")
