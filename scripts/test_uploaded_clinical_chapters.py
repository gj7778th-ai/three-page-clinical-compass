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
    def test_all_radiology_pages_text_and_images(self):
        d=json.loads((ROOT/'drafts/chapter-sources/clinical-uploads/radiology-interpretation.json').read_text())
        soup=BeautifulSoup((ROOT/'public/chat-guides/radiology-interpretation.html').read_text(),'html.parser')
        self.assertEqual(len(d['pages']),262)
        self.assertEqual(sum(p['embeddedImages'] for p in d['pages']),292)
        self.assertEqual(len(soup.find_all('img')),262)
        self.assertGreaterEqual(len(d['headings']),30)
        for p in d['pages']:
            section=soup.find(id='page-'+str(p['n']))
            self.assertIsNotNone(section)
            if p['text'].strip(): self.assertEqual(section.pre.get_text(),p['text'])
        self.assertNotIn('Write a chapter on how to read',str(soup))

if __name__=='__main__': unittest.main()