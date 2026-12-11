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
if __name__ == "__main__": unittest.main()
