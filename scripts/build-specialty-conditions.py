#!/usr/bin/env python3
"""Part 5 specialty-domain chapters (aviation, diving, occupational ... travel medicine).

Reads the hand-authored records in scripts/specialty-conditions/*.txt, checks them, registers new titles in
src/data/conditions.json (numbers kept in scripts/specialty-conditions/numbers.json and never reused), tags existing
catalogue entries with the domain chapter they are linked from (`also`), and writes one sheet per record into
drafts/specialty-conditions/batch for scripts/import-conditions.mjs (exclusive create).

  python3 scripts/build-specialty-conditions.py            # check + write batch and catalogue
  python3 scripts/build-specialty-conditions.py --check    # check only
  python3 scripts/build-specialty-conditions.py --refresh  # also drop this batch's own sheets so the importer rewrites them

Every sheet carries review "AI-drafted, unreviewed". Doses are refused unless the medicine line names a source that was
actually read (@key); otherwise the dose cell says verification is required.
"""
import json, re, sys, os, glob, hashlib, random
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "scripts/specialty-conditions")
BATCH = os.path.join(ROOT, "drafts/specialty-conditions/batch")
CAT = os.path.join(ROOT, "src/data/conditions.json")
COND = os.path.join(ROOT, "src/data/cond")
CHECKED = "16 Dec 2026"
VERIFY = "Dose not stated here: verification required against current Therapeutic Guidelines or the Australian Medicines Handbook before use"
DOSE = re.compile(r"\b\d+(?:[.,]\d+)?\s?(?:mg|mcg|microgram|micrograms|g/kg|mg/kg|mL|ml|units?|IU)\b")
READ_FOR_DOSES = {"yb-altitude", "ascia-anaph"}  # sources whose dose tables were read for this batch
LISTS = ["RISK", "FEAT", "RED", "HX", "EX", "IX", "DDX", "GP", "HOSP", "NONDRUG", "HOME", "PREV", "COMP", "REF", "FU", "SAFE", "EDU", "IMM", "SRC", "X", "SYN", "SCREEN", "CARE", "POP", "CLOSE", "CAUSE"]
TEXT = ["DEF", "EPI", "PATH", "SCRIPT"]
MULTI = ["DRUG", "Q", "OPEN", "CLASS"]
LEGACY = {"01-aviation.txt", "02-diving.txt", "03-altitude.txt"}  # first batch, written before the fuller record standard
STRICT = {"RISK": 4, "FEAT": 5, "HX": 6, "EX": 4, "IX": 3, "DDX": 6, "EDU": 3, "SCREEN": 1, "CARE": 1, "POP": 1, "OPEN": 3, "Q": 2, "CAUSE": 2}
ALIAS = {"In-flight hypoxaemia and fitness to fly with lung disease": 4724, "Motion sickness": 4725, "Inner ear and sinus barotrauma in divers": 4675, "Sleep disturbance and periodic breathing at altitude": 4730}
RETIRED = {4753}  # PR 43 number whose concept is written under an older catalogue entry; never reused
MIN = {"RISK": 3, "FEAT": 4, "RED": 2, "HX": 4, "EX": 3, "IX": 2, "DDX": 4, "GP": 3, "HOSP": 1, "HOME": 1, "PREV": 1, "COMP": 2, "REF": 2, "FU": 2, "SAFE": 1, "EDU": 2, "SRC": 2}
norm = lambda s: re.sub(r"[^a-z0-9]+", " ", s.lower().replace("’", "'")).strip()

def parse():
    recs = []
    for path in sorted(glob.glob(os.path.join(SRC, "*.txt"))):
        domain, links, rec, key = None, [], None, None
        for raw in open(path, encoding="utf8"):
            line = raw.rstrip("\n")
            if not line.strip(): continue
            if line.startswith("# DOMAIN:"): domain = line.split(":", 1)[1].strip(); continue
            if line.startswith("# LINK:"): links += [int(x) for x in re.findall(r"\d+", line)]; continue
            if line.startswith("## "):
                parts = [p.strip() for p in line[3:].split("|")]
                rec = {"file": os.path.basename(path), "domain": domain, "id": parts[0], "title": parts[1] if len(parts) > 1 else None,
                       "sub": parts[2] if len(parts) > 2 else "General", **{k: [] for k in LISTS + MULTI}, **{k: "" for k in TEXT}}
                recs.append(rec); key = None; continue
            m = re.match(r"^([A-Z]+): ?(.*)$", line)
            if m and m.group(1) in LISTS + TEXT + MULTI:
                key, val = m.group(1), m.group(2).strip()
                if key in TEXT: rec[key] = val
                elif key in MULTI: rec[key].append(val)
                else: rec[key] += [x.strip() for x in re.split(r"\s;\s", val) if x.strip()]
            elif key in TEXT: rec[key] += " " + line.strip()
            else: raise SystemExit(f"{path}: cannot read line: {line[:80]}")
        recs.append({"domainLinks": links, "domain": domain})
    return recs

