"""Deterministic (no AI). Owner 9 Dec 2026: the owner's full Medical Statistics & EBM chapter
(scripts/ebm/01_Chapter.md, unchanged words) is the MAIN body of public/chat-guides/medical-statistics.html,
with the owner's 6 charts copied byte-for-byte from public/tools/ebm-atlas.html under their section headings,
then the question book + answers, then the earlier explanations/case studies under "Additional notes".
Idempotent: re-running keeps the earlier notes and rebuilds the rest."""
import pathlib, re, markdown
G = pathlib.Path("public/chat-guides/medical-statistics.html"); s = G.read_text()
FULL, NOTES = '<!--owner-full-chapter-->', '<!--owner-notes-->'
if NOTES in s:                      # already in new layout: header + notes
    head = s.split(FULL)[0]; body = s.split(NOTES, 1)[1].split('</section><!--/owner-notes-->')[0]
else:                               # fresh from build-medical-statistics.py (old body, maybe old appended chapter)
    old = s.split(FULL)[0]; i = old.index('<h2'); head, body = old[:i], old[i:]
md = lambda f: markdown.markdown(pathlib.Path("scripts/ebm", f).read_text(), extensions=["tables"])
ch = md("01_Chapter.md").replace("<h1>", "<h2>").replace("</h1>", "</h2>")
qb = md("02_Question_Book.md").replace("<h1>", "<h3>").replace("</h1>", "</h3>")
an = md("03_Answers_and_Explanations.md").replace("<h1>", "<h3>").replace("</h1>", "</h3>")
# owner's charts: each <svg class="diagram"> follows a numbered <h2> in the atlas
atlas = pathlib.Path("public/tools/ebm-atlas.html").read_text(); n = 0
for m in re.finditer(r'<h2>([^<]+)</h2>\s*(<svg class="diagram".*?</svg>)', atlas, re.S):
    h = f'<h2>{m.group(1)}</h2>'
    assert h in ch, f"chart heading not found in chapter: {m.group(1)}"
    ch = ch.replace(h, h + f'<figure class="ebm-chart">{m.group(2)}</figure>', 1); n += 1
assert n == 6, f"expected 6 owner charts, found {n}"
style = ('<style>.ebm-chart{margin:10px 0 14px;padding:10px;border:1px solid #cfdde4;border-radius:10px;background:#fff;max-width:640px}'
         '.ebm-chart svg{width:100%;height:auto;display:block}</style>')
out = (head + style + FULL +
  '<section id="full-chapter"><h2>Medical Statistics and Evidence-Based Medicine — full chapter</h2>'
  '<p><a href="/tools/ebm-atlas.html" target="_blank" rel="noopener">🧮 Open EBM &amp; Statistics Atlas — calculators (2×2 table, likelihood ratios, NNT/NNH, pre/post-test probability)</a></p>'
  '<div class="ms-scroll">' + ch + '</div></section><hr/><section id="check-yourself"><h2>Check yourself: question book</h2>' + qb +
  '<details><summary><b>Show answers and explanations</b></summary>' + an + '</details></section><hr/>'
  '<section id="additional-notes"><h2>Additional notes: terms explained, cards and case studies</h2>' + NOTES + body + '</section><!--/owner-notes-->')
G.write_text(out); print(len(out.split()), "words,", n, "charts")
