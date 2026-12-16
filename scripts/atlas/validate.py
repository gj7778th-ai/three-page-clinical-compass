"""Validation rules for generated GP Atlas sheets. Returns a list of problems (empty = pass)."""
import json, re, datetime

PRES_REQUIRED = ["title", "objectives", "triage", "history", "examination", "investigations",
                 "differentials", "conditionMgmt", "drugs", "referral", "safetyNet", "references",
                 "discriminators", "openingQuestions", "gpDomains", "sourceMeta"]
COND_REQUIRED = ["title", "system", "short", "long", "sourceMeta"]
PLACEHOLDERS = re.compile(r"lorem ipsum|\bTBD\b|\bTODO\b|\[insert|placeholder|example drug|drug name here|"
                          r"\bXXX\b|treat the (underlying )?cause and refer|as per (local )?guidelines only|"
                          r"consult (a|your) (doctor|physician)\.?$", re.I)
NONCLIN = re.compile(r"form|certificate|centrelink|ndis|insurance|work ?cover|complain|legal|consent|capacity|"
    r"advance|directive|refus|ethic|dilemma|record|custody|donat|report|letter|licen[cs]e|driv|fitness|"
    r"guardian|power of attorney|confidential|anxi|depress|mental|stress|grief|suicid|self-harm|worry|understand|advice|"
    r"know|want|need help|cultur|religio|prescription|referral|medicare|cost|afford", re.I)
STOP = set("doctor i have my is am the a an of and or with in on to for it has been feel feeling pain".split())

def _text(o):
    return json.dumps(o, ensure_ascii=False).lower()

def _empty(v):
    return v in (None, "", [], {}) or (isinstance(v, str) and not v.strip())

def title_words(title):
    return [w for w in re.findall(r"[a-z]{4,}", (title or "").lower()) if w not in STOP]

def validate(kind, n, expected_title, doc):
    errs = []
    if not isinstance(doc, dict):
        return ["not a JSON object"]
    req = PRES_REQUIRED if kind == "presentations" else COND_REQUIRED
    if kind == "presentations" and NONCLIN.search(expected_title or ""):
        # non-clinical / mental health: no ABCDE triage, differentials or discriminators required
        req = [k for k in req if k not in ("triage", "differentials", "discriminators", "drugs")]
    for k in req:
        if k == "drugs" and kind == "presentations" and doc.get(k) == []:
            continue  # explicitly empty is acceptable when substantive non-drug care is provided
        if _empty(doc.get(k)):
            errs.append(f"missing/empty: {k}")
    if doc.get("n") != n:
        errs.append(f"id mismatch: n={doc.get('n')} expected {n}")
    txt = _text(doc)
    m = PLACEHOLDERS.search(txt)
    if m:
        errs.append(f"placeholder/generic text: '{m.group(0)}'")
    # condition-specific: title keywords must recur in the body
    words = title_words(expected_title)
    if words and sum(txt.count(w) for w in words) < 3:
        errs.append("content does not look specific to the title")
    if len(txt) < (9000 if kind == "presentations" else 5000):
        errs.append(f"too short ({len(txt)} chars)")
    # drugs: every entry needs a dose (exhaustive lists rule)
    drugs = doc.get("drugs") if kind == "presentations" else (doc.get("long") or {}).get("drugs")
    # Not every consultation has an appropriate drug treatment (e.g. IVF counselling,
    # hospital discharge planning). Require honest non-drug content rather than invented doses.
    if kind == "presentations" and isinstance(drugs, list) and not drugs:
        mgmt = _text({"conditionMgmt": doc.get("conditionMgmt"), "referral": doc.get("referral")})
        if len(mgmt) < 700:
            errs.append("no drugs listed and insufficient non-pharmacological management")
    if kind == "presentations" and drugs is not None and not isinstance(drugs, list):
        errs.append("drugs must be an array")
    if isinstance(drugs, list) and drugs:
        for d in drugs:
            if not isinstance(d, dict) or _empty(d.get("dose")) or _empty(d.get("drug")):
                errs.append("drug entry without name or dose"); break
    # Structural checks prevent malformed but long AI responses from being accepted.
    # These are format checks only, not clinical or citation verification.
    if kind == "presentations":
        for field in ("objectives", "history", "examination", "investigations",
                      "differentials", "conditionMgmt", "referral", "safetyNet",
                      "discriminators", "openingQuestions", "gpDomains", "references"):
            value = doc.get(field)
            if value is not None and not isinstance(value, (list, dict)):
                errs.append(f"{field} must be an array or object")
        triage = doc.get("triage")
        if triage is not None and not isinstance(triage, (list, dict)):
            errs.append("triage must be an array or object")
        for d in doc.get("drugs", []) if isinstance(doc.get("drugs"), list) else []:
            if isinstance(d, dict) and any(isinstance(d.get(k), (list, dict)) for k in ("drug", "dose")):
                errs.append("drug and dose must be plain text"); break
    # references: honest provenance, no fabricated URLs/DOIs
    yr = datetime.date.today().year
    sm = doc.get("sourceMeta") or []
    if not isinstance(sm, list):
        errs.append("sourceMeta must be an array")
    if isinstance(sm, list):
        for s in sm:
            if not isinstance(s, dict) or _empty(s.get("title")) or _empty(s.get("publisher")):
                errs.append("source missing title/publisher"); break
            y = s.get("year")
            if not (isinstance(y, int) and 1990 <= y <= yr):
                errs.append(f"source year invalid: {y}"); break
            if s.get("verification") != "unverified":
                errs.append("AI sources must be marked verification='unverified' until a human checks them"); break
            if re.search(r"doi\.org|10\.\d{4,}/", json.dumps(s)):
                errs.append("DOI present (AI may fabricate DOIs) - remove"); break
    return errs

def similarity(a, b):
    sa, sb = set(re.findall(r"[a-z]{5,}", _text(a))), set(re.findall(r"[a-z]{5,}", _text(b)))
    return len(sa & sb) / max(1, len(sa | sb))
