"""The owner's 45–95-word expansion rule applies to appended EMQ cases too."""
import importlib.util
import unittest

spec = importlib.util.spec_from_file_location('import_exam', 'scripts/import-exam-studio.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

class FinalLengthening(unittest.TestCase):
    def test_appended_emq_case_uses_valid_expansion_without_rekeying(self):
        stem = ' '.join(['clinical'] * 55)
        case = {'stem': 'Short case', 'answer_index': 2}
        pools = {'emq': {'set': {'tk': 'stable-set', 'vignettes': [{'stem': 'First', 'answer_index': 0}, case]}}, 'mcq': {}}
        module.apply_lengthened(pools, {'emq': {('stable-set', 1): stem}, 'mcq': {}})
        self.assertEqual(case['stem'], stem)
        self.assertEqual(case['answer_index'], 2)

    def test_invalid_length_never_replaces_existing_text(self):
        item = {'id': 'question', 'scenario': 'Original', 'correct_index': 1}
        module.apply_lengthened({'emq': {}, 'mcq': {'q': item}}, {'emq': {}, 'mcq': {('question', 0): 'Too short'}})
        self.assertEqual(item['scenario'], 'Original')
        self.assertEqual(item['correct_index'], 1)

    def test_converted_mcq_receives_the_final_expansion(self):
        stem = ' '.join(['clinical'] * 55)
        item = {'id': 'converted', 'scenario': 'Short', 'correct_index': 2}
        module.apply_lengthened({'emq': {}, 'mcq': {'q': item}}, {'emq': {}, 'mcq': {('converted', 0): stem}})
        self.assertEqual(item['scenario'], stem)
        self.assertEqual(item['correct_index'], 2)

    def test_kfp_final_stem_matches_option_repairs_without_rekeying(self):
        item = {'title': 'Case', 'scenario': 'Final expanded case', 'options': ['A', 'B'], 'correct_indices': [0, 1]}
        module.apply_pads({'emq': {}, 'mcq': {}, 'kfp': {'q': item}}, {'emq': {}, 'mcq': {}, 'kfp': {module.pad_key(item): ['C', 'D', 'E', 'F', 'G', 'H', 'I']}})
        self.assertEqual(item['options'], ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'])
        self.assertEqual(item['correct_indices'], [0, 1])

    def test_stable_key_wins_even_when_display_number_changes(self):
        stem = ' '.join(['clinical'] * 55)
        item = {'repair_key': 'mcq:stable', 'sid': 'MCQ-09999', 'scenario': 'Original', 'correct_index': 1}
        module.apply_lengthened({'emq': {}, 'mcq': {'q': item}}, {'emq': {}, 'mcq': {('mcq:stable', 0): stem}})
        self.assertEqual(item['scenario'], stem)
        self.assertEqual(item['correct_index'], 1)

if __name__ == '__main__': unittest.main()