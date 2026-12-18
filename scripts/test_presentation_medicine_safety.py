"""Stdlib regression tests; run python -m unittest discover -s scripts -p test_presentation_medicine_safety.py."""
from datetime import date
from hashlib import sha256
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

SPEC = importlib.util.spec_from_file_location(
    "audit_presentation_medicine_safety", Path(__file__).with_name("audit-presentation-medicine-safety.py")
)
audit = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(audit)
TODAY = date(2026, 12, 19)


class MedicineScreen(unittest.TestCase):
    def flags(self, **kw):
        return audit.screen_sheet(dict(references=["Clinical guideline 2025 https://example.org/"], **kw), TODAY)

    def test_safe_decimal_and_spelled_out_units(self):
        self.assertEqual(self.flags(drugs=[dict(drug="insulin", dose="0.5 units as titrated",
            contraindications="hypoglycaemia", interactions="Review concurrent medicines",
            monitoring="glucose")]), [])

    def test_distinguishes_decimal_medicine_doses_from_lab_values(self):
        codes = [f["code"] for f in self.flags(
            drugs=[dict(drug="test medicine", dose=".5 mg then 1.0 mg")],
            positiveFindings={"bloods": [{"result": "1.0 mg/L"}]})]
        self.assertEqual(codes, ["missing-leading-zero", "trailing-zero"])

    def test_explicit_units_only(self):
        flags = self.flags(conditionMgmt=[{"condition": "fixture", "medicines": "5000 IU once"}])
        self.assertEqual(flags[0]["excerpt"], "5000 IU")
        self.assertEqual(flags[0]["code"], "unit-abbreviation")
        self.assertEqual(self.flags(conditionMgmt=[{"medicines": "5000 units once"}]), [])

    def test_high_alert_fields_are_not_silently_ignored(self):
        flags = self.flags(drugs=[{"drug":"warfarin", "dose":"As directed", "contraindications":"N/A",
                                   "interactions":"", "monitoring":"INR"}])
        self.assertEqual([f["field"] for f in flags], [
            "drugs[0].dose", "drugs[0].contraindications", "drugs[0].interactions"])

    def test_non_medicine_advice_not_forced_into_drug_template(self):
        self.assertEqual(self.flags(presentationCategory="C"), [])

    def test_prn_review_only_if_no_limit_marker(self):
        self.assertEqual(self.flags(drugs=[{"drug":"example", "dose":"5 mg as needed, maximum per plan"}]), [])
        flags = self.flags(drugs=[{"drug":"example", "dose":"5 mg as needed"}])
        self.assertEqual((flags[0]["code"], flags[0]["priority"]), ("prn-limit-review", "review"))

    def test_redesign_drug_rows_are_screened_not_just_legacy_tables(self):
        flags = self.flags(redesign={"treatment":[{"rows":[{"drug":"enoxaparin", "dose":"1.0 mg/kg", "caution":""}]}]})
        self.assertEqual([f["code"] for f in flags], ["trailing-zero", "high-alert-field-review"])

    def test_access_date_does_not_hide_missing_or_old_publication_year(self):
        refs = ["Guideline https://example.org/2020 accessed 2026-12-19",
                "Another guideline 2018 (accessed 2026-12-19) https://example.org/2026"]
        flags = audit.screen_sheet({"references":refs}, TODAY)
        self.assertEqual([f["code"] for f in flags], ["reference-year-review", "reference-currency-review"])

    def test_heart_foundation_host_typo(self):
        flags = audit.screen_sheet({"references":["ACS guideline 2025 https://www.heartfoundation.au/for-professionals/acs-guideline"]}, TODAY)
        self.assertEqual([f["code"] for f in flags], ["heart-foundation-host-review"])


class ManifestScreen(unittest.TestCase):
    def test_packaged_source_hash_and_display_number_and_no_source_rewrites(self):
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            source = root / "src/data/pres/0026.json"
            source.parent.mkdir(parents=True)
            source.write_text(json.dumps({"number":26, "title":"Fixture", "review":"AI-drafted, unreviewed",
                                         "references":["Source 2025 https://example.org/"]}))
            # A legacy copy must not be counted or consulted.
            shadow = root / "src/data/cardio/026.json"
            shadow.parent.mkdir(parents=True)
            shadow.write_text("invalid")
            old = source.read_bytes()
            h = sha256(old).hexdigest()[:16]
            (source.parent.parent / "sheet-manifest.json").write_text(json.dumps(
                {"presentations":{"26":f"/data/pres/0026.json?v={h}"}}))
            (source.parent.parent / "presentation-numbers.json").write_text('{"26":1}')
            report = audit.audit(root, TODAY)
            self.assertEqual(report["summary"]["screened"], 1)
            self.assertEqual(report["summary"]["sheetsWithFlags"], 0)
            self.assertEqual(report["sheets"][0]["displayNumber"], "P1")
            self.assertEqual(report["sheets"][0]["provenance"], "AI-drafted, unreviewed")
            self.assertEqual(report["summary"]["clinicianApproved"], 0)
            self.assertEqual(source.read_bytes(), old)
            source.write_bytes(old + b" ")
            failed = audit.audit(root, TODAY)
            self.assertEqual(failed["summary"]["sourceIntegrityFailures"], 1)
            self.assertEqual(failed["sheets"][0]["status"], "source not audited")
            self.assertEqual(failed["sheets"][0]["flags"][0]["code"], "source-integrity")

    def test_invalid_manifest_path_is_rejected(self):
        with tempfile.TemporaryDirectory() as td:
            root = Path(td) / "src/data"
            root.mkdir(parents=True)
            (root / "sheet-manifest.json").write_text('{"presentations":{"26":"/data/pres/0027.json"}}')
            (root / "presentation-numbers.json").write_text('{"26":1}')
            rep = audit.audit(Path(td), TODAY)
            self.assertEqual(rep["summary"]["screened"], 0)
            self.assertEqual(rep["summary"]["sourceIntegrityFailures"], 1)


if __name__ == "__main__":
    unittest.main()
