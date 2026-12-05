#!/usr/bin/env python3
"""Build the two GP Aids guides from owner-supplied ChatGPT text (deterministic).
Keeps every chapter word; drops only the owner's prompts, ChatGPT's replies and page chrome."""
import html, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "drafts/chat-extracts/raw/2026-12-05-gp-aids"
OUT = ROOT / "public/chat-guides"
# (source, output slug, first kept line, first dropped line after the chapter, extra lines to drop)
GUIDES = [
  ("clinical-dyads-triads.txt", "clinical-dyads-triads", "Chapter: Common Clinical Dyads", "Log in for more personalized help", set()),
  ("not-to-be-missed-clues.txt", "not-to-be-missed-clues", "GP Atlas – Not-to-Be-Missed", "Recommended placement in GP Atlas", {"0/25 completed"}),
]
HEADERS = {"Clinical clue", "No.", "Nocturnal symptom", "Associated clinical features", "Investigation", "Laboratory abnormality",
  "Imaging finding", "Combination of clinical features", "Apparently benign diagnosis", "Normal investigation", "Presentation",
  "Association", "Similar conditions", "Reference"}
e = html.escape

def kept_lines(name, start, stop, drop):
    L = (SRC / name).read_text(encoding="utf-8").split("\n")
    i = next(k for k, x in enumerate(L) if x.startswith(start)); j = next(k for k, x in enumerate(L) if x.startswith(stop))
    return [("" if x.strip() in drop else x.rstrip()) for x in L[i:j]]

def build(lines):
    n = len(lines); out = []; toc = []; i = 0
    def heading(k): return lines[k].strip() and k + 1 < n and lines[k + 1].strip()
    nxt = lambda k: next((m for m in range(k, n) if lines[m].strip()), n)
    while i < n:
        t = lines[i].strip()
        if not t: i += 1; continue
        if t in HEADERS:
            nc = 3 if t == "No." else 2; cells = []; k = i
            while len(cells) < nc and k < n: cells.append(lines[k].strip()); k = nxt(k + 1)
            rows = []
            while k < n:
                row = []; m = k
                for c in range(nc):
                    if m >= n or (c == 0 and heading(m)) or (nc == 2 and re.match(r"\d+\. [A-Z]", lines[m].strip())) or (c == 0 and nc == 3 and not re.fullmatch(r"\d+", lines[m].strip())): break
                    row.append(lines[m].strip()); m = nxt(m + 1)
                if len(row) < nc: break
                rows.append(row); k = m
            out.append('<div class="table-scroll"><table><thead><tr>' + "".join((f"<th style=\"white-space:nowrap\">{e(c)}</th>" if c == "No." else f"<th>{e(c)}</th>") for c in cells) + "</tr></thead><tbody>"
              + "".join("<tr>" + "".join(f"<td>{'<strong>' + e(c) + '</strong>' if ci == (1 if nc == 3 else 0) else e(c)}</td>" for ci, c in enumerate(r)) + "</tr>" for r in rows)
              + "</tbody></table></div>")
            i = k; continue
        if re.fullmatch(r"\d{2}\.", t):
            k = nxt(i + 1); out.append(f'<p class="alarm"><strong>{e(t)}</strong> {e(lines[k].strip())}</p>'); i = k + 1; continue
        if heading(i) or i == 0 or re.match(r"\d+\. [A-Z]", t):
            if re.match(r"(Part [A-Z] –|PART [IVX]+:)", t): out.append(f'<h2 class="part">{e(t)}</h2>')
            elif re.match(r"\d+\. ", t) or i == 0:
                a = f"s{len(toc) + 1}"; toc.append((a, t)); out.append(f'<h2 id="{a}">{e(t)}</h2>')
            else: out.append(f"<h3>{e(t)}</h3>")
        else:
            m = re.match(r"^([^:]{2,60}):\s(.*)$", t)
            out.append(f"<p><strong>{e(m.group(1))}:</strong> {e(m.group(2))}</p>" if m else f"<p>{e(t)}</p>")
        i += 1
    nav = '<nav class="toc"><p><strong>Contents</strong></p><ol>' + "".join(f'<li><a href="#{a}">{e(t)}</a></li>' for a, t in toc[1:]) + "</ol></nav>"
    return out[0] + nav + "".join(out[1:]) + "\n"

def words(s): return re.sub(r"<[^>]+>", " ", html.unescape(s) if False else s).split()

if __name__ == "__main__":
    for name, slug, start, stop, drop in GUIDES:
        lines = kept_lines(name, start, stop, drop); page = build(lines)
        from bs4 import BeautifulSoup
        soup = BeautifulSoup(page, "html.parser"); soup.nav.decompose()
        got, want = soup.get_text(" ").split(), " ".join(lines).split()
        if got != want: sys.exit(f"{slug}: word mismatch near {next(k for k,(a,b) in enumerate(zip(got,want)) if a!=b) if any(a!=b for a,b in zip(got,want)) else 'end'}")
        (OUT / f"{slug}.html").write_text(page, encoding="utf-8"); print(slug, len(want), "words")
