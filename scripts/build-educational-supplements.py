#!/usr/bin/env python3
"""Source-preserving static educational supplements. No model calls, no clinical rewriting.
Run --prepare /mnt/user-uploads/project to extract unique uploads; --build rebuilds from
text records in drafts/chapter-sources/educational. Tables retain the source reading order.
Only explicit owner prompts are removed. Repetition, export notes and citations stay.
"""
import argparse, subprocess, re, json, html, hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
SRC=ROOT/'drafts/chapter-sources/educational'
OUT=ROOT/'public/chat-guides'
REPORT=ROOT/'docs/audits/educational-uploads-20261226.json'
E=html.escape
DOCUMENTS=[
 ('genetic-medicine-guide-upload','Genetic_Medicine_Guide.pdf','Genetic Medicine – complete teaching guide','Genetics, Genomics & Genetic Counselling'),
 ('genetic-medicine-booklet-upload','Genetic_Medicine_Clinical_Booklet.pdf','Genetic Medicine – clinical teaching booklet','Genetics, Genomics & Genetic Counselling'),
 ('cardiac-genetic-decision-aid','Cardiac_Genetic_Disease_Decision_Aid_August_2026.pdf','Cardiac Genetic Disease Decision Aid – August 2026','Genetics, Genomics & Genetic Counselling'),
 ('pharmacogenomics-gene-therapy-upload','Writing_Pharmacogenomics_Article.pdf','Pharmacogenomics and Gene Therapy – complete article','Genetics, Genomics & Genetic Counselling'),
 ('clinical-signs-master-catalogue','GP_Atlas_-_Master_Catalogue_of_Clinical_Radiological_Pathological_Specialty_Signs.pdf','Master Catalogue of Clinical, Radiological, Pathological and Specialty Signs','Atlas'),
 ('clinical-signs-illustrated-upload','Illustrated_Medical_Signs_Atlas.pdf','Illustrated Medical Signs Atlas – source text','Atlas'),
 ('clinical-signs-volume-8','Volumes_signs.pdf','Grand Illustrated Atlas of Clinical Signs – Volume 8','Atlas'),
 ('clinical-signs-volumes-upload','Volumes_signs_2.pdf','Grand Illustrated Atlas of Clinical Signs – additional volumes','Atlas'),
 ('clinical-signs-medical-surgical','Signs_in_clinical_medicine_surgery_and_allied_pasted.txt','Grand Illustrated Atlas of Medical, Surgical and Diagnostic Signs','Atlas'),
 ('clinical-signs-advanced-upload','go_Grand_Illustrated_Atlas_of_Clinical_Signs_-_pasted.txt','Clinical Signs – advanced chapters 176–200','Atlas'),
 ('ebm-statistics-definitions-upload','Ebmmedstats.pdf','Evidence-Based Medicine and Medical Statistics – definitions, tests and values','GP Aids & Evidence-Based Medicine'),
 ('ebm-practical-booklet-upload','EBM_Booklet_Preparation.pdf','Evidence-Based Medicine – complete practical clinical booklet','GP Aids & Evidence-Based Medicine'),
 ('ebm-terminology-handbook','EVIDENCE-BASED_MEDICINE_EBM_Definition_Scope_pasted.md','Evidence-Based Medicine – terminology, methodology and clinical applications','GP Aids & Evidence-Based Medicine'),
 ('ebm-statistics-clinical-upload','write_a_chapter_on_medical_statistics_and_pasted.txt','Medical Statistics and Evidence-Based Medicine – clinical applications','GP Aids & Evidence-Based Medicine'),
 ('genetics-reorganisation-upload','Reorganize_Genetics_and_EBM_Chapters.pdf','Genetics and Evidence-Based Medicine – supplied chapter material','Genetics, Genomics & Genetic Counselling'),
 ('lifestyle-complete-upload','Therapeutic_Diets_Physical_Fitness_Mindfulness_Rehabilitation_Exercises_-_GP_Atlas.pdf','Therapeutic Diets, Fitness, Mindfulness and Rehabilitation – complete supplied chapter','Lifestyle & Rehabilitation'),
]
STYLE='''<style>.edu{overflow-wrap:anywhere}.edu h2{background:#14532d;color:white!important;padding:.6rem .8rem;border-radius:6px;margin:1.7rem 0 .7rem}.edu h3{color:#14532d;border-bottom:1px solid #14532d55;padding-bottom:.25rem;margin:1.2rem 0 .5rem}.edu p{margin:.6rem 0}.edu li{margin:.35rem 0}.edu ul,.edu ol{padding-left:1.4rem}.edu .source-table{overflow-x:auto;margin:.8rem 0}.edu table{border-collapse:collapse;min-width:520px;width:100%}.edu td{border:1px solid #94a3b855;padding:.45rem;vertical-align:top;white-space:pre-wrap}.edu tr:first-child{background:#ecfdf5;font-weight:bold}.edu nav{background:#f1f5f9;border:1px solid #cbd5e1;padding:1rem;border-radius:8px}.edu nav ul{columns:2}.edu .note{border-left:3px solid #14532d;padding:.5rem .8rem;background:#f8fafc}@media(max-width:640px){.edu nav ul{columns:1}}</style>'''
def clean_prompts(text,filename):
 removed=[]
 # Chat exports explicitly delimit the author's request, including multi-line requests.
 def prompt(m): removed.append(m.group(0)); return '\n'
 text=re.sub(r'(?m)^\s*You(?: said:)?\s*$.*?(?=^\s*ChatGPT(?: said:)?\s*$)',prompt,text,flags=re.S|re.M)
 # Standalone supplied drafts start with the owner's instruction; do not touch the answer.
 lines=text.splitlines(keepends=True)
 for i,l in enumerate(lines):
  if not l.strip(): continue
  if re.match(r'^(?:go\s*$|(?:now )?write (?:a|an|the) (?:chapter|article)\b|Signs in clinical medicine surgery and allied specialities,)',l.strip(),re.I):
   # PDF EBM request wraps over two lines.
   removed.append(l); lines[i]=''
   if filename=='Ebmmedstats.pdf' and i+1<len(lines) and lines[i+1].strip().startswith('various values'): removed.append(lines[i+1]);lines[i+1]=''
  break
 return ''.join(lines),removed

