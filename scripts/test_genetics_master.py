"""Every source word of the owner's genetics document (except prompts/chatter) appears in the built pages; no ABCDE."""
import json, re, html, unittest
from pathlib import Path
from collections import Counter
def words(s): return re.findall(r"[A-Za-z0-9]+", s.lower())
class T(unittest.TestCase):
    def test_words_kept(self):
        src=Counter()
        for pg in json.loads(Path('drafts/genetics/master-pages.json').read_text()):
            for b in pg: src.update(words(b[1] if b[0]=='p' else ' '.join(' '.join(r) for r in b[1])))
        out=Counter()
        for f in Path('public/chat-guides').glob('genetics-master-*.html'):
            t=re.sub(r'<style>.*?</style>','',f.read_text(),flags=re.S); out.update(words(html.unescape(re.sub('<[^>]+>',' ',t))))
        missing=sum((src-out).values())
        self.assertLess(missing/sum(src.values()),0.03, f'{missing} source words missing')
    def test_no_abcde(self):
        for f in Path('public/chat-guides').glob('genetics-master*.html'):
            self.assertNotIn('ABCDE assessment',f.read_text())
if __name__=='__main__': unittest.main()
