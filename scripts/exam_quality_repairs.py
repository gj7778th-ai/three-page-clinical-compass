#!/usr/bin/env python3
"""DEVELOPMENT ONLY. Deterministic Exam Studio quality repairs (owner 15 Dec 2026). No AI calls, no clinical rewriting.
Each rule fixes a demonstrable structural fault and records id, before, after, reason and evidence. Nothing here is
medical verification: every changed item stays "pending expert review".

Used two ways:
  * import-exam-studio.py calls repair_items() at the end of every rebuild, so repairs survive a rebuild;
  * python3 scripts/exam_quality_repairs.py [--write]  patches the published chunks in place and writes the change log
    (dry run by default). IDs, order, levels and every other field are untouched.
"""
import json, glob, re, sys, os, datetime

OUT = "public/exam-studio"
LOG = "drafts/exam-studio-src/quality-repairs/changelog.json"
def norm(s): return re.sub(r"[^a-z0-9]+", " ", str(s).lower()).strip()

_EXPLAIN = None
def authored_notes(key):
    """Latest preserved explanation-batch notes for one item, with their source file."""
    global _EXPLAIN
    if _EXPLAIN is None:
        _EXPLAIN = {}
        for path in sorted(glob.glob("drafts/ai-generated/exam/explain-mcq-*.json")):
            for row in json.load(open(path)).get("explain", []): _EXPLAIN[str(row.get("key"))] = (row.get("option_by_option_v4"), path)
    return _EXPLAIN.get(str(key), (None, ""))

def note_fit(notes, options):
    words = lambda s: {w for w in norm(s).split() if len(w) > 3 and w not in {"correct", "incorrect"}}
    return sum(len(words(n) & words(o)) for n, o in zip(notes, options)) if isinstance(notes, list) else -1

# Sentences about how the answer key is stored. They are internal notes, never part of the question.
INDEX_PATTERNS = [
    re.compile(r"\s*\(\s*answer indices are zero-based\s*\)", re.I),
    re.compile(r"\s*\banswer_index is zero-based\.?", re.I),
    re.compile(r"\s*,?\s*using zero-based option indices", re.I),
    re.compile(r"\s+from indices \d+\s*[–-]\s*\d+", re.I),
    re.compile(r"\s*\bUse zero-based option indices\.?", re.I),
    re.compile(r"\s*\bOptions use zero-based (?:indices|indexing);?", re.I),
    re.compile(r"\s*\(?\s*indices are zero-based\s*\)?\.?", re.I),
]
def strip_index_note(text):
    if not isinstance(text, str): return text
    out = text
    for pattern in INDEX_PATTERNS: out = pattern.sub("", out)
    out = re.sub(r"\s{2,}", " ", out).strip()
    out = re.sub(r"\s+([.?])", r"\1", out)
    return out[:1].upper() + out[1:] if out else out

# Hand-checked single corrections: applied only when the stored value still equals `before`.
MANUAL = [
    # Order matters: the stem entry is last because the match uses the stem's opening words.
    {"fmt": "emq", "match": {"theme_starts": "Diagnosis of anxiety", "stem_starts": "Nina, aged 57 years, tells her GP that her main concern is a perceived deformity of her nose"},
     "field": "answer_index", "before": 3, "after": 2,
     "reason": "The item was authored as agoraphobia (written answer and explanation both say so) but the key pointed one place down the list, at body dysmorphic disorder. The key is moved to the agoraphobia option.",
     "evidence": "The item's own answer_text and brief_explanation; original draft drafts/ai-generated/exam/emq-1795983323125.json."},
    {"fmt": "emq", "match": {"theme_starts": "Diagnosis of anxiety", "stem_starts": "Nina, aged 57 years, tells her GP that her main concern is a perceived deformity of her nose"},
     "field": "stem", "before": 'Nina, aged 57 years, tells her GP that her main concern is a perceived deformity of her nose, although examination reveals no noticeable abnormality. For a year she has spent several hours daily checking mirrors and seeking reassurance. She also avoids buses, shopping centres and queues because she fears being unable to escape or get help if faint; she travels only when accompanied. She has occasional panic symptoms there, but no unexpected attacks. She takes no regular medicines; her pulse is 76 beats/min. What best explains her predominant appearance concern?', "after": 'Nina, aged 57 years, avoids buses, shopping centres and queues because she fears she could not escape or get help if she felt faint. She travels only when accompanied. She has had occasional panic symptoms in these settings but no unexpected attacks.',
     "reason": "A later lengthening pass added a nose-deformity story to fit the wrong key, leaving a case with two diagnoses and an explanation about agoraphobia. The originally authored case is restored word for word; a second vignette in the same set already covers body dysmorphic disorder.",
     "evidence": "Original draft drafts/ai-generated/exam/emq-1795983323125.json (vignette 3); lengthened text from emq-lengthen-1796828069955.json."},
]

