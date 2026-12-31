#!/usr/bin/env python3
"""DEVELOPMENT ONLY. Deterministically merge every uploaded Exam Studio batch (question_bank*.json)
plus drafts/ai-generated/exam/*.json into exam-bank/exam-studio/: de-duplicate by normalised stem,
seeded option shuffle, 40/40/20 difficulty levels, chunked files + index.json. No AI calls.
Usage: python3 scripts/import-exam-studio.py <dir-with-extracted-batches> [more dirs]"""
import json, glob, os, re, sys, random, hashlib
FMT = ["mcq", "emq", "kfp", "stamps", "cce", "osce"]
LEVELS = ["Moderate", "Difficult", "Very difficult"]
OUT = os.environ.get("EXAM_OUT", "exam-bank/exam-studio"); CHUNK = 250  # EXAM_OUT: rebuild into a scratch folder for comparison
REPORT_ONLY = False

RESULTS = re.compile(r"""\d\s*(mmol|µmol|umol|mg|g/L|g/dL|U/L|IU|%|x\s?10|×\s?10|mL/min|ng|pmol|mIU|kPa)|\b(CT|MRI|ECG|X-ray|x-ray|CXR|ultrasound|scan|biopsy|culture|serology|blood tests?|bloods|FBC|LFTs?|eGFR|HbA1c|TSH|CRP|ESR|troponin|INR|urinalysis|dipstick|swab|PCR|spirometry|FEV1)\b[^.]{0,40}\b(shows?|showed|reveals?|revealed|demonstrates?|is|are|was|were|returns?|positive|negative|normal|raised|elevated|low|high)\b""", re.I)
BLUEPRINT = re.compile(r"[^.;\n]*(curricul|blueprint|\bAMC\b|\bGMC\b|\bcolleges?\b)[^.;\n]*[.;]?\s*", re.I)
SKIPK = {"id", "sid", "source", "source_status", "derived_from", "review", "review_status", "tags", "atlas_link"}
MARK = re.compile(r"(?:Question|Stage|Q)\s?\d\s*[:.)]\s*", re.I)
def split_kfp(it):
    """Pull embedded questions out of a KFP case (Question/Stage N:, or a '?' sentence before 'Further information') so each shows clearly."""
    sc = str(it.get("scenario", ""))
    segs = re.split(r"\s*\n*\s*Further information\s*:\s*", sc, flags=re.I)
    out, intro = [], ""
    for n, seg in enumerate(segs):
        m = MARK.search(seg)
        if m:
            e = re.search(r"[?.](\s|$)", seg[m.end():]); end = m.end() + (e.end() if e else len(seg) - m.end())
            before, prompt, after = seg[:m.start()], seg[m.end():end], seg[end:]
        else:
            qs = list(re.finditer(r"[^.?!\n]*\?", seg))
            if not qs: before, prompt, after = seg, "", ""
            else: q = qs[-1]; before, prompt, after = seg[:q.start()], q.group(0), seg[q.end():]
        before, prompt, after = before.strip(), prompt.strip(), after.strip()
        if n == 0: intro = before; info = after
        else: info = (before + ("\n" + after if after else "")).strip()
        if prompt: out.append({"info": info, "prompt": prompt})
        elif out: out[-1]["info"] = (out[-1]["info"] + "\n" + info).strip()
        else: intro = (intro + "\n" + info).strip()
    if len(out) < 2: return
    it["scenario"] = intro
    it["questions"] = out

def strip_blueprint(x):
    if isinstance(x, dict):
        for k, v in list(x.items()):
            if k in SKIPK: continue
            if isinstance(v, str):
                n = BLUEPRINT.sub("", v).strip()
                if n != v: x[k] = n or v if k in ("scenario", "stem", "answer_text") else n
            else: strip_blueprint(v)
    elif isinstance(x, list):
        for i, v in enumerate(x):
            if isinstance(v, str) and BLUEPRINT.search(v): x[i] = BLUEPRINT.sub("", v).strip() or v
            else: strip_blueprint(v)

def tidy_stem(s):
    s = re.sub(r"(?im)^\s*(presentation|examination|history|findings|vitals)\s*:\s*", "", str(s))
    s = re.sub(r"\s*\n+\s*", "; ", s.strip())
    s = re.sub(r"\s{2,}", " ", s).replace(":;", ":").replace("; ;", ";")
    return s

