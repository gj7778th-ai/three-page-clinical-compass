#!/usr/bin/env python3
"""Read-only manifest-scoped inventory of Step 13 fields.

Checks packaged presentation source/public integrity and field presence, not clinical
correctness, PBS eligibility, or whether a dose is medically appropriate.
No requests, no writes to clinical sheets. Optional output report only.
"""
from __future__ import annotations
import argparse
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import re
from urllib.parse import urlsplit, parse_qs

FIELDS = ("drug", "class", "indication", "dose", "sideEffects",
          "contraindications", "interactions", "monitoring", "pbs")
REDESIGN_FIELDS = ("drug", "cls", "indication", "se", "serious", "interactions", "monitoring")
PLACEHOLDER = re.compile(r"^(?:[-—]|n/?a|none|nil|unknown|pending|tbd|todo|not supplied|not specified|not applicable|to be written|check guidelines?|as directed)[.!\s]*$", re.I)

def has(value):
    return isinstance(value, str) and bool(value.strip()) and not PLACEHOLDER.fullmatch(value.strip())

def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))

def list_rows(value):
    return value if isinstance(value, list) else []

def audit(root, selected=None):
    manifest = read_json(root / "src/data/sheet-manifest.json")["presentations"]
    types = read_json(root / "src/data/refs/presentation-types.json")
    counts, field_counts, entries = Counter(), Counter(), []
    for key, url in sorted(manifest.items(), key=lambda pair: int(pair[0])):
        n = int(key)
        if selected and n not in selected:
            continue
        counts["packaged"] += 1
        parsed = urlsplit(url)
        if not re.fullmatch(r"/data/(?:pres|cardio)/[0-9]+\.json", parsed.path):
            entries.append({"number": n, "integrity": ["unexpected-manifest-path"]})
            counts["integrity_errors"] += 1
            continue
        path = root / ("src" + parsed.path)
        public = root / ("public" + parsed.path)
        integrity = []
        try:
            raw = path.read_bytes()
            body = json.loads(raw)
        except (OSError, ValueError) as exc:
            entries.append({"number": n, "integrity": ["cannot-read-source"], "detail": str(exc)})
            counts["integrity_errors"] += 1
            continue
        expected = parse_qs(parsed.query).get("v", [""])[0]
        if expected != sha256(raw).hexdigest()[:16]:
            integrity.append("manifest-hash-mismatch")
        try:
            if public.read_bytes() != raw:
                integrity.append("reader-bytes-differ")
        except OSError:
            integrity.append("reader-file-missing")
        if integrity:
            counts["integrity_errors"] += 1
        category = body.get("presentationCategory") or types.get(key, "unclassified")
        if category not in {"A", "B", "C"}:
            category = "unclassified"
        counts["category_" + category] += 1
        activated = body.get("activatedModules")
        has_clinical_module = isinstance(activated, list) and any(k in activated for k in ("clinical", "medicines", "differentials"))
        # Unclassified sheets are checked provisionally; explicit clinical modules
        # on B/C are included, while routine non-clinical sheets are not.
        if category in {"B", "C"} and not has_clinical_module:
            if integrity:
                entries.append({"number": n, "category": category, "integrity": integrity})
            counts["excluded_nonclinical_or_semiclinical"] += 1
            continue
        counts["in_scope_or_needs_classification"] += 1
        rows = list_rows(body.get("drugs"))
        redesign = body.get("redesign")
        # Only the two authored master-template redesigns are read by redesignFor.
        extra = list_rows(redesign.get("drugRef")) if n in (26, 62) and isinstance(redesign, dict) else []
        missing = []
        for container, records, fields in (("drugs", rows, FIELDS), ("redesign.drugRef", extra, REDESIGN_FIELDS)):
            for i, row in enumerate(records):
                counts["medicine_rows"] += 1
                if not isinstance(row, dict):
                    counts["incomplete_medicine_rows"] += 1
                    missing.append({"path": f"{container}[{i}]", "missing": list(fields)})
                    for field in fields:
                        field_counts[container + "." + field] += 1
                    continue
                gaps = [f for f in fields if not has(row.get(f))]
                if gaps:
                    counts["incomplete_medicine_rows"] += 1
                    missing.append({"path": f"{container}[{i}]", "drug": row.get("drug"), "missing": gaps})
                    for field in gaps:
                        field_counts[container + "." + field] += 1
        empty = not rows and not extra
        if empty:
            counts["empty_drug_table_review"] += 1
        if missing or empty:
            counts["sheets_with_possible_step13_gaps"] += 1
        else:
            counts["sheets_with_populated_step13_fields"] += 1
        if category == "unclassified":
            counts["needs_classification"] += 1
        entries.append({"number": n, "title": body.get("presentation") or body.get("title"), "category": category,
                        "integrity": integrity, "medicineRows": len(rows) + len(extra),
                        "emptyTableNeedsClinicalReview": empty, "missing": missing,
                        "medicineIndicationReconciliation": "manual source-checked comparison with Step 11 required"})
    return {"scope": "manifest-scoped Step 13 source fields; no clinical certification or automated medicine matching",
            "counts": dict(counts), "missingFields": dict(field_counts), "inventory": entries}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", default=".")
    parser.add_argument("--sheet", type=int, action="append")
    parser.add_argument("--output", help="Optional audit JSON path; never modifies source sheet content.")
    args = parser.parse_args()
    report = audit(Path(args.root), set(args.sheet or []))
    if args.output:
        out = Path(args.output)
        if out.exists():
            raise SystemExit("Output already exists; choose a new report path.")
        out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({k: v for k, v in report.items() if k != "inventory"}, indent=2))

if __name__ == "__main__":
    main()
