"""Regression tests for complete owner-chapter import and source preservation."""
import collections
import json
from pathlib import Path
import re
import unittest
from bs4 import BeautifulSoup
from owner_text import render_owner_text
from chapter_layout import repair_layout

class OwnerChapterTests(unittest.TestCase):
    def test_plain_text_renderer_preserves_every_source_token(self):
        source = '1. Assessment\nA & B < C.\n\n2. Plan\nFirst step\nSecond step\nFinal sentence.'
        rendered, _ = render_owner_text(source, 'sample')
        soup = BeautifulSoup(rendered, 'html.parser')
        soup.ol.decompose()
        soup.h2.decompose()
        self.assertEqual(soup.get_text(' ').split(), source.split())

    def test_layout_repair_keeps_all_image_references(self):
        images = ''.join(f'<figure><img src="/picture-{i}.jpg"/></figure>' for i in range(12))
        repaired = repair_layout(images, 'example')
        self.assertEqual(re.findall(r'src="([^"]+)"', repaired), re.findall(r'src="([^"]+)"', images))
        self.assertEqual(repair_layout(repaired, 'example'), repaired)

    def test_missing_plate_anchor_refuses_to_remove_content(self):
        with self.assertRaises(ValueError):
            repair_layout('<h2>Nutrition</h2><p>Keep every word.</p>', 'lifestyle-diet-exercise')

    def test_every_lifestyle_pdf_picture_is_delivered(self):
        mapping = json.loads(Path('src/assets/chapters/lifestyle-diet-exercise/map.json').read_text())
        soup = BeautifulSoup(Path('public/chat-guides/lifestyle-diet-exercise.html').read_text(), 'html.parser')
        delivered = {image.get('src') for image in soup.find_all('img')}
        self.assertEqual(len(mapping), 140)
        self.assertTrue(set(mapping.values()).issubset(delivered))
        legacy = [im for im in soup.find_all('img') if not (im.get('src') or '').startswith('/images/lifestyle-rehab/')]
        self.assertEqual(len(legacy), 141)  # 140 raster pictures + original vector plate crop; additions separate

    def test_all_170_rural_cases_have_complete_original_bodies(self):
        import runpy
        source = runpy.run_path('scripts/build-rural-chapter.py')['raw_cases']
        soup = BeautifulSoup(Path('public/chat-guides/rural-remote-medicine.html').read_text(), 'html.parser')
        self.assertEqual(len(source), 170)
        import markdown, sys
        sys.path.insert(0, 'scripts')
        from plain_notation import plain
        self.assertEqual(plain('<li>MAP (\\ge 50\\text{--}60\\text{ mmHg}) and Fentanyl 2–3 (\\mu\\text{g/kg}) (see below)</li>'), '<li>MAP ≥ 50–60 mmHg and Fentanyl 2–3 micrograms/kg (see below)</li>')
        self.assertNotIn('\\text', soup.get_text(' '))
        for number, full in source.items():
            delivered = soup.find(id=f'cbd-{number:03d}')
            self.assertIsNotNone(delivered)
            expected = BeautifulSoup(plain(markdown.markdown(full, extensions=['tables', 'sane_lists'])), 'html.parser').get_text(' ').split()
            self.assertEqual(delivered.get_text(' ').split(), expected, f'Case {number} was shortened')

    def test_every_diagnostic_picture_is_delivered(self):
        mapping = json.loads(Path('src/assets/chapters/diagnostic-imaging/map.json').read_text())
        soup = BeautifulSoup(Path('public/chat-guides/diagnostic-imaging.html').read_text(), 'html.parser')
        self.assertEqual(len(mapping), 283)
        self.assertTrue(set(mapping.values()).issubset({image.get('src') for image in soup.find_all('img')}))

    def test_consultation_preserves_all_43_original_sections(self):
        source = Path('drafts/chapter-sources/art-of-consultation.txt').read_text().partition('The Art of Consultation in Medicine')[2]
        delivered = BeautifulSoup(Path('public/chat-guides/art-of-consultation.html').read_text(), 'html.parser')
        self.assertEqual(len(re.findall(r'^\d+\. [A-Z]', source, re.M)), 43)
        source_tokens = collections.Counter(source.split())
        output_tokens = collections.Counter(delivered.get_text(' ').split())
        # Chat-interface chrome, not chapter text: citation chips ("Toolbox Consultation Skills +2", "ACSQHC +2") and the
        # interactive checklist's score counters ("0/6"). The references themselves and every checklist item remain.
        chrome = collections.Counter({'0/6': 3, '+2': 2, 'Toolbox': 1, 'Skills': 1, 'ACSQHC': 1, '0/7': 1, '0/4': 1})
        self.assertFalse(source_tokens - output_tokens - chrome)

    def test_exam_masterclass_preserves_every_supplied_token_except_prompt(self):
        source = Path('drafts/chapter-sources/exam-masterclass.txt').read_text().partition('GP Atlas – Medical Examination Masterclass')[2]
        delivered = BeautifulSoup(Path('public/chat-guides/exam-masterclass.html').read_text(), 'html.parser').get_text(' ')
        self.assertFalse(collections.Counter(source.split()) - collections.Counter(delivered.split()))

if __name__ == '__main__':
    unittest.main()