def norm(s): return re.sub(r"[^a-z0-9]+", " ", str(s).lower()).strip()[:220]
def key(fmt, it):
    if fmt == "emq": return norm(it.get("theme", "")) + "|" + norm(" ".join(v.get("stem", "") for v in it.get("vignettes", [])))
    for f in ("scenario", "stem", "brief", "candidate_task", "title"):
        v = it.get(f)
        if v: return norm(json.dumps(v) if not isinstance(v, str) else v)
    return ""
def seed(s): return int(hashlib.sha1(s.encode()).hexdigest()[:8], 16)

def shuffle_opts(it, idx_field, multi=False):
    opts = it.get("options")
    if not isinstance(opts, list) or len(opts) < 2: return
    r = random.Random(seed(json.dumps(opts)))
    order = list(range(len(opts))); r.shuffle(order)
    it["options"] = [opts[i] for i in order]
    inv = {o: n for n, o in enumerate(order)}
    if multi: it[idx_field] = sorted(inv[i] for i in it.get(idx_field, []) if i in inv)
    elif isinstance(it.get(idx_field), int) and it[idx_field] in inv: it[idx_field] = inv[it[idx_field]]
    obo = it.get("option_by_option_v4")
    if isinstance(obo, list) and len(obo) == len(order): it["option_by_option_v4"] = [obo[i] for i in order]

def apply_mcq_fix(it, r):
    """Flagged-MCQ repairs were written against the PUBLISHED (shuffled) choice order, position for position.
    Move the key and per-choice notes into that order first, so the keyed answer stays the same answer (15 Dec 2026:
    replacing the choices without this left the key pointing at an unrelated choice)."""
    opts = it.get("options")
    if isinstance(opts, list) and len(opts) == len(r["options"]):
        order = list(range(len(opts))); random.Random(seed(json.dumps(opts))).shuffle(order)
        inv = {o: n for n, o in enumerate(order)}
        if isinstance(it.get("correct_index"), int) and it["correct_index"] in inv: it["correct_index"] = inv[it["correct_index"]]
        obo = it.get("option_by_option_v4")
        if isinstance(obo, list) and len(obo) == len(order):
            # Notes written before the repair follow the old order; notes written after it already follow the repaired order.
            # A single "Correct:" note must sit on the keyed choice; between two orders that both fit (or notes with no such
            # marker) keep the one whose wording overlaps its own choice more. Notes that fit neither order are dropped,
            # so a note is never shown under the wrong choice.
            mark = lambda notes: [i for i, x in enumerate(notes) if isinstance(x, str) and re.match(r"\s*correct\b", x, re.I)]
            tk = lambda t: {w for w in norm(t).split() if len(w) > 3}
            fit = lambda notes: sum(len(tk(n) & tk(o)) for n, o in zip(notes, r["options"]))
            moved, ci = [obo[i] for i in order], it.get("correct_index")
            ok = [n for n in (moved, obo) if len(mark(n)) != 1 or mark(n) == [ci]]
            if ok: it["option_by_option_v4"] = max(ok, key=fit)
            else: it.pop("option_by_option_v4"); it["notes_dropped"] = True
    it["scenario"], it["options"], it["fixed_answer"] = r["scenario"], r["options"], True

KFP_LADDER = {1: 8, 2: 8, 3: 10, 4: 12, 5: 14, 6: 16}  # owner standard 9 Dec 2026: options by number of answers

def pad_key(it):
    return (str(it.get("title", "")) + "|" + str(it.get("scenario", ""))[:120])[:200]

def apply_lengthened(pools, lengthened):
    """Apply valid expansions after case additions and legacy refits, never before them."""
    for fmt in ("emq", "mcq"):
        for it in pools[fmt].values():
            if fmt == "emq":
                for i, vignette in enumerate(it.get("vignettes", [])):
                    stem = lengthened[fmt].get((it.get("tk"), i)) or lengthened[fmt].get((str(it.get("id")), i))  # sets without a tk are keyed by their own id
                    if stem and 45 <= len(stem.split()) <= 95: vignette["stem"] = stem
            else:
                stem = lengthened[fmt].get((it.get("repair_key"), 0)) or lengthened[fmt].get((str(it.get("id", it.get("sid"))), 0))
                if stem and 45 <= len(stem.split()) <= 95: it["scenario"] = stem