def main():
    check_only, refresh, skip_bad = "--check" in sys.argv, "--refresh" in sys.argv, "--skip-bad" in sys.argv
    pr43 = json.load(open(os.path.join(SRC, "pr43-numbers.json")))
    sources = json.load(open(os.path.join(SRC, "sources.json")))
    cat = json.load(open(CAT)); by_n = {c["n"]: c for c in cat}
    numbers_path = os.path.join(SRC, "numbers.json")
    numbers = json.load(open(numbers_path)) if os.path.exists(numbers_path) else {}
    reserved = set(pr43.values()) | set(ALIAS.values()) | RETIRED
    emg = {e["id"] for e in json.load(open(os.path.join(ROOT, "public/emergency/index.json")))} if os.path.exists(os.path.join(ROOT, "public/emergency/index.json")) else set()
    own_new = set(numbers.values())
    existing_names = {}
    for c in cat:
        if c["n"] not in own_new: existing_names.setdefault(norm(c["t"]), c["n"])
    errors, sheets, seen, also = [], [], {}, {}
    next_n = max([c["n"] for c in cat] + list(numbers.values()) + list(reserved)) + 1
    recs = parse()
    for r in recs:
        if "domainLinks" in r:
            for n in r["domainLinks"]:
                if n not in by_n: errors.append(f"{r['domain']}: linked C{n} is not in the catalogue")
                else: also.setdefault(n, []).append(r["domain"])
            continue
        where = f"{r['file']} [{r['id']} {r['title'] or ''}]"
        bad = []
        err = lambda m, bad=bad, where=where: (errors.append(f"{where}: {m}"), bad.append(m))
        strict = r["file"] not in LEGACY
        if not r["domain"]: err("file has no # DOMAIN line")
        if r["id"] == "new":
            if not r["title"]: err("new record needs a title"); continue
            for name in [r["title"]] + r["SYN"]:
                if norm(name) in existing_names: err(f"duplicates existing catalogue title C{existing_names[norm(name)]} ({name}); fill or link that entry instead")
            if r["title"] not in numbers:
                if r["title"] in ALIAS: numbers[r["title"]] = ALIAS[r["title"]]
                elif r["title"] in pr43 and pr43[r["title"]] not in RETIRED: numbers[r["title"]] = pr43[r["title"]]
                else: numbers[r["title"]] = next_n; next_n += 1
            n, title, system, sub = numbers[r["title"]], r["title"], r["domain"], r["sub"]
        else:
            n = int(r["id"])
            if n not in by_n: err("number is not in the catalogue"); continue
            title, system = by_n[n]["t"], by_n[n]["sys"]
            if system != r["domain"]: also.setdefault(n, []).append(r["domain"])
        if norm(title) in seen: err(f"title repeated in this batch ({seen[norm(title)]})")
        seen[norm(title)] = where
        for k, v in MIN.items():
            if len(r[k]) < v: err(f"{k} needs at least {v} entries, has {len(r[k])}")
        if strict:
            for k, v in STRICT.items():
                if len(r[k]) < v: err(f"{k} needs at least {v} entries, has {len(r[k])}")
            for x in r["EX"]:
                if ":" not in x or len(x) < 40: err(f"EX entry needs 'technique: what the finding means': {x[:50]}")
            for x in r["DDX"]:
                if " — " not in x and " - " not in x: err(f"DDX entry needs 'diagnosis — distinguishing clue': {x[:50]}")
        for k in TEXT:
            if len(r[k]) < (40 if k != "DEF" else 80): err(f"{k} is too short")
        if not r["Q"]: err("needs at least one question")
        for k in r["SRC"]:
            if k not in sources: err(f"unknown source key {k}")
        body = " ".join(" ".join(r[k]) if isinstance(r[k], list) else r[k] for k in LISTS + TEXT if k not in ("SRC", "X"))
        if DOSE.search(body): err(f"dose-like text outside the medicine table: {DOSE.search(body).group(0)}")
        if re.search(r"\b(TODO|TBD)\b", body): err("placeholder text")
        ix = []
        for item in r["IX"]:
            if "=>" not in item: err(f"IX entry needs 'test => finding': {item[:50]}"); continue
            a, b = item.split("=>", 1); ix.append({"test": a.strip(), "finding": b.strip()})
        drugs = []
        for d in r["DRUG"]:
            src = re.findall(r"@([a-z-]+)", d); d = re.sub(r"\s*@[a-z-]+", "", d)
            p = [x.strip() for x in d.split("|")]
            if len(p) != 6: err(f"DRUG needs 6 cells: {d[:50]}"); continue
            if p[1] == "V": p[1] = VERIFY
            elif DOSE.search(p[1]):
                if not src or not set(src) <= READ_FOR_DOSES: err(f"dose for {p[0]} has no read source")
                else: p[1] += f" (as stated by: {'; '.join(sources[s]['title'] for s in src)}; confirm against Australian references before use)"
            if DOSE.search(" ".join(p[2:])): err(f"dose-like text in other cells for {p[0]}")
            drugs.append(dict(zip(["drug", "dose", "sideEffects", "contraindications", "interactions", "monitoring"], p)))
        if not drugs:
            drugs = [{"drug": "No routine medicine for this condition in general practice", "dose": "Not applicable", "sideEffects": "Not applicable",
                      "contraindications": "Not applicable", "interactions": "Not applicable", "monitoring": "Clinical review as set out under follow-up"}]
        questions = []
        for q in r["Q"]:
            p = [x.strip() for x in q.split("|")]
            if len(p) < 6: err(f"Q needs stem, answer, three or more distractors and an explanation: {q[:50]}"); continue
            stem, answer, wrong, expl = p[0], p[1], p[2:-1], p[-1]
            if len(stem.split()) < 25: err(f"question stem under 25 words: {stem[:50]}")
            if strict and not 40 <= len(stem.split()) <= 100: err(f"question stem must be 40 to 100 words, has {len(stem.split())}: {stem[:40]}")
            if strict and len(wrong) != 4: err(f"question needs exactly five options: {stem[:40]}")
            if len(set(map(norm, [answer] + wrong))) != len(wrong) + 1: err("question has repeated options")
            if DOSE.search(q): err("dose-like text in a question")
            opts = [answer] + wrong
            random.Random(int(hashlib.sha256((title + stem).encode()).hexdigest(), 16)).shuffle(opts)
            questions.append({"q": stem, "options": opts, "answer": answer, "explanation": expl})
        links = []
        for x in r["X"]:
            if re.fullmatch(r"C\d+", x):
                if int(x[1:]) not in by_n: err(f"crosslink {x} not in catalogue")
                links.append({"to": f"/c/{x[1:]}", "label": f"{x} {by_n.get(int(x[1:]), {}).get('t', '')}"})
            elif re.fullmatch(r"EMG-\d+", x):
                if x not in emg: err(f"crosslink {x} is not an emergency sheet")
                links.append({"to": f"/emergency/{x}", "label": f"Emergency sheet {x}"})
            elif x.startswith("T:"): links.append({"title": x[2:].strip()})
            else: err(f"crosslink not understood: {x}")
        opening = []
        for o in r["OPEN"]:
            p = [x.strip() for x in o.split("=>")]
            if len(p) != 3 or not all(p): err(f"OPEN needs 'patient says => ask => points to': {o[:50]}"); continue
            opening.append({"patientSays": p[0], "ask": p[1], "pointsTo": p[2]})
        classes = []
        for c in r["CLASS"]:
            if ":" not in c: err(f"CLASS needs 'name: item ; item': {c[:50]}"); continue
            a, b = c.split(":", 1); classes.append({"name": a.strip(), "items": [x.strip() for x in re.split(r"\s;\s", b) if x.strip()]})
        refs = []
        for k in r["SRC"] + (["tg", "amh"] if r["DRUG"] else []):
            s = sources.get(k)
            if not s or any(s["url"] in x for x in refs): continue
            note = f"link opened {CHECKED}" if s["opened"] else "link not opened by this check; confirm before relying on it"
            refs.append(f"{s['org']}. {s['title']}. {s['url']} ({note})")
        definition = r["DEF"] + (f" Also called: {', '.join(r['SYN'])}." if r["SYN"] else "")
        sheet = {
            "n": n, "title": title, "system": system,
            "review": "AI-drafted, unreviewed", "specialtyBatch": "2026-12-16", "specialtyDomains": [r["domain"]],
            "sourceCheck": f"Not clinician approved. Source links were checked for opening on {CHECKED}; the text has not been checked line by line against them. Medicine doses need verification before clinical use.",
            "synonyms": r["SYN"], "crosslinks": links,
            "short": {"summary": r["DEF"], "keyFeatures": r["FEAT"][:6], "redFlags": r["RED"],
                      "diagnosis": [f"{x['test']}: {x['finding']}" for x in ix[:4]], "firstLine": r["GP"][:5], "refer": r["REF"]},
            "long": {"definition": definition, "epidemiology": r["EPI"], "causes": r["CAUSE"] or r["RISK"], "pathophysiology": r["PATH"],
                     "history": r["HX"], "examination": r["EX"], "investigations": ix, "differentials": r["DDX"],
                     "management": {"immediate": [f"General practice or prehospital: {x}" for x in r["GP"]],
                                    "nonDrug": r["NONDRUG"] + [f"Prevention: {x}" for x in r["PREV"]],
                                    "homeCare": r["HOME"],
                                    "procedures": [f"Hospital or specialist care: {x}" for x in r["HOSP"]]},
                     "drugs": drugs, "complications": r["COMP"], "referral": r["REF"],
                     "followUp": r["FU"] + [f"Safety net: {x}" for x in r["SAFE"]],
                     "gpDomains": {"screening": r["SCREEN"] or r["PREV"], "carePlan": r["CARE"] or r["FU"][:2], "immunisation": r["IMM"] or ["No condition-specific vaccine"],
                                   **({"populationHealth": r["POP"]} if r["POP"] else {})},
                     "patientEducation": r["EDU"], "consultScript": r["SCRIPT"], "references": refs},
            "mc": {"definition": definition, "riskFactors": r["RISK"], **({"classification": classes} if classes else {})},
            **({"openingQuestions": opening} if opening else {}), **({"closingQuestions": r["CLOSE"]} if r["CLOSE"] else {}),
            "questions": questions,
        }
        if bad and skip_bad: continue
        sheets.append((sheet, r, system, sub if r["id"] == "new" else None))
    if errors and skip_bad:
        print("\n".join(errors)); print(f"{len(errors)} problems; the records concerned are left out of this batch")
    elif errors:
        print("\n".join(errors)); print(f"{len(errors)} problems; nothing written"); sys.exit(1)
    by_domain = {}
    for s, r, *_ in sheets: by_domain.setdefault(r["domain"], [0, 0]); by_domain[r["domain"]][0 if r["id"] == "new" else 1] += 1
    for d, (a, b) in by_domain.items(): print(f"{d}: {a} new, {b} existing entries written, {sum(1 for n, ds in also.items() if d in ds) - b} linked only")
    print(f"total sheets {len(sheets)}, questions {sum(len(s['questions']) for s, *_ in sheets)}")
    if check_only: return
    os.makedirs(BATCH, exist_ok=True)
    for f in glob.glob(os.path.join(BATCH, "*.json")): os.remove(f)
    for s, r, system, sub in sheets:
        n = s["n"]
        if n not in by_n:
            entry = {"n": n, "t": s["title"], "sys": system, "sub": sub}; cat.append(entry); by_n[n] = entry
        name = f"{n:04d}.json"
        target = os.path.join(COND, name)
        if refresh and os.path.exists(target) and (n >= 4659 or json.load(open(target)).get("specialtyBatch")): os.remove(target)
        json.dump(s, open(os.path.join(BATCH, name), "w", encoding="utf8"), ensure_ascii=False, indent=1)
    if refresh:
        for n in RETIRED:
            if os.path.exists(os.path.join(COND, f"{n}.json")): os.remove(os.path.join(COND, f"{n}.json"))
    for c in cat:
        c.pop("also", None) if c["n"] not in also and "also" in c else None
        if c["n"] in also: c["also"] = sorted(set(also[c["n"]]))
    json.dump(cat, open(CAT, "w", encoding="utf8"), ensure_ascii=False, indent=0)
    json.dump(numbers, open(numbers_path, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    print(f"batch written to {os.path.relpath(BATCH, ROOT)}; catalogue now {len(cat)} entries")

if __name__ == "__main__": main()