def render(text):
 blocks=[]; heads=[]
 # Page breaks are layout only; retain every actual source character in source order.
 chunks=re.split(r'\n\s*\n',text.replace('\f','\n\n'))
 for chunk in chunks:
  lines=[x.strip() for x in chunk.splitlines() if x.strip()]
  if not lines: continue
  # Positional columns retain source cells rather than merging them into prose.
  raw=[x.strip() for x in chunk.splitlines() if x.strip()]
  cells=[re.split(r'\s{3,}|\t+',x) for x in raw]
  if len(cells)>=2 and sum(len(x)>1 for x in cells)>=2:
   blocks.append('<div class="source-table"><table><tbody>'+''.join('<tr>'+''.join('<td>'+E(c)+'</td>' for c in r)+'</tr>' for r in cells)+'</tbody></table></div>');continue
  para=[]
  def flush():
   if para: blocks.append('<p>'+E(' '.join(para))+'</p>');para.clear()
  for line in lines:
   heading=len(line)<170 and bool(re.match(r'^(?:PART\s+[\dIVX]+|Part\s+[\dIVX]+|CHAPTER\b|Chapter\s+\d+|\d+(?:\.\d+)*[.)]\s+)',line))
   if heading:
    flush();id='section-'+str(len(heads)+1);heads.append((id,line)); tag='h3' if re.match(r'^\d+\.\d+',line) else 'h2';blocks.append(f'<{tag} id="{id}">{E(line)}</{tag}>')
   elif line.startswith(('•','◦','▪')):
    flush();blocks.append('<ul><li>'+E(line[1:].strip())+'</li></ul>')
   else:para.append(line)
  flush()
 nav='<nav aria-label="Chapter contents"><strong>Contents</strong><ul>'+''.join(f'<li><a href="#{id}">{E(t)}</a></li>' for id,t in heads)+'</ul></nav>' if heads else ''
 return STYLE+'<article class="edu">'+nav+'<div data-source-body>'+ '\n'.join(blocks)+'</div></article>',heads

def prepare(folder):
 SRC.mkdir(parents=True,exist_ok=True);seen={}
 for slug,name,title,group in DOCUMENTS:
  p=folder/name
  if not p.exists():raise FileNotFoundError(p)
  digest=hashlib.sha256(p.read_bytes()).hexdigest()
  dest=SRC/(slug+'.json')
  if dest.exists() and json.loads(dest.read_text()).get('sha256')==digest:
   seen[digest]=slug; print('Already extracted:',slug,flush=True);continue
  if digest in seen:print('duplicate:',slug,'=',seen[digest]);continue
  seen[digest]=slug
  text=subprocess.check_output(['pdftotext','-layout',str(p),'-'],text=True) if p.suffix=='.pdf' else p.read_text()
  cleaned,removed=clean_prompts(text,name)
  d={'slug':slug,'title':title,'group':group,'source':name,'sha256':digest,'text':cleaned,'removedPrompts':removed}
  (SRC/(slug+'.json')).write_text(json.dumps(d,ensure_ascii=False))
  print(slug,len(cleaned),'characters;',len(removed),'prompts removed',flush=True)

def build():
 OUT.mkdir(parents=True,exist_ok=True)
 report=[]
 from bs4 import BeautifulSoup
 norm=lambda x:re.sub(r'\s+','',x)
 for p in sorted(SRC.glob('*.json')):
  d=json.loads(p.read_text());body,heads=render(d['text'])
  soup=BeautifulSoup(body,'html.parser');actual=soup.select_one('[data-source-body]').get_text(' ')
  # Bullets are retained as list markers rather than textual glyphs.
  expected=re.sub(r'(?m)^\s*[•◦▪]\s*','',d['text'].replace('\f','\n'))
  assert norm(actual)==norm(expected),d['slug']+' text mismatch'
  (OUT/(d['slug']+'.html')).write_text('<!--owner-full-chapter-->\n'+body)
  report.append({k:d[k] for k in ['slug','title','group','source','sha256']}|{'characters':len(d['text']),'headings':len(heads),'removedPrompts':len(d['removedPrompts'])})
 REPORT.write_text(json.dumps(report,indent=2,ensure_ascii=False))
 print('Built',len(report),'complete source supplements')

if __name__=='__main__':
 a=argparse.ArgumentParser();a.add_argument('--prepare',type=Path);a.add_argument('--build',action='store_true');a.add_argument('--workdir',type=Path);args=a.parse_args()
 if args.workdir:
  args.workdir.mkdir(parents=True,exist_ok=True);SRC=args.workdir/'sources';OUT=args.workdir/'pages';REPORT=args.workdir/'report.json'
 if args.prepare:prepare(args.prepare)
 if args.build:build()
