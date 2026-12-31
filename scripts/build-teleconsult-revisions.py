#!/usr/bin/env python3
"""Source-checked professional-practice additions to the 26 revised teleconsultations.

The upload index establishes exact catalogue IDs. The existing presentation is
untouched; this is a supplementary reading panel, not replacement clinical,
billing or prescribing guidance. Board rules are paraphrased from pages 2–4 of
the 1 September 2023 guidelines read on 31 December 2026.
"""
import csv
import hashlib
import io
import json
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = "https://www.medicalboard.gov.au/Codes-Guidelines-Policies/Telehealth-consultations-with-patients"
RULES = {
    "suitability": "Reassess whether remote care can meet the clinical need throughout the consultation. Arrange in-person assessment when the necessary examination or information cannot be obtained remotely.",
    "identity": "Confirm the patient’s identity and who else is present. Explain your identity and role, obtain informed consent, and protect privacy, confidentiality and culturally safe care.",
    "technology": "Use reliable technology suited to the clinical task. Agree how the consultation will continue or be rescheduled if the connection fails, and make sure the patient knows the fallback plan.",
    "finance": "Explain the billing arrangements, possible Medicare rebate, bulk-billing assignment and any gap payment, and obtain financial consent. These professional-practice guidelines do not establish item eligibility, current exemptions or rebate amounts.",
    "prescribing": "For a patient with whom you have never had a real-time direct consultation, prescribing from an asynchronous questionnaire, text or email alone is not good practice. The Board recognises limited circumstances for the usual practitioner or a practitioner with access to the clinical record; any departure requires an appropriate, necessary and explainable decision.",
    "law": "Check the applicable prescribing law in the jurisdictions of both practitioner and patient, including prescription-monitoring requirements. A prescription-delivery method does not replace the clinical prescribing decision.",
    "handover": "Agree how the patient will receive prescriptions, referrals, test requests and other documents. Arrange clinically indicated follow-up and handover; with consent, inform the usual general practitioner or other relevant practitioner when warranted.",
    "records": "Record the consultation technology and any technical problems in addition to the usual clinical record. Obtain all participants’ consent for digital recording and record relevant consent for uploads to digital health infrastructure.",
    "information": "Take responsibility for evaluating the information used in assessment and treatment, even when it was supplied by another person. Document the limits of the available information and arrange further assessment when needed.",
    "support": "Check whether the patient needs an interpreter or support person and can use the consultation technology. Explain alternatives to remote care and the possibility of needing an in-person consultation.",
}
# Explicit topic assignment, not clinical keyword inference. No MBS thresholds,
# dates, dose changes or unverified specialty-specific examination claims.
TOPICS = {
    2613: ["suitability", "information", "handover"],
    2614: ["finance", "records", "information"],
    2615: ["finance", "suitability", "records"],
    2616: ["prescribing", "law", "handover"],
    2617: ["finance", "identity", "records"],
    2618: ["finance", "support", "suitability"],
    2619: ["suitability", "information", "support"],
    2620: ["information", "suitability", "records"],
    2621: ["identity", "support", "handover"],
    2622: ["technology", "suitability", "support"],
    2623: ["suitability", "technology", "handover"],
    2624: ["finance", "handover", "records"],
    2625: ["identity", "technology", "records"],
    2626: ["suitability", "information", "support"],
    2627: ["technology", "records", "handover"],
    2628: ["finance", "technology", "suitability"],
    2629: ["finance", "identity", "records"],
    2630: ["prescribing", "law", "information"],
    2631: ["information", "handover", "records"],
    2632: ["identity", "suitability", "records"],
    2633: ["identity", "technology", "support"],
    2634: ["identity", "information", "records"],
    2635: ["support", "information", "suitability"],
    2636: ["information", "suitability", "handover"],
    2637: ["handover", "information", "records"],
    3121: ["prescribing", "suitability", "law"],
}

