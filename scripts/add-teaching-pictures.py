"""Idempotent: owner teaching pictures (src/assets/uploaded-teaching pointers) placed in guide pages (owner 13 Dec 2026). Rerun after rebuilding those guides."""
import json, re
def U(n):
    import os
    f = f"src/assets/uploaded-teaching/{n}.webp.asset.json"
    return json.load(open(f if os.path.exists(f) else f"src/assets/uploaded-teaching/{n}.png.asset.json"))["url"]
PLACE = [
  ("genetics-master-01", "genetics-inheritance-pedigree-plates", "Inheritance patterns and pedigree symbols – overview plates", "first-h2"),
  ("genetics-master", "genetics-inheritance-pedigree-plates", "Inheritance patterns and pedigree symbols – overview plates", "end"),
  ("genetics-master-03", "pedigree-examples-common-conditions", "Pedigree examples for common genetic conditions", "first-h"),
  ("clinical-picture-atlas", "erythemas-clinical-patterns", "Erythemas – key clinical patterns, causes and differentiation", "after-derm"),
 ("illustrated-pathology", "abnormal-urine-findings", "Abnormal urine findings – urinalysis and microscopy", "before:<h2 id=\"section-15\""),
  ("illustrated-pathology", "clinical-fluid-analysis", "Clinical fluid analysis – CSF, pleural, ascitic and synovial fluid", "before:<h2 id=\"section-31\""),
  ("pathology-test-selection", "abnormal-urine-findings", "Abnormal urine findings – urinalysis and microscopy", "before:<h2 id=\"tnm-worked-examples-by-cancer-type\""),
  ("pathology-test-selection", "clinical-fluid-analysis", "Clinical fluid analysis – CSF, pleural, ascitic and synovial fluid", "before:<h2 id=\"tnm-worked-examples-by-cancer-type\""),
]
for page, img, cap, where in PLACE:
    p = f"public/chat-guides/{page}.html"; s = open(p, encoding="utf-8").read()
    mark = f"<!--teach:{img}-->"
    s = re.sub(re.escape(mark) + r".*?<!--/teach-->", "", s, flags=re.S)
    u = U(img)
    block = f'{mark}<figure style="margin:1.25rem 0"><a href="{u}" target="_blank" rel="noopener"><img src="{u}" alt="{cap}" loading="lazy" style="width:100%;height:auto"/></a><figcaption>{cap}</figcaption></figure><!--/teach-->'
    if where == "end": s = s.rstrip() + "\n" + block + "\n"
    elif where.startswith("before:"):
        a = where[7:]
        if a not in s: s = s.rstrip() + "\n" + block + "\n"
        else: s = s.replace(a, block + "\n" + a, 1)
    elif where == "after-derm": s = s.replace("<!--derm-posters-->", block + "<!--derm-posters-->", 1)
    else:
        m = re.search(r"<h2" if where == "first-h2" else r"<h[23]", s); s = s[:m.start()] + block + "\n" + s[m.start():]
    open(p, "w", encoding="utf-8").write(s); print(page, "ok")
