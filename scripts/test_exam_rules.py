"""Owner rules (9 Dec 2026): EMQ sets 8-10 cases (existing 11-12 with 16 options allowed), 8-16 choices; no stored KFP practice copy outside the bank."""
import json, glob
sets = [s for f in sorted(glob.glob("exam-bank/exam-studio/emq-*.json")) for s in json.load(open(f))["items"]]
assert sets, "no EMQ sets"
for s in sets:
    n, o = len(s["vignettes"]), len(s["options"])
    assert 8 <= o <= 16, (s.get("sid"), "choices", o)
    assert 8 <= n <= (12 if o == 16 else 10), (s.get("sid"), "cases", n)
    for v in s["vignettes"]: assert 0 <= v["answer_index"] < o, s.get("sid")
short = sum(len(v["stem"].split()) < 45 for s in sets for v in s["vignettes"])
print("ok", len(sets), "sets; scenarios under 3 lines:", short)
