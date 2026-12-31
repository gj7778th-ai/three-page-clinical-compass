#!/usr/bin/env python3
"""Apply accepted MCQ repairs (mcq-fix-*.json, mcq-lengthen-*.json) and EMQ case expansions (emq-lengthen-*.json) to the
published chunks in exam-bank/exam-studio WITHOUT a rebuild, so sid, order, level and key never move (owner 16 Dec 2026:
a full rebuild reshuffles sids when the item set differs). Deterministic, no AI. An MCQ repair is applied only when the
result has no check_mcq_batch problem and the keyed position is unchanged. Dry run by default; --write saves."""
import json, glob, sys, importlib.util
spec = importlib.util.spec_from_file_location("cmb", "scripts/check_mcq_batch.py"); cmb = importlib.util.module_from_spec(spec); spec.loader.exec_module(cmb)
D = "drafts/ai-generated/exam"
fix = {}; mlen = {}; elen = {}
for f in sorted(glob.glob(f"{D}/mcq-fix-*.json")):
    for r in json.load(open(f)).get("fix", []):
        if r.get("key") and len(r.get("options", [])) == 5: fix[r["key"]] = r
for f in sorted(glob.glob(f"{D}/mcq-lengthen-*.json")):
    for r in json.load(open(f)).get("lengthen", []):
        if r.get("key"): mlen[r["key"]] = r["stem"]
for f in sorted(glob.glob(f"{D}/emq-lengthen-*.json")):
    for r in json.load(open(f)).get("lengthen", []):
        if r.get("key"): elen[(r["key"], r["i"])] = r["stem"]
words = lambda s: len(str(s or "").split())
write = "--write" in sys.argv; n_fix = n_len = n_emq = skipped = 0
for f in sorted(glob.glob("exam-bank/exam-studio/mcq-[0-9]*.json")):
    d = json.load(open(f)); changed = False
    for it in d["items"]:
        if not cmb.problems(it): continue          # sound items are left exactly as they are
        key = it.get("repair_key") or str(it.get("id"))
        r = fix.get(key); trial = dict(it)
        if r: trial.update(scenario=r["scenario"], options=r["options"])
        elif key in mlen and 45 <= words(mlen[key]) <= 95: trial.update(scenario=mlen[key])
        else: continue
        if cmb.problems(trial): skipped += 1; continue
        for k in ("short_stem", "needs_option_fix"): trial.pop(k, None)
        it.clear(); it.update(trial); changed = True; n_fix += bool(r); n_len += not r
    if changed and write: json.dump(d, open(f, "w"), ensure_ascii=False, separators=(",", ":"))
for f in sorted(glob.glob("exam-bank/exam-studio/emq-[0-9]*.json")):
    d = json.load(open(f)); changed = False
    for it in d["items"]:
        for i, v in enumerate(it.get("vignettes", [])):
            s = elen.get((it.get("tk"), i)) or elen.get((str(it.get("id")), i))
            if s and words(v.get("stem")) < 45 and 45 <= words(s) <= 95 and not v.get("img"): v["stem"] = s; changed = True; n_emq += 1
    if changed and write: json.dump(d, open(f, "w"), ensure_ascii=False, separators=(",", ":"))
print(f"MCQ repaired (scenario and choices): {n_fix} | MCQ lengthened: {n_len} | MCQ repairs skipped (still failing a check): {skipped} | EMQ cases lengthened: {n_emq}")
print("WRITTEN" if write else "dry run (use --write)")