def apply_pads(pools, pads):
    """Append options without changing answer indices; match the final stem too."""
    for fmt in ("emq", "kfp", "mcq"):
        for it in pools[fmt].values():
            additions = pads[fmt].get(it.get("tk") if fmt == "emq" else it.get("repair_key"), [])
            if fmt != "emq": additions = additions + pads[fmt].get(pad_key(it), [])
            if not isinstance(it.get("options"), list): continue
            want = 16 if fmt == "emq" else 5 if fmt == "mcq" else KFP_LADDER.get(len(it.get("correct_indices") or []), 16)
            have = {str(option).lower() for option in it["options"]}
            for option in additions:
                if len(it["options"]) >= want: break
                if str(option).lower() not in have:
                    it["options"].append(option); have.add(str(option).lower())
            detail = it.get("option_by_option_v4")
            if isinstance(detail, list) and len(detail) < len(it["options"]):
                it["option_by_option_v4"] = detail + ["Plausible but not the best choice here."] * (len(it["options"]) - len(detail))

def apply_explanations(pools):
    """Per-option notes (explain-*.json, owner 11 Dec 2026) for repaired items; keys, options and order untouched."""
    ex = {}
    for f in sorted(glob.glob("drafts/ai-generated/exam/explain-*.json")):
        for r in json.load(open(f)).get("explain", []): ex[str(r["key"])] = r
    for fmt in ("mcq", "kfp", "emq"):
        for it in pools[fmt].values():
            r = ex.get(str(it.get("tk") if fmt == "emq" else it.get("repair_key")))
            if not r: continue
            if fmt == "emq":
                vs, nm = it.get("vignettes", []), r.get("nearest_miss") or []
                if len(nm) == len(vs):
                    for v, x in zip(vs, nm): v["nearest_miss"] = x
            elif isinstance(it.get("options"), list) and len(r.get("option_by_option_v4") or []) == len(it["options"]):
                it["option_by_option_v4"] = r["option_by_option_v4"]

def apply_rewrites(pools):
    """Rewritten StAMPS stations and expanded KFP/CCE/OSCE briefs (rewrite-*.json, owner 11 Dec 2026); keys, options and marking untouched.
    Returns overlays for original StAMPS rows (key orig:<id>), which stay byte-preserved in exam-bank/studio-original."""
    rw = {}
    for f in sorted(glob.glob("drafts/ai-generated/exam/rewrite-*-*.json")):
        if "-done" in f or "-tries" in f: continue
        for r in json.load(open(f)).get("rewrite", []): rw[str(r["key"])] = r
    for fmt in ("stamps", "kfp", "cce", "osce"):
        for it in pools[fmt].values():
            r = rw.get(str(it.get("repair_key") or it.get("id") or it.get("sid")))
            if not r: continue
            field = next((k for k in ("scenario", "brief", "case", "stem") if it.get(k)), "scenario")
            it.setdefault("original_brief", it.get(field, ""))
            it[field] = r["scenario"]
            if fmt == "stamps" and len(r.get("tasks") or []) == 3: it["tasks"] = r["tasks"]
    return {k[5:]: {"scenario": v["scenario"], "tasks": v["tasks"]} for k, v in rw.items() if k.startswith("orig:") and len(v.get("tasks") or []) == 3}

def trim_kfp(it, cap=None):
    """KFP choices follow the ladder (2→8 … 6→16): drop surplus distractors (last first), keep keyed answers."""
    opts, keyed = it.get("options"), set(it.get("correct_indices") or [])
    if cap is None: cap = KFP_LADDER.get(len(keyed), 16)
    if not isinstance(opts, list) or len(opts) <= cap or len(keyed) >= cap: return
    drop = [i for i in reversed(range(len(opts))) if i not in keyed][:len(opts) - cap]
    keep = [i for i in range(len(opts)) if i not in drop]
    new = {o: n for n, o in enumerate(keep)}
    it["options"] = [opts[i] for i in keep]
    it["correct_indices"] = sorted(new[i] for i in keyed if i in new)
    obo = it.get("option_by_option_v4")
    if isinstance(obo, list) and len(obo) == len(opts): it["option_by_option_v4"] = [obo[i] for i in keep]

def valid(fmt, it):
    if fmt == "mcq": return isinstance(it.get("options"), list) and len(it["options"]) >= 3 and isinstance(it.get("correct_index"), int) and 0 <= it["correct_index"] < len(it["options"])
    if fmt == "kfp": return isinstance(it.get("options"), list) and it.get("correct_indices") and all(0 <= i < len(it["options"]) for i in it["correct_indices"])
    if fmt == "emq": return isinstance(it.get("options"), list) and len(it.get("vignettes", [])) >= 2 and all(isinstance(v.get("answer_index"), int) and 0 <= v["answer_index"] < len(it["options"]) for v in it["vignettes"])
    return bool(it.get("title"))

