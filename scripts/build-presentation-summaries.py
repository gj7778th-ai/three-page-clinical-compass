#!/usr/bin/env python3
"""Assign owner-uploaded Q1–Q6 information to stable Part 1 catalogue IDs.

Extract outside the project first; assemble only phrases supported by the current
matching sheet. Original sheets and uploaded documents are never replaced.
"""
import csv
import hashlib
import html
import json
import re
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HEAD = re.compile(r"^(\d{1,2}[AB]?)\s+(.{3,90})$")
PART = re.compile(r"^0[123]\s*/\s*(.+)$")
POINTER = re.compile(r"companion source|full.source (?:medication|companion)|see (?:complete criteria|full.source)|Editorial source extract|Source references|Source export", re.I)
FIELDS = {
    "1A": {"triage", "redesign"}, "1B": {"triage", "redesign"},
    "2A": {"history", "discriminators", "chestPainHistory", "template"},
    "2B": {"riskFactors", "drugSexHistory", "history"},
    "3": {"examination"}, "4": {"positiveFindings", "examination"},
    "5": {"investigations", "redesign"}, "6": {"riskTool"},
    "7": {"investigations", "template"}, "8": {"investigations", "template"},
    "9": {"investigations", "ecgPatterns", "redesign"},
    "10": {"pathway", "template"},
    "11": {"differentials", "notToBeMissed", "masquerades", "template", "ddxSupplement", "ddxAdded"},
    "12": {"conditionMgmt", "procedures", "homeCare", "homeRemedies", "template", "redesign"},
    "13": {"drugs", "interactionAlerts", "template", "redesign"},
    "14": {"chronicPrevention", "gpDomains"}, "15": {"patientEducation"},
    "16": {"followUp", "referral"}, "17": {"safetyNet", "triage", "template"},
    "18": {"takeHome", "template"},
}

def norm(s):
    return re.sub(r"[^\w]+", " ", html.unescape(s).casefold()).strip()

def leaves(value):
    if isinstance(value, str):
        yield value
    elif isinstance(value, list):
        for v in value:
            yield from leaves(v)
    elif isinstance(value, dict):
        for k, v in value.items():
            if k not in {"source", "managementSource", "references", "review", "pbs"}:
                yield from leaves(v)

def parse_pages(pages):
    parts = []
    for text in pages:
        lines = [x.strip() for x in text.splitlines() if x.strip()]
        title = next((PART.match(x).group(1).capitalize() for x in lines[:8] if PART.match(x)), "")
        part = {"title": title, "sections": []}
        section = None
        for line in lines:
            if line.startswith(("Editorial source", "Source references")):
                break
            m = HEAD.match(line)
            if m and not line.endswith((".", ",")) and m.group(1) in FIELDS:
                section = {"no": m.group(1), "title": m.group(2), "blocks": [{"items": []}]}
                part["sections"].append(section)
                continue
            if not section or re.match(r"^P\d+\s+\d/3$", line):
                continue
            items = section["blocks"][0]["items"]
            if line.startswith(("•", "●", "→")):
                items.append(line.lstrip("•●→ "))
            elif items:
                items[-1] += " " + line
        parts.append(part)
    return parts

def extract_volume(args):
    from pypdf import PdfReader
    source, stage, volume, rows = args
    files = sorted(Path(source).glob(f"GP_Atlas_{volume}_Clinical_Presentations_*.pdf"))
    if not files:
        raise ValueError(f"Missing {volume}")
    reader = PdfReader(files[0])
    count = 0
    for row in rows:
        start = int(row["Three-page PDF page"]) - 1
        pages = [reader.pages[start + k].extract_text() or "" for k in range(3)]
        display = int(row["ID"][1:])
        if not all(re.search(rf"\bP0*{display}\s*\|", text) for text in pages):
            raise ValueError(f"Wrong page identity for {row['ID']}")
        doc = {"display": display, "topic": row["Topic"], "volume": volume,
               "page": start + 1, "parts": parse_pages(pages)}
        (Path(stage) / f"{display}.json").write_text(json.dumps(doc, ensure_ascii=False))
        count += 1
    print(f"{volume}: extracted {count} presentation summaries", flush=True)
    return count

def supported_items(items, candidates):
    """Keep only whole current-sheet statements, never infer a new numeric claim."""
    kept, held = [], []
    candidates = list(candidates)
    valid = [(s.strip(), norm(s)) for s in candidates if len(s.split()) >= 6 and not POINTER.search(s)]
    labels = {norm(s): s.strip() for s in candidates if s.strip() and len(s.split()) <= 20 and not POINTER.search(s)}
    seen = set()
    for item in items:
        if POINTER.search(item):
            held.append({"text": item, "reason": "pointer-only or source-export text"})
            continue
        key = norm(item)
        prefix = item.split(" — ", 1)[0] if " — " in item else ""
        prefix = re.sub(r"^(?:Common|Uncommon|Rare|Masquerade|Dangerous)\s*·\s*", "", prefix)
        label = labels.get(norm(prefix), "")
        matches = []
        for current, current_key in valid:
            if key and re.search(r"(?<!\w)" + re.escape(key) + r"(?!\w)", current_key):
                matches = [item]
                break
            if re.search(r"(?<!\w)" + re.escape(current_key) + r"(?!\w)", key):
                # Preserve the condition/test name when extracting its own
                # statement. A detached dose or finding is not a summary.
                if label:
                    matches.append(current if current_key.startswith(norm(label) + " ") else label + " — " + current)
        if not matches:
            held.append({"text": item, "reason": "not supported verbatim by the matching current sheet section"})
        for match in matches:
            if norm(match) not in seen:
                kept.append(match)
                seen.add(norm(match))
    return kept, held

