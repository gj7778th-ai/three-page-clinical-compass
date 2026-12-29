#!/usr/bin/env python3
"""Rebuild signs from whole illustrated sections. Dry-run by default; --write validates all outputs before saving."""
import json,re,html,hashlib,sys,copy
from pathlib import Path
from collections import Counter
from bs4 import BeautifulSoup
ROOT=Path(__file__).resolve().parents[1]; G=ROOT/'public/chat-guides'; S=ROOT/'drafts/chapter-sources/signs-dec29'
ORIGINALS=['clinical-signs-illustrated-atlas-pictures','clinical-signs-volumes-pictures-1','clinical-signs-volumes-pictures-2']
TITLES={'physical':'Physical and Clinical Signs','radiology':'Radiological Signs','pathology':'Pathology and Microscopy Signs'}
STYLE='''<style>.signs-rebuilt{overflow-wrap:anywhere}.signs-rebuilt h2{background:#14532d;color:white!important;padding:.7rem .8rem;border-radius:6px;margin:1.7rem 0 .7rem;scroll-margin-top:6rem}.signs-rebuilt h3{color:#14532d;margin:1.1rem 0 .5rem;scroll-margin-top:6rem}.signs-rebuilt p{margin:.6rem 0}.signs-rebuilt nav{background:#f1f5f9;border:1px solid #cbd5e1;padding:1rem;border-radius:8px}.signs-rebuilt nav ul{columns:2;padding-left:1.2rem}.signs-rebuilt nav li{break-inside:avoid;margin:.3rem 0}.signs-rebuilt .source-table,.signs-rebuilt .rad-table{overflow-x:auto;margin:.8rem 0;max-width:100%}.signs-rebuilt table{border-collapse:collapse;width:100%;min-width:520px}.signs-rebuilt td,.signs-rebuilt th{border:1px solid #cbd5e1;padding:.6rem;vertical-align:top}.signs-rebuilt th{background:#14532d;color:white}.signs-rebuilt .sign-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.8rem;margin:1rem 0}.signs-rebuilt figure{margin:0;border:1px solid #cbd5e1;border-radius:8px;padding:.5rem;background:white;break-inside:avoid}.signs-rebuilt img{max-width:100%;height:auto;object-fit:contain}.signs-rebuilt figcaption{font-size:.9rem;line-height:1.5}.signs-rebuilt .sign-card-table table{display:block;min-width:0}.signs-rebuilt .sign-card-table tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.signs-rebuilt .sign-card-table td{display:block;min-width:0}.signs-rebuilt .source-table figure{min-width:180px}.signs-rebuilt .source-table table:has(img){min-width:880px}.signs-rebuilt .source-note{color:#475569;font-size:.85rem}.signs-rebuilt .text-only{font-size:.85rem;color:#475569}.signs-rebuilt .table-unresolved{background:#fff7ed;border-left:3px solid #9a3412;padding:.5rem}@media(max-width:640px){.signs-rebuilt nav ul{columns:1}.signs-rebuilt .sign-row,.signs-rebuilt .sign-card-table tr{grid-template-columns:1fr}}@media print{.signs-rebuilt nav{display:none}.signs-rebuilt .source-table{overflow:visible}.signs-rebuilt table{min-width:0!important}}</style>'''
def clean(s):
 s=re.sub(r'https?://chatgpt\.com/[^\s<>]+','',s)
 s=re.sub(r'\b\d{1,3}/\d{1,3}\s+\d{2}/\d{2}/2026,\s*\d{2}:\d{2}(?:\s+Illustrated Medical Signs Atlas)?','',s)
 return s
