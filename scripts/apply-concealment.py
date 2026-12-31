#!/usr/bin/env python3
"""Deterministic: merge conceal-<fmt>.json rewrites into Exam Studio candidate briefs. Keeps the original text in
original_brief / original_complaint and never touches IDs, tasks or marking. Idempotent; also called by import-exam-studio.py."""
import json, glob, os
FIELD = {"cce": "brief", "osce": "scenario", "stamps": "scenario"}
def load(fmt, field=""):
    p = f"drafts/ai-generated/exam/conceal-{fmt}{'-' + field if field else ''}.json"
    return json.load(open(p)).get("conceal", {}) if os.path.exists(p) else {}
def apply_items(fmt, items):
    m, n = load(fmt), 0; f = FIELD[fmt]
    for it in items:
        o = str(it.get("original_brief") or it.get(f) or "")
        new = m.get(f"{fmt}|{o[:160]}")
        if new and new != o: it["original_brief"] = o; it[f] = new; n += 1
    return n
if __name__ == "__main__":
    for fmt in FIELD:
        tot = 0
        for p in sorted(glob.glob(f"exam-bank/exam-studio/{fmt}-*.json")):
            d = json.load(open(p)); c = apply_items(fmt, d["items"]); tot += c
            if c: json.dump(d, open(p, "w"), ensure_ascii=False, separators=(",", ":"))
        print(fmt, "rewritten", tot)
    for fmt in ("cbd", "pesci"):
        tot = 0
        for field, m in (("complaint", load(fmt)), ("patient", load(fmt, "patient"))):
            for p in sorted(glob.glob(f"exam-bank/exam-studio/{fmt}/*.json")):
                c = json.load(open(p)); o = str(c.get("original_" + field) or c.get(field) or "")
                new = m.get(f"{fmt}|{o[:160]}")
                if new and new != o and c.get(field) != new:
                    c["original_" + field] = o; c[field] = new; tot += 1
                    json.dump(c, open(p, "w"), ensure_ascii=False, indent=1)
        print(fmt, "rewritten", tot)
