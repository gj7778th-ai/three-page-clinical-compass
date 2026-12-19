#!/usr/bin/env python3
"""Deterministically build Part 4 procedure atlas from drafts/procedure-atlas-src
(upstream practical-procedure-atlas repo + batch patches applied in order).
Writes drafts/hidden-sheets/index.json, <slug>.json and diagrams/*.svg. No AI."""
import json, os, re, shutil, glob
S = "drafts/procedure-atlas-src"; O = "drafts/hidden-sheets"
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

# Owner (3 Dec 2026): long sections need sub-headings; group dot points by topic, keep their order.
TOPICS = [("Indications", r"\bindicat|\bwhen to\b|\bsuitable\b"), ("Contraindications and cautions", r"contraindicat|\bavoid\b|\bcaution|\bdo not\b"),
  ("Equipment", r"equipment|\byou will need|\bsyringe|\bneedle|\bforceps|\bscalpel|\bgloves|\btray\b|\bkit\b"),
  ("Preparation and consent", r"consent|explain|prepar|position|clean|antisep|drape|anaesthe"),
  ("Aftercare and follow-up", r"aftercare|follow[- ]up|review|discharge|advise the|dressing|return if|sutures? out"),
  ("Complications", r"complicat|infection|bleed|haemat|risk of|adverse|fail")]
def topic(line):
    for name, rx in TOPICS:
        if re.search(rx, line, re.I): return name
    return None
PAGEJUNK = re.compile(r"\s*\d+\s+SEC\s?T\s?ION\s+\d+(?:\s+[A-Z]{1,}(?=\s|$))+")
def structure(md: str, heading: str = "") -> str:
    md = PAGEJUNK.sub("", md)
    if re.search(r"procedure|technique|method|steps|how to", heading, re.I) and len(md) >= 1500 and not re.search(r"^#{2,4} ", md, re.M):
        out, n = [], 0
        for ln in md.split("\n"):
            if re.match(r"^\s*([-*]|\d+[.)])\s", ln):
                if n % 6 == 0: out.append(f"\n### Steps {n+1}–{n+6}\n")
                n += 1; ln = re.sub(r"^\s*([-*]|\d+[.)])\s", f"{n}. ", ln)
            out.append(ln)
        return re.sub(r"\n{3,}", "\n\n", "\n".join(out)).strip()
    if len(md) < 1500 or re.search(r"^#{2,4} ", md, re.M): return md
    lines = md.split("\n"); out = []; cur = None; steps = False; since = 0
    for ln in lines:
        t = ln.strip()
        m = re.match(r"^[-*]\s+(.{3,60}):\s*$", t) or re.match(r"^([A-Z][^.!?|]{2,55}):?$", t) if t and not t.startswith(("|", "!", ">")) else None
        if m and len(m.group(1).split()) <= 8:
            out.append(f"\n### {m.group(1).strip()}\n"); cur = m.group(1); continue
        if re.match(r"^\d+[.)]\s", t):
            if not steps: out.append("\n### Steps\n"); steps = True; cur = "Steps"
            out.append(ln); continue
        steps = False
        if t.startswith(("- ", "* ")):
            k = topic(t)
            since = since + 1 if cur else 0
            if k and k != cur and (cur is None or since >= 3): since = 0; out.append(f"\n### {k}\n"); cur = k
            elif not k and cur is None: out.append("\n### Key points\n"); cur = "Key points"
        out.append(ln)
    return re.sub(r"\n{3,}", "\n\n", "\n".join(out)).strip()
def clean_head(h: str) -> str:
    return re.sub(r"^(FPM text|Earlier handbook text|Handbook text|Source text)\s*[—-]\s*", "", h).strip() or h
cat = json.load(open(f"{S}/base/catalog.json"))
bodies = {os.path.basename(p)[:-5]: json.load(open(p)) for p in glob.glob(f"{S}/base/procedures/*.json")}
# Remove only atlas output; drafts/hidden-sheets/procedures holds the earlier PR sheets and must survive.
for _f in glob.glob(f"{O}/*.json"): os.remove(_f)
shutil.rmtree(f"{O}/diagrams", ignore_errors=True); os.makedirs(f"{O}/diagrams")
for b in ["b6", "b8", "b9", "b10", "b11", "b12", "b13", "b14", "b15", "b16", "b17"]:
    d = f"{S}/batches/{b}"
    adds = json.load(open(glob.glob(f"{d}/catalog_additions_*.json")[0]))
    known = {c["slug"] for c in cat}
    cat += [a for a in adds if a["slug"] not in known]
    for p in glob.glob(f"{d}/sheets/*.json"): bodies[os.path.basename(p)[:-5]] = json.load(open(p))  # later batch replaces
    for p in glob.glob(f"{d}/diagrams/*.svg"): shutil.copy(p, f"{O}/diagrams/")
