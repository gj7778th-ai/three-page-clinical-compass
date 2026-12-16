"""Owner's ChatGPT chapter 'Genetics, Genomics and Pharmacogenomics in General Practice' (12 Dec 2026 upload)
-> public/chat-guides/genetics-gp-chapter.html. Words kept; chat chrome dropped; flattened tables rebuilt
(one cell per line) by detecting header cell counts. Deterministic."""
import html, re, sys
from pathlib import Path
SRC = sys.argv[1] if len(sys.argv) > 1 else "drafts/chat-extracts/raw/genetics-gp-chapter.txt"
lines = [l.strip() for l in open(SRC, encoding="utf-8").read().replace("\r", "").split("\n")]
start = next(i for i, l in enumerate(lines) if l.startswith("Genetics, Genomics and Pharmacogenomics"))
lines = [l for l in lines[start:]]
blocks, cur = [], []
for l in lines:
    if l: cur.append(l)
    elif cur: blocks.append(cur); cur = []
if cur: blocks.append(cur)
# A block is usually one line; flatten to a line list keeping paragraph breaks.
items = [l for b in blocks for l in b]
H2 = re.compile(r"^\d{1,2}\.\s+\S")
def short(s): return len(s) <= 95 and not s.endswith((".", ":", "?")) and not H2.match(s)
def head(s): return len(s.split()) <= 5 and len(s) <= 40 and s[:1].isupper()
# Checked by eye (14 Dec 2026): first line of a flattened table -> (caption lines, columns)
FORCE = {'Examples': (0, 0), 'Classification': (0, 3), 'Clinical domain': (0, 2), 'Principle': (0, 2), 'Technology': (0, 3), 'Outcome per pregnancy': (0, 2)}
out = ["<h1>Genetics, Genomics and Pharmacogenomics in General Practice</h1>"]
i = 0
while i < len(items):
    s = items[i]
    if H2.match(s) and len(s) < 110:
        out.append(f"<h2>{html.escape(s)}</h2>"); i += 1; continue
    j = i
    while j < len(items) and short(items[j]): j += 1
    run = items[i:j]
    k = 0
    if len(run) >= 6:
        import statistics as st
        best = None
        for off in (0, 1):  # off=1: first line is a caption above the table, only when no plain fit
            if off == 1 and best: break
            body = run[off:]
            for c in (2, 3, 4, 5):  # pick the column count whose columns have the most uniform cell lengths
                if len(body) >= 2 * c and all(head(x) for x in body[:c]) and len(body) % c == 0:
                    rows = [body[r:r + c] for r in range(c, len(body), c)]
                    score = st.mean(st.pstdev([len(r[q]) for r in rows]) / (1 + st.mean([len(r[q]) for r in rows])) for q in range(c)) if len(rows) > 1 else 1
                    score += 0.04 * c
                    if best is None or score < best[0]: best = (score, c, off)
        k = best[1] if best else 0
        f = FORCE.get(run[0])
        if run[0] == 'Examples': f = (1, 2)
        if run[0].startswith('Step 4') and len(run) > 1 and run[1] == 'Clinical domain': f = (1, 2)
        if f: best = (0, f[1], f[0]); k = f[1]
        if run[0] == 'Punnett Square': k = 0
    if k:
        if best[2]: out.append(f"<h3>{html.escape(run[0])}</h3>"); run = run[1:]
        rows = [run[r:r + k] for r in range(0, len(run), k)]
        out.append("<table><tr>" + "".join(f"<th>{html.escape(c)}</th>" for c in rows[0]) + "</tr>" + "".join("<tr>" + "".join(f"<td>{html.escape(c)}</td>" for c in r) + "</tr>" for r in rows[1:]) + "</table>")
        i = j; continue
    if len(run) >= 3:
        out.append("<ul>" + "".join(f"<li>{html.escape(x)}</li>" for x in run) + "</ul>"); i = j; continue
    if len(run) in (1, 2) and len(run[0]) < 70 and j < len(items):
        for x in run: out.append(f"<h3>{html.escape(x)}</h3>")
        i = j; continue
    out.append(f"<p>{html.escape(s)}</p>"); i += 1
css = "<style>.gg table{width:100%;border-collapse:collapse;margin:8px 0 16px}.gg th{background:#064e3b;color:#fff;text-align:left;padding:5px}.gg td{border:1px solid #cbd5d1;padding:5px;vertical-align:top}.gg td:first-child{font-weight:600;color:#1e3a8a}.gg h2{color:#064e3b;margin-top:20px}.gg h3{color:#6d28d9;margin:10px 0 4px}</style>"
# The manually audited illustrated chapter is now the canonical source.
# Raw chat imports go to a separate candidate so they cannot erase clinical corrections.
output = Path("drafts/chat-extracts/genetics-gp-chapter-reimport.html")
output.parent.mkdir(parents=True, exist_ok=True)
output.write_text(css + "<div class='gg'>" + "\n".join(out) + "</div>", encoding="utf-8")
print("Reimport candidate only:", output)
print(len(out), "blocks;", sum(1 for x in out if x.startswith("<table")), "tables")
