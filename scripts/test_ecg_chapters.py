"""Regression checks for static chapter allocation and source preservation."""
import json, pathlib, re, subprocess, unittest
ROOT=pathlib.Path(__file__).resolve().parent.parent
class Chapters(unittest.TestCase):
 def setUp(self):
  self.index=json.loads((ROOT/'src/data/refs/ecg-chapters.json').read_text())
 def test_six_emergencies_and_twelve_rhythms(self):
  self.assertEqual(len([c for c in self.index if c['group']=='Emergency ECG chapters']),6)
  self.assertEqual(len([c for c in self.index if c['group']=='Core rhythm chapters']),12)
  self.assertEqual(len({c['slug'] for c in self.index}),18)
 def test_exact_emergency_allocation(self):
  self.assertEqual({c['emergencyId'] for c in self.index if c['emergencyId']},{'EMG-002','EMG-013','EMG-014','EMG-015','EMG-017','EMG-103'})
  for c in self.index:
   if c['emergencyId']: self.assertTrue((ROOT/f"public/emergency/{c['emergencyId']}.json").exists())
 def test_every_chapter_has_distinct_recognised_strips_and_six_sections(self):
  known=set(re.findall(r'^  (\w+): \{ label:',(ROOT/'src/components/Ecg.tsx').read_text(),re.M))
  for c in self.index:
   d=json.loads((ROOT/f"public/ecg/{c['slug']}.json").read_text())
   self.assertEqual([p['kind'] for p in d['patterns']],c['kinds'])
   self.assertTrue(set(c['kinds'])<=known)
   self.assertEqual(len(set(c['kinds'])),len(c['kinds']))
   self.assertEqual(len(d['sections']),6)
   self.assertEqual(d['review'],'AI-drafted, unreviewed')
 def test_existing_syllabus_bytes_unchanged(self):
  for name in subprocess.check_output(['git','ls-tree','--name-only','HEAD','public/ecg/'],cwd=ROOT,text=True).splitlines():
   original=subprocess.check_output(['git','show',f'HEAD:{name}'],cwd=ROOT)
   self.assertEqual((ROOT/name).read_bytes(),original,name)
if __name__=='__main__': unittest.main()
