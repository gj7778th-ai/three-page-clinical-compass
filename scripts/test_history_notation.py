import json
import importlib.util
from pathlib import Path
import re

def test_pregnancy_examples_and_no_shorthand_only():
 t=Path('public/exam-modules/history.html').read_text().split('<!-- history-notation -->')[1]
 assert 'G4 T2 P1 A1 L4' in t
 assert 'G1 T1 P0 A0 L2' in t
 assert 'G1 T0 P1 A0 L0' in t
 assert 'G5 example is inconsistent' in t
 assert 'This P is not the total parity' in t
 assert 'locally defined gestational threshold' in t

def test_notation_preserves_original_chapters():
 import subprocess
 for path in ['public/exam-modules/history.html','public/exam-modules/obstetric.html','public/exam-modules/gyn.html','public/chat-guides/history-beyond-socrates.html','public/chat-guides/professional-correspondence.html']:
  old=subprocess.check_output(['git','show','HEAD:'+path],text=True)
  current=Path(path).read_text()
  assert current.split('<!-- history-notation -->')[0]==old


def test_all_short_cards_are_structured_and_keep_original_notes():
 import subprocess
 from bs4 import BeautifulSoup
 t=Path('public/exam-modules/amc-physical-exam-cards.html').read_text()
 old=subprocess.check_output(['git','show','HEAD:public/exam-modules/amc-physical-exam-cards.html'],text=True)
 without=re.sub(r'<!-- amc-procedure:[^>]+ -->.*?<!-- /amc-procedure -->','',t,flags=re.S)
 without=re.sub(r'<!-- amc-card-style -->.*?<!-- /amc-card-style -->','',without,flags=re.S)
 # Owner 29 Dec 2026: card notes are dot points, so the guarantee is the original words in the original order, not identical markup.
 import html as _h
 words=lambda x:re.findall(r'[a-z0-9]+',_h.unescape(re.sub(r'<[^>]+>',' ',x)).lower())
 original=json.loads(Path('scripts/amc-short-card-original-words.json').read_text()) if Path('scripts/amc-short-card-original-words.json').exists() else words(old)
 assert words(without)==original
 assert '<p>' not in ''.join(re.findall(r'<section id=.*?</section>',t,flags=re.S))
 assert len(dom_points:=re.findall(r'<ul class="amc-notes">',t))==31
 dom=BeautifulSoup(t,'html.parser')
 assert len(dom.select('.amc-procedure'))==31
 assert len(dom.select('.amc-procedure h4'))==128
 assert 'Cranial nerve XII' in t
 assert 'First Leopold grip' in t