def repair_item(fmt, it):
    """Apply every rule to one item in place. Returns a list of change records (without ids)."""
    ch = []
    def rec(field, before, after, rule, reason, evidence):
        ch.append({"field": field, "before": before, "after": after, "rule": rule, "reason": reason, "evidence": evidence})
    if fmt == "mcq":
        notes, key = it.get("option_by_option_v4"), it.get("correct_index")
        if isinstance(notes, list) and isinstance(key, int):
            marked = [i for i, n in enumerate(notes) if isinstance(n, str) and re.match(r"\s*Correct\s*:", n, re.I)]
            replacement, source = authored_notes(it.get("repair_key"))
            if len(marked) == 1 and marked != [key] and isinstance(replacement, list) and len(replacement) == len(it.get("options") or []):
                source_marked = [i for i, n in enumerate(replacement) if isinstance(n, str) and re.match(r"\s*Correct\s*:", n, re.I)]
                if source_marked == [key] and note_fit(replacement, it.get("options")) >= note_fit(notes, it.get("options")):
                    rec("option_by_option_v4", notes, replacement, "mcq-notes-from-authored-batch",
                        "The live per-choice notes put their only Correct: marker on a choice other than the answer key. The preserved authored notes put it on the keyed choice and fit the choices at least as well; their wording is restored without changing the key or choices.",
                        source)
                    it["option_by_option_v4"] = replacement
                    notes = replacement
        if not str(it.get("explanation") or "").strip() and isinstance(notes, list) and isinstance(key, int) and 0 <= key < len(notes):
            note = notes[key]
            if isinstance(note, str) and re.match(r"\s*Correct\s*:", note, re.I):
                explanation = re.sub(r"^\s*Correct\s*:\s*", "", note).strip()
                rec("explanation", "", explanation, "explanation-from-keyed-note",
                    "The explanation was empty, while the note attached to the keyed choice already contained the answer rationale. That existing wording is copied without adding clinical content.",
                    "The item's own Correct: note at correct_index.")
                it["explanation"] = explanation
    if fmt == "kfp":
        opts, key, texts = it.get("options"), it.get("correct_indices"), it.get("answer_texts")
        if isinstance(opts, list) and isinstance(key, list) and isinstance(texts, list) and texts:
            on = [norm(o) for o in opts]
            want = [on.index(norm(t)) if norm(t) in on else -1 for t in texts]
            if all(j >= 0 for j in want) and len(set(want)) == len(want) and sorted(want) != sorted(key):
                rec("correct_indices", list(key), sorted(want), "kfp-key-from-answer-texts",
                    "The answer key pointed at different choices from the item's own written answers. Every written answer matches one choice word for word, so the key is set to those choices.",
                    "Exact match between each answer_texts entry and one option of the same item.")
                it["correct_indices"] = sorted(want)
        # A single-decision instruction can disagree with its own key. Correct the instruction only when every
        # written answer exactly matches a keyed option and every keyed option alone carries a Correct: note.
        task, notes = it.get("task"), it.get("option_by_option_v4")
        match = re.match(r"^\s*(?:Decision point \d+:\s*)?Select up to (\d+)\b", task or "", re.I)
        marked = [i for i, n in enumerate(notes or []) if isinstance(n, str) and re.match(r"\s*Correct\s*:", n, re.I)]
        exact_texts = isinstance(opts, list) and isinstance(key, list) and isinstance(texts, list) and len(texts) == len(key) and all(norm(t) in [norm(o) for o in opts] for t in texts)
        if match and exact_texts and len(key) != int(match.group(1)) and len(marked) == len(key) and set(marked) == set(key):
            old_n, new_n = match.group(1), str(len(key))
            new_task = re.sub(r"\bSelect up to " + old_n + r"\b", "Select up to " + new_n, task, count=1, flags=re.I)
            rec("task", task, new_task, "select-count-from-written-answers",
                f"The instruction said select {old_n}, but the item has {new_n} distinct written answers, each exactly matching a keyed choice with its own Correct: note. Only the selection limit is corrected; the key and clinical content are unchanged.",
                "Exact agreement among answer_texts, correct_indices and per-choice Correct: markers.")
            it["task"] = new_task
            explanation = it.get("explanation")
            if isinstance(explanation, str):
                old_word = {"1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six"}[old_n]
                new_explanation = re.sub(r"\b(?:Over-selection beyond|more than) (?:" + old_n + "|" + old_word + r") (answers|options)", lambda m: ("Over-selection beyond " if m.group(0).lower().startswith("over") else "more than ") + new_n + " " + m.group(1), explanation, flags=re.I)
                if new_explanation != explanation:
                    rec("explanation", explanation, new_explanation, "select-count-from-written-answers", "Updated the over-selection limit to match the corrected instruction.", "Same item evidence as the task correction; no clinical wording changed.")
                    it["explanation"] = new_explanation
        for f in ("task", "explanation"):
            new = strip_index_note(it.get(f))
            if new != it.get(f):
                rec(f, it[f], new, "strip-index-note", "Removed an internal note about how answer positions are stored; candidates select choices, not positions.", "Wording only; no clinical content changed.")
                it[f] = new
    if fmt == "emq":
        for f in ("theme", "lead_in", "instruction"):
            new = strip_index_note(it.get(f))
            if new != it.get(f):
                rec(f, it[f], new, "strip-index-note", "Removed an internal note about how answer positions are stored; candidates select options, not positions.", "Wording only; no clinical content changed.")
                it[f] = new
        for m in MANUAL:
            if m["fmt"] != "emq" or not str(it.get("theme", "")).startswith(m["match"]["theme_starts"]): continue
            for i, v in enumerate(it.get("vignettes") or []):
                if str(v.get("stem", "")).startswith(m["match"]["stem_starts"]) and v.get(m["field"]) == m["before"]:
                    rec(f"vignettes[{i}].{m['field']}", m["before"], m["after"], "manual-checked", m["reason"], m["evidence"]); v[m["field"]] = m["after"]
    if fmt == "stamps":
        tasks = it.get("tasks")
        if isinstance(tasks, list) and any(isinstance(t, str) and re.match(r"\s*timing\s*:", t, re.I) for t in tasks):
            new = [t for t in tasks if not (isinstance(t, str) and re.match(r"\s*timing\s*:", t, re.I))]
            rec("tasks", list(tasks), new, "stamps-timing-not-a-task",
                "A timing note ('7 minutes reading and 10 minutes assessment') was stored as the first of four tasks. It is not a question and its timing is not the ACRRM format; removing it leaves the three authored viva questions.",
                "ACRRM assessment modalities: eight scenarios of ten minutes, three questions each (https://curriculum.acrrm.org.au/fellowship-assessment/assessment-modalities, read 15 Dec 2026).")
            it["tasks"] = new
    return ch

