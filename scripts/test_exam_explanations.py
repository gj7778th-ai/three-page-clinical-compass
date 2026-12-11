"""Explanation notes never change keys and always align with options (owner 11 Dec 2026)."""
import importlib.util, unittest
spec = importlib.util.spec_from_file_location("imp", "scripts/import-exam-studio.py"); imp = importlib.util.module_from_spec(spec)
import sys; sys.argv = ["x"]
try: spec.loader.exec_module(imp)
except SystemExit: pass

class T(unittest.TestCase):
    def test_aligned_notes_only(self):
        import json, os, tempfile, glob
        pools = {"mcq": {"a": {"repair_key": "k1", "options": list("ABCDE"), "correct_index": 2}, "b": {"repair_key": "k2", "options": list("ABCDE"), "correct_index": 1}},
                 "kfp": {}, "emq": {"e": {"tk": "t", "options": list("ABCDEFGHIJKL"), "vignettes": [{"stem": "s", "answer_index": 3}, {"stem": "s2", "answer_index": 1}]}}}
        d = "drafts/ai-generated/exam"; f = os.path.join(d, "explain-test-zz.json")
        json.dump({"explain": [{"key": "k1", "option_by_option_v4": ["n"] * 5}, {"key": "k2", "option_by_option_v4": ["n"] * 3}, {"key": "t", "nearest_miss": ["x", "y"]}]}, open(f, "w"))
        try: imp.apply_explanations(pools)
        finally: os.remove(f)
        self.assertEqual(len(pools["mcq"]["a"]["option_by_option_v4"]), 5)
        self.assertNotIn("option_by_option_v4", pools["mcq"]["b"])
        self.assertEqual(pools["mcq"]["a"]["correct_index"], 2)
        self.assertEqual([v["nearest_miss"] for v in pools["emq"]["e"]["vignettes"]], ["x", "y"])
        self.assertEqual(pools["emq"]["e"]["vignettes"][0]["answer_index"], 3)

if __name__ == "__main__": unittest.main()
