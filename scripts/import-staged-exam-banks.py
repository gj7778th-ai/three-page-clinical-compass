#!/usr/bin/env python3
"""College exam bank drafts (exam-bank-staging/banks/<exam>/*.json) -> exam-bank/exam-studio/college/.

Deterministic, no AI. Dry run by default; --write saves. Items keep their own ids (used as sid), so the main
bank (exam-bank/exam-studio/*.json, exam-bank/studio-original) is never renumbered or rewritten. Whole-batch checks:
items failing a gate are held and listed in drafts/exam-bank-held.json, never loaded.
Levels are practice labels shared by exam group (owner 16 Dec 2026): licensing 50/50/0, postgraduate 20/40/40.
"""
import json, glob, os, re, sys, hashlib, collections

SRC = "exam-bank-staging/banks"; OUT = "exam-bank/exam-studio/college"; HELD = "drafts/exam-bank-held.json"; CHUNK = 500
LEVELS = ["Moderate", "Difficult", "Very difficult"]
TAGS = {"fracgp": ["fracgp"], "acrrm": ["facrrm"], "amc": ["amc"], "plab": ["plab2"], "mrcgp": ["mrcgp"], "mccqe": ["mccqe"], "ccfp": ["ccfp"], "nzrex": ["nzrex", "frnzcgp"]}
LICENSING = {"amc", "plab", "mccqe", "nzrex"}
OVERSEAS = {"plab", "mrcgp", "mccqe", "ccfp", "nzrex"}
AU_ONLY = re.compile(r"\b(PBS|MBS|Medicare|Centrelink|AHPRA|RACGP|ACRRM|Therapeutic Guidelines|eTG|AMH|Australian|Australia|Aboriginal|Torres Strait|Royal Flying Doctor|RFDS|triple zero|Austroads|NDIS|My Health Record|WorkCover|Queensland|New South Wales|Tasmania|Northern Territory)\b")
# Throwaway distractors: choices nobody sensible would pick, which give the answer away.
ABSURD = re.compile(r"\b(permanent(ly)?|ignore|dismiss|regardless|unrelated|every (stable )?patient|all patients|no (action|follow[- ]up|treatment|assessment)|without (any )?(assessment|review|examination)|never|as routine|routine(ly)? .*first[- ]line|solely|encourage .*avoid|whenever convenient|close the case|reassure (only|and discharge)|indefinitely|do nothing|refuse|withhold all|stop all|delay(ed)? (until|for)|wait (for|until))\b", re.I)
NEEDS_PICTURE = re.compile(r"\b(shown|pictured|image|photograph|picture|figure|tracing|this (ECG|EEG|x-ray|radiograph|scan|film|strip|audiogram|rash|lesion))\b", re.I)
GENERIC_LEAD = re.compile(r"^(choose|select) the single best (answer|option)\.?$", re.I)

REGISTER = "drafts/exam-bank-pictures/register.json"   # checked pictures: CDN pointer, caption, credit, licence, source page, show case|after
PICS = json.load(open(REGISTER)) if os.path.exists(REGISTER) else {}
def pic(image_id):
    r = PICS.get(image_id) or {}
    return {"src": r["src"], "caption": r["caption"], "credit": r["credit"]} if r.get("src") else None

# Development-time repairs (scripts/repair-college-items.mjs): overlays keyed by item id; sources stay unchanged and every repaired item is gated again here.
FIX = {}; EMQ_FIX = {}
for _f in sorted(glob.glob("drafts/ai-generated/exam/college-fix-*.json")):
    _d = json.load(open(_f))
    for _r in _d.get("fix", []): FIX[_r["id"]] = _r
    for _r in _d.get("emq", []): EMQ_FIX[(_r["id"], _r["i"])] = _r["stem"]

def norm(s): return re.sub(r"[^a-z0-9]+", " ", str(s).lower()).strip()
def h(s): return int(hashlib.sha1(s.encode()).hexdigest()[:8], 16)
def level_for(bank, iid):
    x = h("level:" + iid) % 100
    if bank in LICENSING: return LEVELS[0] if x < 50 else LEVELS[1]
    return LEVELS[0] if x < 20 else LEVELS[1] if x < 60 else LEVELS[2]
def topic_of(q):
    t = q.get("domain") or q.get("category") or "Mixed general practice"
    return re.sub(r"^@", "", str(t)).split(" / ")[0].strip()

