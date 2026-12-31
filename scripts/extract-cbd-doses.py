#!/usr/bin/env python3
"""List every dose and numeric threshold in CBD 1-170 model answers and marking points, with simple safety checks, for owner review."""
import json, glob, re, sys
DOSE = re.compile(r"[^.;\n]*\b\d+(?:\.\d+)?\s?(?:mg|mcg|microgram|g/kg|mg/kg|units?/kg|units|mL/kg|mL|mmol/L|mmHg|%|IU)\b[^.;\n]*", re.I)
CHECKS = [
 (r"adrenaline[^.]{0,40}\b1\s?mg\b[^.]{0,30}\bIM\b", "Adrenaline IM for anaphylaxis is 0.01 mg/kg up to 0.5 mg adult; 1 mg IM looks wrong"),
 (r"paracetamol[^.]{0,30}\b(?:[2-9]\d)\s?mg/kg", "Paracetamol above 15 mg/kg per dose (20 mg/kg only as a loading dose) – check"),
 (r"metformin[^.]{0,60}egfr\s?<\s?(?:45|60)\b[^.]{0,20}stop", "Metformin is stopped below eGFR 30 (reduce dose 30–45) – check"),
 (r"ceftriaxone[^.]{0,30}\b(?:[5-9]|1\d)\s?g\b", "Ceftriaxone single dose above 4 g – check"),
 (r"benzathine[^.]{0,40}\b(?:[3-9]|\d{2})\b[^.]{0,5}million", "Benzathine benzylpenicillin adult dose is 1.2 million units (2.4 for syphilis) – check"),
 (r"tranexamic[^.]{0,30}\b(?:[3-9]|\d{2})\s?g\b", "Tranexamic acid bolus 1 g – check larger values"),
 (r"oxytocin[^.]{0,30}\b(?:[2-9]\d)\s?(?:IU|units)\s?IM", "Oxytocin IM 10 units for PPH – check"),
 (r"\b(?:Nyxoid|Resonium|Lokelma|Actrapid|Lantus|Panadol|Ventolin|Endone|OxyContin|Valium|Augmentin|Keflex|Zinnat|Seretide|Symbicort|Jardiance|Forxiga|Ozempic|Xarelto|Eliquis|Pradaxa|Lasix)\b", "Trade name – owner rule is generic names only"),
 (r"diazepam[^.]{0,30}every 10 min", "Repeated diazepam every 10 min: check maximum dose and escalation (ANZCOR/TG)"),
 (r"thiamine[^.]{0,30}\b(?:[1-9]\d)\s?mg\b", "Thiamine for Wernicke's prophylaxis is usually 100–300 mg, treatment 500 mg IV tds – low dose?"),
]
out = ["# CBD 1–170: doses and thresholds to verify", "", "Every dose or numeric threshold found in model answers, marking points and fail gates, with automatic flags (⚠) where it conflicts with standard Australian dosing. Automatic flags are a starting point, not a clinical review.", ""]
flag_total = 0; rows_total = 0
for f in sorted(glob.glob("exam-bank/exam-studio/cbd/CBD-*.json")):
    c = json.load(open(f)); rows = []
    parts = [("Fail gate", c.get("fail_gate", ""))] + [(f"Task {i+1}", t["model"] + " " + " ".join(t["points"])) for i, t in enumerate(c["tasks"])]
    for where, txt in parts:
        seen = set()
        for m in DOSE.finditer(txt):
            s = m.group(0).strip(" ,*-")
            if s in seen or len(s) < 8: continue
            seen.add(s); flags = [msg for rx, msg in CHECKS if re.search(rx, s, re.I)]
            flag_total += bool(flags); rows.append(f"| {where} | {s[:220].replace('|','/')} | {'⚠ ' + '; '.join(flags) if flags else ''} |")
    if rows:
        rows_total += len(rows)
        out += [f"## CBD {c['num']:03d} – {c['title']}", "", "| Where | Statement | Flag |", "|---|---|---|"] + rows + [""]
out.insert(4, f"**{rows_total} statements across 170 cases; {flag_total} automatically flagged.**\n")
open(sys.argv[1], "w").write("\n".join(out)); print(rows_total, flag_total)
