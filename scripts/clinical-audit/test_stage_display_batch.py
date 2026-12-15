import unittest
from stage_display_batch import build
class TestDraft(unittest.TestCase):
    def sample(self,condition="Example disease"):
        return {"number":1,"presentation":"Example","template":{"template":"A","ddxRows":[{"tier":"common","condition":"Example disease","features":"Specific feature","tests":"Specific test","expected":"Specific finding","management":"Existing management","disposition":"Existing referral"}],"questionLinks":[{"q":"Question?","answers":[{"answer":"Yes","pointsTo":condition,"why":"Specific clue"}]}]},"discriminators":[]}
    def test_exact(self):
        original=self.sample();draft,changes,*_=build(original)
        self.assertEqual(draft["template"]["questionLinks"][0]["answers"][0]["action"],"Existing referral")
        self.assertNotIn("action",original["template"]["questionLinks"][0]["answers"][0])
        self.assertEqual(len(changes),1)
    def test_no_fuzzy(self):
        draft,changes,*_=build(self.sample("Example disease variant"))
        self.assertEqual(changes,[])
    def test_no_override(self):
        d=self.sample();d["template"]["questionLinks"][0]["answers"][0]["action"]="Existing action"
        self.assertEqual(build(d)[1],[])
    def test_professional(self):
        d=self.sample();d["presentationCategory"]="C";d["template"]["template"]="B"
        self.assertEqual(build(d)[1],[])
