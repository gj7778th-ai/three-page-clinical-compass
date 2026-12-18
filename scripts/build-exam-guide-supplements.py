#!/usr/bin/env python3
"""Owner's exam document (drafts/chapter-sources/exam-guides-source.txt) -> exam guide pages, copied word for word, no AI.
Each exam's sections append to public/chat-guides/exam-guide-<id>.html between SUPP markers; sections 17-18 go on every exam page;
19-21 plus the shared sections form exam-guide-overview.html. Re-runnable."""
import html, pathlib, re
from exam_specs import render_specs
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public/chat-guides"
SRC = (ROOT / "drafts/chapter-sources/exam-guides-source.txt").read_text().splitlines()
A, B = "<!--SUPP-->", "<!--/SUPP-->"

# split into sections by sequential numbering; second run restarts at 1
secs, cur, part, nxt = [], {"part": 0, "n": 0, "title": "Introduction", "lines": []}, 0, 1
for ln in SRC:
    s = ln.strip()
    m = re.match(r"^(\d{1,2})\. (.{3,110})$", s)
    if m and int(m[1]) in (nxt, 1) and not (int(m[1]) == 1 and nxt == 2):
        n = int(m[1])
        if n == 1 and nxt > 1: part += 1
        if n == 1 and part == 0: part = 1
        secs.append(cur); cur = {"part": part, "n": n, "title": m[2], "lines": []}; nxt = n + 1
    else:
        cur["lines"].append(ln)
secs.append(cur)
secs[0]["lines"] = [l for l in secs[0]["lines"] if not re.match(r"^(now same|Worked for)", l.strip())]

def items(lines):
    out, buf = [], []
    for l in lines + [""]:
        if l.strip(): buf.append(l.strip())
        elif buf: out.append(" ".join(buf)); buf = []
    return out
def celly(x): return len(x) <= 220 and not re.search(r"[.:]$", x)
def render(lines):
    its, h, i = items(lines), [], 0
    while i < len(its):
        j = i
        while j < len(its) and celly(its[j]): j += 1
        run, k = its[i:j], 0
        for c in range(6, 1, -1):
            hd = run[:c]
            if len(run) >= 2 * c and len(run) % c == 0 and all(len(x) <= 40 and "," not in x for x in hd): k = c; break
        if k:
            rows = [run[r:r + k] for r in range(0, len(run), k)]
            h.append("<table><tr>" + "".join(f"<th>{html.escape(x)}</th>" for x in rows[0]) + "</tr>" + "".join("<tr>" + "".join(f"<td>{html.escape(x)}</td>" for x in r) + "</tr>" for r in rows[1:]) + "</table>")
            i = j
        else:
            h.append(f"<p>{html.escape(its[i])}</p>"); i += 1
    return "".join(h)
def sec(s, cls="xs-sec"): return f'<section class="{cls}"><h2>{html.escape(s["title"])}</h2>{render(s["lines"])}</section>'

P = {(s["part"], s["n"]): s for s in secs}
MAP = {"plab2": [(1,2),(2,3)], "nac": [(1,3),(2,4)], "mccqe": [(1,3),(2,4)], "nzrex": [(1,4),(2,5)], "mrcgp": [(1,5),(2,6)],
       "fracgp": [(1,6),(2,7)], "facrrm": [(1,7),(2,8)], "frnzcgp": [(1,8),(2,9)], "ccfp": [(1,9),(2,10)], "mrcgp-int": [(1,10),(2,11)],
       "amc": [(2,2)], "malaysia": [(2,12)], "singapore": [(2,13)], "usmle": [(2,14)], "pesci": [(2,15)]}
NEW = {"mccqe": "MCCQE – Medical Council of Canada Qualifying Examination", "malaysia": "Malaysia – MAFP/icFRACGP and Family Medicine Specialist examinations",
       "singapore": "Singapore – MMed Family Medicine", "usmle": "USA – USMLE Step 2 CK and Step 3", "pesci": "Australian PESCI examination"}
SHARED = [(1,0),(1,1),(1,11),(1,12),(1,13),(1,14),(2,0),(2,1),(2,16)]
CSS = ("<style>.xs-sec h2{color:#1e3a8a!important;border-left:6px solid #1e3a8a;padding-left:.5rem}.xs-sec:nth-of-type(2n) h2{color:#b45309!important;border-color:#b45309}"
       ".xs-all h2{color:#15803d!important;border-left:6px solid #15803d;padding-left:.5rem}.xs-all{font-size:.85em}.xs-all table td,.xs-all table th{padding:2px 6px}"
       ".xs-sec table th,.xs-all table th{background:color-mix(in srgb,#1e3a8a 12%,transparent)}</style>")
common = "".join(sec(P[(2, n)], "xs-all") for n in (17, 18))
for id_, keys in MAP.items():
    f = OUT / f"exam-guide-{id_}.html"
    base = f.read_text() if f.exists() else f"<h1>{html.escape(NEW[id_])}</h1>"
    base = re.sub(re.escape(A) + r".*?" + re.escape(B), "", base, flags=re.S)
    base = re.sub(r"<!--SPECS-->.*?<!--/SPECS-->", "", base, flags=re.S)
    specs = "<!--SPECS-->" + render_specs([id_]) + "<!--/SPECS-->"
    base = re.sub(r"(</h1>)", lambda m: m[0] + specs, base, count=1)
    supp = A + CSS + "<p><b>Owner-supplied study notes:</b> retained as supplied. Older counts or timings below may differ from the official-source specifications above; use the specifications above for the current examination format.</p>" + "<h2>Detailed examination information</h2>" + "".join(sec(P[k]) for k in keys) + common + '<p><a href="/exam-studio">Back to Exam Studio →</a></p>' + B
    f.write_text(base + supp)
ov = "<h1>Examination difficulty, question-bank design and national references</h1>" + render_specs() + "<p><b>Owner-supplied study notes follow.</b> The original comparison is retained; current specifications above take priority over older numbers.</p>" + CSS + "".join(sec(P[(2, n)]) for n in (19, 20, 21))
ov += "<h2>Across all examinations</h2>" + "".join(sec(P[k], "xs-all") for k in SHARED if k in P and P[k]["lines"])
ov += '<p><a href="/exam-studio">Back to Exam Studio →</a></p>'
(OUT / "exam-guide-overview.html").write_text(ov)
print(len(secs), "sections;", [(s["part"], s["n"]) for s in secs])

# Keep the dedicated CCFP practice supplement after every standard guide rebuild.
import subprocess
subprocess.run(["bun", str(ROOT / "scripts/build-ccfp-practice.mjs")], cwd=ROOT, check=True)
