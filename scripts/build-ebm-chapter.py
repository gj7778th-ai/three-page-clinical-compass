"""Deterministic: appends the owner's full Medical Statistics & EBM chapter, question book and answers
(scripts/ebm/*.md, unchanged words) to public/chat-guides/medical-statistics.html. Idempotent; no AI."""
import pathlib, re, markdown
G = pathlib.Path("public/chat-guides/medical-statistics.html"); s = G.read_text()
s = s.split('<!--owner-full-chapter-->')[0]
md = lambda f: markdown.markdown(pathlib.Path("scripts/ebm", f).read_text(), extensions=["tables"])
ch = md("01_Chapter.md").replace("<h1>", "<h2>").replace("</h1>", "</h2>")
qb = md("02_Question_Book.md").replace("<h1>", "<h3>").replace("</h1>", "</h3>")
an = md("03_Answers_and_Explanations.md").replace("<h1>", "<h3>").replace("</h1>", "</h3>")
out = ('<!--owner-full-chapter--><hr/><section id="full-chapter"><h2>Full chapter: Medical Statistics and Evidence-Based Medicine</h2>'
  '<p><a href="/tools/ebm-atlas.html" target="_blank" rel="noopener">🧮 Open EBM &amp; Statistics Atlas — calculators (2×2 table, likelihood ratios, NNT/NNH, pre/post-test probability)</a></p>'
  '<div class="ms-scroll">' + ch + '</div></section><hr/><section id="check-yourself"><h2>Check yourself: question book</h2>' + qb +
  '<details><summary><b>Show answers and explanations</b></summary>' + an + '</details></section>')
G.write_text(s + out); print(len((s + out).split()), "words")