def hint(it):
    d = str(it.get("difficulty", "")).lower()
    if "very" in d or "advanced" in d: return 2
    if "complex" in d or "difficult" in d: return 1
    return None

def plausible_mcq(it):
    """Same gate as plausibleMcq in generate-exam-items.mjs: long stem, options of similar length."""
    lens = [len(str(o)) for o in it.get("options", [])]
    return len(str(it.get("scenario", "")).split()) >= 1 and lens and max(lens) <= 2.5 * max(8, min(lens))  # owner 15 Dec 2026: short stems load, tagged short_stem

def bank_items():
    """Former Exam Bank units (public/exam/*.json) mapped into Exam Studio shapes, so both live in one bank."""
    out = {f: [] for f in FMT}
    for f in sorted(glob.glob("public/exam/*.json")):
        if f.endswith("index.json"): continue
        try: u = json.load(open(f))
        except Exception: continue
        topic = u.get("topic", "")
        for m in u.get("mcq", []):
            out["mcq"].append({"title": topic, "scenario": m["stem"], "options": m["options"], "correct_index": m["answer"], "explanation": m.get("why", ""), "topic": topic, "source": "Exam Bank", **({"illustration": {"src": m["img"], "caption": m.get("caption", "")}} if m.get("img") else {})})
        for k in u.get("kfp", []):
            for n, q in enumerate(k.get("questions", [])):
                out["kfp"].append({"title": f"{k['title']} – Q{n+1}", "scenario": k["stem"], "task": f"{q['q']} (select up to {q['max']})", "options": q["options"], "correct_indices": q["answers"], "explanation": q.get("why", ""), "topic": topic, "source": "Exam Bank", **({"illustration": {"src": k["img"], "caption": k.get("caption", "")}} if k.get("img") else {})})
        for c in u.get("cce", []):
            out["cce"].append({"title": c["title"], "scenario": c["brief"], "candidate_tasks": c.get("tasks", []), "examiner_checklist": c.get("examiner", []), "examiner_domains": c.get("domains", []), "model_answer": "; ".join(c.get("examiner", [])), "topic": topic, "source": "Exam Bank"})
        for e in u.get("emq", []) or []:
            out["emq"].append({"theme": e["theme"], "options": e["options"], "vignettes": [{"stem": v["stem"], "answer_index": v["answer"], "brief_explanation": v.get("why", ""), **({"img": v["img"], "caption": v.get("caption", "")} if v.get("img") else {})} for v in e.get("vignettes", [])], "topic": topic, "source": "Exam Bank"})
    return out

