#!/usr/bin/env python3
"""Step 11 Pathophysiology column (owner 1 Jan 2027). Deterministic, no AI, sheet JSON untouched.

Writes public/data/step11-pathophysiology.json:
  names  – whole-name matches between a presentation's Step 11 condition and exactly one condition
           monograph in src/data/cond that has a pathophysiology section (first sentences, its own words);
  sheets – hand-written lines from scripts/step11-pathophysiology-handwritten.json (win over names).
Keys are clinicalIdentity() values (src/lib/clinicalMatching.ts). Audit in docs/audits.
"""
import glob, json, re, unicodedata, collections, sys

def ident(t):
    t = unicodedata.normalize("NFKC", str(t or "")).lower()
    return re.sub(r"\s+", " ", re.sub(r"[^\w]+", " ", t, flags=re.U).replace("_", " ")).strip()
def unbracketed(t): return ident(re.sub(r"\s*[(\[][^)\]]*[)\]]\s*", " ", str(t or "")))

def shorten(text, limit=300):
    text = re.sub(r"\s+", " ", text).strip()
    parts = re.split(r"(?<=[.!?])\s+(?=[A-Z0-9(])", text)
    out = ""
    for s in parts[:2]:
        if out and len(out) + 1 + len(s) > limit: break
        out = f"{out} {s}".strip()
    return out if len(out) <= limit + 80 else None  # one over-long sentence is held, never cut mid-sentence

def main(write):
    owners = collections.defaultdict(set); text = {}
    for f in sorted(glob.glob("src/data/cond/*.json")):
        d = json.load(open(f)); p = (d.get("long") or {}).get("pathophysiology")
        if not isinstance(p, str) or len(p.strip()) < 30: continue
        s = shorten(p)
        if not s: continue
        text[f] = (s, d.get("n"), d.get("title"))
        for k in {ident(d.get("title")), unbracketed(d.get("title"))}:
            if k: owners[k].add(f)
    unique = {k: next(iter(v)) for k, v in owners.items() if len(v) == 1}
    used = {}; rows = hit = 0; sheets = set()
    for f in sorted(glob.glob("src/data/pres/*.json")):
        d = json.load(open(f)); names = [r.get("condition", "") for r in ((d.get("template") or {}).get("ddxRows") or []) if isinstance(r, dict)]
        df = d.get("differentials") if isinstance(d.get("differentials"), dict) else {}
        for k in ("common", "lessCommon", "rare"): names += [re.sub(r"\s*\(([^()]{12,})\)\s*$", "", x) for x in (df.get(k) or []) if isinstance(x, str)]
        names += [x.get("condition", "") for x in (d.get("notToBeMissed") or []) if isinstance(x, dict)]
        names += [x.get("masquerade", "") for x in (d.get("masquerades") or []) if isinstance(x, dict)]
        names += [x.get("condition", "") for x in (d.get("ddxAdded") or []) if isinstance(x, dict)]
        for nm in names:
            rows += 1
            for k in (ident(nm), unbracketed(nm)):
                if k in unique:
                    used[k] = unique[k]; hit += 1; sheets.add(f); break
    hand = json.load(open("scripts/step11-pathophysiology-handwritten.json"))["sheets"]
    out = {"names": {k: text[f][0] for k, f in sorted(used.items())},
           "sheets": {n: {ident(c): t for c, t in rowsx.items()} for n, rowsx in hand.items()}}
    audit = {"built": "2027-01-01", "rule": "whole-name identity or identity without bracketed qualifiers; one monograph only; first one or two whole sentences",
             "presentationRowsChecked": rows, "rowsMatched": hit, "sheetsWithAtLeastOne": len(sheets), "distinctNames": len(used),
             "ambiguousNamesSkipped": sorted(k for k, v in owners.items() if len(v) > 1),
             "handWritten": {n: len(v) for n, v in hand.items()},
             "matches": [{"name": k, "condition": text[f][2], "C": text[f][1]} for k, f in sorted(used.items())]}
    print(json.dumps({k: v for k, v in audit.items() if k not in ("matches", "ambiguousNamesSkipped")}))
    if write:
        json.dump(out, open("public/data/step11-pathophysiology.json", "w"), ensure_ascii=False, separators=(",", ":"))
        json.dump(audit, open("docs/audits/step11-pathophysiology-20270101.json", "w"), ensure_ascii=False, indent=1)

main("--write" in sys.argv)
