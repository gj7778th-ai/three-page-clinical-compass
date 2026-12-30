"""Focused regression gates for the illustrated lifestyle chapters (stdlib only)."""
import importlib.util
import re
import unittest
from html.parser import HTMLParser
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("refine", ROOT / "scripts/refine-lifestyle-guides.py")
refine = importlib.util.module_from_spec(spec)
spec.loader.exec_module(refine)

class Pictures(HTMLParser):
    def __init__(self):
        super().__init__(); self.figures=[]; self.images=[]; self.current=None; self.in_caption=False
    def handle_starttag(self, tag, attrs):
        d=dict(attrs)
        if tag=="figure":
            self.current={"attrs":d,"caption":"","images":[]}
            self.figures.append(self.current)
        if tag=="figcaption":
            self.in_caption=True
        if tag=="img":
            self.images.append(d)
            if self.current is not None:self.current["images"].append(d)
    def handle_endtag(self,tag):
        if tag=="figcaption":self.in_caption=False
        if tag=="figure":self.current=None
    def handle_data(self,s):
        if self.current is not None and self.in_caption:self.current["caption"]+=s

class LifestyleRefinementTests(unittest.TestCase):
    def test_all_pictures_labelled_and_local_assets_exist(self):
        for slug in refine.PAGES+["lifestyle-illustrated-gallery"]:
            source=(refine.GUIDES/(slug+".html")).read_text()
            doc=Pictures();doc.feed(source)
            self.assertEqual(len(doc.images),sum(len(x["images"]) for x in doc.figures),slug)
            for fig in doc.figures:
                if not fig["images"]:continue
                self.assertTrue(fig["caption"].strip(),(slug,fig["images"]))
                for im in fig["images"]:
                    self.assertTrue(im.get("alt","").strip(),(slug,im))
                    if im["src"].startswith("/images/lifestyle-rehab/"):
                        self.assertTrue((ROOT/"public"/im["src"].lstrip("/")).is_file(),im["src"])
                        self.assertIn("AI-generated",fig["caption"])
    def test_every_original_lifestyle_source_picture_preserved(self):
        source=(refine.GUIDES/"lifestyle-diet-exercise.html").read_text()
        doc=Pictures();doc.feed(source)
        old=[im["src"] for im in doc.images if not im["src"].startswith("/images/lifestyle-rehab/")]
        mapping=json.loads((ROOT/"src/assets/chapters/lifestyle-diet-exercise/map.json").read_text())
        self.assertEqual(len(old),141)
        self.assertTrue(set(mapping.values()).issubset(old))
    def test_gallery_covers_every_new_asset_one_time(self):
        doc=Pictures();doc.feed((refine.GUIDES/"lifestyle-illustrated-gallery.html").read_text())
        keys=[f["attrs"]["data-rehab-plate"] for f in doc.figures]
        self.assertEqual(len(keys),len(set(keys)))
        self.assertEqual(set(keys),{p.stem for p in refine.ASSETS.glob("*.webp")})
        self.assertEqual(set(keys),set(refine.PLATES))
    def test_pages_registered_without_missing_links(self):
        idx=(ROOT/"src/lib/chatGuides.ts").read_text()
        for slug in refine.PAGES+["lifestyle-illustrated-gallery"]:
            self.assertEqual(len(re.findall(r'slug:\s*"'+re.escape(slug)+r'"',idx)),1,slug)
        self.assertNotIn('href="/guide/lifestyle-complete-upload"',(refine.GUIDES/"lifestyle-diet-exercise.html").read_text())
    def test_all_77_numbered_handbook_entries_have_illustrations(self):
        source=(refine.GUIDES/"nutrition-rehabilitation-handbook.html").read_text()
        headings=list(refine.HEAD.finditer(source))
        numbered=[(i,h) for i,h in enumerate(headings) if h[1]=="3" and re.match(r"^\d{2} ",refine.plain(h[2]))]
        self.assertEqual(len(numbered),77)
        for i,h in numbered:
            end=headings[i+1].start() if i+1<len(headings) else len(source)
            self.assertIn("data-rehab-plate=",source[h.end():end],refine.plain(h[2]))
    def test_rebuild_is_idempotent(self):
        for slug in refine.PAGES:
            p=refine.GUIDES/(slug+".html")
            self.assertEqual(refine.improve(p),p.read_text(),slug)
    def test_core_chapter_anchor_and_clinical_flow(self):
        source=(refine.GUIDES/"lifestyle-diet-exercise.html").read_text()
        for i in range(1,24):self.assertIn(f'id="lifestyle-part-{i}"',source)
        self.assertIn('id="lifestyle-vestibular"',source)
        self.assertNotIn('<h3>Adult BMI and weight-loss target calculator',source)
        self.assertNotIn('<thead><tr><th>10</th><th></th>',source)
        self.assertEqual(source.count('class="gp-readable-flow"'),5)
if __name__=="__main__":unittest.main()
