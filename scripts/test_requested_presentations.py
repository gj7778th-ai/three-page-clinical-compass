"""Owner-requested forensic and urinary presentation safeguards."""
import json, unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
class RequestedPresentations(unittest.TestCase):
 def read(self,n):return json.loads((ROOT/f'src/data/pres/{n}.json').read_text())
 def test_forensic_uses_professional_framework_without_disease_template(self):
  p=self.read(2957)['additionSheet']
  self.assertEqual(p['presentationCategory'],'C')
  for k in ['examination','investigations','conditionMgmt','drugs']:self.assertEqual(p[k],[])
  self.assertEqual(p['triage']['abcde'],[])
  self.assertTrue(p['professionalSections'])
  self.assertIn('historical crime is not automatically reportable',json.dumps(p))
  self.assertIn('000',json.dumps(p))
 def test_urinary_history_starts_with_socrates(self):
  p=self.read(2958)
  self.assertEqual(p['presentationCategory'],'A')
  self.assertTrue(p['history']['mnemonic'].startswith('SOCRATES'))
  self.assertEqual(''.join(r['letter'] for r in p['history']['items']),'SOCRATES')
  self.assertTrue(p['discriminators'])
  self.assertTrue(p['notToBeMissed'])
 def test_existing_display_numbers_are_preserved(self):
  p=json.loads((ROOT/'src/data/presentation-numbers.json').read_text())
  self.assertEqual(p['2956'],2207)
  self.assertEqual(p['2957'],2208)
  self.assertEqual(p['2958'],2209)
if __name__=='__main__':unittest.main()