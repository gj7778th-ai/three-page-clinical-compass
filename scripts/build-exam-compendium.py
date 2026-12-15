"""Deterministic: joins every examination module (public/exam-modules/*.html) in examModules.ts order
into one Master Clinical Examination Compendium at public/chat-guides/examination-compendium.html. Module text unchanged."""
import re, html, os
src = open("src/lib/examModules.ts", encoding="utf-8").read()
mods = re.findall(r'\{ slug: "([^"]+)", title: "([^"]+)"', src)
out = ["<h1>Master Clinical Examination Compendium – every physical and mental state examination, step by step</h1>",
       "<p>All examination sheets in one document, in atlas order. Use focused examinations based on clinical need; obtain consent, protect dignity and escalate urgent findings. A negative special test does not by itself exclude serious disease. <a href=\"/guide/art-of-consultation\">Consultation</a> · <a href=\"/guide/history-beyond-socrates\">Adaptive history</a> · <a href=\"https://med.stanford.edu/stanfordmedicine25.html\">Stanford Medicine 25</a>.</p>", "<h2>Contents</h2><ol>"]
out += [f'<li><a href="#exam-{s}">{html.escape(t)}</a> · <a href="/exam/{s}">individual module</a></li>' for s, t in mods if os.path.exists(f"public/exam-modules/{s}.html")] + ["</ol>"]
n = 0
for s, t in mods:
    p = f"public/exam-modules/{s}.html"
    if not os.path.exists(p): continue
    body = open(p, encoding="utf-8").read()
    body = re.sub(r"<(/?)h1\b", r"<\1h3", body)
    # ids repeat across modules (special-tests-how, before-you-examine): prefix them with the module slug so every anchor is unique
    ids = set(re.findall(r'\bid="([^"]+)"', body))
    body = re.sub(r'\bid="([^"]+)"', lambda m: f'id="exam-{s}-{m.group(1)}"', body)
    body = re.sub(r'href="#([^"]+)"', lambda m: f'href="#exam-{s}-{m.group(1)}"' if m.group(1) in ids else m.group(0), body)
    out.append(f'<h2 id="exam-{s}">{html.escape(t)}</h2>\n{body}\n<p><a href="/exam/{s}">Open individual examination module</a></p>'); n += 1
open("public/chat-guides/examination-compendium.html", "w", encoding="utf-8").write("\n".join(out) + "\n")
print({"modules": n})
