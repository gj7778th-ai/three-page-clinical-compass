"""Regression checks for the Part 1 consultation, history and examination chapters (owner corrections, 16 Dec 2026). Wording checks only; not clinical review."""
import html, re, unittest
from pathlib import Path
def text(p): return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", Path(p).read_text(encoding="utf-8"))))
G, M = "public/chat-guides/", "public/exam-modules/"
class Part1Chapters(unittest.TestCase):
    def test_consultation_pathway(self):
        t = text(G + "art-of-consultation.html")
        for s in ["use SOCRATES for pain, other frameworks for non-pain complaints", "offer an appropriate chaperone for intimate examinations", "responsibility for results and referrals", "Do not invent a diagnosis, examination or investigation"]:
            self.assertIn(s, t)
        self.assertIn("medicalboard.gov.au/Codes-Guidelines-Policies/Code-of-conduct.aspx", Path(G + "art-of-consultation.html").read_text())
    def test_history_chapter(self):
        raw = Path(G + "history-beyond-socrates.html").read_text(); t = text(G + "history-beyond-socrates.html")
        fam = raw[raw.index("FAMILY</h3>"):]; fam = fam[:fam.index("</table>")]
        self.assertNotIn("<td></td>", fam); self.assertNotIn("0%", fam); self.assertEqual(fam.count("<tr>"), 7)
        self.assertIn("Do not assign a numerical risk", t); self.assertIn("saem.org/publications/grace/grace-3", raw)
        self.assertIn("not as a compulsory template for every complaint", text(M + "history.html"))
        self.assertIn("do not force a diagnosis, examination or investigations", text(M + "history.html"))
    def test_examination_safety(self):
        male, gen = text(M + "male.html"), text(M + "general.html")
        self.assertIn("a preserved reflex does not exclude it", male)
        self.assertIn("cannot reliably differentiate epididymitis from", male)
        self.assertNotIn("highly sensitive", male)
        self.assertIn("Do not use qSOFA alone to screen for or rule out sepsis", gen)
        self.assertIn("a score below 2 does not exclude sepsis", gen)
        lib = Path("src/lib/examModules.ts").read_text()
        self.assertIn("requires emergency transfer, not routine outpatient ultrasound", lib)
        self.assertIn("requires emergency vascular assessment", lib)
        for slug in ["ent", "cns", "hearing-vestibular", "vertigo-nystagmus"]:
            t = text(M + slug + ".html")
            self.assertRegex(t, r"(?i)only if trained|trained clinician|requires training", slug)
            self.assertRegex(t, r"(?i)continuous (acute )?(vertigo|acute vestibular syndrome)[^.]*spontaneous nystagmus", slug)
        self.assertIn("Equivocal findings or concerning acute symptoms also require urgent assessment", text(M + "ent.html"))
    def test_compendium_contents(self):
        raw = Path(G + "examination-compendium.html").read_text()
        slugs = [s for s in re.findall(r'\{ slug: "([^"]+)"', Path("src/lib/examModules.ts").read_text()) if Path(M + s + ".html").exists()]
        ids = re.findall(r'\bid="([^"]+)"', raw)
        self.assertEqual(len(slugs), 65); self.assertEqual(len(ids), len(set(ids)))
        self.assertEqual(re.findall(r'<li><a href="#exam-([^"]+)">', raw), slugs)
        for h in re.findall(r'href="#([^"]+)"', raw): self.assertIn(h, ids)
        for h in re.findall(r'href="/exam/([^"#]+)', raw): self.assertIn(h, slugs)
        for s in ["male", "general", "history"]:  # compendium carries the corrected module text
            body = Path(M + s + ".html").read_text()
            self.assertIn(text(M + s + ".html")[200:400], text(G + "examination-compendium.html"))
if __name__ == "__main__": unittest.main()
