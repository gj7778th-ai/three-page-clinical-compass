"""Read-only, manifest-scoped presentation medication/reference screening.

Not a dosing calculator, clinical fact-checker, prescriber, or publication gate.
By default report goes to stdout; use --output for a private audit register.
No clinical sources, assets, or review statuses are modified.
"""
import argparse
from collections import Counter
from datetime import date
from hashlib import sha256
import json
from pathlib import Path
import re
from urllib.parse import urlparse, parse_qs

HIGH_ALERT = re.compile(
    r"\b(?:gentamicin|tobramycin|amikacin|vancomycin|amphotericin|insulin|"
    r"hydromorphone|oxycodone|morphine|fentanyl|alfentanil|remifentanil|"
    r"diazepam|midazolam|propofol|thiopentone|vincristine|methotrexate|"
    r"etoposide|azathioprine|heparin|enoxaparin|dalteparin|warfarin|"
    r"dabigatran|rivaroxaban|apixaban|edoxaban|adrenaline|epinephrine)\b", re.I
)
UNITS = r"(?:mg|g|mcg|µg|μg|micrograms?|milligrams?|grams?|mL|units?|IU|U|u)"
DOSE_PATTERNS = [
    ("unit-abbreviation", re.compile(r"\b\d+(?:,\d{3})*(?:\.\d+)?\s*(?:IU|[Uu])\b(?!\s*[./]L)"),
     "Dose uses an ambiguous unit abbreviation; review and write the unit in full."),
    ("missing-leading-zero", re.compile(rf"(?<![\d.])\.\d+\s*{UNITS}\b"),
     "Decimal dose below one without a leading zero."),
    ("trailing-zero", re.compile(rf"\b\d+\.\d*0\s*{UNITS}\b"),
     "Dose contains a terminal zero after the decimal point; review whether precision is necessary."),
]
PLACEHOLDER = re.compile(
    r"^(?:n/?a|none|nil|not applicable|not required|todo|tbd|unknown|to be written|"
    r"not specified|check guideline|check guidelines|check amh|as per protocol|"
    r"per protocol|as directed)\.?$", re.I
)
YEAR = re.compile(r"\b(?:19|20)\d{2}\b")
ACCESS_DATE = re.compile(r"\(?\b(?:accessed|retrieved|last accessed|checked)\b.*$", re.I)
URL = re.compile(r"https?://[^\s<>]+", re.I)


def substantive(value):
    return isinstance(value, str) and bool(value.strip()) and not PLACEHOLDER.fullmatch(value.strip())


def obj_list(value):
    return [(i, row) for i, row in enumerate(value) if isinstance(row, dict)] if isinstance(value, list) else []


def screen_sheet(sheet, as_of):
    flags = []
    def add(code, level, field, detail, excerpt=None):
        item = dict(code=code, priority=level, field=field, detail=detail)
        if isinstance(excerpt, str):
            item["excerpt"] = excerpt[:300]
        flags.append(item)

    def notation(field, value):
        if not isinstance(value, str):
            return
        for code, pattern, message in DOSE_PATTERNS:
            if (hit := pattern.search(value)):
                add(code, "high", field, message, hit.group())

    for i, row in obj_list(sheet.get("drugs")):
        field = f"drugs[{i}]"
        drug = row.get("drug")
        if not substantive(drug):
            continue
        high = HIGH_ALERT.search(drug)
        dose = row.get("dose")
        notation(field + ".dose", dose)
        if high:
            for key in ("dose", "contraindications", "interactions", "monitoring"):
                if not substantive(row.get(key)):
                    add("high-alert-field-review", "high", field + "." + key,
                        f"{drug}: high-alert named medicine has an empty or non-specific {key} field.")
        if isinstance(dose, str) and re.search(r"\b(?:PRN|as needed|when required)\b", dose, re.I):
            if not re.search(r"\b(?:max(?:imum)?|up to|not exceed|no more than|limit)\b", dose, re.I):
                add("prn-limit-review", "review", field + ".dose",
                    f"{drug}: as-needed directions have no explicit limit marker in this field.", dose)

    for i, row in obj_list(sheet.get("conditionMgmt")):
        notation(f"conditionMgmt[{i}].medicines", row.get("medicines"))

    redesign = sheet.get("redesign")
    if isinstance(redesign, dict):
        for i, group in obj_list(redesign.get("treatment")):
            for j, row in obj_list(group.get("rows")):
                field = f"redesign.treatment[{i}].rows[{j}]"
                drug = row.get("drug")
                dose = row.get("dose")
                notation(field + ".dose", dose)
                if substantive(drug) and HIGH_ALERT.search(drug):
                    for key in ("dose", "caution"):
                        if not substantive(row.get(key)):
                            add("high-alert-field-review", "high", field + "." + key,
                                f"{drug}: high-alert named medicine has an empty or non-specific {key} field.")

    references = sheet.get("references")
    refs = [(i, ref.strip()) for i, ref in enumerate(references)
            if substantive(ref)] if isinstance(references, list) else []
    if not refs:
        add("no-reference", "high", "references", "No substantive sheet-level reference supplied.")
    elif not any(URL.search(ref) for _, ref in refs):
        add("no-linked-reference", "review", "references",
            "No direct HTTP(S) citation found. Check named references and access; this does not imply invalidity.")
    for i, ref in refs:
        field = f"references[{i}]"
        # Exclude access dates and URLs: neither proves the guideline publication year.
        core = URL.sub("", ACCESS_DATE.sub("", ref))
        years = [int(y) for y in YEAR.findall(core)]
        if not years:
            add("reference-year-review", "review", field, "Publication or revision year not explicit.", ref)
        elif max(years) > as_of.year:
            add("future-reference-year", "high", field, "Apparent future publication or revision year.", ref)
        elif as_of.year - max(years) > 5:
            add("reference-currency-review", "review", field, "Reference older than five years; assess supersession, not assumed obsolete.", ref)
        for u in URL.findall(ref):
            host = urlparse(u.rstrip(").,;")).hostname
            if host in {"heartfoundation.au", "www.heartfoundation.au"}:
                add("heart-foundation-host-review", "high", field,
                    "Australian Heart Foundation guideline host is heartfoundation.org.au; verify the supplied link.", u)
    return flags


