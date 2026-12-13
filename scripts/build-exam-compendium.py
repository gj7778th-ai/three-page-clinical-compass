"""Deterministic: joins every examination module (public/exam-modules/*.html) in examModules.ts order
into one Master Clinical Examination Compendium at public/chat-guides/examination-compendium.html. Module text unchanged."""
import re, html, os
src = open("src/lib/examModules.ts", encoding="utf-8").read()
mods = re.findall(r'\{ slug: "([^"]+)", title: "([^"]+)"', src)
out = ["<h1>Master Clinical Examination Compendium – every physical and mental state examination, step by step</h1>",
       "<p>All examination sheets in one document, in atlas order, for revision and memorisation.</p>", "<h2>Contents</h2><ol>"]
out += [f'<li>{html.escape(t)}</li>' for s, t in mods if os.path.exists(f"public/exam-modules/{s}.html")] + ["</ol>"]
n = 0
for s, t in mods:
    p = f"public/exam-modules/{s}.html"
    if not os.path.exists(p): continue
    body = open(p, encoding="utf-8").read()
    body = re.sub(r"<(/?)h1\b", r"<\1h3", body)
    out.append(f"<h2>{html.escape(t)}</h2>\n{body}"); n += 1
open("public/chat-guides/examination-compendium.html", "w", encoding="utf-8").write("\n".join(out) + "\n")
print({"modules": n})
