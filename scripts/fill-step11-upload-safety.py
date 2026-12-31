#!/usr/bin/env python3
"""Fill only empty safety cells on previously upload-matched Step 11 rows.

The medicine must already be assigned to that exact row, and the safety text
must come from the same sheet's single, exact-name medicine entry. No dose,
indication, diagnosis or original wording is changed.
"""
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIT = ROOT / "docs/audits/step11-upload-safety-20261231.json"

def identity(s):
    return re.sub(r"\s+", " ", s).strip().casefold()

def fill(text, row_key, medicine, field, value):
    """Insert inside one empty JSON string; refuse repeats or ambiguous rows."""
    matches = list(re.finditer(r'"rowKey"\s*:\s*' + re.escape(json.dumps(row_key)), text))
    if len(matches) != 1:
        return text, None
    start = text.rfind("{", 0, matches[0].start())
    obj, length = json.JSONDecoder().raw_decode(text[start:])
    if identity(obj.get("medication", "")) != identity(medicine) or obj.get(field) != "":
        return text, None
    segment = text[start:start + length]
    empty = re.search(r'"' + field + r'"\s*:\s*""', segment)
    if not empty:
        return text, None
    at = start + empty.end() - 1
    insert = json.dumps(value, ensure_ascii=False)[1:-1]
    return text[:at] + insert + text[at:], {"at": at, "length": len(insert), "original": ""}

def main(write):
    if write and AUDIT.exists():
        raise ValueError("Audit already exists; do not replace the earlier audit")
    previous = json.loads((ROOT / "docs/audits/step11-upload-import-20261231.json").read_text())
    pending = []
    report = {"date": "2026-12-31", "scope": "Part 1; exact medicine already assigned to each upload-matched row", "sheets": {}, "skipped": [],
              "provenance": "Safety wording retained verbatim from the same sheet's original medicine table. No new clinical recommendation or dose. Not independently re-verified; clinician review still required."}
    for number, sheet in previous["sheets"].items():
        path = ROOT / sheet["path"]
        before = path.read_text(); text = before; p = json.loads(before)
        ops, changes = [], []
        for row in sheet["added"]:
            drugs = [d for d in p.get("drugs", []) if identity(d.get("drug", "")) == identity(row["medication"])]
            if len(drugs) != 1:
                report["skipped"].append({"number": int(number), "rowKey": row["rowKey"], "reason": "no single exact-name medicine in this sheet"})
                continue
            for field in ["sideEffects", "contraindications"]:
                value = drugs[0].get(field, "").strip()
                if not value:
                    continue
                text, op = fill(text, row["rowKey"], row["medication"], field, value)
                if op:
                    ops.append(op)
                    changes.append({"rowKey": row["rowKey"], "condition": row["condition"], "medication": row["medication"], "field": field, "value": value})
        if not changes:
            continue
        report["sheets"][number] = {"path": sheet["path"], "preSha256": hashlib.sha256(before.encode()).hexdigest(), "ops": ops, "changes": changes}
        if write:
            json.loads(text)
            pending.append((path, text))
    report["totals"] = {"sheets": len(report["sheets"]), "cells": sum(len(s["changes"]) for s in report["sheets"].values()), "rows": sum(len({c["rowKey"] for c in s["changes"]}) for s in report["sheets"].values())}
    if write and report["sheets"]:
        for path, text in pending:
            path.write_text(text)
        AUDIT.write_text(json.dumps(report, ensure_ascii=False, indent=1) + "\n")
    print(json.dumps({"mode": "write" if write else "dry-run", **report["totals"], "skipped": len(report["skipped"])}))

if __name__ == "__main__":
    main("--write" in sys.argv)