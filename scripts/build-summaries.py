#!/usr/bin/env python3
"""Short summaries for the physical examination chapters (owner 31 Dec 2026).

Reads the owner's three-page edition (volume Q0) page by page, keeps the words of each numbered section and
lays them out again as small JSON files under public/summaries/exam/<slug>.json, fetched by the sheet over HTTP.
The uploaded pages themselves are never copied in. Deterministic; no AI. Usage:
  python3 scripts/build-summaries.py <folder holding the Q0 PDF and GP_Atlas_Master_Presentation_Register.csv> [--write]
"""
import csv, json, re, sys, html
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "summaries" / "exam"
AUDIT = ROOT / "docs" / "audits" / "exam-summaries-20261231.json"
SKIP = {"amc-physical-exam-cards": "the cards are already numbered steps", "amc-stations": "topic map only"}
HEAD = re.compile(r"^(\d{1,2}[A-Z]?)\s+([A-Z].{2,70})$")
PART = re.compile(r"^0[123]\s*/\s*(.+)$")
JUNK = re.compile(r"^(Book \d+|Illustrations|Examination image|Clinical photographs?|Source and image credits|Examination detail / interpretation|.*\b\d/3)$")
DROP_ITEM = re.compile(r"No reliably matched examination picture|Credit:|CC BY|Public domain|repository source|— Source visual|full companion|companion source", re.I)

def slugs():
    text = (ROOT / "src/lib/examModules.ts").read_text()
    return re.findall(r'\{ slug: "([\w-]+)", title: "([^"]+)"', text)

def clean(s): return re.sub(r"\s+", " ", html.unescape(html.unescape(s))).strip()

def parse(pages):
    parts = []
    for text in pages:
        lines = [l.strip() for l in text.split("\n")]
        title = next((PART.match(l).group(1) for l in lines[:6] if PART.match(l)), "")
        part = {"title": clean(title).capitalize(), "sections": []}
        section = block = None
        for l in lines[5:]:
            if not l or JUNK.match(l) or l.endswith("(cont.)") or (not l.startswith(("●", "•")) and DROP_ITEM.search(l)): continue
            m = HEAD.match(l)
            if m and not l.endswith((".", ",")):
                section = {"no": m.group(1), "title": clean(m.group(2)), "blocks": []}; block = None
                part["sections"].append(section); continue
            if section is None: continue
            if l.startswith("●") or l.startswith("•"):
                if block is None: block = {"items": []}; section["blocks"].append(block)
                block["items"].append(l[1:].strip()); continue
            last = block["items"][-1] if block and block["items"] else None
            # a wrapped line: starts lower-case, follows an unfinished line, or itself ends like a sentence
            if last is not None and (l[0].islower() or l.endswith(".") or not last.endswith((".", "?", "!", ":", ")"))): block["items"][-1] = last + " " + l; continue
            # an unnumbered sub-heading inside the numbered section; "(cont.)" repeats carry on the same block
            name = clean(re.sub(r"\s*\(cont\.\)$", "", l))
            if block and block.get("h") == name: continue
            block = {"h": name, "items": []}; section["blocks"].append(block)
        for s in part["sections"]:
            for b in s["blocks"]: b["items"] = [clean(i) for i in b["items"] if not DROP_ITEM.search(i)]
            s["blocks"] = [b for b in s["blocks"] if b["items"]]
        part["sections"] = [s for s in part["sections"] if s["blocks"]]
        parts.append(part)
    return parts

def main():
    from pypdf import PdfReader
    src = Path(sys.argv[1]); write = "--write" in sys.argv
    reg = [r for r in csv.DictReader(open(src / "GP_Atlas_Master_Presentation_Register.csv", encoding="utf-8-sig")) if r["ID"].startswith("PE-")]
    mods = slugs()
    if len(reg) != len(mods): raise SystemExit(f"register lists {len(reg)} modules, the app has {len(mods)}; stop rather than guess")
    reader = PdfReader(str(src / "GP_Atlas_Q0_History_and_Physical_Examination.pdf"))
    audit = {"date": "2026-12-31", "source": "Owner three-page edition, volume Q0 (source export 30 Dec 2026); words kept, layout rebuilt; pictures, credits and pointer-only lines left out", "written": {}, "skipped": {}}
    if write: OUT.mkdir(parents=True, exist_ok=True)
    for (slug, title), r in zip(mods, reg):
        if slug in SKIP: audit["skipped"][slug] = SKIP[slug]; continue
        start = int(r["Three-page PDF page"]) - 1
        pages = [reader.pages[start + k].extract_text() or "" for k in range(3)]
        if not all(r["ID"] in p or "PE |" in p for p in pages): raise SystemExit(f"{r['ID']}: page heading does not match the register")
        parts = parse(pages)
        words = sum(len(i.split()) for p in parts for s in p["sections"] for b in s["blocks"] for i in b["items"])
        if words < 120: audit["skipped"][slug] = f"too little readable text ({words} words)"; continue
        audit["written"][slug] = {"id": r["ID"], "sections": sum(len(p["sections"]) for p in parts), "words": words}
        if write: (OUT / f"{slug}.json").write_text(json.dumps({"title": title, "parts": parts}, ensure_ascii=False, separators=(",", ":")) + "\n")
    if write:
        (OUT / "index.json").write_text(json.dumps(sorted(audit["written"])) + "\n")
        AUDIT.write_text(json.dumps(audit, indent=1, ensure_ascii=False) + "\n")
    print(json.dumps({"mode": "write" if write else "dry-run", "written": len(audit["written"]), "skipped": audit["skipped"]}))

if __name__ == "__main__": main()
