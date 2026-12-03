"""Keep sourced radiology attachments lossless, exact-match and licence-traceable."""
import json
from pathlib import Path
import runpy
import unittest
from bs4 import BeautifulSoup

attach=runpy.run_path('scripts/attach-sourced-radiology.py')['attach']

class SourcedRadiologyTests(unittest.TestCase):
    def test_every_selected_scan_has_saved_licence_and_matching_pointer(self):
        rows=json.loads(Path('drafts/radiology-album/sourced-images.json').read_text())
        self.assertEqual(len(rows),9)
        for row in rows:
            self.assertTrue(row['source'].startswith('https://commons.wikimedia.org/wiki/File:'))
            self.assertTrue(row['license'])
            self.assertTrue(row['author'])
            self.assertEqual(json.loads(Path(row['pointer']).read_text())['url'],row['url'])

    def test_attachment_preserves_existing_text_and_picture(self):
        original='<p>Keep every original sentence.</p><section class="ra-sec"><h2>Brain</h2><div class="ra-tile" data-t="bleed" data-mod="CT"><div class="ra-empty">Picture to come</div><figcaption>Bleed CT</figcaption></div><figure><img src="/existing.jpg"/><figcaption>Existing description</figcaption></figure></section>'
        row={'id':'RAD-test','region':'Brain','topic':'Bleed','modality':'CT','url':'/new.jpg','teaching_note':'Blood on CT','source':'https://example.org/file','file':'scan.jpg','author':'Author','license':'CC0','license_url':'https://creativecommons.org/publicdomain/zero/1.0/'}
        result=attach(original,[row]); soup=BeautifulSoup(result,'html.parser')
        self.assertEqual([img['src'] for img in soup.find_all('img')],['/new.jpg','/existing.jpg'])
        self.assertIn('Keep every original sentence.',soup.get_text())
        self.assertIn('Existing description',soup.get_text())
        self.assertEqual(attach(result,[row]),result)

    def test_a_wrong_modality_cannot_receive_the_picture(self):
        original='<section class="ra-sec"><h2>Brain</h2><div class="ra-tile" data-t="bleed" data-mod="MRI"><div class="ra-empty">Picture to come</div><figcaption>Original</figcaption></div></section>'
        with self.assertRaises(ValueError):attach(original,[{'region':'Brain','topic':'Bleed','modality':'CT','id':'RAD-test'}])

if __name__=='__main__':unittest.main()