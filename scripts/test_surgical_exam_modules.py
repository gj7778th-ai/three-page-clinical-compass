"""Owner 11 Dec 2026: surgical examination sheets exist with the standard sections and are listed."""
import json, re, unittest
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
SLUGS = ["wound", "ulcer", "lump", "lymph-nodes", "thyroid", "salivary", "abdominal-mass", "hernia", "scrotum", "veins", "arterial", "foot-ulcers"]
HEADS = ["Inspection", "Palpation", "Special tests", "Findings and what they mean", "Red flags and referral"]
class Surgical(unittest.TestCase):
    def test_sheets(self):
        idx = json.loads((ROOT / "public/exam-modules/index.json").read_text())
        reg = (ROOT / "src/lib/examModules.ts").read_text()
        for s in SLUGS:
            h = (ROOT / f"public/exam-modules/{s}.html").read_text()
            for t in HEADS: self.assertIn(f">{t}</h2>", h, f"{s}: {t}")
            self.assertIn(s, idx); self.assertIn(f'slug: "{s}"', reg)
    def test_breast_kept_and_extended(self):
        h = (ROOT / "public/exam-modules/breast.html").read_text()
        self.assertIn("Breast examination – full sequence", h)

class Osce(unittest.TestCase):
    def test_osce_sections_and_note(self):
        for s in SLUGS + ["breast"]:
            h = (ROOT / f"public/exam-modules/{s}.html").read_text()
            self.assertIn("OSCE marking checklist</h", h, s)
            self.assertIn("Common examiner prompts</h", h, s)
            self.assertGreaterEqual(h.count("<tr>") - 1, 15, s)
            self.assertIn('id="before-you-examine"', h, s)
class Amc(unittest.TestCase):
    def test_amc_sheets(self):
        import re as _re
        idx = json.loads((ROOT / "public/exam-modules/index.json").read_text())
        for s in ["hand-wrist","elbow","tremor-parkinsonism","hearing-vestibular","proximal-myopathy","chronic-liver","diabetes-review","paediatric-limp","growth-short-stature","chest-trauma"]:
            h = (ROOT / f"public/exam-modules/{s}.html").read_text(); self.assertIn("OSCE marking checklist</h", h, s); self.assertIn(s, idx)
        m = (ROOT / "public/exam-modules/amc-stations.html").read_text()
        for slug in set(_re.findall(r'href="/exam/([a-z-]+)"', m)): self.assertTrue((ROOT / f"public/exam-modules/{slug}.html").exists(), slug)

class Courtesy(unittest.TestCase):
    def test_thank_and_special_test_steps(self):
        import pathlib
        d = pathlib.Path("public/exam-modules")
        for f in ["vertigo-nystagmus", "hand-wrist", "scrotum", "hernia"]:
            h = (d / f"{f}.html").read_text()
            self.assertTrue("How to do each special test" in h or "Special tests: how to do them and what is positive" in h, f)
            self.assertIn("Thank the patient", h)
            self.assertIn('id="before-you-examine"', h, f)

class BlueDot(unittest.TestCase):
    """Owner 12 Dec 2026: the blue dot sign must be on the scrotal examination sheet and in the paediatric scrotal pain presentation."""
    def test_scrotum_sheet(self):
        h = (pathlib_root() / "public/exam-modules/scrotum.html").read_text()
        self.assertIn("blue dot sign", h.lower())
        self.assertIn("appendix testis", h.lower())
        self.assertIn("Children and adolescents", h)
    def test_paediatric_presentation(self):
        import json
        d = json.loads((pathlib_root() / "src/data/pres/2687.json").read_text())
        text = json.dumps(d).lower()
        self.assertIn("blue dot", text)
        self.assertIn("appendix testis", text)

def pathlib_root():
    from pathlib import Path
    return Path(__file__).resolve().parents[1]

if __name__ == "__main__": unittest.main()
