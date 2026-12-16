"""Read-only audit: a sheet-level bibliography does not verify a particular accuracy figure."""
import json
from pathlib import Path
from urllib.parse import urlparse
rows=[]
for folder in ('src/data/pres','src/data/cardio','src/data/cond'):
 for path in Path(folder).glob('*.json'):
  try: data=json.loads(path.read_text())
  except (ValueError, OSError): continue
  def walk(value, location):
   if isinstance(value, dict):
    if any(value.get(k) for k in ('sn','sp','lr')):
     src=value.get('source',''); has_source=isinstance(src,str) and urlparse(src).scheme=='https' and bool(urlparse(src).netloc)
     rows.append({'file':str(path),'path':location,'finding':value.get('sign',value.get('test',value.get('modality',''))),'has_test_source':has_source})
    for key,item in value.items():
     if key != 'legacyAccuracy': walk(item, f'{location}.{key}')
   elif isinstance(value,list):
    for i,item in enumerate(value):walk(item,f'{location}[{i}]')
  walk(data,'$')
report={'scope':'Structured presentation, cardiology and condition JSON only; not a clinical fact certification. Static guide prose and private storage are not audited.','entries':len(rows),'without_test_source':sum(not x['has_test_source'] for x in rows),'rows':rows}
Path('drafts/presentation-review').mkdir(parents=True,exist_ok=True)
Path('drafts/presentation-review/diagnostic-accuracy.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps({k:v for k,v in report.items() if k!='rows'}))
