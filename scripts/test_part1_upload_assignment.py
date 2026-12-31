import importlib.util
import json
import unittest
from pathlib import Path

HERE = Path(__file__).parent

def load(name, file):
    spec = importlib.util.spec_from_file_location(name, HERE / file)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module

summaries = load("part1_summaries", "build-presentation-summaries.py")
safety = load("part1_safety", "fill-step11-upload-safety.py")

class Part1UploadAssignment(unittest.TestCase):
    def test_refuses_a_new_dose_or_different_claim(self):
        current = ["Paracetamol 1 g orally every 4–6 hours as required."]
        kept, held = summaries.supported_items(["Paracetamol 2 g orally every hour as required."], current)
        self.assertEqual(kept, [])
        self.assertEqual(len(held), 1)

    def test_whole_current_statement_can_be_relaid_out(self):
        current = ["Call 000 immediately for ongoing chest pain with haemodynamic instability."]
        kept, held = summaries.supported_items(["Emergency action — " + current[0]], ["Emergency action", *current])
        self.assertEqual(kept, ["Emergency action — " + current[0]])
        self.assertEqual(held, [])

    def test_condition_and_dose_are_not_detached(self):
        statement = "Paracetamol 1 g orally every 4–6 hours as required."
        kept, _ = summaries.supported_items(["Fracture — " + statement], ["Fracture", statement])
        self.assertEqual(kept, ["Fracture — " + statement])
        self.assertEqual(summaries.supported_items(["Different condition — " + statement], ["Fracture", statement])[0], [])

    def test_does_not_keep_pointer_only_text(self):
        text = "See full-source medication tables for doses and precautions."
        self.assertEqual(summaries.supported_items([text], [text])[0], [])

    def test_fills_only_empty_cell_of_the_exact_assigned_medicine(self):
        row = {"rowKey": "fracture#1", "medication": "Paracetamol", "sideEffects": ""}
        text = json.dumps({"conditionMgmt": [row]})
        after, op = safety.fill(text, "fracture#1", "Paracetamol", "sideEffects", "Existing medicine-table safety detail")
        self.assertIsNotNone(op)
        self.assertEqual(json.loads(after)["conditionMgmt"][0]["sideEffects"], "Existing medicine-table safety detail")
        self.assertEqual(safety.fill(after, "fracture#1", "Paracetamol", "sideEffects", "replacement")[0], after)
        self.assertEqual(safety.fill(text, "fracture#1", "Ibuprofen", "sideEffects", "wrong drug")[0], text)
        self.assertEqual(after[:op["at"]] + after[op["at"] + op["length"]:], text)

    def test_same_name_rows_never_share_an_addition(self):
        rows = [{"rowKey": "fracture#1", "medication": "Paracetamol", "sideEffects": ""}, {"rowKey": "fracture#2", "medication": "Paracetamol", "sideEffects": ""}]
        after, _ = safety.fill(json.dumps({"conditionMgmt": rows}), "fracture#2", "Paracetamol", "sideEffects", "Second row safety")
        result = json.loads(after)["conditionMgmt"]
        self.assertEqual(result[0]["sideEffects"], "")
        self.assertEqual(result[1]["sideEffects"], "Second row safety")

if __name__ == "__main__":
    unittest.main()