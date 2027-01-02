"""Revised tele-consultation topics (owner, 2 Jan 2027).

Deterministic: joins the owner's revised amendment lines (drafts/telehealth-revised/Audit_Amendments.txt,
30 Dec 2026: A safety/suitability, D decision, M management, R reference) with each sheet's own template fields
into a small overlay per topic in public/data/telehealth-revised/<catalogue number>.json. The loader merges it over
the unchanged sheet. No sentence is written here: every line is copied from the amendments, the sheet or the
wound examination sheet. Classification is the owner's (chat 11:19–11:23 UTC, 2 Jan 2027).
"""
import json, pathlib, re, hashlib
from bs4 import BeautifulSoup
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public/data/telehealth-revised"
CLINICAL = {1635, 1642, 1648, 1658}; EXAM = {1641}; MHTP = {1643}; MIXED = {1654}
numbers = json.loads((ROOT / "src/data/presentation-numbers.json").read_text())
by_display = {v: int(k) for k, v in numbers.items()}
am = {}
cur = None
for line in (ROOT / "drafts/telehealth-revised/Audit_Amendments.txt").read_text().splitlines():
    line = line.strip()
    if line.startswith("@@ P"): cur = int(line[4:]); am[cur] = {"A": [], "D": [], "M": [], "R": []}; continue
    if cur and len(line) > 2 and line[1] == "|" and line[0] in "ADMR": am[cur][line[0]].append(line[2:].strip())
assert len(am) == 26 and sum(len(v[k]) for v in am.values() for k in "ADMR") == 190, (len(am), sum(len(v[k]) for v in am.values() for k in "ADMR"))

def sec(title, items): return {"title": title, "items": [x for x in items if x and x.strip()]}
def wound():
    soup = BeautifulSoup((ROOT / "public/exam-modules/wound.html").read_text(), "lxml")
    def after(h2):
        h = next(x for x in soup.find_all("h2") if x.get_text(" ", strip=True) == h2); out = []
        for sib in h.find_all_next():
            if sib.name == "h2": break
            if sib.name == "li" and not sib.find("li"): out.append(sib.get_text(" ", strip=True))
            if sib.name == "tr":
                cells = [c.get_text(" ", strip=True) for c in sib.find_all("td")]
                if len(cells) >= 2: out.append(" — ".join(c for c in cells if c))
        return list(dict.fromkeys(out))
    tests = [h.get_text(" ", strip=True) for h in soup.find_all("h4")]
    return [sec("Wound examination by video – inspection (look)", after("Inspection")),
            sec("Findings and what they mean", after("Findings and what they mean")),
            sec("Cannot be done by video – arrange in-person examination when the decision depends on it", ["Palpation: " + x for x in after("Palpation")] + ["Special test: " + t for t in tests]),
            sec("Wound red flags and referral", after("Red flags and referral"))]

