import hashlib
import json
import pathlib
import tempfile
import unittest
from next_200_adaptive_review_batch7 import process, TARGETS, MANIFESTS

class BatchSevenTests(unittest.TestCase):
    def test_cross_manifest_and_idempotent(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=pathlib.Path(tmp)
            (root/"src").mkdir()
            for name in MANIFESTS:
                target=root/"drafts/clinical-audit"/name
                (target/"sheets").mkdir(parents=True)
                rows=[]
                for n in TARGETS:
                    if name != ("sixth-200" if n<=1200 else "seventh-200" if n<=1400 else "eighth-200"):continue
                    doc={"number":n,"presentationCategory":"A","template":{"questionLinks":[{"q":"Question?","answers":[{"answer":"Yes","pointsTo":"Possible cause","why":"Requires urgent assessment."},{"answer":"No","pointsTo":"Other cause","why":"This is compatible with a diagnosis."}]}]}}
                    source=root/f"src/{n}.json"
                    source.write_text(json.dumps(doc))
                    digest=hashlib.sha256(source.read_bytes()).hexdigest()
                    (target/f"sheets/{n}.json").write_text(json.dumps(doc))
                    rows.append({"displayNumber":f"P{n}","catalogueIds":[n],"source":f"src/{n}.json","sha256":digest,"draft":f"sheets/{n}.json","remainingFlags":["step2_adaptive_branches"],"changes":[]})
                (target/"manifest.json").write_text(json.dumps({"records":rows}))
            original={p:p.read_bytes() for p in (root/"src").glob("*.json")}
            first=process(root)
            self.assertEqual(first["targeted"],200)
            self.assertEqual(first["newProposals"],200)
            self.assertEqual(first["unresolvedAnswers"],200)
            self.assertEqual(first["structurallyClear"],0)
            self.assertEqual(process(root)["newProposals"],0)
            for p,raw in original.items():self.assertEqual(p.read_bytes(),raw)
            for name in MANIFESTS:
                target=root/"drafts/clinical-audit"/name
                for p in (target/"sheets").glob("*.json"):
                    doc=json.loads(p.read_text())
                    self.assertNotIn("clinicalSignoff",doc)
                    self.assertEqual(doc["template"]["questionLinks"][0]["answers"][0]["action"],"Requires urgent assessment.")
                    self.assertNotIn("action",doc["template"]["questionLinks"][0]["answers"][1])
