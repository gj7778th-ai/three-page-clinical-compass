#!/usr/bin/env python3
"""Read-only quality scan of Exam Studio against the owner's exam rules. Writes a Markdown report."""
import json, glob, re, sys, collections
W = lambda s: len(re.findall(r"\w+", s or ""))
def text(x, *keys):
    for k in keys:
        v = x.get(k)
        if isinstance(v, str) and v.strip(): return v
        if isinstance(v, list) and v and all(isinstance(i, str) for i in v): return " ".join(v)
    return ""
def load(prefix):
    out = []
    for f in sorted(glob.glob(f"exam-bank/exam-studio/{prefix}-*.json")) + [f"exam-bank/studio-original/{prefix}.json"]:
        try: d = json.load(open(f))
        except Exception: continue
        rows = d if isinstance(d, list) else d.get("items", [])
        out += [(r, "original" if "studio-original" in f else "bank") for r in rows if isinstance(r, dict)]
    return out
issues = collections.defaultdict(list); totals = {}
for r, src in (m := load("mcq")):
    stem = text(r, "stem", "question", "vignette", "scenario")
    opts = [o if isinstance(o, str) else (o.get("text") or "") for o in (r.get("options") or [])]
    why = []
    if W(stem) < 35: why.append(f"stem {W(stem)} words (<35, under 3 lines)")
    if opts:
        L = [len(o) for o in opts]
        if max(L) > 2.5 * max(1, min(L)) and max(L) > 40: why.append("option lengths very uneven (longest is guessable)")
        if any(re.search(r"\ball of the above|none of the above\b", o, re.I) for o in opts): why.append("all/none of the above")
    if why: issues["MCQ"].append((r.get("id"), src, "; ".join(why)))
totals["MCQ"] = len(m)
for r, src in (k := load("kfp")):
    case = text(r, "case", "scenario", "stem", "vignette")
    lines = max(case.count("\n") + 1, round(W(case) / 12))
    if lines < 8: issues["KFP"].append((r.get("id"), src, f"case about {lines} lines ({W(case)} words; needs 8+)"))
totals["KFP"] = len(k)
for r, src in (e := load("emq")):
    for i, v in enumerate(r.get("vignettes") or r.get("cases") or r.get("items") or []):
        s = v if isinstance(v, str) else text(v, "stem", "vignette", "text", "case")
        if W(s) < 35: issues["EMQ"].append((f'{r.get("id")}#{i+1}', src, f"case {W(s)} words (<35)"))
totals["EMQ sets"] = len(e)
out = ["# Exam Studio quality scan", "", "Read-only scan against the saved exam rules (MCQ/EMQ stems 35+ words, KFP cases 8+ lines, even option lengths, no all/none of the above).", ""]
out += ["| Format | Items scanned | Below standard |", "|---|---|---|"]
for fmt, key in (("MCQ", "MCQ"), ("EMQ sets", "EMQ"), ("KFP", "KFP")): out.append(f"| {fmt} | {totals[fmt]} | {len(issues[key])} |")
for key, rows in issues.items():
    out += ["", f"## {key} below standard ({len(rows)})", "", "| ID | Bank | Problem |", "|---|---|---|"] + [f"| {a} | {b} | {c} |" for a, b, c in rows]
open(sys.argv[1], "w").write("\n".join(out) + "\n")
print({k: len(v) for k, v in issues.items()}, totals)
