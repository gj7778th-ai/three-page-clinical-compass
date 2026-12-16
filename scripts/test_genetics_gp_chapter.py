"""Regression checks for the curated genetics GP chapter.
The original chat transcript remains in drafts; verbatim matching is no longer
appropriate because the owner requested clinical correction and rearrangement.
Structural and numerical checks are not independent clinical review.
"""
from pathlib import Path
from html.parser import HTMLParser
import re
import xml.etree.ElementTree as ET

page = Path("public/chat-guides/genetics-gp-chapter.html").read_text(encoding="utf-8")
class Audit(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.anchors = [], []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a: self.ids.append(a["id"])
        if tag == "a" and a.get("href", "").startswith("#"):
            self.anchors.append(a["href"][1:])

audit = Audit()
audit.feed(page)
assert len(audit.ids) == len(set(audit.ids)), "duplicate IDs"
assert set(audit.anchors) <= set(audit.ids), "broken local navigation"
assert {f"gg-section-{n}" for n in range(1, 47)} <= set(audit.ids)
svgs = re.findall(r"<svg\\b[\\s\\S]*?</svg>", page)
assert len(svgs) >= 17, "missing illustrations"
for svg in svgs:
    root = ET.fromstring(svg)
    assert root.attrib.get("aria-label") and root.attrib.get("viewBox")
assert all(x in audit.ids for x in ("gg-ad-square", "gg-ar-square", "gg-xr-square", "gg-xd-square", "gg-mito-pedigree", "gg-pedigree-symbols", "gg-fh-pedigree", "gg-test-flow", "gg-prenatal-timeline"))
assert "25% affected*" in page and "50% carriers" in page and "25% non-carriers" in page
assert "All daughters inherit the variant; no sons inherit it from father." in page
assert "item 73452 applies to the reproductive partner" in page
assert "VUS alone" in page and "41618934" in page
assert "Worked for 1m 29s" not in page
# Check the source Mendelian teaching assumptions, not patient-specific risks.
ar = ["".join(sorted(a+b)) for a in "Aa" for b in "Aa"]
assert ar.count("AA") == 1 and ar.count("Aa") == 2 and ar.count("aa") == 1
assert ar.count("Aa") / sum(g != "aa" for g in ar) == 2/3
assert sum(a == "D" for a in "Dd") / 2 == 0.5
print("OK: 46 sections, navigation, labelled SVGs and inheritance examples")