# Checked cell positions: these are layout repairs, not new clinical wording.
CELL={
'distribution':1,'foot':0,'corneal clouding':1,'leukodystrophy':0,'points':2,'areas':2,'scar or wound':1,'feature':0,'small':3,'slow':3,'activity':0,'weakness':1,'symptoms':0,'blocker toxicity':1,'selected toxins':1,'urine':0,'concentration':1,'PTH':0,'hyperphosphataemia':0,'conjugation':1,'finding':0,'medication effect':1,'tachycardia':0,'variability':0,'responses':0,'accompanying findings':1,'abnormality':1,'radiculopathy':0,'intraepidermal':1,'validated assay':0,'amplification':0,'examination':1,'sperm':1,'ulnar nerve':1,'haemorrhage':1,'paraganglioma':1,'contraction':1,'ophthalmology':1,'involvement':1,'inclusions':1,'atrophy':1,'adrenalectomy':1,'syndrome':0,'and ocular involvement':1,'inflammation':1,'and otological manifestations':1,
'hyperplasia':2,'differentiated cell type':1,'layer':1,'corneum':1,'nuclear atypia':1,'deposition':1,'2–3.5%; low HbF':1,'depending on genotype':1,'haemoglobin electrophoresis':1,'infection':2,'positivity':2,'antigen/PCR':1,'growth':0,'susceptible with increased exposure':1,'PCR':0,'bands':0,'dissociation':0,'melanocytic lesions':1,'infiltration':1,'glomerulonephritis':1,'anaemia or hypercalcaemia':0,'disease':1,'dissemination risk':1,'Guidelines':0,'Reporting':0,'test':0,
}
NEWROW={'High specific gravity Concentrated urine':['High specific gravity','Concentrated urine'],'Muddy brown casts Acute tubular injury':['Muddy brown casts','Acute tubular injury'],'Squamous epithelial cells Few':['Squamous epithelial cells','Few'],'Sperm concentration 16 million/mL':['Sperm concentration','16 million/mL'],'Asthenozoospermia Reduced motility':['Asthenozoospermia','Reduced motility'],'Bone marrow aspirate Marrow cytology':['Bone marrow aspirate','Marrow cytology'],'Perls Prussian blue Iron':['Perls Prussian blue','Iron']}
def mend(s,name):
 changes=[];held=[]
 pat=re.compile(r'(<div class="source-table"><table>(?:(?!</table>).)*?</table></div>)<p>([^<]{1,55})</p>(?=<div class="source-table"><table>)',re.S)
 def fix(m):
  soup=BeautifulSoup(m[1],'html.parser');rows=soup.select('tr');cells=rows[-1].find_all(['td','th'],recursive=False);frag=html.unescape(m[2]);idx=CELL.get(frag)
  if frag=='finding' and len(cells)==3:idx=2
  if frag=='amplification' and 'Late amplification' in rows[-1].get_text():idx=1
  if frag in NEWROW:
   tr=soup.new_tag('tr')
   for text in NEWROW[frag]:td=soup.new_tag('td');td.string=text;tr.append(td)
   soup.table.append(tr);changes.append({'fragment':frag,'action':'restore row'})
  elif idx is not None and idx<len(cells):
   before=cells[idx].get_text();cells[idx].append(' '+frag);changes.append({'fragment':frag,'cell':idx,'before':before,'after':cells[idx].get_text()})
  else:
   held.append({'fragment':frag,'precedingRow':rows[-1].get_text(' | ')})
   tr=soup.new_tag('tr');td=soup.new_tag('td',attrs={'colspan':str(len(cells)),'class':'table-unresolved'});td.string=frag;tr.append(td);soup.table.append(tr)
  return str(soup)
 s=pat.sub(fix,s)
 # Adjacent pieces have identical column order; simply rejoin without moving cell text.
 s=re.sub(r'</table></div>\s*<div class="source-table"><table>','',s)
 return s,changes,held

def sections(s,prefix):
 s=re.sub(r'<style\b[^>]*>.*?</style>','',s,flags=re.S)
 s=re.sub(r'<nav\b[^>]*>.*?</nav>','',s,flags=re.S)
 soup=BeautifulSoup(s,'html.parser');art=soup.find('article') or soup
 heads=art.find_all('h2',recursive=False)
 out=[]
 for i,h in enumerate(heads):
  nodes=[h];n=h.next_sibling
  while n and (getattr(n,'name',None)!='h2'):nodes.append(n);n=n.next_sibling
  block=''.join(str(n) for n in nodes);old=h.get('id',f'section-{i+1}')
  ident=prefix+'-'+old
  block=re.sub(r'\bid="([^"]+)"',lambda m:'id="'+prefix+'-'+m[1]+'"',block)
  block=re.sub(r'href="#([^"]+)"',lambda m:'href="#'+prefix+'-'+m[1]+'"',block)
  out.append({'id':ident,'heading':h.get_text(' ',strip=True),'html':block,'index':i+1,'source':prefix})
 return out

