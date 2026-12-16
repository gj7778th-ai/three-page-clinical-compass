#!/usr/bin/env python3
"""Builds public/chat-guides/neurophysiology-reading.html from the owner's upload, words unchanged
(tables from tab rows, cards for name/description lists). Deterministic; backs up any previous page."""
import html, os, re, shutil, sys
SRC = sys.argv[1] if len(sys.argv) > 1 else "drafts/chat-extracts/raw/neurophysiology-reading.txt"
OUT = "public/chat-guides/neurophysiology-reading.html"
DROP = re.compile(r"^(I have interpreted|NCBI\+\d|Neurology\+\d|Frontiers\+\d|For your GP Atlas|Eeg,egg|ECG Library Basics$)", re.I)
CARDS = {"1.2", "1.4", "2.6", "2.7", "2.9", "3.3", "3.4", "4.5", "5.6", "9"}
lines = [l.rstrip() for l in re.sub(r"([a-z).])((?:Illustrative|Schematic) )", r"\1\n\2", open(SRC, encoding="utf-8").read().replace("\r", "")).split("\n")]
e = html.escape
out, toc, buf, sec = [], [], [], None
def flush():
    global buf
    rows = [l for l in buf if l.strip()]
    if not rows: buf = []; return
    if "\t" in rows[0]:
        cells = [r.split("\t") for r in rows]
        out.append('<div class="overflow-x-auto"><table><thead><tr>' + "".join(f"<th>{e(c)}</th>" for c in cells[0]) + "</tr></thead><tbody>"
                   + "".join("<tr>" + "".join(f"<td>{e(c)}</td>" for c in r) + "</tr>" for r in cells[1:]) + "</tbody></table></div>")
    elif sec in CARDS and len(rows) >= 2:
        items, i = [], 0
        while i < len(rows):
            name = rows[i].strip(); rest = []
            i += 1
            while i < len(rows) and (rows[i].startswith(" ") or re.match(r"^[0-9<>]|^Above ", rows[i]) or len(rows[i]) > 60 or rows[i].rstrip().endswith(".") or (rest and "Hz" in rest[-1] and len(rest) == 1)):
                rest.append(rows[i].strip()); i += 1
            if not rest and i < len(rows) and len(name) > 60: out.append(f"<p>{e(name)}</p>"); continue
            items.append((name, rest))
        cls = "np-cards alert" if sec == "9" else "np-cards"
        out.append(f'<div class="{cls}">' + "".join(f'<div class="np-card"><h4>{e(n)}</h4>' + "".join(
            f'<p class="{"hz" if re.match(r"^[0-9]|^Above ", r) and "Hz" in r else ""}">{e(r)}</p>' for r in rs) + "</div>" for n, rs in items) + "</div>")
    else:
        for r in rows:
            cls = ' class="np-note"' if re.match(r"^(Important|Always use|An early normal|Fasciculations alone|Coronary territories|These patterns|A systematic|EMG and NCS should|EGG does not)", r.strip()) else ""
            out.append(f"<p{cls}>{e(r.strip())}</p>")
    buf = []
title_done = False
for l in lines:
    s = l.strip()
    if not s or DROP.match(s): 
        if not s: continue
        continue
    m2 = re.match(r"^(\d+)\. (.+)$", s); m3 = re.match(r"^(\d+\.\d+) (.+)$", s)
    if m3 and len(s) < 90:
        flush(); sec = m3.group(1); out.append(f'<h3 id="s{sec}">{e(s)}</h3>'); continue
    if m2 and len(s) < 90 and not "\t" in l:
        flush(); sec = m2.group(1); toc.append((sec, s)); out.append(f'<h2 id="s{sec}">{e(s)}</h2>'); continue
    if not title_done and s.startswith("How to read"):
        title_done = True; out.append(f"<h1>{e(s)}</h1>"); continue
    buf.append(l if "\t" in l else (" " + s if l.startswith(" ") else s))
    # keep tab tables contiguous: switching between tab and non-tab rows starts a new block
    if len(buf) > 1 and ("\t" in buf[-1]) != ("\t" in buf[-2]):
        last = buf.pop(); flush(); buf = [last]
flush()
nav = '<nav class="np-toc"><strong>Contents</strong><ol>' + "".join(f'<li><a href="#s{n}">{e(t.split(". ",1)[1])}</a></li>' for n, t in toc) + "</ol></nav>"
style = """<style>.np h1{color:#1e2a44}.np h2{color:#fff;background:#1e2a44;padding:.4rem .8rem;border-radius:6px;margin-top:2rem}
.np h3{color:#1f6b4a;border-bottom:2px solid #1f6b4a33;padding-bottom:.2rem}.np-toc{border:1px solid #1e2a4433;border-radius:8px;padding:.8rem 1rem;background:#f4f7f5}
.np-toc ol{columns:2;margin:.4rem 0 0 1.2rem}.np-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:.7rem;margin:.8rem 0}
.np-card{border:1px solid #1e2a4426;border-left:4px solid #1f6b4a;border-radius:6px;padding:.6rem .8rem;background:#fff}.np-card h4{margin:0 0 .3rem;color:#1e2a44}
.np-card p{margin:.2rem 0}.np-card .hz{font-weight:700;color:#a24a24}.np-cards.alert .np-card{border-left-color:#b42318;background:#fdf3f2}
.np-note{border-left:4px solid #a24a24;background:#faf1ec;padding:.5rem .8rem;border-radius:4px}.np table{width:100%;border-collapse:collapse}
.np th{background:#1f6b4a;color:#fff;text-align:left}.np th,.np td{border:1px solid #d5dbd8;padding:.35rem .5rem;vertical-align:top}</style>"""
body = out[0] + nav + "".join(out[1:]) if out and out[0].startswith("<h1") else nav + "".join(out)
page = f'<!--owner-full-chapter-->{style}<div class="np">{body}</div>'
if os.path.exists(OUT): shutil.copy(OUT, "drafts/chat-extracts/guides-backup/neurophysiology-reading.before.html")
open(OUT, "w", encoding="utf-8").write(page)
print({"sections": len(toc), "tables": page.count("<table"), "cards": page.count("np-card\"")})
