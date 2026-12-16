"""Owner 15 Dec 2026: deterministic topic seeds from owner question books (Crash Course, Oxford Assess).
Keeps only the section heading and a short seed (first 30 words of each stem) — never full stems, options or answers —
and matches each seed to AMC / PLAB (GMC) / NAC (MCCQE) bank topics by word overlap. Output: drafts/book-topics/<book>.json (never packaged)."""
import json, re, sys
from pypdf import PdfReader
BOOKS = {"crash-sba": "dokumen.pub_crash-course-1000-sbas-and-emqs-for-medical-finals-2.pdf",
         "oxford-specialties": "oxford-assess-and-progress-clinical-specialties-4nbsped-0198862555-9780198862550_compress.pdf",
         "oxford-surgery": "oxford-assess-and-progress-clinical-surgery-9780199696420_compress.pdf",
         "mccqe-bank": "494606615-MCCEE-MCCQE-1-2-MCCEE-Bank-of-sample-questions.pdf",
         "mccqe-part1": "505012590-Mccqe-Part-1.pdf",
         "crash-research": "dokumen.pub_crash-course-medical-research-audit-and-teaching-the-essentials-for-career-success-2nbsped-0702073792-9780702073793.pdf"}
U = "/mnt/user-uploads/project/"
banks = json.load(open("scripts/exam-bank-topics.json"))
STOP = set("with and the for from that this have been after over under into which their there about presents patient year old woman man child girl boy".split())
def toks(s): return {w for w in re.findall(r"[a-z]{4,}", s.lower()) if w not in STOP}
BT = {b: [(t, toks(t)) for t in banks[b]] for b in ("amc", "plab2", "nac")}
def match(seed, head):
    w = toks(seed + " " + head); out = {}
    for b, ts in BT.items():
        best = max(ts, key=lambda x: len(x[1] & w) / (len(x[1]) or 1))
        k = len(best[1] & w)
        if best[1] and k / len(best[1]) >= 0.5 and (k >= 2 or len(best[1]) == 1): out[b] = best[0]
    return out
import subprocess, tempfile, os
def page_texts(path):
    # Scanned pages (little extractable text) are read with tesseract OCR on a 200 dpi render.
    r = PdfReader(path)
    for i, p in enumerate(r.pages):
        t = p.extract_text() or ""
        if len(t.strip()) < 80:
            with tempfile.TemporaryDirectory() as d:
                subprocess.run(["pdftoppm", "-r", "200", "-gray", "-png", "-f", str(i+1), "-l", str(i+1), path, d + "/p"], check=True)
                for img in os.listdir(d): t = subprocess.run(["tesseract", d + "/" + img, "-"], capture_output=True, text=True).stdout
        yield t
ONLY = sys.argv[1:]
for name, f in BOOKS.items():
    if ONLY and name not in ONLY: continue
    lines = [l.strip() for t in page_texts(U + f) for l in t.split("\n")]
    head, seeds, cur = "", [], None
    for l in lines:
        if 3 <= len(l) <= 60 and re.match(r"^[A-Z][A-Za-z ,&'()/-]+$", l) and not l.endswith("."): head = l; continue
        m = re.match(r"^(\d{1,3})\.\s+(.*)", l)
        if m: 
            if cur: seeds.append(cur)
            cur = {"section": head, "text": m.group(2)}
        elif cur and l.startswith("-"): cur["stop"] = True
        elif cur and not cur.get("stop") and len(cur["text"].split()) < 30: cur["text"] += " " + l
    if cur: seeds.append(cur)
    out, seen = [], set()
    for s in seeds:
        t = re.sub(r"^[A-Z]\s+(★+\s*)?", "", s["text"]); t = re.sub(r"OH [A-Za-z ]+, \d+\w* edn\s*\S*\s*pp?[\d–-]+\s*", "", t)
        seed = " ".join(t.split()[:30])
        if len(seed.split()) < 10 or seed.lower() in seen: continue
        seen.add(seed.lower())
        out.append({"section": s["section"], "seed": seed, "exams": match(seed, s["section"])})
    json.dump(out, open(f"drafts/book-topics/{name}.json", "w"), ensure_ascii=False)
    print(name, len(out), sum(1 for o in out if o["exams"]))
