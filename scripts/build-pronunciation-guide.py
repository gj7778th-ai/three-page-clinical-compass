#!/usr/bin/env python3
"""Deterministic: owner's Medical Pronunciation Handbook PDF -> public/chat-guides/medical-pronunciation.html.
Removes chat artefacts, rebuilds tables from column gaps, drops flashcard widgets. No AI."""
import re, sys, html, pdfplumber
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/user-uploads/projects/f532aeb2-2279-410b-b067-df582344f277/Medical_Pronunciation_Handbook.pdf"
OUT = "public/chat-guides/medical-pronunciation.html"
SKIP = re.compile(r"^(You said:|ChatGPT said:|Worked for|https://chatgpt|\d\d/\d\d/\d{4}, )")
lines = []
with pdfplumber.open(SRC) as pdf:
    for pg in pdf.pages:
        rows = {}
        for w in pg.extract_words():
            rows.setdefault(round(w["top"]), []).append(w)
        for t in sorted(rows):
            cells, prev = [[]], None
            for w in sorted(rows[t], key=lambda w: w["x0"]):
                if prev is not None and w["x0"] - prev > 8: cells.append([])
                cells[-1].append(w["text"]); prev = w["x1"]
            cells = [" ".join(c) for c in cells]
            if not SKIP.match(cells[0]): lines.append(cells)
# cut chat requests, flashcard widgets and the closing integration chatter
out, skip = [], False
DROP = ("Write simple pronunciation", "terms and syndromes diseases", "pronunciation of tricky names",
        "commonntricky names", "Pronounce this term", "Reveal pronunciation", "I can pronounce",
        "Previous", "Restart practice", "How would you pronounce", "No changes have been made")
for c in lines:
    s = " ".join(c)
    if re.match(r"^(Part 6\.|\d+\. Interactive)", s): skip = True; continue
    if skip and (re.match(r"^(Part \d|\d+\. )", s) and "Interactive" not in s or s.startswith("Recommended integration") or s.startswith("Pronunciation of tricky patient")): skip = False
    if s.startswith("This chapter, containing") or s.startswith("I’ll package"): break
    if s.startswith("Recommended integration") or s.startswith("Extract the ZIP") or "integrate this int" in s: skip = True; continue
    if skip or any(s.startswith(d) for d in DROP): continue
    out.append(c)
e = html.escape
body, table = [], None
def close():
    global table
    if table: body.append("</tbody></table>"); table = None
for c in out:
    s = " ".join(c)
    if len(c) >= 2 and (c[0] in ("No.", "Name", "Word component", "Language") or (len(c) == 2 and c[0] in ("Ileum",) )) and table is None and c[0] != "Ileum":
        table = len(c); body.append('<table class="pron"><thead><tr>' + "".join(f"<th>{e(x)}</th>" for x in c) + "</tr></thead><tbody>"); continue
    if table and len(c) == table:
        body.append("<tr>" + "".join(f"<td>{e(x)}</td>" for x in c) + "</tr>"); continue
    if len(c) == 2 and table is None:  # commonly confused pairs (term / sound / meaning)
        body.append(f'<div class="pair"><span>{e(c[0])}</span><span>{e(c[1])}</span></div>'); continue
    close()
    if re.match(r"^Part \d+\.", s) or s in ("Medical Pronunciation Handbook", "Pronunciation of tricky patient and doctor names"): body.append(f"<h2>{e(s)}</h2>")
    elif re.match(r"^\d+\. [A-Z]", s) or s == "How to read this guide": body.append(f"<h3>{e(s)}</h3>")
    elif s == "practice" and body and body[-1].startswith("<h3>"): body[-1] = body[-1][:-5] + " practice</h3>"
    else: body.append(f"<p>{e(s)}</p>")
close()
# join wrapped paragraph lines
txt = "\n".join(body)
txt = re.sub(r"</p>\n<p>(?=[a-z(])", " ", txt)
txt = re.sub(r"(?<![.:!?])</p>\n<p>", " ", txt)
def confused(m):
    ps = re.findall(r'<div class="pair"><span>(.*?)</span><span>(.*?)</span></div>', m.group(1))
    rows = "".join(f"<tr><td>{ps[i][k]}</td><td>{ps[i+1][k]}</td><td>{ps[i+2][k]}</td></tr>" for i in range(0, len(ps) - 2, 3) for k in (0, 1))
    return m.group(0).split("\n")[0] + '\n<table class="pron"><thead><tr><th>Word</th><th>Say it</th><th>Meaning</th></tr></thead><tbody>' + rows + "</tbody></table>\n"
txt = re.sub(r'<h2>Part 5[^\n]*\n((?:<div class="pair">.*\n)+)', confused, txt)
txt = txt.replace('<div class="pair"><span>Situation</span><span>What to say</span></div>', '<div class="pair"><b>Situation</b><b>What to say</b></div>')
search = ('<p><input id="pron-q" type="search" placeholder="Search terms or names…" '
          'oninput="var q=this.value.toLowerCase();document.querySelectorAll(\'table.pron tbody tr\').forEach(function(r){r.style.display=r.textContent.toLowerCase().indexOf(q)>-1?\'\':\'none\'})" '
          'style="width:100%;padding:.5rem;border:1px solid #ccc;border-radius:6px"></p>')
style = "<style>table.pron{width:100%;border-collapse:collapse;margin:.5rem 0 1rem}table.pron th,table.pron td{border:1px solid #ddd;padding:.3rem .5rem;text-align:left}table.pron td:last-child{font-weight:600}.pair{display:grid;grid-template-columns:1fr 1fr;gap:.5rem;padding:.15rem 0}@media print{#pron-q{display:none}}</style>"
open(OUT, "w").write(style + "\n" + search + "\n" + txt + "\n")
print(OUT, txt.count("<tr>"), "rows")