def live_keys():
    keys = set()
    for f in glob.glob("exam-bank/exam-studio/mcq-*.json") + ["exam-bank/studio-original/mcq.json"]:
        d = json.load(open(f)); rows = d if isinstance(d, list) else d.get("items", [])
        for it in rows: keys.add(norm(it.get("scenario") or it.get("stem") or "")[:220])
    return keys

def mcq(bank, q, seen, live):
    fix = FIX.get(q["id"])
    if fix:
        q = {**q, "stem": fix["stem"], "lead": fix.get("lead", q.get("lead", "")), **({"options": fix["options"]} if fix.get("options") else {}), **({"explanation": fix["explanation"]} if fix.get("explanation") else {})}
        if fix.get("options") and q.get("sourceKind") == "atlas_clinical_cue_derived": q["sourceKind"] = "atlas_clinical_cue_rewritten_as_case"
    opts = q.get("options"); a = q.get("answerIndex")
    if not (isinstance(opts, list) and len(opts) == 5 and isinstance(a, int) and 0 <= a < 5): return None, "answer key or option count invalid"
    if len({norm(o) for o in opts}) != 5: return None, "repeated answer choice"
    if not str(q.get("explanation", "")).strip(): return None, "no explanation"
    if q.get("sourceKind") == "atlas_clinical_cue_derived": return None, "clue-matching draft, not a full case (overlapping choices likely)"
    stem = str(q.get("stem", "")).strip(); lead = str(q.get("lead", "")).strip()
    visible = " ".join([stem, lead, *map(str, opts), str(q.get("explanation", ""))])
    if bank in OVERSEAS and AU_ONLY.search(visible): return None, "Australian-only wording in an overseas exam item"
    wrong = [str(o) for i, o in enumerate(opts) if i != a]
    if sum(1 for o in wrong if ABSURD.search(o)) >= 2: return None, "give-away answer choices"
    lens = [len(str(o)) for o in opts]
    if max(lens) > 2.5 * max(8, min(lens)): return None, "answer choices of very unequal length"
    if q.get("imageId") and NEEDS_PICTURE.search(stem + " " + lead): return None, "needs its picture before it can be answered"
    k = norm(stem)[:220] + "#" + "|".join(sorted(norm(o) for o in opts))
    if k in seen or norm(stem)[:220] in live: return None, "duplicate of another question"
    seen.add(k)
    scenario = stem if (not lead or GENERIC_LEAD.match(lead) or stem.rstrip().endswith("?")) else stem + "\n\n" + lead
    title = str(q.get("topic") or q.get("sourceTheme") or topic_of(q))
    lv = level_for(bank, q["id"])
    return {"id": q["id"], "sid": q["id"], "title": title, "topic": topic_of(q), "scenario": scenario, "options": [str(o) for o in opts],
            "correct_index": a, "explanation": str(q["explanation"]).strip(), "exams": TAGS[bank], "level": lv, "difficulty": lv.lower(),
            "source": "College practice bank (development draft)", "review": "AI-drafted, unreviewed",
            **({"short_stem": True} if len(scenario.split()) < 45 else {}),
            **({"image_id": q["imageId"]} if q.get("imageId") else {}),
            **({"review_image": pic(q["imageId"])} if q.get("imageId") and pic(q["imageId"]) else {}),
            "staged": {"exam": q.get("exam"), "kind": q.get("sourceKind"), "status": q.get("reviewStatus"), **({"repaired": True} if fix else {})}}, None

def emq(bank, s, seen):
    opts = s.get("options"); cases = s.get("items") or []
    if not (isinstance(opts, list) and 12 <= len(opts) <= 16): return None, "option list outside 12–16"
    if not 8 <= len(cases) <= 11: return None, "cases outside 8–11"
    if len({norm(o) for o in opts}) != len(opts): return None, "repeated option"
    if any(not isinstance(c.get("answerIndex"), int) or not 0 <= c["answerIndex"] < len(opts) or not str(c.get("stem", "")).strip() for c in cases): return None, "case key invalid"
    vis = " ".join([str(s.get("theme")), *map(str, opts), *[str(c.get("stem")) + " " + str(c.get("explanation", "")) for c in cases]])
    if bank in OVERSEAS and AU_ONLY.search(vis): return None, "Australian-only wording in an overseas exam item"
    k = norm(s.get("theme")) + "#" + norm(cases[0]["stem"])[:160]
    if k in seen: return None, "duplicate of another set"
    seen.add(k); lv = level_for(bank, s["id"])
    return {"id": s["id"], "sid": s["id"], "theme": str(s["theme"]), "title": str(s["theme"]), "topic": topic_of(s), "lead_in": str(s.get("instructions", "")).strip(),
            "options": [str(o) for o in opts], "vignettes": [{"stem": EMQ_FIX.get((s["id"], n)) or str(c["stem"]).strip(), "answer_index": c["answerIndex"], "brief_explanation": str(c.get("explanation", "")).strip(),
                          **(lambda r: {"img": r["src"], "caption": r["caption"] + " — " + r["credit"]} if r else {})(pic((c.get("image") or {}).get("imageId")))} for n, c in enumerate(cases)],
            "exams": TAGS[bank], "level": lv, "difficulty": lv.lower(), "source": "College practice bank (development draft)", "review": "AI-drafted, unreviewed",
            "staged": {"exam": s.get("exam"), "kind": s.get("sourceKind"), "status": s.get("reviewStatus")}}, None

