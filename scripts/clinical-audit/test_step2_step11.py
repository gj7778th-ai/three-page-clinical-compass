import unittest
from step2_step11 import inspect
class TestAudit(unittest.TestCase):
    def test_clinical_missing(self):
        _,f,_,_,_=inspect({"presentationCategory":"A","template":{}})
        self.assertIn("step11_authored_matrix",f);self.assertIn("step2_adaptive_branches",f)
    def test_nonclinical(self):
        _,f,_,_,_=inspect({"presentationCategory":"C","professionalSections":[{"title":"Consent","items":["Discuss authority"]}],"template":{"historyQuestions":[{"area":"Purpose","q":"What is needed?","why":"Clarify"}]}})
        self.assertNotIn("step11_authored_matrix",f);self.assertNotIn("step11_professional_matrix",f)
    def test_branch_and_row(self):
        d={"presentationCategory":"A","template":{"historyQuestions":[{"area":"Onset","q":"When?","why":"Time course"}],"questionLinks":[{"q":"When?","answers":[{"answer":"Sudden","pointsTo":"Urgent concern","why":"Acuity","action":"Assess urgently"}]}],"ddxRows":[{"tier":"mustNotMiss","condition":"Example","features":"Features","tests":"Tests","expected":"Result","management":"Action","disposition":"Referral"}]}}
        _,f,_,_,_=inspect(d);self.assertNotIn("step2_adaptive_branches",f);self.assertNotIn("step11_incomplete_rows",f)
if __name__=="__main__":unittest.main()