def main(dirs):
    pools = {f: {} for f in FMT}; repl = {f: [] for f in FMT}
    files = sorted(set(sum([glob.glob(os.path.join(d, "**", "*.json"), recursive=True) for d in dirs + ["drafts/ai-generated/exam"]], [])))
    for f in files:
        try: d = json.load(open(f))
        except Exception: continue
        if not isinstance(d, dict): continue
        for fmt in FMT:
            for it in d.get(fmt, []) if isinstance(d.get(fmt), list) else []:
                if not isinstance(it, dict) or not valid(fmt, it): continue
                if fmt == "mcq" and "ai-generated" in f and not it.get("owner_ebm") and not plausible_mcq(it): continue
                if it.get("replaces_scenario"):  # owner (1 Dec 2026): keep original CCE/OSCE format; upgrades only with EXAM_UPGRADES=1
                    if os.environ.get("EXAM_UPGRADES") == "1": repl[fmt].append(it)
                    continue
                k = key(fmt, it)
                if k and k not in pools[fmt]:
                    it.setdefault("repair_key", fmt + ":" + hashlib.sha256(k.encode()).hexdigest())
                    pools[fmt][k] = it
    for fmt, its in bank_items().items():
        for it in its:
            if not valid(fmt, it): continue
            k = key(fmt, it)
            if k and k not in pools[fmt]:
                it.setdefault("repair_key", fmt + ":" + hashlib.sha256(k.encode()).hexdigest())
                pools[fmt][k] = it
    # Upgraded stations replace their original in place (same topic); original key taken from replaces_scenario.
    for fmt in FMT:
        for it in repl[fmt]:
            ok_ = norm(it["replaces_scenario"])
            if ok_ not in pools[fmt]:
                ok_ = next((k for k, v in pools[fmt].items() if v.get("upgraded") and norm(v.get("replaces_scenario") or "") == norm(it["replaces_scenario"])), ok_)
            if ok_ not in pools[fmt]:
                t = it.get("replaces_title") or it["replaces_scenario"]
                ok_ = next((k for k, v in pools[fmt].items() if not v.get("upgraded") and v.get("title") == t), ok_)
            if ok_ in pools[fmt]: pools[fmt][ok_] = it
            else:
                k = key(fmt, it)
                if k and k not in pools[fmt]: pools[fmt][k] = it
    # EMQ lead-ins (question type) added by generate-exam-items.mjs --emq-leadin; later files win.
    fixes = {}
    for f in sorted(glob.glob("drafts/ai-generated/exam/emq-fix-*.json")):
        for r in json.load(open(f)).get("emq_fix", []): fixes[r["replaces_key"]] = r
    for k, it in list(pools["emq"].items()):
        fx = fixes.get((str(it.get("theme", "")) + "|" + str((it.get("vignettes") or [{}])[0].get("stem", "")))[:160])
        if fx:
            it.update({x: fx[x] for x in ("question_type", "lead_in", "options", "vignettes")}); it.pop("mixed_options", None); it["fixed"] = True
    # EMQ option extension (8-15 choices): append same-type options; answer_index stays valid.
    ext = {}
    for f in sorted(glob.glob("drafts/ai-generated/exam/emq-extend-*.json")):
        for r in json.load(open(f)).get("emq_extend", []): ext[(r["theme"], r["first"])] = r["add"]
    for it in pools["emq"].values():
        add = ext.get((str(it.get("theme", "")), str((it.get("options") or [""])[0])))
        if add and len(it["options"]) < 8:
            have = {o.lower() for o in it["options"]}
            it["options"] = it["options"] + [o for o in add if o.lower() not in have][:15 - len(it["options"])]
    tags = {}
    for f in sorted(glob.glob("drafts/ai-generated/exam/emq-leadin-*.json")):
        if f.endswith("done.json"): continue
        for r in json.load(open(f)).get("emq_leadin", []): tags[r["key"]] = r
    for it in pools["emq"].values():
        t = tags.get((str(it.get("theme", "")) + "|" + str((it.get("vignettes") or [{}])[0].get("stem", "")))[:160])
        if t and not it.get("lead_in"):
            it["lead_in"], it["question_type"] = t["lead_in"], t["question_type"]
            if t.get("mixed_options"): it["mixed_options"] = True
        if it.get("lead_in") and not it.get("question_type"):  # uploaded sets already carry a lead-in
            l = it["lead_in"].lower()
            it["question_type"] = "diagnosis" if "diagnos" in l else "investigation" if "investig" in l or "test" in l else "treatment" if "drug" in l or "medic" in l or "treat" in l else "management"
    # EMQ scenario trimming: deterministic tidy, then shortened stems from --emq-trim (keyed by set key + case index).
    trims = {}
    for f in sorted(glob.glob("drafts/ai-generated/exam/emq-trim-*.json")):
        for r in json.load(open(f)).get("emq_trim", []): trims[(r["key"], r["i"])] = r["stem"]
    for it in pools["emq"].values():
        for v in it.get("vignettes", []): v["stem"] = tidy_stem(v.get("stem", ""))
        k0 = (str(it.get("theme", "")) + "|" + str((it.get("vignettes") or [{}])[0].get("stem", "")))[:160]
        it["tk"] = k0
        for i, v in enumerate(it.get("vignettes", [])):
            t = trims.get((k0, i))
            if t and len(t.split()) <= 50: v["stem"] = t
    # MCQ scenario trims (--mcq-trim, keyed by id) and removal of curriculum/blueprint/college mentions everywhere.
    mt = {}
    for f in sorted(glob.glob("drafts/ai-generated/exam/mcq-trim-*.json")):
        for r in json.load(open(f)).get("mcq_trim", []): mt[r["key"]] = r["stem"]
    for it in pools["mcq"].values():
        t = mt.get(str(it.get("id", it.get("sid"))))
        if t and len(t.split()) <= 50: it["scenario"] = t
    # Lengthened scenarios (--lengthen, owner 9 Dec 2026: 3-6 lines, 45-95 words) win over earlier trims.
    LN = {}
    for fmt in ("emq", "mcq"):
        ln = LN[fmt] = {}
        for f in sorted(glob.glob(f"drafts/ai-generated/exam/{fmt}-lengthen-*.json")):
            for r in json.load(open(f)).get("lengthen", []): ln[(r["key"], r["i"])] = r["stem"]
    # Extra distractors (--pad, owner standard 9 Dec 2026): appended so keyed answers keep their indices.
    pads = {}
    for fmt in ("emq", "kfp", "mcq"):
        pad = pads[fmt] = {}
        for f in sorted(glob.glob(f"drafts/ai-generated/exam/pad-{fmt}-*.json")):
            for r in json.load(open(f)).get("pad", []): pad.setdefault(r["key"], []).extend(r["add"])
    apply_pads(pools, pads)
    for fmt in FMT:
        for it in pools[fmt].values(): strip_blueprint(it)
    # Station openings: remove diagnosis-from-result wording only (--station-unspoil), keyed by format+id+field.
    for f in sorted(glob.glob("drafts/ai-generated/exam/station-unspoil-*.json")):
        for r in json.load(open(f)).get("station_unspoil", []):
            for it in pools.get(r["fmt"], {}).values():
                if r.get("id") is not None and str(it.get("id")) == str(r["id"]) and isinstance(it.get(r["field"]), str): it[r["field"]] = r["text"]
    # Over-long case narratives shortened by --case-trim (story only; reports untouched), keyed by format + id or title + field.
    for f in sorted(glob.glob("drafts/ai-generated/exam/case-trim-*.json")):
        for r in json.load(open(f)).get("case_trim", []):
            for it in pools.get(r["fmt"], {}).values():
                if ((r.get("id") is not None and str(it.get("id")) == str(r["id"])) or (r.get("id") is None and it.get("title") == r.get("title"))) and isinstance(it.get(r["field"]), str): it[r["field"]] = r["text"]
    # Story refits (--refit): MCQ/EMQ 35-60 words, KFP 70-130 (200 with appended material), vitals/results/medicines as facts[] dot points. Applied last; answers untouched.
    rf = {}
    for f in sorted(glob.glob("drafts/ai-generated/exam/refit-*.json")):
        for r in json.load(open(f)).get("refit", []): rf[(r["fmt"], str(r["key"]), r["i"])] = r
    for it in pools["emq"].values():
        for i, v in enumerate(it.get("vignettes", [])):
            r = rf.get(("emq", str(it.get("tk")), i))
            if (it.get("tk"), i) in LN["emq"]: continue  # 3-6 line rewrite wins over older 35-60 word refits
            if r and 35 <= len(r["stem"].split()) <= 95: v["stem"] = r["stem"]; v["facts"] = r["facts"]
    for fmt, lo, hi in (("mcq", 35, 95), ("kfp", 70, 200)):
        for it in pools[fmt].values():
            r = rf.get((fmt, str(it.get("repair_key")), 0)) or rf.get((fmt, str(it.get("id") or it.get("title")), 0))
            if fmt == "mcq" and ((it.get("repair_key"), 0) in LN["mcq"] or (str(it.get("id", it.get("sid"))), 0) in LN["mcq"]): continue
            if r and lo <= len(r["stem"].split()) <= hi: it["scenario"] = r["stem"]; it["facts"] = r["facts"]
    # Owner plan 9 Dec 2026 (scripts/fix-exam-gaps.mjs): 2-choice KFPs gain 8 distractors; short EMQ sets gain cases.
    kx = {}
    for f in sorted(glob.glob("drafts/ai-generated/exam/kfp-extend-*.json")):
        for r in json.load(open(f)).get("kfp_extend", []): kx[r["key"]] = r
    for it in pools["kfp"].values():
        r = kx.get(str(it.get("title", "")) + "|" + str(it.get("scenario", ""))[:120])
        if r and len(it.get("options") or []) <= 3:
            have = {o.lower() for o in it["options"]}
            it["options"] = it["options"] + [o for o in r["add"] if o.lower() not in have]
            if not it.get("explanation"): it["explanation"] = r.get("explanation", "")
            if r.get("option_by_option_v4"): it["option_by_option_v4"] = r["option_by_option_v4"]
            it["review"] = "AI-drafted, unreviewed"
    ec = {}
    for f in sorted(glob.glob("drafts/ai-generated/exam/emq-addcases-*.json")):
        for r in json.load(open(f)).get("emq_addcases", []): ec[r["key"]] = r["cases"]
    for it in pools["emq"].values():
        c = ec.get(it.get("tk"))
        if c and len(it.get("vignettes", [])) < 8:
            it["vignettes"] = it["vignettes"] + [v for v in c if v["answer_index"] < len(it["options"])][:10 - len(it["vignettes"])]
    # KFP: show each embedded question on its own with its own options (kfp-split-*.json groups, keyed by id/title).
    groups = {}
    for f in sorted(glob.glob("drafts/ai-generated/exam/kfp-split-*.json")):
        for r in json.load(open(f)).get("kfp_split", []): groups[r["key"]] = r["groups"]
    for it in pools["kfp"].values():
        split_kfp(it)
        if isinstance(it.get("task"), str): it["task"] = re.sub(r"\s*\(?\s*indices are zero-based\s*\)?\.?", "", it["task"], flags=re.I).strip()
        g = groups.get(str(it.get("id") or it.get("title")))
        if it.get("questions") and g and len(g) == len(it["questions"]):
            for q, gi in zip(it["questions"], g): q["options"] = gi
    _moved = {x["id"] for x in json.load(open("exam-bank/studio-original/mcq.json")) if x.get("fromKfp")}
    for k in [k for k, it in pools["kfp"].items() if it.get("id") in _moved]: pools["kfp"].pop(k)  # their original became an MCQ
    # Owner (6 Dec 2026): single-answer KFP cases are MCQs; move them (stem = case + task, 5 options keeping the key).
    for k in [k for k, it in pools["kfp"].items() if not it.get("questions") and len(it.get("correct_indices") or []) == 1]:
        it = pools["kfp"].pop(k); ci = it["correct_indices"][0]; opts = it["options"]
        keep = [ci] + [i for i in range(len(opts)) if i != ci][:4]; keep.sort()
        m = {kk: v for kk, v in it.items() if kk not in ("options", "correct_indices", "task")}
        m["scenario"] = f"{it.get('scenario', '').strip()} {re.sub(r'(?i)select the one', 'What is the', it.get('task', '')).strip()}".strip()
        m["options"] = [opts[i] for i in keep]; m["correct_index"] = keep.index(ci); m["from_kfp"] = True
        pools["mcq"]["fromkfp:" + k] = m
    # Added matching cases and converted single-answer KFPs must receive the same final length rule.
    apply_lengthened(pools, LN)
    apply_pads(pools, pads)
    apply_explanations(pools)
    orig_rw = apply_rewrites(pools)
    for f in sorted(glob.glob("drafts/ai-generated/exam/mcq-fix-*.json")):  # owner 15 Dec 2026: flagged-MCQ repairs by key
        fx = {r["key"]: r for r in json.load(open(f)).get("fix", [])}
        for it in pools["mcq"].values():
            r = fx.get(it.get("repair_key"))
            if r and len(r["options"]) == 5: apply_mcq_fix(it, r)
    import importlib.util as _cu; _cs = _cu.spec_from_file_location("cmb", "scripts/check_mcq_batch.py"); cmb = _cu.module_from_spec(_cs); _cs.loader.exec_module(cmb)
    # Hand-repaired choices (quality-repairs/manual-fixes.json) are applied at the end of the rebuild, so the unrepaired draft must not
    # be blocked for its old lengths or for the reworded answer; these items keep the hard level the owner asked for (15 Dec 2026).
    import importlib.util as _mq; _mqs = _mq.spec_from_file_location("eqr0", "scripts/exam_quality_repairs.py"); _mqm = _mq.module_from_spec(_mqs); _mqs.loader.exec_module(_mqm)
    hand = _mqm.manual_option_keys()
    for it in pools["mcq"].values():
        if it.get("repair_key") in hand: it.update(hard=True, level="Very difficult", level_hint="Very difficult")
    blocking, existing = cmb.check(pools["mcq"].values(), cmb.snapshot(OUT)); blocking = [(k, r) for k, r in blocking if k not in hand]; cmb.report(blocking, existing)
    if blocking and DROP_BLOCKED and not REPORT_ONLY:
        snap = cmb.snapshot(OUT)
        # Owner 15 Dec 2026: items failing only for a short scenario load, tagged short_stem for later lengthening.
        why = {}
        for k, r in blocking: why.setdefault(k, []).append(r)
        short = {k for k, rs in why.items() if k not in snap and all(r.startswith("scenario under 3 lines") for r in rs)}
        for it in pools["mcq"].values():
            if (it.get("repair_key") or str(it.get("id"))) in short: it["short_stem"] = True
        blocking = [(k, r) for k, r in blocking if k not in short]
        if short: print(f"Loaded {len(short)} short-scenario MCQs tagged short_stem")
        bad = {k for k, r in blocking if k not in snap}
        if len(bad) == len({k for k, _ in blocking}):
            # Owner 15 Dec 2026: new items failing option checks load as hard items, flagged for later choice repair.
            for it in pools["mcq"].values():
                if (it.get("repair_key") or str(it.get("id"))) in bad: it.update(hard=True, level="Very difficult", level_hint="Very difficult", needs_option_fix=True)
            print(f"Loaded {len(bad)} option-flagged MCQs as hard items (needs_option_fix)"); blocking = []
    if blocking and not REPORT_ONLY: sys.exit("MCQ check failed: import stopped, Exam Studio unchanged (use --report-only to inspect)")
    if REPORT_ONLY: sys.exit(0)
    os.makedirs(OUT, exist_ok=True)
    for old in glob.glob(f"{OUT}/*.json"):
        if not old.endswith("kfp-original-rewrite.json"): os.remove(old)   # full-length original KFP cases are not rebuilt here (lost once, restored 15 Dec 2026)
    json.dump(orig_rw, open(f"{OUT}/stamps-original-rewrite.json", "w"), ensure_ascii=False)
    _mqm.write_overlays(OUT)   # stage sentences for original EMQ sets that repeat a case
    index = {"formats": {}}
    for fmt in FMT:
        items = [pools[fmt][k] for k in sorted(pools[fmt])]
        random.Random(fmt).shuffle(items)
        n = len(items); quota = [round(n * .4), round(n * .4)]; quota.append(n - sum(quota)); used = [0, 0, 0]
        # Reserve hard-item levels before ordinary hints, without reordering IDs.
        for it in sorted(items, key=lambda row: not bool(row.get("hard"))):
            # Imported level fields are not new quota allocations. Clear them
            # so every ordinary item is counted once on each rebuild.
            previous_level = it.pop("level", None)
            h = hint(it)
            if it.get("hard") and h is None and previous_level in LEVELS:
                h = LEVELS.index(previous_level)
            if h is not None and it.get("hard"): it["level"] = LEVELS[h]; used[h] += 1; continue  # owner-requested hard batch keeps its level
            if h is not None and used[h] < quota[h]: it["level"] = LEVELS[h]; used[h] += 1
        for it in items:
            if "level" in it: continue
            lv = next((i for i in range(3) if used[i] < quota[i]), 0); it["level"] = LEVELS[lv]; used[lv] += 1
        for i, it in enumerate(items):
            it["sid"] = f"{fmt.upper()}-{i+1:05d}"
            it["review"] = "AI-drafted, unreviewed"
            if fmt == "mcq": shuffle_opts(it, "correct_index")
            if fmt == "kfp": trim_kfp(it); shuffle_opts(it, "correct_indices", multi=True)
        if fmt in ("cce", "osce", "stamps"):  # concealment rewrites (scripts/apply-concealment.py)
            import importlib.util as _u; _s = _u.spec_from_file_location("ac", "scripts/apply-concealment.py"); _m = _u.module_from_spec(_s); _s.loader.exec_module(_m); _m.apply_items(fmt, items)
        # Deterministic quality repairs (scripts/exam_quality_repairs.py, owner 15 Dec 2026) re-applied on every rebuild.
        import importlib.util as _q; _qs = _q.spec_from_file_location("eqr", "scripts/exam_quality_repairs.py"); _qm = _q.module_from_spec(_qs); _qs.loader.exec_module(_qm); _qm.repair_items(fmt, items)
        chunks = [items[i:i + CHUNK] for i in range(0, n, CHUNK)]
        for c, chunk in enumerate(chunks):
            json.dump({"format": fmt, "items": chunk}, open(f"{OUT}/{fmt}-{c+1:03d}.json", "w"), ensure_ascii=False, separators=(",", ":"))
        cases = sum(len(it.get("vignettes", [])) for it in items) if fmt == "emq" else n
        index["formats"][fmt] = {"count": n, "cases": cases, "chunks": len(chunks), "levels": {l: sum(1 for it in items if it.get("level") == l) for l in LEVELS}}
    json.dump(index, open(f"{OUT}/index.json", "w"), indent=1)
    print(json.dumps(index))

if __name__ == "__main__":
    import fcntl  # lock so parallel writers never rebuild the bank at the same moment
    with open("/tmp/exam-studio-import.lock", "w") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        REPORT_ONLY = "--report-only" in sys.argv
        DROP_BLOCKED = "--drop-blocked" in sys.argv  # drop only NEW items failing the gate; existing items still stop the import
        main([a for a in sys.argv[1:] if a not in ("--report-only", "--drop-blocked")])
