import unittest,json,re
from pathlib import Path
from bs4 import BeautifulSoup
class NewGuideTests(unittest.TestCase):
 def test_all_50_original_consultation_fields_preserved(self):
  for x in json.loads(Path('drafts/genetics/consultations.json').read_text()):
   s=BeautifulSoup(Path(f'public/chat-guides/genetics-consultation-{x["number"]:02}.html').read_text(),'html.parser').get_text(' ',strip=True)
   for k in ['title','patient','questions','assessment','testing','plan','pitfall','checkpoint']: self.assertIn(x[k],s)
 def test_templates_are_nonempty_same_origin_files(self):
  for x in json.loads(Path('public/downloads/templates.json').read_text()): self.assertGreater(Path('public/downloads',x['file']).stat().st_size,50)
 def test_slot_ids_unique_and_have_guides(self):
  x=json.loads(Path('public/data/guide-picture-slots.json').read_text());self.assertEqual(len(x),len({s['id'] for s in x}))
  for s in x:self.assertTrue(Path('public/chat-guides',s['guide']+'.html').exists())
if __name__=='__main__':unittest.main()