def assemble(stage, write):
    numbers = json.loads((ROOT / "src/data/presentation-numbers.json").read_text())
    ids = {v: int(k) for k, v in numbers.items()}
    catalogue = {p["n"]: p["t"] for p in json.loads((ROOT / "src/data/catalogue.json").read_text())}
    out = ROOT / "public/summaries/pres"
    audit = {"date": "2026-12-31", "scope": "Part 1 only; no original sheet replaced", "assigned": {}, "held": {}, "missingSheets": [],
             "clinicalReview": "Source exports are not independent clinical verification; retained statements agree with the current sheet, not clinician sign-off."}
    previous = json.loads((out / "index.json").read_text()) if (out / "index.json").exists() else []
    if write:
        out.mkdir(parents=True, exist_ok=True)
    for file in sorted(Path(stage).glob("[0-9]*.json"), key=lambda p: int(p.stem)):
        upload = json.loads(file.read_text())
        number = ids.get(upload["display"])
        if number is None or number not in catalogue:
            raise ValueError(f"No persisted catalogue identity for P{upload['display']}")
        paths = [ROOT / f"src/data/{folder}/{number:04}.json" for folder in ["pres", "cardio"]]
        path = next((p for p in paths if p.exists()), None)
        if path is None:
            audit["missingSheets"].append({"number": number, "display": upload["display"], "topic": upload["topic"]})
            continue
        raw = path.read_bytes()
        p = json.loads(raw)
        parts, held = [], []
        for part in upload["parts"]:
            sections = []
            for section in part["sections"]:
                candidates = [s for field in FIELDS[section["no"]] for s in leaves(p.get(field, []))]
                items, withheld = supported_items(section["blocks"][0]["items"], candidates)
                held.extend({**h, "section": section["no"]} for h in withheld)
                # A short reference must never lose the current sheet's emergency
                # actions merely because the outside tool paraphrased them.
                # Only a section already present in the uploaded layout is used;
                # no triage section is invented on administrative consultations.
                if section["no"] == "1A":
                    emergency = p.get("triage", {}).get("call000", [])
                    if emergency:
                        items = list(dict.fromkeys([*emergency, *items]))
                        section = {**section, "title": "Emergency escalation – call 000"}
                if section["no"] == "17":
                    items = list(dict.fromkeys([*p.get("safetyNet", []), *items]))
                if items:
                    sections.append({**section, "blocks": [{"items": items}]})
            parts.append({"title": part["title"], "sections": sections})
        words = sum(len(i.split()) for part in parts for s in part["sections"] for b in s["blocks"] for i in b["items"])
        if len(parts) != 3 or not all(part["title"] and part["sections"] for part in parts) or words < 180:
            audit["held"][str(number)] = {"reason": "not enough supported text for three substantive parts", "words": words}
            continue
        doc = {"title": p["presentation"], "number": number, "display": upload["display"], "parts": parts,
               "provenance": {"volume": upload["volume"], "page": upload["page"], "sourceSha256": hashlib.sha256(raw).hexdigest(), "review": "Not clinician reviewed"}}
        reasons = {}
        for item in held:
            reasons[item["reason"]] = reasons.get(item["reason"], 0) + 1
        audit["assigned"][str(number)] = {"display": upload["display"], "title": p["presentation"], "words": words, "sections": sum(len(part["sections"]) for part in parts), "withheldCount": len(held), "withheldReasons": reasons}
        if write:
            (out / f"{number}.json").write_text(json.dumps(doc, ensure_ascii=False, separators=(",", ":")) + "\n")
    if write:
        for number in previous:
            if str(number) not in audit["assigned"]:
                (out / f"{number}.json").unlink(missing_ok=True)
        (out / "index.json").write_text(json.dumps(sorted(int(n) for n in audit["assigned"])) + "\n")
        (ROOT / "docs/audits/presentation-summary-assignment-20261231.json").write_text(json.dumps(audit, ensure_ascii=False, indent=1) + "\n")
    print(json.dumps({"assigned": len(audit["assigned"]), "held": len(audit["held"]), "missingSheets": len(audit["missingSheets"])}))

if __name__ == "__main__":
    action, directory = sys.argv[1:3]
    if action == "--extract":
        stage = Path(sys.argv[3]); stage.mkdir(parents=True, exist_ok=True)
        rows = [r for r in csv.DictReader(open(Path(directory) / "GP_Atlas_Master_Presentation_Register.csv", encoding="utf-8-sig")) if re.fullmatch(r"P\d+", r["ID"])]
        jobs = [(directory, str(stage), v, [r for r in rows if r["Three-page volume"] == v]) for v in sorted({r["Three-page volume"] for r in rows})]
        with ProcessPoolExecutor(max_workers=2) as pool:
            print("Extracted", sum(pool.map(extract_volume, jobs)), "presentations", flush=True)
    elif action == "--assemble":
        assemble(directory, "--write" in sys.argv)
    else:
        raise SystemExit("Use --extract UPLOAD_FOLDER STAGING_FOLDER or --assemble STAGING_FOLDER [--write]")