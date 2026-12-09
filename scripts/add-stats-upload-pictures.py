#!/usr/bin/env python3
"""Idempotent: place owner-uploaded statistics pictures under their sections (run after build-ebm-chapter.py)."""
import json, re, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
PAGE = R/"public/chat-guides/medical-statistics.html"
PICS = [  # (asset pointer, anchor text after which the picture goes, caption)
    ("src/assets/chapters/statistics/forest-plot-ebm-notes.png.asset.json",
     "<p><em>Simulated forest plot for teaching purposes; not results from an actual meta-analysis.</em></p>",
     "Forest plot (blobbogram): each study's estimate and confidence interval, with the pooled result shown as a diamond."),
]
h = PAGE.read_text()
for ptr, anchor, cap in PICS:
    url = json.loads((R/ptr).read_text())["url"]
    if url in h: continue
    assert anchor in h, anchor
    h = h.replace(anchor, anchor + f'<figure class="ebm-chart owner-upload"><img src="{url}" alt="{cap}" loading="lazy" style="max-width:100%;height:auto"/><figcaption>{cap}</figcaption></figure>', 1)
PAGE.write_text(h); print("ok")
