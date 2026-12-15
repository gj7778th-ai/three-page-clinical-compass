import hashlib
import json
import pathlib
import tempfile
import unittest
from clinical_evidence_audit import audit, scan

class ClinicalEvidenceAuditTests(unittest.TestCase):
    def test_medication_flags_are_review_not_certification(self):
        flags,claims=audit({"drugs":[{"drug":"Methotrexate","dose":"7.5 mg daily"}],"references":["AMH"]})
        rules={f["rule"] for f in flags}
        self.assertIn("methotrexate_daily_frequency",rules)
        self.assertIn("missing_medication_field",rules)
        self.assertIn("reference_locator_missing",rules)
        self.assertIn("claim_evidence_review_required",rules)
        self.assertTrue(any(c["field"]=="drugs[0].dose" for c in claims))
    def test_no_partial_diagnosis_match(self):
        flags,_=audit({"template":{"ddxRows":[{"condition":"Median nerve compression"}]},"conditionMgmt":[{"condition":"Median nerve compression, proximal","medicines":"Activity modification"}]})
        self.assertIn("management_not_uniquely_linked",{f["rule"] for f in flags})
    def test_duplicate_treatment_not_automatically_corrected(self):
        d={"conditionMgmt":[{"condition":"A","medicines":"An identical lengthy treatment instruction."},{"condition":"B","medicines":"An identical lengthy treatment instruction."}]}
        before=json.dumps(d)
        flags,_=audit(d)
        self.assertEqual(sum(f["rule"]=="reused_treatment_text" for f in flags),2)
        self.assertEqual(json.dumps(d),before)
    def test_source_drift_held_and_priority(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=pathlib.Path(tmp)
            def put(path,d):
                p=root/path;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(d));return hashlib.sha256(p.read_bytes()).hexdigest()
            put("src/data/presentation-numbers.json",{"10":1,"20":2,"30":3})
            records=[]
            for n,i,title in [(10,1,"Routine"),(20,2,"Chest pain"),(30,3,"Other")]:
                d={"number":n,"references":["https://example.org"],"drugs":[{"drug":"warfarin","dose":"1 mg daily"}]}
                src=f"src/data/pres/{n}.json";h=put(src,d);draft=f"sheets/P{i}.json";put("drafts/clinical-audit/batch/"+draft,d)
                records.append({"displayNumber":f"P{i}","catalogueIds":[n],"title":title,"source":src,"draft":draft,"sha256":h if i!=3 else "stale"})
            put("drafts/clinical-audit/batch/manifest.json",{"records":records})
            report,packets=scan(root,1)
            self.assertEqual(report["scanned"],3);self.assertEqual(report["held"],1)
            self.assertEqual(packets[0]["display"],2)
            self.assertEqual(packets[0]["clinicalStatus"],"unverified")
            self.assertEqual(scan(root,1,1)[1][0]["display"],1)
    def test_reference_url_is_not_verification(self):
        flags,_=audit({"references":["https://example.org"]})
        self.assertIn("claim_evidence_review_required",{f["rule"] for f in flags})

if __name__=="__main__":unittest.main()
