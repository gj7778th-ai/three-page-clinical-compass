import importlib.util
import json
import unittest
from pathlib import Path
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("refined_navigation", ROOT / "scripts/refine-signs-and-ebm-navigation.py")
refine = importlib.util.module_from_spec(spec)
spec.loader.exec_module(refine)
register = json.loads(refine.REGISTER.read_text())
audit = json.loads(refine.AUDIT.read_text())

class RefinedReadingNavigation(unittest.TestCase):
    def test_signs_link_only_to_their_exact_existing_row(self):
        for group in ["physical", "radiology", "pathology"]:
            text = (ROOT / f"public/chat-guides/clinical-signs-{group}.html").read_text()
            soup = BeautifulSoup(text, "html.parser")
            self.assertEqual(len(soup.select('nav[aria-label="Refined signs topic index"]')), 1)
            targets = audit["pages"][group]["targets"]
            self.assertEqual(len({part["heading"] for part in targets}), len(targets))
            for part in targets:
                for entry in part["entries"]:
                    target = soup.find(id=entry["id"])
                    self.assertIsNotNone(target)
                    self.assertEqual(refine.norm(target.find(["td", "th"]).get_text(" ", strip=True)), refine.norm(entry["name"]))
            after, _ = refine.signs(text, register, group)
            self.assertEqual(refine.fingerprint(text), refine.fingerprint(after))
            self.assertEqual(text, after, "A repeated run must not duplicate the catalogue navigation")

    def test_ebm_navigation_keeps_all_original_sections_and_formulas(self):
        text = (ROOT / "public/chat-guides/medical-statistics.html").read_text()
        soup = BeautifulSoup(text, "html.parser")
        self.assertEqual(len(soup.select('nav[aria-label="Evidence-based medicine study navigation"]')), 1)
        for i in range(1, 67):
            self.assertEqual(len(soup.select(f'#ebm-reading-{i}')), 1)
            self.assertIsNotNone(soup.select_one(f'nav[aria-label="Evidence-based medicine study navigation"] a[href="#ebm-reading-{i}"]'))
        after, entries = refine.ebm(text)
        self.assertEqual(len(entries), 66)
        self.assertEqual(refine.fingerprint(text), refine.fingerprint(after))
        self.assertEqual(text, after)

if __name__ == "__main__":
    unittest.main()