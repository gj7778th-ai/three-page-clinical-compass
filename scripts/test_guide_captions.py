import unittest, pathlib, subprocess, json
from bs4 import BeautifulSoup
ROOT=pathlib.Path(__file__).resolve().parents[1]
class Captions(unittest.TestCase):
 def test_all_images_have_labels_and_captions_in_flagged_guides(self):
  for slug in ['clinical-picture-atlas','diagnostic-imaging','lifestyle-diet-exercise','cannabis-pharmacology','clinical-signs-physical','clinical-signs-pathology','clinical-signs-radiology']:
   soup=BeautifulSoup((ROOT/'public/chat-guides'/f'{slug}.html').read_text(),'html.parser')
   for img in soup.find_all('img'):
    self.assertTrue(img.get('alt','').strip(),slug)
    fig=img.find_parent('figure');nxt=img.find_next_sibling()
    self.assertTrue(fig and fig.find('figcaption') or nxt and nxt.has_attr('data-owner-caption-pass'),slug)
 def test_idempotent_pass(self):
  result=subprocess.run(['python3','scripts/fix-guide-captions.py','--check'],cwd=ROOT,capture_output=True,text=True,check=True)
  audit=json.loads(result.stdout)
  self.assertEqual(audit['guidesChanged'],0)
  self.assertEqual(audit['captionsAdded'],0)
 def test_build_keeps_caption_pass(self):
  self.assertIn('guideCaptionsAssetsPlugin()', (ROOT/'vite.config.ts').read_text())
  self.assertIn('--preserve-audit',(ROOT/'scripts/guide-captions-assets.mjs').read_text())
if __name__=='__main__':unittest.main()
