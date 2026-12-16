#!/usr/bin/env python3
"""Deterministically split the owner's 'Write Procedure 031 Continuation' chat PDF (pdftotext output)
into procedure sheets 031-062 as atlas batch b10 (drafts/procedure-atlas-src/batches/b10). Copies the
draft wording; no AI. Usage: pdftotext <pdf> /tmp/p31.txt && python3 scripts/extract-vol2-procedures.py /tmp/p31.txt"""
import json, re, sys, os
t = open(sys.argv[1]).read()
OUT = "drafts/procedure-atlas-src/batches/b10"
starts = [(m.start(), int(m.group(1)), m.group(2).strip()) for m in re.finditer(r'Next:\s*\n*\s*Procedure\s+0?(\d{2})\s*[—–-]\s*([^\n]+)', t)]
starts += [(m.start(), int(m.group(1)), m.group(2).strip()) for m in re.finditer(r'Volume 2 \| Procedure 0?(\d{2})\n([^\n]+)', t)]
starts += [(m.start(), int(m.group(1)), m.group(2).strip()) for m in re.finditer(r'Clinical Procedures Handbook — Volume 2\nProcedure 0?(\d{2})\s*[—–-]\s*([^\n]+)', t)]
starts.sort()
starts.insert(0, (0, 31, "Nasal trauma, nasal fracture reduction and drainage of septal haematoma"))
NOISE = re.compile(r'^(You said:|ChatGPT said:|Worked for .*|Thought for .*|keep going.*|Next:.*|File|PDF|.*Clinical_Procedur.*|\d{1,2}/\d{1,2}/\d{2,4},? \d{1,2}:\d{2}.*|Write Procedure 031 Continuation.*|https?://\S+|\d+/\d+|VOLUME 2 · .*|Clinical & Surgical Procedures — Volume 2|Clinical Procedures Handbook — Volume 2|Illustrated clinical handbook.*|Procedure\s+0?\d\d[AB]?\s*[—–-].*)$', re.I)
SECTION = {range(31, 34): "ent", range(34, 45): "derm-minor", range(45, 46): "ent", range(46, 50): "surgery-gp", range(50, 63): "obgyn"}
def section(n): return next(v for k, v in SECTION.items() if n in k)
def to_sections(body):
    lines = [l.strip() for l in body.split("\n")]
    secs, head, buf = [], "Overview", []
    def flush():
        items = []
        for l in buf:
            if items and (re.match(r"^[a-z(,;]", l) or (not re.search(r"[.:;!?)]$", items[-1]) and len(items[-1].split()) > 9)):
                items[-1] += " " + l  # wrapped line continues the previous one
            else:
                items.append(re.sub(r"^[•·▪-]\s*", "", l))
        items = [re.sub(r"^(Step \d+|Technique [A-Z])\s*[—–-]\s*([^.]{3,60}?)(?=\s[A-Z]|$)", r"**\1 — \2**", x) for x in items]
        txt = "\n".join("- " + x for x in items if x.strip())
        if len(txt.split()) > 8: secs.append({"heading": head, "md": txt})
    for l in lines:
        if not l or NOISE.match(l) or re.match(r"^Volume 2 \|", l): continue
        h = re.match(r"^(\d{1,2})\.\s+([A-Z][^.]{2,70})$", l) or re.match(r"^(\d{2}) \| (.{3,70})$", l)
        if h: flush(); head, buf = h.group(2).strip(), []
        else: buf.append(l)
    flush(); return secs
best = {}
for i, (pos, n, title) in enumerate(starts):
    if not 32 <= n <= 61: continue  # 031 already in the atlas; 062 is only a heading
    end = starts[i + 1][0] if i + 1 < len(starts) else len(t)
    secs = to_sections(t[pos:end])
    w = sum(len(s["md"].split()) for s in secs)
    if w > best.get(n, (0,))[0]: best[n] = (w, title, secs)
os.makedirs(f"{OUT}/sheets", exist_ok=True)
cat = []
for n, (w, title, secs) in sorted(best.items()):
    title = re.sub(r"\s*\(.*$|[.:]$", "", title).strip()
    slug = f"procedure-{n:03d}-" + re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")[:60].rstrip("-")
    note = {"heading": "Status", "md": "> AI-drafted, unreviewed teaching draft recovered from the owner's Volume 2 chat drafts. Verify drugs, doses and protocols against local guidance."}
    json.dump({"sections": [note] + secs, "checklist": []}, open(f"{OUT}/sheets/{slug}.json", "w"), ensure_ascii=False, indent=1)
    cat.append({"slug": slug, "code": f"Procedure {n:03d}", "num": n, "title": title, "section": section(n), "summary": secs[0]["md"][:220] if secs else "", "source": "Clinical & Surgical Procedures Volume 2 drafts", "difficulty": None})
    print(n, w, slug)
json.dump(cat, open(f"{OUT}/catalog_additions_batch10.json", "w"), ensure_ascii=False, indent=1)
