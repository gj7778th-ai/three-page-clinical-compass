import copy
import json
import unittest
from clinical_corrections import blob,canonical,sha,check_proposal,review_status
class CorrectionTests(unittest.TestCase):
    def setUp(self):
        self.doc={"number":1,"drugs":[{"drug":"baclofen","dose":"old dose"}]}
        self.raw=json.dumps(self.doc).encode()
        self.p={"id":"test","sourceBlobSha":blob(self.raw),"draftBlobSha":blob(self.raw),"author":"author","created":"2026-12-15","rationale":"review","changes":[{"field":"drugs[0].dose","old":"old dose","new":"new dose","evidence":[{"sourceTitle":"test only","locator":"test locator","section":"4.2","accessDate":"2026-12-15","support":"test","populationJurisdiction":"test"}]}]}
    def test_preserves_source(self):
        c=check_proposal(self.p,self.doc,self.raw,self.raw)
        self.assertEqual(c["drugs"][0]["dose"],"new dose")
        self.assertEqual(self.doc["drugs"][0]["dose"],"old dose")
    def test_stale_revision_held(self):
        with self.assertRaises(ValueError):check_proposal(self.p,self.doc,self.raw+b" ",self.raw)
    def test_missing_evidence_held(self):
        self.p["changes"][0]["evidence"]=[]
        with self.assertRaises(ValueError):check_proposal(self.p,self.doc,self.raw,self.raw)
    def test_unknown_field_held(self):
        self.p["changes"][0]["field"]="number"
        with self.assertRaises(ValueError):check_proposal(self.p,self.doc,self.raw,self.raw)
    def test_review_not_clinical_approval(self):
        r={"proposalId":"test","proposalSha256":sha(canonical(self.p)),"reviewer":"other","date":"2026-12-15","decision":"accept","reason":"test"}
        self.assertEqual(review_status(self.p,[]),"awaiting_independent_review")
        self.assertEqual(review_status(self.p,[r]),"acceptance_recorded_unverified")
        r["reviewer"]="Author"
        with self.assertRaises(ValueError):review_status(self.p,[r])
    def test_existing_signoff_held(self):
        self.doc["clinicalSignoff"]={"status":"approved"}
        with self.assertRaises(ValueError):check_proposal(self.p,self.doc,self.raw,self.raw)
if __name__=="__main__":unittest.main()
