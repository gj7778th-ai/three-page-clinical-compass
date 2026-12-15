import hashlib
import json
import pathlib
import tempfile
import unittest
from next_100_adaptive_review import candidate, process, TARGETS

class BatchReviewTests(unittest.TestCase):
    def test_only_explicit_instructions(self):
        self.assertEqual(candidate("Requires urgent assessment; a normal ECG does not exclude disease."),"Requires urgent assessment; a normal ECG does not exclude disease.")
        self.assertEqual(candidate("This may indicate a serious cause. Arrange urgent referral."),"This may indicate a serious cause. Arrange urgent referral.")
        self.assertIsNone(candidate("This pattern suggests migraine."))
        self.assertIsNone(candidate("Does not require investigation."))
        self.assertIsNone(candidate("Give 5 mg orally."))
        self.assertIsNone(candidate("Start medication immediately."))
    def test_batch_is_draft_only_and_idempotent(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=pathlib.Path(tmp)
            target=root/"drafts/clinical-audit/first-200"
            target.mkdir(parents=True)
            (root/"src").mkdir()
            (target/"sheets").mkdir()
            rows=[]
            for n in TARGETS:
                doc={"number":n,"presentationCategory":"A","template":{"questionLinks":[{"q":"Question?","answers":[{"answer":"Yes","pointsTo":"Possible cause","why":"Requires urgent assessment."},{"answer":"No","pointsTo":"Other cause","why":"This is compatible with a diagnosis."}]}]}}
                source=root/f"src/{n}.json"
                source.write_text(json.dumps(doc))
                digest=hashlib.sha256(source.read_bytes()).hexdigest()
                (target/f"sheets/{n}.json").write_text(json.dumps(doc))
                rows.append({"displayNumber":f"P{n}","catalogueIds":[n],"source":f"src/{n}.json","sha256":digest,"draft":f"sheets/{n}.json","remainingFlags":["step2_adaptive_branches"],"changes":[]})
            (target/"manifest.json").write_text(json.dumps({"records":rows}))
            first=process(root)
            self.assertEqual(first["targeted"],100)
            self.assertEqual(first["newProposals"],100)
            self.assertEqual(first["unresolvedAnswers"],100)
            self.assertEqual(first["structurallyClear"],0)
            second=process(root)
            self.assertEqual(second["newProposals"],0)
            for r in rows:
                self.assertEqual(hashlib.sha256((root/r["source"]).read_bytes()).hexdigest(),r["sha256"])
                doc=json.loads((target/r["draft"]).read_text())
                self.assertNotIn("clinicalSignoff",doc)
                self.assertEqual(doc["template"]["questionLinks"][0]["answers"][0]["action"],"Requires urgent assessment.")
                self.assertNotIn("action",doc["template"]["questionLinks"][0]["answers"][1])