def audit(root, as_of, selected=None):
    root = Path(root)
    data = root / "src" / "data"
    manifest = json.loads((data / "sheet-manifest.json").read_text())["presentations"]
    numbers = json.loads((data / "presentation-numbers.json").read_text())
    ids = [str(i) for i in selected] if selected is not None else sorted(manifest, key=int)
    rows = []
    for n in ids:
        record = {"catalogueId": int(n), "displayNumber": f"P{numbers[n]}" if n in numbers else None,
                  "sourcePath": None, "sourceSha256": None, "title": None,
                  "provenance": None, "status": "not independently clinically reviewed", "flags": []}
        try:
            if n not in manifest:
                raise ValueError("Selected catalogue ID is absent from packaged presentation manifest.")
            asset = urlparse(manifest[n])
            match = re.fullmatch(r"/data/(cardio|pres)/(\d+)\.json", asset.path)
            if asset.scheme or asset.netloc or not match or int(match.group(2)) != int(n):
                raise ValueError("Invalid or mismatched manifest path.")
            source = data / match.group(1) / (match.group(2) + ".json")
            record["sourcePath"] = source.relative_to(root).as_posix()
            raw = source.read_bytes()
            digest = sha256(raw).hexdigest()
            record["sourceSha256"] = digest
            if parse_qs(asset.query).get("v") != [digest[:16]]:
                raise ValueError("Source hash does not match manifest; rebuild manifest and re-run.")
            sheet = json.loads(raw)
            if not isinstance(sheet, dict) or sheet.get("number") != int(n):
                raise ValueError("Sheet number does not match manifest catalogue ID.")
            record["title"] = sheet.get("presentation") or sheet.get("title")
            redesign = sheet.get("redesign")
            record["provenance"] = sheet.get("review") or (redesign.get("review") if isinstance(redesign, dict) else None)
            record["flags"] = screen_sheet(sheet, as_of)
        except (ValueError, OSError, TypeError, KeyError) as exc:
            record["status"] = "source not audited"
            record["flags"] = [dict(code="source-integrity", priority="high", field="source",
                                    detail=str(exc))]
        rows.append(record)
    count = Counter(f["code"] for row in rows for f in row["flags"])
    return {
        "asOf": as_of.isoformat(),
        "scope": "Manifest-selected presentation sources only; saved owner overrides, hidden conditions, legacy shadow copies and guides excluded.",
        "limitation": "Pattern screening only: flags require clinician verification; absence of flags is not evidence of clinical accuracy. No publication or review-status changes.",
        "summary": {
            "manifestPresentations": len(manifest), "requested": len(ids),
            "screened": sum(r["status"] != "source not audited" for r in rows),
            "sourceIntegrityFailures": sum(r["status"] == "source not audited" for r in rows),
            "sheetsWithFlags": sum(bool(r["flags"]) for r in rows),
            "sheetsWithHighPriorityFlags": sum(any(f["priority"] == "high" for f in r["flags"]) for r in rows),
            "flagOccurrences": sum(count.values()), "byCode": dict(sorted(count.items())),
            "clinicianApproved": 0,
        }, "sheets": rows,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path.cwd())
    parser.add_argument("--as-of", type=date.fromisoformat, default=date.today())
    parser.add_argument("--ids", type=int, nargs="+", help="Catalogue IDs, not P display numbers.")
    parser.add_argument("--output", type=Path, help="New private report path; no overwrite.")
    args = parser.parse_args()
    if args.ids and len(set(args.ids)) != len(args.ids):
        parser.error("Duplicate catalogue IDs.")
    report = audit(args.root, args.as_of, args.ids)
    encoded = json.dumps(report, ensure_ascii=False, indent=2) + "\n"
    if args.output:
        with args.output.open("x", encoding="utf-8") as f:
            f.write(encoded)
        print(json.dumps(report["summary"], indent=2))
    else:
        print(encoded, end="")
    return 1 if report["summary"]["sourceIntegrityFailures"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