def main(archive, write):
    numbers = json.loads((ROOT / "src/data/presentation-numbers.json").read_text())
    catalogue = {p["n"]: p["t"] for p in json.loads((ROOT / "src/data/catalogue.json").read_text())}
    with zipfile.ZipFile(archive) as z:
        rows = list(csv.DictReader(io.StringIO(z.read("Telehealth_Index.csv").decode("utf-8-sig"))))
    if {int(r["catalogue_id"]) for r in rows} != set(TOPICS):
        raise ValueError("The upload's 26 exact catalogue identities do not match the revision assignments")
    out = ROOT / "public/summaries/teleconsult"
    audit = {"date": "2026-12-31", "source": SOURCE, "sourceVersion": "Effective 1 September 2023; pages 2–4 read 31 December 2026", "assignments": [],
             "limitations": ["Professional-practice additions only; not a complete independent clinical review of the uploaded revisions.", "MBS eligibility, 80/20 and 30/20 thresholds, exemptions, bulk-billing transition dates and controlled-drug requirements need separate current-source checking.", "Original clinical and medicine tables are not removed or changed."]}
    if write:
        out.mkdir(parents=True, exist_ok=True)
    for r in rows:
        number = int(r["catalogue_id"])
        if int(r["presentation"][1:]) != numbers[str(number)] or catalogue[number] != r["title"]:
            raise ValueError(f"Wrong identity for {r['presentation']}")
        path = ROOT / r["source_path"]
        raw = path.read_bytes(); p = json.loads(raw)
        questions = [x["q"] for x in p.get("template", {}).get("historyQuestions", []) if x.get("q")][:7]
        if not questions:
            questions = [x["question"] for x in p.get("history", {}).get("items", []) if x.get("question") and x.get("label") not in {"Site", "Onset", "Character", "Radiation", "Associations", "Time course", "Exacerbating and relieving factors", "Severity"}][:7]
        rules = TOPICS[number]
        parts = [
            {"title": "Context and remote-care suitability", "sections": [{"no": "1", "title": r["title"], "blocks": [{"items": [RULES[rules[0]], RULES["identity"]] if rules[0] != "identity" else [RULES["identity"], RULES["support"]]}]}]},
            {"title": "Focused assessment and decision", "sections": [{"no": "2", "title": "Questions from this presentation", "blocks": [{"items": questions or [RULES["information"]]}]}, {"no": "3", "title": "Professional-practice check", "blocks": [{"items": [RULES[rules[1]], RULES["suitability"]] if rules[1] != "suitability" else [RULES["suitability"]]}]}]},
            {"title": "Agreed actions and follow-up", "sections": [{"no": "4", "title": "Complete the consultation", "blocks": [{"items": [RULES[rules[2]], RULES["handover"]] if rules[2] != "handover" else [RULES["handover"], RULES["records"]]}]}]},
        ]
        doc = {"title": p["presentation"], "number": number, "display": numbers[str(number)], "parts": parts,
               "sources": [{"title": "Medical Board of Australia – Telehealth consultations with patients (effective 1 September 2023)", "url": SOURCE}],
               "provenance": {"upload": Path(archive).name, "sourceSha256": hashlib.sha256(raw).hexdigest(), "review": "Source-checked professional-practice addition, not clinician sign-off"}}
        audit["assignments"].append({"number": number, "display": numbers[str(number)], "title": p["presentation"], "sourceSha256": hashlib.sha256(raw).hexdigest(), "rules": rules, "questions": len(questions)})
        if write:
            (out / f"{number}.json").write_text(json.dumps(doc, ensure_ascii=False, separators=(",", ":")) + "\n")
    if write:
        (out / "index.json").write_text(json.dumps(sorted(TOPICS)) + "\n")
        (ROOT / "docs/audits/teleconsultation-revisions-20261231.json").write_text(json.dumps(audit, ensure_ascii=False, indent=1) + "\n")
    print(json.dumps({"mode": "write" if write else "dry-run", "assigned": len(rows), "clinicalSheetsReplaced": 0, "dosesChanged": 0}))

if __name__ == "__main__":
    main(sys.argv[1], "--write" in sys.argv)