index = []; audit = []
for display, a in sorted(am.items()):
    n = by_display[display]
    src = (ROOT / f"src/data/pres/{n}.json").read_text(); p = json.loads(src); t = p.get("template") or {}
    hq = [f"{h['q']} — {h['why']}" if h.get("why") else h["q"] for h in t.get("historyQuestions", [])]
    links = [f"{l['q']} " + " ".join(f"{x.get('answer','')}: {x.get('pointsTo','')} — {x.get('why','')}".strip(" —:") for x in l.get("answers", [])) for l in t.get("questionLinks", [])]
    checks = [" ".join(x for x in [f"{r['test']}: {r.get('why','')}", f"Finding: {r['positive']}" if r.get("positive") else "", f"Action: {r['changes']}" if r.get("changes") else ""] if x) for r in t.get("investigationRationale", [])]
    sn = t.get("safetyNet") or {}
    escalate = [str(x) for x in sn] if isinstance(sn, list) else [f"Urgent: {x}" for x in sn.get("red", [])] + [f"Prompt: {x}" for x in sn.get("amber", [])] + [f"Routine: {x}" for x in sn.get("green", [])]
    pearls = [x for x in t.get("pearls", []) if not x.startswith("Sources:")]
    sources = [dict(zip(("title", "url"), r.split("|", 1))) for r in a["R"]]
    src_items = [f"{s['title']} — {s.get('url','')}" for s in sources]
    o = {"number": n, "display": display, "revised": "Owner revised source 30 Dec 2026; amendments applied 2 Jan 2027. Educational revision – verify current rules before use.", "sources": sources}
    if display in CLINICAL:
        o.update(kind="clinical", presentationCategory="A")
        o["revisedSections"] = [sec("Safety and suitability", a["A"]), sec("Assessment and decision", a["D"]), sec("Management and documentation", a["M"])] + (wound() if display == 1658 else [])
        if display == 1658: o["links"] = [{"to": "/exam/wound", "label": "Wound Examination – full examination sheet"}]
    elif display in MIXED:
        o.update(kind="mixed", presentationCategory="B")
        o["revisedSections"] = [sec("Scheme, consent and safety checks", a["A"]), sec("Assessment and scheme decision", a["D"]), sec("Certificate, documentation and next steps", a["M"])]
    elif display in EXAM:
        f = (p.get("positiveFindings") or {}).get("exam", [])
        o.update(kind="exam", presentationCategory="C", activatedModules=["examination"], layoutLabel="Physical examination guide – remote technique (no history section)")
        o["professionalSections"] = [sec("Before you start – safety and set-up", a["A"]), sec("What can and cannot be examined on video", a["D"]),
            sec("Findings visible on video and what they suggest", [f"{x.get('sign','')} — {x.get('suggests','')}" for x in f]),
            sec("When to convert to an in-person examination, and what to record", a["M"]), sec("When to escalate", escalate), sec("Practice points", pearls), sec("Sources", src_items)]
        o["links"] = [{"to": "/guide/video-consultation-remote-examination", "label": "Safe remote physical examination – full guide"}]
    elif display in MHTP:
        o.update(kind="mhtp", presentationCategory="C", activatedModules=[], layoutLabel="Mental health care plan preparation by video")
        o["professionalSections"] = [sec("1. Safety and suitability first", a["A"]), sec("2. Assessment and eligibility", a["D"]),
            sec("3. Assessment – history and mental state questions", hq), sec("4. Risk and diagnostic pointers", links), sec("5. Screening tools, records and tests", checks),
            sec("6. The plan – goals, treatment, safety plan, referrals and review", a["M"]), sec("7. When to escalate", escalate), sec("Practice points", pearls), sec("Sources", src_items)]
        o["links"] = [{"to": "/care-plan/mhtp", "label": "Mental Health Treatment Plan (Better Access) – full care plan sheet"}]
    else:
        o.update(kind="article", presentationCategory="C", activatedModules=[], layoutLabel="Non-clinical article – telehealth practice")
        o["professionalSections"] = [sec("Key principles", a["A"]), sec("Rules and decision points", a["D"]), sec("What to do", a["M"]),
            sec("Questions to ask – and why each matters", hq), sec("Records and evidence to check", checks), sec("When to escalate", escalate), sec("Practice points", pearls), sec("Sources", src_items)]
    if o["presentationCategory"] == "C":
        # The revised edition supersedes the earlier generic clinical panels; the original sheet file keeps them.
        o["superseded"] = ["riskFactors", "patientEducation", "chronicPrevention", "followUp", "referral", "safetyNet", "takeHome", "completionChecklist", "openingQuestions", "pathway"]
    for key in ("professionalSections", "revisedSections"):
        if key in o: o[key] = [s for s in o[key] if s["items"]]
    (OUT / f"{n}.json").write_text(json.dumps(o, ensure_ascii=False))
    index.append(n)
    audit.append({"number": n, "display": display, "title": p.get("presentation"), "kind": o["kind"], "category": o["presentationCategory"], "amendmentLines": sum(len(a[k]) for k in "ADMR"), "sections": [s["title"] for s in o.get("professionalSections", o.get("revisedSections", []))], "sourceSha256": hashlib.sha256(src.encode()).hexdigest()})
(OUT / "index.json").write_text(json.dumps(sorted(index)))
(ROOT / "docs/audits/telehealth-revised-20270102.json").write_text(json.dumps({"date": "2027-01-02", "scope": "26 tele-consultation topics; owner classification; 190 amendment lines applied as an overlay, original sheet files unchanged", "notVerified": "MBS, assignment-of-benefit, WorkCover and prescribing rules are the owner's revised wording with the cited links; not independently re-verified here", "topics": audit}, ensure_ascii=False, indent=1))
types = json.loads((ROOT / "src/data/refs/presentation-types.json").read_text())
for x in audit: types[str(x["number"])] = "B" if x["kind"] in ("exam", "mhtp", "mixed") else x["category"]
(ROOT / "src/data/refs/presentation-types.json").write_text(json.dumps(types))
print(len(index), "topics;", {k: sum(1 for x in audit if x["kind"] == k) for k in ("clinical", "exam", "mhtp", "mixed", "article")})
