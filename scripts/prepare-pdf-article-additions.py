"""Keep supported Type B/C topic-specific action and follow-up information from the owner's Part 1 PDFs.
Only paragraphs from the matching P topic are considered; existing sheet text wins. Retain the source page.
Original sheet files and original numbered structure remain intact. No clinical template imposed on articles.
"""
import pathlib,json,re,os
ROOT=pathlib.Path(__file__).resolve().parents[1]; OUT=ROOT/'public/data/pdf-articles';OUT.mkdir(exist_ok=True)
rows=json.loads(pathlib.Path(os.environ.get('GP_ATLAS_PDF_ROWS', '/mnt/documents/.lovable/part1-pdf-fills/rows.json')).read_text());nums=json.loads((ROOT/'src/data/presentation-numbers.json').read_text());by={v:int(k) for k,v in nums.items()};types=json.loads((ROOT/'src/data/refs/presentation-types.json').read_text())
def norm(s):return re.sub(r'[^a-z0-9]+',' ',s.casefold()).strip()
def leaves(d):
 if isinstance(d,str):yield d
 elif isinstance(d,list):
  for x in d:yield from leaves(x)
 elif isinstance(d,dict):
  for k,x in d.items():
   if k not in ['source','references','review']:yield from leaves(x)
report=[];ids=[]
for src in rows:
 n=by.get(src['display'])
 if not n or types.get(str(n)) not in ['B','C'] or n in list(range(2613,2638))+[3121]:continue
 path=ROOT/f'src/data/pres/{str(n).zfill(4)}.json'
 if not path.exists():continue
 p=json.loads(path.read_text());existing=' | '.join(norm(x) for x in leaves(p));items=[]
 # The PDF's management rows are proper topic-specific actions, not a generic symptom table.
 for r in src['management']:
  if norm(r['condition']) not in existing:continue
  text=f"{r['condition']} — {r['management']}"+(f" Next step: {r['disposition']}" if r['disposition'] else '')
  if norm(r['management']) in existing and (not r['disposition'] or norm(r['disposition']) in existing):continue
  if 30<len(text)<1600 and not re.search(r'companion source|full.source|see complete|Medicine /|Editorial source',text,re.I):items.append(text)
 sections=[]
 if items:sections.append({'title':'Topic-specific actions from the uploaded Part 1 edition','items':items})
 for no,title in [('16','Follow-up and responsibility'),('17','Safety and escalation')]:
  added=[]
  for text in src['sections'].get(no,[]):
   if 30<len(text)<1200 and norm(text) not in existing and not re.search(r'companion source|full.source|see complete|Editorial source',text,re.I):added.append(text)
  if added:sections.append({'title':title,'items':list(dict.fromkeys(added))})
 if not sections:continue
 o={'number':n,'display':src['display'],'source':f"Owner Part 1 PDF {src['volume']}, pp.{src['page']}–{src['page']+2}; matched by P number; source wording not independently verified.",'sections':sections}
 (OUT/f'{n}.json').write_text(json.dumps(o,ensure_ascii=False));ids.append(n);report.append({'number':n,'display':src['display'],'source':o['source'],'paragraphs':sum(len(s['items']) for s in sections)})
(OUT/'index.json').write_text(json.dumps(sorted(ids)))
(ROOT/'docs/audits/pdf-article-additions-20270102.json').write_text(json.dumps({'date':'2027-01-02','scope':'Type B/C; only matching P topic, existing named scenario, new action/follow-up paragraphs; no source sheets replaced','sheets':len(report),'paragraphs':sum(x['paragraphs'] for x in report),'changes':report},indent=1))
print(len(report),sum(x['paragraphs'] for x in report))