PLATE = {"08": "cricothyroidotomy_plate.png"}
CAPS = json.load(open(f"{S}/captions.json")) if os.path.exists(f"{S}/captions.json") else {}
POSTERS = {}  # owner poster illustrations (unverified), pointer files in src/assets/procedure-atlas
for f, slug in sorted(json.load(open(f"{S}/posters.json")).items()):
    POSTERS.setdefault(slug, []).append({"url": json.load(open(f"src/assets/procedure-atlas/{f}.asset.json"))["url"], "unverified": True, **({"caption": CAPS[f]} if f in CAPS else {})})
EXTRA_SAFETY = json.load(open(f"{S}/pitfalls-tips.json")) if os.path.exists(f"{S}/pitfalls-tips.json") else {}
SUMMARY_PATCH = {}
for path in sorted(glob.glob(f"{S}/batches/*/batch*-index-patch.json")):
    for patch in json.load(open(path)): SUMMARY_PATCH[patch["slug"]] = patch["summary"]
index = []
for c in cat:
    body = bodies.get(c["slug"])
    if not body: continue
    secs = [{"heading": clean_head(s["heading"]), "md": structure(tidy(fix(s["md"])), s["heading"])} for s in body.get("sections", []) if s.get("md", "").strip() and not DROP_HEAD.match(s["heading"].strip())]
    secs = [x for x in secs if x["md"].strip() and not (x["heading"] == "Status" and NAMES.search(x["md"]))]
    words = sum(len(s["md"].split()) for s in secs)
    # Measure original clinical coverage before adding supplemental safety notes.
    additions = [s for s in EXTRA_SAFETY.get(c["slug"], []) if not any(x["heading"].casefold() == s["heading"].casefold() for x in secs)]
    pos = next((i for i, s in enumerate(secs) if re.search(r"guidance|verification links", s["heading"], re.I)), len(secs))
    secs[pos:pos] = additions
    plates = [{"url": urls[PLATE.get(n, f"skin_plate_{n}.webp")]} for n in c.get("plates", []) if PLATE.get(n, f"skin_plate_{n}.webp") in urls]
    summary = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", SUMMARY_PATCH.get(c["slug"], c.get("summary") or "")).strip()
    summary = "" if NAMES.search(summary) else summary[:220]
    json.dump({"slug": c["slug"], "code": c["code"], "title": c["title"], "section": c["section"], "source": None,
               "difficulty": c.get("difficulty"), "sections": secs, "checklist": body.get("checklist", []), "plates": body.get("illustrations", []) + POSTERS.get(c["slug"], []) + plates},
              open(f"{O}/{c['slug']}.json", "w"), ensure_ascii=False)
    index.append({"slug": c["slug"], "code": c["code"], "num": c["num"], "title": c["title"], "section": c["section"],
                  "summary": summary, "stub": words < 120})
# Keep legacy duplicate URLs but exclude aliases from the main clinical catalogue.
aliases_path = f"{S}/aliases.json"
if os.path.exists(aliases_path):
    aliases = json.load(open(aliases_path))
    entries = {e["slug"]: e for e in index}
    for slug, target_slug in aliases.items():
        e, target = entries[slug], entries[target_slug]
        assert slug != target_slug and not target["stub"] and target_slug not in aliases
        e.update({"stub": False, "aliasOf": target_slug, "summary": f'Consolidated into {target["code"]}: {target["title"]}.'})
        alias_body = {"slug": slug, "code": e["code"], "title": e["title"], "section": e["section"], "aliasOf": target_slug, "sections": [{"heading":"Consolidated procedure","md":f'This duplicate record has been consolidated into [{target["title"]}](/procedures/{target_slug}). The original identifier remains available.'}], "checklist":[], "plates":[]}
        json.dump(alias_body, open(f"{O}/{slug}.json", "w"), ensure_ascii=False)
# Reviewed revisions win: drafts/procedure-atlas-src/revisions/sheets/<slug>.json is copied unchanged over the generated
# sheet, and revisions/index.json rows (keyed by slug) replace the matching index row. Slugs must already exist.
REV = f"{S}/revisions"
REV_INDEX = json.load(open(f"{REV}/index.json")) if os.path.exists(f"{REV}/index.json") else {}
_known = {e["slug"] for e in index}
for p in sorted(glob.glob(f"{REV}/sheets/*.json")):
    slug = os.path.basename(p)[:-5]
    assert slug in _known and json.load(open(p))["slug"] == slug, f"revision for unknown record: {slug}"
    shutil.copy(p, f"{O}/{slug}.json")
assert set(REV_INDEX) <= _known, sorted(set(REV_INDEX) - _known)
index = [REV_INDEX.get(e["slug"], e) for e in index]
json.dump(index, open(f"{O}/index.json", "w"), ensure_ascii=False)
print(len(index), "sheets;", sum(not i["stub"] and not i.get("aliasOf") for i in index), "full;", sum(bool(i.get("aliasOf")) for i in index), "aliases;", len(os.listdir(f"{O}/diagrams")), "diagrams")

# Preserve original numbered drafts as a private review library.
import runpy
runpy.run_path("scripts/build-procedure-recovery.py", run_name="__main__")
