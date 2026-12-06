import unittest,json,re
from pathlib import Path
from bs4 import BeautifulSoup
class NewGuideTests(unittest.TestCase):
 def test_genetics_consultation_rules(self):
  for x in json.loads(Path('drafts/genetics/consultations.json').read_text()):
   soup=BeautifulSoup(Path(f'public/chat-guides/genetics-consultation-{x["number"]:02}.html').read_text(),'html.parser')
   text=soup.get_text(' ',strip=True)
   self.assertNotIn('ABCDE',text)
   self.assertIn('Genes and assays relevant to this consultation',text)
   self.assertEqual(len(soup.select('.genetics-step')),6)
 def test_genes_and_test_directory(self):
  s=BeautifulSoup(Path('public/chat-guides/genetic-testing.html').read_text(),'html.parser').get_text(' ',strip=True)
  for name in ['CFTR','SMN1','FMR1','BRCA1','BRCA2','MLH1','HFE','HBA1','HBB','FBN1','HTT','CYP2C19','DPYD','TPMT','NUDT15']:self.assertIn(name,s)
  self.assertIn('8 October 2026',s)
 def test_earlier_chapter_words_preserved(self):
  old=BeautifulSoup(Path('scripts/genetics/earlier-chapter.html').read_text(),'html.parser').get_text(' ',strip=True)
  new=BeautifulSoup(Path('public/chat-guides/genetic-counselling.html').read_text(),'html.parser').get_text(' ',strip=True)
  self.assertIn(old,new)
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
