#!/usr/bin/env python3
"""Refined reading navigation from owner signs catalogue and intact EBM chapter.

No clinical prose, table cell, image, caption, formula or existing section is
changed. Only matched signs receive anchors. The register keeps names and IDs,
not a duplicate import of the owner's clinical tables.
"""
import hashlib
import html
import json
import re
import sys
import zipfile
from collections import Counter
from pathlib import Path
from bs4 import BeautifulSoup
from lxml import etree

ROOT = Path(__file__).resolve().parent.parent
REGISTER = ROOT / "scripts/signs-refined-navigation.json"
AUDIT = ROOT / "docs/audits/signs-ebm-refinement-20261231.json"
START = "<!-- refined-reading-navigation:start -->"
END = "<!-- refined-reading-navigation:end -->"
STYLE = """<style>.refined-reading-nav{border:1px solid #a7c8b7;background:#f5faf7;border-radius:8px;padding:1rem;margin:1rem 0}.refined-reading-nav h2{margin:0 0 .6rem!important;background:#14532d!important;color:white!important;padding:.6rem}.refined-reading-groups{max-height:24rem;overflow:auto}.refined-reading-groups section{margin:.75rem 0}.refined-reading-groups h3{font-weight:700;color:#14532d}.refined-reading-nav ul{columns:2;list-style:disc;padding-left:1.25rem}.refined-reading-nav li{break-inside:avoid;margin:.35rem 0;overflow-wrap:anywhere}.refined-reading-nav a{color:#14532d;text-decoration:underline}.refined-reading-target{scroll-margin-top:9rem}.refined-reading-target:target{outline:3px solid #14532d;outline-offset:2px}.refined-reading-nav a:focus-visible,.refined-reading-nav summary:focus-visible{outline:3px solid #14532d;outline-offset:2px}@media(max-width:640px){.refined-reading-nav ul{columns:1}.refined-reading-target{scroll-margin-top:5rem}}@media print{.refined-reading-nav{display:none}}</style>"""

def norm(s):
    return re.sub(r"[^\w]+", " ", html.unescape(s).casefold()).strip()

def create_register(docx):
    ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
    with zipfile.ZipFile(docx) as z:
        root = etree.fromstring(z.read("word/document.xml"))
    body = root.find("w:body", ns)
    heading, parts = "", []
    for el in body:
        kind = etree.QName(el).localname
        if kind == "p":
            text = "".join(el.xpath(".//w:t/text()", namespaces=ns)).strip()
            if re.match(r"^(?:PART \d+\.|\d+[A-D]:|18[A-D]:)", text):
                heading = text
        elif kind == "tbl":
            rows = [["".join(c.xpath(".//w:t/text()", namespaces=ns)).strip() for c in r.findall("w:tc", ns)] for r in el.findall("w:tr", ns)]
            if rows and rows[0][:2] == ["Sign / Finding", "Clinical Finding / Appearance"]:
                if not heading:
                    raise ValueError("Signs table has no source category")
                parts.append({"heading": heading, "names": [r[0] for r in rows[1:] if r and r[0]]})
    return {"source": Path(docx).name, "sha256": hashlib.sha256(Path(docx).read_bytes()).hexdigest(), "parts": parts}

def stripped(text):
    return re.sub(re.escape(START) + r".*?" + re.escape(END), "", text, flags=re.S)

def fingerprint(text):
    soup = BeautifulSoup(stripped(text), "html.parser")
    for tag in soup.select("style,script"):
        tag.decompose()
    return {"wordsSha256": hashlib.sha256(norm(soup.get_text(" ", strip=True)).encode()).hexdigest(),
            "pictures": Counter(i.get("src", "") for i in soup.select("img")),
            "captions": Counter(i.get_text(" ", strip=True) for i in soup.select("figcaption")),
            "rows": len(soup.select("tr"))}

def insert(text, content):
    text = stripped(text)
    mark = re.search(r"<h1\b[^>]*>.*?</h1>", text, flags=re.S)
    if not mark:
        # EBM has a title heading, not necessarily h1. Use the existing first
        # chapter contents immediately before the full-chapter body.
        mark = re.search(r'<section id="full-chapter"', text)
        if not mark:
            raise ValueError("No safe reading-navigation insertion point")
        at = mark.start()
    else:
        at = mark.end()
    return text[:at] + START + STYLE + content + END + text[at:]

