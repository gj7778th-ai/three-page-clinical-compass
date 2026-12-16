"""Preservation and assessment data invariants for the owner's mental health revision."""
import hashlib, importlib.util, json, unittest
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
ORIGINAL_HASHES = {2957: '7f4685815a0d12e40bfe20ecf5c0bf169d5c4b9ad906db11cfae1a0640b6233f', 2959: '337a636ae8285566de2620c00aeb2907532f6368708af7d5fe3af5d18b8bb4c3', 2960: '325a85055c8644d0f965ad2243199c2a90a5fef184415e35e178e16768e55aad', 2961: '50ccd1bd29511f6f0406b0146fe5eb72b9fce6512320cd3cb890d5563419dc89', 2962: '2408259dfdc0024652230037f4257947a20bbeb698ec2dae50cc37a521d55751', 2963: 'f72a09de001f8614abd03ad38512159037036ff70fffea5ac5c5ff3d4a632e15', 2965: 'c112615f1a5497df8c1ebb95d1c558f99784d76a17113a4d2359ac1df099967f', 2966: 'd580b3cdd523cc771d6d594d782aa11eb8c6c18b725fa028be6565d215492ec8', 2967: '5c9c24e2fde2f23aeb4034210c0b52a1500512e9bbff6466598b0e37713eb120', 2968: '91619f450c28da1ff6d7f9adb994b24c498eeb5019a6d59efb3095776b1321cb', 2969: '5e62b437010c3376ce087d60a675c70d424650ebe2496be18428007b2be58712', 2970: 'd9908bfa835f61f91e7f6018500a8852d70c198ba07ce190a57517fea374b1ae', 2971: 'f64bccc7e88782c7e962e61ce0707a691bfd493dad9431c02be8bed4ba27dc46', 2972: 'a145f49dc9966472d4381cb0c574a34e691e281eef19a976bb271a1ed692798b', 2973: '2ca605d5e21c3bb1d66642ec2eebe63babc24ad42022600feede7033dfbc0e68', 2974: '4174d10c97127fd94831420794925e4a7df586215ced5b4b90b857f147b9cbf0'}
class MentalHealthAssessments(unittest.TestCase):
 def test_all_previous_sheets_remain_complete_without_nested_additions(self):
  for n, expected in ORIGINAL_HASHES.items():
   with self.subTest(number=n):
    p=json.loads((ROOT/f'src/data/pres/{n}.json').read_text())
    previous=p['additionSheet']
    self.assertNotIn('additionSheet',previous)
    actual=hashlib.sha256(json.dumps(previous,sort_keys=True,ensure_ascii=False).encode()).hexdigest()
    self.assertEqual(actual,expected)
    self.assertEqual(p['number'],previous['number'])
    self.assertEqual(p['displayNumber'],previous['displayNumber'])
 def test_every_assessment_has_full_mse_and_populated_topic_specific_sections(self):
  for n in ORIGINAL_HASHES:
   with self.subTest(number=n):
    p=json.loads((ROOT/f'src/data/pres/{n}.json').read_text())
    a=p['mentalHealthAssessment']
    self.assertEqual(p['presentationCategory'],a['category'])
    self.assertEqual(len(a['mentalState']),9)
    self.assertEqual(len({r['domain'] for r in a['mentalState']}),9)
    for r in a['mentalState']:
     self.assertTrue(r['assess']); self.assertTrue(r['interpretation'])
    self.assertGreaterEqual(len(a['sections']),12)
    for s in a['sections']:
     self.assertTrue(s['items']); self.assertTrue(all(str(x).strip() for x in s['items']))
 def test_unrelated_urinary_and_travel_presentations_are_not_changed(self):
  for n in [2956,2958,2964]:
   p=json.loads((ROOT/f'src/data/pres/{n}.json').read_text())
   self.assertNotIn('mentalHealthAssessment',p)
   self.assertNotIn('additionSheet',p)
 def test_rebuilding_is_deterministic_and_keeps_review_records(self):
  spec=importlib.util.spec_from_file_location('mental_builder',ROOT/'scripts/add-mental-health-assessments.py')
  m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
  for n in ORIGINAL_HASHES:
   p=json.loads((ROOT/f'src/data/pres/{n}.json').read_text())
   self.assertEqual(m.build(n,p['additionSheet']),p['mentalHealthAssessment'])
   self.assertEqual(p['review'],p['additionSheet']['review'])
if __name__=='__main__': unittest.main()