def main(write):
    out = {"mcq": [], "emq": []}; held = []; seen = set(); live = live_keys(); ids = set()
    stats = collections.Counter(); reasons = collections.Counter()
    for f in sorted(glob.glob(f"{SRC}/*/*.json")):
        bank = f.split("/")[-2]; d = json.load(open(f))
        for kind, fn, fmt in (("mcqs", lambda q: mcq(bank, q, seen, live), "mcq"), ("emqs", lambda q: emq(bank, q, seen), "emq")):
            for q in d.get(kind) or []:
                if q["id"] in ids: sys.exit(f"duplicate id {q['id']}: nothing written")
                ids.add(q["id"]); it, why = fn(q)
                if it: out[fmt].append(it); stats[(bank, fmt, "loaded")] += 1
                else: held.append({"id": q["id"], "exam": bank, "format": fmt, "reason": why, "file": f}); reasons[why] += 1; stats[(bank, fmt, "held")] += 1
        for kind, why in (("kfps", "option count does not meet the KFP standard (2 answers → 8 options … 6 → 16)"), ("cces", "station needs 4–5 structured tasks before it can be played"), ("osces", "station needs structured tasks before it can be played")):
            for q in d.get(kind) or []:
                held.append({"id": q["id"], "exam": bank, "format": kind[:-1], "reason": why, "file": f}); reasons[why] += 1; stats[(bank, kind[:-1], "held")] += 1
    index = {"formats": {}}
    for fmt, items in out.items():
        items.sort(key=lambda it: it["id"])
        chunks = [items[i:i + CHUNK] for i in range(0, len(items), CHUNK)]
        index["formats"][fmt] = {"count": len(items), "cases": sum(len(it.get("vignettes", [])) for it in items) if fmt == "emq" else len(items), "chunks": len(chunks),
                                 "levels": {l: sum(1 for it in items if it["level"] == l) for l in LEVELS}}
        if write:
            os.makedirs(OUT, exist_ok=True)
            for c, chunk in enumerate(chunks):
                json.dump({"format": fmt, "items": chunk}, open(f"{OUT}/{fmt}-{c+1:03d}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    if write:
        for old in glob.glob(f"{OUT}/*.json"):
            m = re.match(r"(mcq|emq)-(\d+)\.json$", os.path.basename(old))
            if m and int(m.group(2)) > index["formats"][m.group(1)]["chunks"]: os.remove(old)
        json.dump(index, open(f"{OUT}/index.json", "w"), indent=1)
        json.dump({"held": held, "reasons": dict(reasons)}, open(HELD, "w"), ensure_ascii=False, indent=1)
    for k in sorted(stats): print(*k, stats[k])
    print("held reasons:"); [print(" ", v, k) for k, v in reasons.most_common()]
    print(json.dumps(index)); print("short stems loaded:", sum(1 for it in out["mcq"] if it.get("short_stem")), "| picture questions loaded as text:", sum(1 for it in out["mcq"] if it.get("image_id")))
    print("repaired by overlay:", sum(1 for it in out["mcq"] if it["staged"].get("repaired")), "MCQ loaded |", len(EMQ_FIX), "EMQ case stems")
    print("pictures attached:", sum(1 for it in out["mcq"] if it.get("review_image")), "MCQ,", sum(1 for it in out["emq"] for v in it["vignettes"] if v.get("img")), "EMQ cases")
    print("WRITTEN" if write else "dry run (use --write)")

if __name__ == "__main__": main("--write" in sys.argv)
