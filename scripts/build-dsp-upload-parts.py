#!/usr/bin/env python3
"""Keep both owner DSP uploads in full, using the existing source-preserving chapter renderer."""
import importlib.util, json, hashlib, re
from pathlib import Path
from pypdf import PdfReader
from bs4 import BeautifulSoup
ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('educational', ROOT / 'scripts/build-educational-supplements.py')
module = importlib.util.module_from_spec(spec); spec.loader.exec_module(module)
DOCS = [
 ('centrelink-dsp-doctor-workbook', 'DSP_2023_15_Tables_Doctor_Assessment_Workbook_2.pdf', 'Disability Support Pension — 2023 fifteen-table doctor assessment workbook'),
 ('centrelink-dsp-quick-scoring', 'Centrelink_DSP_Impairment_Scoring_Quick_Table.pdf', 'Disability Support Pension — impairment scoring quick table'),
]
def build():
 source = Path('/mnt/user-uploads/projects/f532aeb2-2279-410b-b067-df582344f277')
 records = ROOT / 'drafts/chapter-sources/dsp-uploads'; records.mkdir(parents=True, exist_ok=True)
 audit = []
 for slug, filename, title in DOCS:
  saved = records / (slug + '.json')
  if saved.exists(): data = json.loads(saved.read_text())
  else:
   file = source / filename; reader = PdfReader(file)
   assert sum(len(p.images) for p in reader.pages) == 0, 'Picture-bearing uploads need their own preserved image layout'
   data = {'slug': slug, 'source': filename, 'title': title, 'sha256': hashlib.sha256(file.read_bytes()).hexdigest(), 'pages': len(reader.pages), 'text': '\n\n'.join(p.extract_text() or '' for p in reader.pages)}
   saved.write_text(json.dumps(data, ensure_ascii=False))
  html, headings = module.render(data['text'])
  actual = BeautifulSoup(html, 'html.parser').select_one('[data-source-body]').get_text(' ')
  norm = lambda s: re.sub(r'\s+', '', s)
  assert norm(actual) == norm(data['text']), slug + ': source text was lost'
  (ROOT / 'public/chat-guides' / (slug + '.html')).write_text('<!--owner-full-chapter-->\n' + html)
  audit.append({k: data[k] for k in ['slug', 'source', 'sha256', 'pages']} | {'characters': len(data['text']), 'text_preserved': True, 'pictures': 0, 'headings': len(headings)})
 (ROOT / 'docs/audits/dsp-uploads-20261227.json').write_text(json.dumps(audit, indent=1))
 print(json.dumps(audit))
if __name__ == '__main__': build()