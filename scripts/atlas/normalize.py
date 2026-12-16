"""Coerce model output to the sheet shapes the app renders."""
def _med(m):
    if isinstance(m, str): return m
    name = m.get("name", "")
    bits = [f"{lab}: {m[k]}" for k, lab in [("adultDose", "adult"), ("childDose", "child"), ("pregnancy", "pregnancy"), ("ivDose", "IV")] if m.get(k)]
    return f"{name} — {'; '.join(bits)}" if bits else name

def normalize(doc, title=""):
    doc.setdefault("presentation", doc.get("title") or title)
    for c in doc.get("conditionMgmt") or []:
        if isinstance(c.get("medicines"), list):
            c["medicines"] = " | ".join(_med(m) for m in c["medicines"])
        for k in ("sideEffects", "contraindications", "monitoring"):
            if isinstance(c.get(k), list): c[k] = "; ".join(map(str, c[k]))
    h = doc.get("history")
    if isinstance(h, dict):
        for it in h.get("items") or []:
            if "detail" not in it and "question" in it: it["detail"] = it.pop("question")
    return doc
