"""Build the Master Clinical Examination Compendium from the individual modules.

Module content is preserved; repeated HTML IDs are namespaced and their local
fragment links follow the first matching target within each module.
"""
import re
import html
import os
from collections import Counter

src = open("src/lib/examModules.ts", encoding="utf-8").read()
mods = re.findall(r'\{ slug: "([^"]+)", title: "([^"]+)"', src)
mods = [(s, t) for s, t in mods if os.path.exists(f"public/exam-modules/{s}.html")]
raw = {s: open(f"public/exam-modules/{s}.html", encoding="utf-8").read() for s, _ in mods}
id_pattern = re.compile(r'(?<![\w:-])id="([^"]+)"')
counts = Counter(i for body in raw.values() for i in id_pattern.findall(body))
used = {f"exam-{s}" for s, _ in mods} | {"exam-compendium-contents"}

def unique_module_ids(slug, body):
    targets = {}
    def replace_id(match):
        old = match.group(1)
        new = old
        if counts[old] > 1 or old in used:
            new = f"exam-{slug}-{old}"
        root, n = new, 2
        while new in used:
            new = f"{root}-{n}"
            n += 1
        used.add(new)
        targets.setdefault(old, new)
        return f'id="{new}"'
    body = id_pattern.sub(replace_id, body)
    return re.sub(r'href="#([^"]+)"', lambda m: f'href="#{targets.get(m.group(1), m.group(1))}"', body)

out = [
    '<style>.exam-master-toc{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:.5rem;padding:1rem;border:1px solid #a5bac4;border-radius:12px;list-style:none}.exam-master-toc li{padding:.5rem;border:1px solid #b1c4cd;border-radius:7px}.exam-master-toc a{text-decoration:underline}.exam-master-toc .exam-module-link{display:block;font-size:.85em}.exam-master-section{scroll-margin-top:4rem;border-bottom:2px solid #6b97a5;padding-bottom:.35rem}.exam-master-back{font-size:.9em}.exam-master-back a{text-decoration:underline}</style>',
    "<h1>Master Clinical Examination Compendium – every physical and mental state examination, step by step</h1>",
    '<p>Start with the relevant clinical module rather than performing every examination. Obtain consent, protect privacy and assess clinical urgency first. A negative special test does not exclude serious disease. For illustrated techniques, use the individual examination sheets and their linked plates. <a href="/guide/video-consultation-remote-examination">Remote examination limits</a> · <a href="/guide/history-beyond-socrates">Adaptive history</a> · <a href="/guide/clinical-picture-atlas">Clinical picture atlas</a> · <a href="https://med.stanford.edu/stanfordmedicine25/the25">Stanford Medicine 25</a>.</p>',
    f'<h2 id="exam-compendium-contents">Contents — {len(mods)} examination modules</h2><ol class="exam-master-toc">'
]
out += [f'<li><a href="#exam-{s}">{html.escape(t)}</a><a class="exam-module-link" href="/exam/{s}">Open illustrated examination sheet</a></li>' for s, t in mods] + ["</ol>"]
for s, t in mods:
    body = re.sub(r"<(/?)h1\b", r"<\1h3", raw[s])
    body = unique_module_ids(s, body)
    out.append(f'<h2 class="exam-master-section" id="exam-{s}">{html.escape(t)}</h2>\n<p class="exam-master-back"><a href="/exam/{s}">Illustrated examination sheet</a> · <a href="#exam-compendium-contents">Contents</a></p>\n{body}\n<p class="exam-master-back"><a href="/exam/{s}">Open individual examination module</a> · <a href="#exam-compendium-contents">Back to contents</a></p>')
result = "\n".join(out) + "\n"
ids = id_pattern.findall(result)
assert len(ids) == len(set(ids)), "Duplicate HTML IDs"
assert all(target in set(ids) for target in re.findall(r'href="#([^"]+)"', result)), "Missing local anchor"
open("public/chat-guides/examination-compendium.html", "w", encoding="utf-8").write(result)
print({"modules": len(mods), "unique_ids": len(ids)})
