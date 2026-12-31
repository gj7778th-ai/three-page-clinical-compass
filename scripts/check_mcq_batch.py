"""Pre-import MCQ gate (owner 11 Dec 2026). Flags scenarios under 3 lines (<45 words) or over 95 words,
uneven answer choices, and any change to an existing question's correct answer text.
Existing problems are reported; new or worsened problems and any answer change stop the import."""
import json, glob, re

def words(s): return len(str(s or "").split())

def problems(it):
    out, w = [], words(it.get("scenario"))
    if w < 45: out.append(f"scenario under 3 lines ({w} words)")
    if w > 95: out.append(f"scenario too long ({w} words)")
    o = [str(x) for x in it.get("options") or []]
    if len(o) != 5: out.append(f"{len(o)} choices, not 5")
    if o:
        L = [len(x) for x in o]
        if max(L) > 90: out.append("a choice over 90 characters")
        if max(L) > 2.5 * max(1, min(L)): out.append("choice lengths uneven")
        if len({re.sub(r"\W+", " ", x).strip().lower() for x in o}) < len(o): out.append("duplicate choices")
        ci = it.get("correct_index")
        if isinstance(ci, int) and 0 <= ci < len(o) and len(o) > 2:
            rest = sorted(L[:ci] + L[ci + 1:])
            if L[ci] > 1.6 * rest[-1] and L[ci] - rest[-1] > 15: out.append("correct answer is clearly the longest")
    return out

def kind(r): return re.sub(r"\s*\(.*\)", "", r).strip()

def answer(it):
    o, ci = it.get("options") or [], it.get("correct_index")
    return str(o[ci]).strip() if isinstance(ci, int) and 0 <= ci < len(o) else None

def snapshot(out_dir="exam-bank/exam-studio"):
    snap = {}
    for f in sorted(glob.glob(f"{out_dir}/mcq-*.json")):
        for it in json.load(open(f))["items"]:
            if it.get("repair_key"): snap[it["repair_key"]] = {"answer": answer(it), "problems": set(problems(it))}
    return snap

def check(items, snap):
    """Returns (blocking, existing): lists of (key, reason)."""
    blocking, existing = [], []
    for it in items:
        k = it.get("repair_key") or str(it.get("id"))
        p, old = problems(it), snap.get(k)
        if old and old["answer"] is not None and answer(it) != old["answer"] and not it.get("fixed_answer"):
            blocking.append((k, f"correct answer changed: {old['answer']!r} -> {answer(it)!r}"))
        had = {kind(r) for r in old["problems"]} if old else set()
        for r in p:
            (existing if kind(r) in had else blocking).append((k, r))
    return blocking, existing

def report(blocking, existing):
    print(f"MCQ check: {len(blocking)} blocking, {len(existing)} existing problems")
    for k, r in blocking[:40]: print("  BLOCK", k, "-", r)
    kinds = {}
    for _, r in existing: kinds[re.sub(r"\(.*\)", "", r).strip()] = kinds.get(re.sub(r"\(.*\)", "", r).strip(), 0) + 1
    for r, n in sorted(kinds.items()): print(f"  existing: {n} x {r}")
