"""Focused foreword cleanup and regeneration regression checks."""
import hashlib
import json
import runpy
import unittest
from pathlib import Path
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
class ForewordCleanupTests(unittest.TestCase):
    def test_cleanup_is_repeatable_and_source_unchanged(self):
        source = ROOT / 'drafts/chapter-sources/gp-atlas-foreword.json'
        output = ROOT / 'public/chat-guides/gp-atlas-foreword.html'
        before_source = source.read_bytes()
        before_output = output.read_bytes()
        module = runpy.run_path(str(ROOT / 'scripts/build-foreword.py'))
        module['build']()
        self.assertEqual(source.read_bytes(), before_source)
        self.assertEqual(output.read_bytes(), before_output)
        audit = json.loads((ROOT / 'docs/audits/foreword-cleanup-20261228.json').read_text())
        self.assertEqual(audit['sourceSha256'], hashlib.sha256(before_source).hexdigest())
        soup = BeautifulSoup(output.read_text(), 'html.parser')
        self.assertEqual([h['id'] for h in soup.select('h2')], [f'section-{i}' for i in range(1, 11)])
        self.assertEqual([a['href'] for a in soup.select('nav a')], [f'#section-{i}' for i in range(1, 11)])
        first = soup.find(id='section-1')
        opening = [p.get_text() for p in first.find_previous_siblings('p')][::-1]
        self.assertEqual(opening, module['INTRO'])
        for debris in module['DEBRIS'] | module['META']:
            self.assertNotIn(debris, soup.get_text(' '))
        self.assertEqual(audit['retainedSourceWordCheck'], 'passed')
        for item in audit['relocatedParagraphs']:
            p = soup.find('p', attrs={'data-relocated-foreword': str(item['section'])}, string=item['text'])
            self.assertIsNotNone(p)
            self.assertEqual(p.find_previous('h2')['id'], f"section-{item['section']}")
        self.assertIn('A good doctor recognises uncertainty', soup.get_text(' '))

if __name__ == '__main__':
    unittest.main()