def signs(text, register, group):
    before = stripped(text)
    # Only the opening tr tag is decorated; cell contents are byte-identical.
    matches = list(re.finditer(r"<tr\b[^>]*>.*?</tr>", before, re.S))
    by_name = {}
    for index, match in enumerate(matches):
        first = BeautifulSoup(match.group(), "html.parser").find(["td", "th"])
        if first:
            by_name.setdefault(norm(first.get_text(" ", strip=True)), []).append((index, match))
    targets, replacements, used = [], [], set()
    for part in register["parts"]:
        entries = []
        for name in part["names"]:
            candidates = by_name.get(norm(name), [])
            if not candidates:
                continue
            index, match = candidates[0]
            opening = re.match(r"<tr\b[^>]*>", match.group()).group()
            existing = re.search(r'\bid="([^"]+)"', opening)
            ident = existing.group(1) if existing else "refined-sign-" + group + "-" + hashlib.sha256(norm(name).encode()).hexdigest()[:12]
            if index not in used and not existing:
                replacement = opening[:-1] + f' id="{ident}" class="refined-reading-target">'
                replacements.append((match.start(), match.start() + len(opening), replacement))
                used.add(index)
            entries.append({"name": name, "id": ident})
        if entries:
            same_heading = next((p for p in targets if p["heading"] == part["heading"]), None)
            if same_heading is not None:
                existing_ids = {entry["id"] for entry in same_heading["entries"]}
                same_heading["entries"].extend(entry for entry in entries if entry["id"] not in existing_ids)
            else:
                targets.append({"heading": part["heading"], "entries": entries})
    for start, end, replacement in sorted(replacements, reverse=True):
        before = before[:start] + replacement + before[end:]
    links = "".join('<section><h3>' + html.escape(p["heading"]) + '</h3><ul>' + "".join(f'<li><a href="#{e["id"]}">{html.escape(e["name"])}</a></li>' for e in p["entries"]) + '</ul></section>' for p in targets)
    content = '<nav aria-label="Refined signs topic index" class="refined-reading-nav"><h2>Find a sign – grouped clinical index</h2><p>Choose a sign from the grouped list to jump to its existing finding and interpretation. Original tables, pictures and captions remain below.</p>' + '<div class="refined-reading-groups">' + links + '</div></nav>'
    return insert(before, content), targets

def ebm(text):
    original = stripped(text)
    before = original
    matches = list(re.finditer(r"<h2>(\d+)\.\s*(.*?)</h2>", before, re.S))
    if [int(m.group(1)) for m in matches] != list(range(1, 67)):
        raise ValueError("The original 66 EBM sections are not in order")
    entries = []
    # Place an anchor before h2, preserving the exact numbered-heading tag
    # checked by the original chapter regression tests.
    for match in reversed(matches):
        ident = "ebm-reading-" + match.group(1)
        anchor = f'<span id="{ident}" class="refined-reading-target"></span>'
        if f'id="{ident}"' not in before:
            before = before[:match.start()] + anchor + before[match.start():]
        entries.append({"number": int(match.group(1)), "title": BeautifulSoup(match.group(2), "html.parser").get_text(" ", strip=True), "id": ident})
    entries.reverse()
    links = '<section><h3>All 66 original sections</h3><ul>' + ''.join(f'<li><a href="#{e["id"]}">{e["number"]}. {html.escape(e["title"])}</a></li>' for e in entries) + '</ul></section>'
    shortcuts = [("stats-definitions", "What each measure and statistical test means"), ("stats-indications", "When to use each measure and statistical test"), ("check-yourself", "Question book and explanations"), ("ebm-definitions", "Definitions and reference glossary"), ("ebm-abbreviations", "Abbreviations")]
    shortcuts = [(i, t) for i, t in shortcuts if f'id="{i}"' in before]
    content = '<nav aria-label="Evidence-based medicine study navigation" class="refined-reading-nav"><h2>Evidence-based medicine – study and consultation guide</h2><ul>' + ''.join(f'<li><a href="#{i}">{t}</a></li>' for i, t in shortcuts) + '</ul>' + '<div class="refined-reading-groups">' + links + '</div></nav>'
    return insert(before, content), entries

def main(write):
    register = json.loads(REGISTER.read_text())
    audit = {"date": "2026-12-31", "scope": "Refined signs and evidence-based medicine reading; no clinical wording changed", "source": register["source"], "sourceSha256": register["sha256"], "pages": {}}
    pending = []
    for group in ["physical", "radiology", "pathology"]:
        path = ROOT / f"public/chat-guides/clinical-signs-{group}.html"
        text = path.read_text(); after, targets = signs(text, register, group)
        if fingerprint(text) != fingerprint(after):
            raise ValueError(f"Original signs text/picture/table changed: {group}")
        audit["pages"][group] = {"matchedSigns": sum(len(p["entries"]) for p in targets), "groups": len(targets), "targets": targets, "preservation": True, "preSha256": hashlib.sha256(text.encode()).hexdigest()}
        pending.append((path, after))
    path = ROOT / "public/chat-guides/medical-statistics.html"
    text = path.read_text(); after, entries = ebm(text)
    if fingerprint(text) != fingerprint(after):
        raise ValueError("Original EBM words, pictures or tables changed")
    audit["pages"]["ebm"] = {"sections": len(entries), "preservation": True, "preSha256": hashlib.sha256(text.encode()).hexdigest()}
    pending.append((path, after))
    if write:
        for path, after in pending:
            path.write_text(after)
        AUDIT.write_text(json.dumps(audit, ensure_ascii=False, indent=1) + "\n")
    print(json.dumps({"mode": "write" if write else "dry-run", "pages": {k: {x: y for x, y in v.items() if x != "targets"} for k, v in audit["pages"].items()}}))

if __name__ == "__main__":
    if "--register" in sys.argv:
        REGISTER.write_text(json.dumps(create_register(sys.argv[2]), ensure_ascii=False, indent=1) + "\n")
    else:
        main("--write" in sys.argv)