def repair_items(fmt, items):
    out = []
    for it in items:
        for c in repair_item(fmt, it):
            out.append({"format": fmt, "sid": it.get("sid"), "id": it.get("id"), "repair_key": it.get("repair_key") or it.get("tk"), **c})
    return out

def main():
    write = "--write" in sys.argv
    keys_from = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--mcq-keys-from=")), None)
    changes = []
    fixed = {}
    if keys_from:  # corrected rebuild (same choices, same order) made by the repaired importer
        for p in sorted(glob.glob(f"{keys_from}/mcq-0*.json")):
            for it in json.load(open(p))["items"]: fixed[it["repair_key"]] = it
    for fmt in ("mcq", "emq", "kfp", "stamps", "cce", "osce"):
        for p in sorted(glob.glob(f"{OUT}/{fmt}-0*.json")):
            d = json.load(open(p)); before = json.dumps(d, ensure_ascii=False, separators=(",", ":"))
            if fmt == "mcq":
                for it in d["items"]:
                    n = fixed.get(it.get("repair_key"))
                    if not n or n["options"] != it["options"]: continue
                    if n["correct_index"] != it["correct_index"]:
                        changes.append({"format": "mcq", "sid": it["sid"], "id": it.get("id"), "repair_key": it["repair_key"], "field": "correct_index",
                            "before": {"index": it["correct_index"], "choice": it["options"][it["correct_index"]]}, "after": {"index": n["correct_index"], "choice": n["options"][n["correct_index"]]},
                            "rule": "mcq-key-after-choice-repair",
                            "reason": "An earlier choice-wording repair replaced the five choices in a new order but left the answer key at its old position, so the key pointed at an unrelated choice. The key is restored to the choice that carries the original answer.",
                            "evidence": "Position-for-position mapping of the repaired choices (import-exam-studio.py apply_mcq_fix). Cross-check on the items that store a written answer: 437 of 437 agree after the repair (79 of 437 before); per-choice 'Correct:' notes agree on 786 of 786 (592 before)."})
                        it["correct_index"] = n["correct_index"]
                    if n.get("option_by_option_v4") != it.get("option_by_option_v4") and isinstance(n.get("option_by_option_v4"), list):
                        changes.append({"format": "mcq", "sid": it["sid"], "id": it.get("id"), "repair_key": it["repair_key"], "field": "option_by_option_v4", "before": "notes listed against other choices", "after": "notes listed against their own choices",
                            "rule": "mcq-notes-order", "reason": "Per-choice notes were in the order of the choices before the repair; they are re-ordered to sit under their own choices. No words changed.", "evidence": "The single 'Correct:' note now sits on the keyed choice."})
                        it["option_by_option_v4"] = n["option_by_option_v4"]
            changes += repair_items(fmt, d["items"])
            after = json.dumps(d, ensure_ascii=False, separators=(",", ":"))
            if write and after != before: open(p, "w").write(after)
    by = {}
    for c in changes: by[(c["format"], c["rule"])] = by.get((c["format"], c["rule"]), 0) + 1
    for k in sorted(by): print(by[k], *k)
    print("items changed:", len({(c["format"], c["sid"]) for c in changes}), "| change records:", len(changes), "| written" if write else "| dry run")
    if write and changes:
        os.makedirs(os.path.dirname(LOG), exist_ok=True)
        old = json.load(open(LOG)) if os.path.exists(LOG) else {"batches": []}
        old["batches"].append({"batch": "2026-12-15 first quality batch", "applied": datetime.date.today().isoformat(), "human_review_status": "Automated structural repair; pending expert clinical review. Not medically verified.",
                               "summary": {f"{k[0]}:{k[1]}": v for k, v in sorted(by.items())}, "changes": changes})
        json.dump(old, open(LOG, "w"), ensure_ascii=False, indent=1)

if __name__ == "__main__": main()
