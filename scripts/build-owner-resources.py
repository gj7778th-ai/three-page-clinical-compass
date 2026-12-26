"""Publish supplied guide packs intact and export bounded templates, never official forms."""
from pathlib import Path
import zipfile, json, re, hashlib
import markdown
BASE=Path('drafts/chapter-sources/resources'); OUT=Path('public/downloads'); OUT.mkdir(parents=True,exist_ok=True)
packs=[('GP_Atlas_Professional_Correspondence','professional-correspondence','Professional Correspondence in General Practice','Medical Writing & Communication',['01_Guide_and_Templates.md','02_Worked_Examples.md','03_Formal_Business_Letters.md']),('GP_Atlas_WorkCover_Assessment_Report','workcover-reports','WorkCover Assessment Reports','Occupational & WorkCover',['01_WorkCover_Assessment_Guide.md','02_WorkCover_Report_Template.md','03_Completed_Sample_Report.md']),('GP_Atlas_Centrelink_Disability_Assessment','centrelink-assessments','Centrelink Medical and Disability Assessments','Statutory & Disability Assessments',['Centrelink_GP_Handbook.md','GP_Assessment_Templates.md']),('GP_Atlas_Insurance_Assessments','insurance-medical-assessments','Insurance Medical Assessments','Insurance & Medicolegal',['Insurance_Medical_Assessments.md','Assessment_Checklist.md','Insurance_Report_Template.md']),('GP_Atlas_Fitness_for_Work_and_Assessment_Reports','medical-fitness-assessments','Medical Fitness for Work and Assessment Reports','Occupational & WorkCover',['GP_Atlas_Fitness_for_Work.md']),('GP_Atlas_WorkCover_Disputed_Capacity','workcover-disputed-capacity','WorkCover Disputed Work Capacity','Occupational & WorkCover',['WorkCover_Disputed_Work_Capacity.md']),('GP_Atlas_Death_Certification','death-certification','Death Certification in General Practice','Statutory & Disability Assessments',['Death_Certification.md'])]
entries=[]; downloads=[]
def save(text,name,label,slug,ext='md'):
 p=OUT/(name+'.'+ext); p.write_text(text)
 downloads.append({'name':label,'file':p.name,'guide':slug,'format':ext.upper()})
for pack,slug,title,group,files in packs:
 src=Path('/mnt/user-uploads/project')/(pack+'.zip'); z=zipfile.ZipFile(src)
 dest=BASE/pack; dest.mkdir(parents=True,exist_ok=True)
 for n in z.namelist():
  if '.git' in Path(n).parts or '..' in Path(n).parts or n.endswith('/'): continue
  p=dest/n; p.parent.mkdir(parents=True,exist_ok=True); p.write_bytes(z.read(n))
 text='\n\n'.join((dest/f).read_text() for f in files)
 page=markdown.markdown(text,extensions=['tables','fenced_code'])
 Path('public/chat-guides',slug+'.html').write_text(page)
 entries.append({'slug':slug,'title':title,'group':group,'owner':True})
 # Full supplied editable packs keep wording and source warnings intact.
 save(text,slug+'-complete',title+' – complete editable source',slug)
 for f in files:
  s=(dest/f).read_text()
  if 'Template' in f or 'Checklist' in f:
   save(s,slug+'-'+Path(f).stem,Path(f).stem.replace('_',' '),slug)
 for f in dest.glob('*.docx'):
  if 'Template' in f.name:
   p=OUT/(slug+'-report-template.docx'); p.write_bytes(f.read_bytes()); downloads.append({'name':title+' – Word template','file':p.name,'guide':slug,'format':'DOCX'})
 if slug=='professional-correspondence':
  s=(dest/files[0]).read_text()
  for m in re.finditer(r'^### (Template (\d+) [^\n]+)\n([\s\S]*?)(?=^#{1,3} |\Z)',s,re.M):
   save(m[0],f'correspondence-template-{int(m[2]):02}',m[1],slug,'txt')
Path('drafts/chapter-sources/resources/guides.json').write_text(json.dumps(entries,indent=2))
Path('public/downloads/templates.json').write_text(json.dumps(downloads,indent=2))
print('Published',len(entries),'owner guides and',len(downloads),'downloads')
# Owner 26 Dec 2026: every download carries a worked fictional example under its unchanged blank template.
import subprocess, sys; subprocess.run([sys.executable,'scripts/add-template-examples.py'],check=True)
