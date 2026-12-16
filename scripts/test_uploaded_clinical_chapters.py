"""Keep every owner word/table cell and image occurrence through rebuilding."""
import html
import json
import re
import unittest
from pathlib import Path
from collections import Counter
from bs4 import BeautifulSoup

ROOT=Path(__file__).resolve().parents[1]
def words(s): return Counter(re.findall(r'\S+',s))

class CompleteChapters(unittest.TestCase):
    def test_every_docx_word_and_picture_survives(self):
        for p in (ROOT/'drafts/chapter-sources/clinical-uploads').glob('*.json'):
            d=json.loads(p.read_text())
            if 'pages' in d: continue
            with self.subTest(slug=d['slug']):
                soup=BeautifulSoup((ROOT/'public/chat-guides'/ (d['slug']+'.html')).read_text(),'html.parser')
                soup.nav.decompose();soup.style.decompose()
                actual=' '.join(soup.stripped_strings)
                # Inline spans split words; compare character-normalised content,
                # without the TOC which deliberately repeats section headings.
                norm=lambda s: re.sub(r'\s+','',s)
                self.assertEqual(norm(actual),norm(''.join(d['expectedText'])))
                self.assertEqual(len(soup.find_all('img')),len(d['images']))
                self.assertNotIn('{{asset:',str(soup))
    def test_radiology_reads_as_chapter(self):
        blocks=json.loads((ROOT/'drafts/chapter-sources/radiology-flow.json').read_text())
        soup=BeautifulSoup((ROOT/'public/chat-guides/radiology-interpretation.html').read_text(),'html.parser')
        self.assertEqual(len(soup.find_all('img')),sum(b[0]=='img' for b in blocks))
        self.assertEqual(len(soup.select('article > h2')),33)
        text=soup.get_text(' ')
        for b in blocks:
            if b[0]=='table':
                for row in b[1]:
                    for c in row:
                        if c: self.assertIn(re.sub(r'\s+',' ',c),re.sub(r'\s+',' ',text))
        # CT brain findings table sits under its own heading, before MRI brain
        h=soup.find(id='s-4-how-to-read-a-ct-brain');m=soup.find(id='s-5-how-to-read-an-mri-brain')
        between=str(soup)[str(soup).index(str(h)):str(soup).index(str(m))]
        self.assertIn('Venous sinus thrombosis',between)
        self.assertNotIn('Write a chapter on how to read',str(soup))

if __name__=='__main__': unittest.main()