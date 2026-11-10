import json, os, sys, glob, unittest
sys.path.insert(0, os.path.dirname(__file__))
from validate import validate, similarity
from generate import mock_sheet
DATA = os.path.join(os.path.dirname(__file__), "..", "..", "src", "data")

class T(unittest.TestCase):
    def test_mock_presentation_passes(self):
        d = mock_sheet("presentations", 9999, "Doctor, I have chest pain")
        self.assertEqual(validate("presentations", 9999, "Doctor, I have chest pain", d), [])
    def test_mock_condition_passes(self):
        d = mock_sheet("conditions", 9999, "Atrial fibrillation")
        self.assertEqual(validate("conditions", 9999, "Atrial fibrillation", d), [])
    def test_wrong_id_rejected(self):
        d = mock_sheet("conditions", 5, "Atrial fibrillation")
        self.assertTrue(any("id mismatch" in e for e in validate("conditions", 6, "Atrial fibrillation", d)))
    def test_generic_template_rejected(self):
        d = mock_sheet("conditions", 5, "Atrial fibrillation")
        self.assertTrue(any("specific" in e for e in validate("conditions", 5, "Gout flare", d)))
    def test_placeholder_rejected(self):
        d = mock_sheet("conditions", 5, "Atrial fibrillation"); d["long"]["extra"] = "TODO fill"
        self.assertTrue(any("placeholder" in e for e in validate("conditions", 5, "Atrial fibrillation", d)))
    def test_verified_claim_rejected(self):
        d = mock_sheet("conditions", 5, "Atrial fibrillation"); d["sourceMeta"][0]["verification"] = "verified"
        self.assertTrue(validate("conditions", 5, "Atrial fibrillation", d))
    def test_drug_without_dose_rejected(self):
        d = mock_sheet("presentations", 5, "Doctor, I have chest pain"); d["drugs"][0]["dose"] = ""
        self.assertTrue(any("dose" in e for e in validate("presentations", 5, "Doctor, I have chest pain", d)))
    def test_no_drugs_for_appropriate_non_pharmacological_consultation(self):
        d = mock_sheet("presentations", 9, "Doctor, I want help with IVF counselling")
        d["drugs"] = []
        self.assertEqual(validate("presentations", 9, "Doctor, I want help with IVF counselling", d), [])
    def test_no_drugs_without_management_rejected(self):
        d = mock_sheet("presentations", 9, "Doctor, I want help with IVF counselling")
        d["drugs"] = []
        d["conditionMgmt"] = []
        d["referral"] = []
        self.assertTrue(any("no drugs listed" in e for e in validate("presentations", 9, "Doctor, I want help with IVF counselling", d)))
    def test_source_meta_wrong_type_rejected(self):
        d = mock_sheet("presentations", 9, "Doctor, I want help with IVF counselling")
        d["sourceMeta"] = "a fake source"
        self.assertTrue(any("sourceMeta must be an array" in e for e in validate("presentations", 9, d["title"], d)))
    def test_malformed_history_type_rejected(self):
        d = mock_sheet("presentations", 5, "Doctor, I have chest pain")
        d["history"] = " ".join(d["history"])
        self.assertTrue(any("history must be" in e for e in validate("presentations", 5, d["title"], d)))
    def test_malformed_drug_dose_type_rejected(self):
        d = mock_sheet("presentations", 5, "Doctor, I have chest pain")
        d["drugs"][0]["dose"] = {"value": 5, "unit": "mg"}
        self.assertTrue(any("plain text" in e for e in validate("presentations", 5, d["title"], d)))
    def test_duplicate_detected(self):
        a = mock_sheet("conditions", 1, "Atrial fibrillation")
        self.assertGreater(similarity(a, a), 0.99)

if __name__ == "__main__":
    unittest.main()