def group_map():
 path=ROOT/'scripts/signs-section-map.json';return json.loads(path.read_text())
def resolved(record):
 s=record['html']
 for p in (ROOT/'src/assets/signs-dec29').glob('*.json'):s=s.replace('asset:'+p.name,json.loads(p.read_text())['url'])
 assert 'src="asset:' not in s,record['slug']+' unresolved media'
 return s

def counts(s):
 b=BeautifulSoup(s,'html.parser');return {'pictures':len(b.select('img')),'rows':len(b.select('tr')),'captions':len(b.select('figcaption')),'sections':len(b.select('section[data-original-section]'))}

def build(write=False):
 mapping=group_map();buckets={g:[] for g in TITLES};audit={'date':'2026-12-29','sources':{},'sections':[],'tableRepairs':{},'unresolvedTables':{},'uploads':{},'verification':'Layout/content preservation only; source-authored clinical claims not newly verified.'};amended={}
 orig_imgs=Counter();orig_caps=Counter();expected_sections=0
 for name in ORIGINALS:
  s=(G/(name+'.html')).read_text();fixed,changes,held=mend(s,name);amended[name]=fixed;audit['tableRepairs'][name]=changes;audit['unresolvedTables'][name]=held
  chunks=sections(fixed,name);audit['sources'][name]=counts(fixed);expected_sections+=len(chunks)
  for x in chunks:
   group=mapping[name][str(x['index'])];buckets[group].append({**x,'original':True});audit['sections'].append({k:x[k] for k in ['id','heading','source','index']}|{'group':group})
   b=BeautifulSoup(x['html'],'html.parser');orig_imgs.update(i['src'] for i in b.select('img'));orig_caps.update(i.get_text() for i in b.select('figcaption'))
 for p in sorted(S.glob('*.json')):
  record=json.loads(p.read_text());s=resolved(record);audit['uploads'][record['slug']]={k:record[k] for k in ['filename','sourceSha256','paragraphs','tables','textSha256']};audit['uploads'][record['slug']]['pictures']=len(record['images'])
  # Full documents retained, including opening notes and their own original contents.
  chunks=sections(s,record['slug']);first=s.split('<h2',1)[0]
  if first.strip():buckets['physical'].append({'id':record['slug']+'-intro','heading':record['filename']+' — introduction','html':'<h2>'+html.escape(record['filename']+' — introduction')+'</h2>'+first,'source':record['slug'],'original':False})
  for x in chunks:
   title=x['heading'];group='physical'
   if re.search('GP Atlas: Chest and Abdominal Radiology',title):group='radiology'
   if re.search('GP Atlas: Pathology, Blood, Urine and Microbiology',title):group='pathology'
   if record['slug']=='physical-volume-1' and title in ['Contents','Clinical and Physical Signs']:group='physical'
   buckets[group].append({**x,'original':False})
 # Additional original text catalogue, keeping all passages instead of silently replacing them.
 d=json.loads((ROOT/'scripts/signs-reorganisation-source.json').read_text())
 for item in d['wordCatalogue']:
  els=[]
  for el in item['elements']:
   if 'table' in el:
    els.append('<div class="source-table"><table>'+''.join('<tr>'+''.join('<td>'+html.escape(c).replace('\n','<br>')+'</td>' for c in row)+'</tr>' for row in el['table'])+'</table></div>')
   else:els.append('<p>'+html.escape(el.get('paragraph',''))+'</p>')
  ident='word-part-'+str(item['part']);buckets[item['group']].append({'id':ident,'heading':item['title'],'source':'word-catalogue','original':False,'html':f'<h2 id="{ident}">{html.escape(item["title"])}</h2>'+''.join(els)})
 for i,e in enumerate(d['entries']):
  ident='uploaded-sign-'+str(i);title=str(e['number'])+'. '+e['title'];buckets[e['group']].append({'id':ident,'heading':title,'source':'uploaded-text','original':False,'html':f'<h2 id="{ident}">{html.escape(title)}</h2>'+''.join('<p>'+html.escape(t)+'</p>' for t in e['text'].splitlines() if t.strip())})
 # Preserve extra radiology images that were previously listed without context, in their real source sections.
 rs=(G/'radiology-interpretation.html').read_text();rchunks=sections(rs,'radiology-interpretation')
 for x in rchunks:
  if 'data-uncaptioned' in x['html']:buckets['radiology'].append({**x,'original':False})
 outputs={};total_imgs=Counter();total_caps=Counter();nsections=0
 for group,parts in buckets.items():
  nav='<nav aria-label="Signs chapter contents"><strong>Contents</strong><ul>'+''.join(f'<li><a href="#{html.escape(x["id"])}">{html.escape(x["heading"])}</a></li>' for x in parts if x.get('original'))+'</ul><details><summary>Additional uploaded documents and catalogue entries</summary><ul>'+''.join(f'<li><a href="#{html.escape(x["id"])}">{html.escape(x["heading"])}</a></li>' for x in parts if not x.get('original'))+'</ul></details></nav>'
  content=[]
  for x in parts:
   block=clean(x['html']);b=BeautifulSoup(block,'html.parser')
   if not b.select('img'):block+='<p class="text-only">Text-only section — no embedded picture supplied.</p>'
   attr=' data-original-section' if x.get('original') else ' data-uploaded-section'
   content.append(f'<section{attr} data-source="{html.escape(x["source"])}" id="block-{html.escape(x["id"])}">'+block+'</section>')
   if x.get('original'):
    nsections+=1;total_imgs.update(i['src'] for i in b.select('img'));total_caps.update(i.get_text() for i in b.select('figcaption'))
  cross='<nav aria-label="Signs categories">'+''.join(f'<a href="/guide/clinical-signs-{g}">{t}</a> · ' for g,t in TITLES.items())+'</nav>'
  outputs[group]='<!-- signs-whole-section-rebuild -->'+STYLE+f'<article class="edu signs-rebuilt"><h1>{TITLES[group]}</h1><p>Original illustrated sections are kept together: signs, explanations, tables, pictures and captions. Additional owner-uploaded documents follow in full, in their source order. Source labels and clinical associations are retained; a sign alone does not establish a diagnosis.</p>'+cross+nav+''.join(content)+'</article>\n'
  audit[group]=counts(outputs[group]);assert 'chatgpt.com' not in outputs[group]
 assert orig_imgs==total_imgs,'Original picture identities differ';assert orig_caps==total_caps,'Original captions differ';assert nsections==expected_sections==230,'Original section missing'
 audit['preservation']={'originalSections':nsections,'originalPictures':sum(orig_imgs.values()),'originalCaptions':sum(orig_caps.values()),'pictureAndCaptionIdentityParity':True}
 # Short index; original master text retained separately under an expandable source archive.
 master=(G/'clinical-signs-master-catalogue.html').read_text();archive=ROOT/'drafts/chapter-sources/signs-dec29-master-original.html'
 if not archive.exists():archive_text=master
 else:archive_text=archive.read_text()
 index=STYLE+'<article class="edu signs-rebuilt"><h1>Clinical, Radiological and Pathology Signs</h1><p>Open the chapter you need. Each illustrated section keeps its original tables, pictures and captions together.</p><ul>'+''.join(f'<li><a href="/guide/clinical-signs-{g}">{t}</a></li>' for g,t in TITLES.items())+'</ul><details><summary>Earlier catalogue — complete preserved text</summary>'+clean(archive_text)+'</details></article>'
 if write:
  if not archive.exists():archive.write_text(archive_text)
  for g,s in outputs.items():(G/f'clinical-signs-{g}.html').write_text(s)
  for name,s in amended.items():(G/(name+'.html')).write_text(s)
  (G/'clinical-signs-master-catalogue.html').write_text(index)
  prior=ROOT/'docs/audits/signs-rebuild-20261229.json'
  if prior.exists():
   # A re-run reads pages whose tables are already mended; keep the first run's record of what was mended or held.
   was=json.loads(prior.read_text())
   for key in ('tableRepairs','unresolvedTables'):
    for name,items in was.get(key,{}).items():
     if items and not audit[key].get(name):audit[key][name]=items
  (ROOT/'docs/audits/signs-rebuild-20261229.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps({'preservation':audit['preservation'],'pages':{g:audit[g] for g in TITLES},'repairs':{n:len(x) for n,x in audit['tableRepairs'].items()},'unresolved':audit['unresolvedTables']},indent=2))
 return outputs,audit
if __name__=='__main__':build('--write' in sys.argv)
