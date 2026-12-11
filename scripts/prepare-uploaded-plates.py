"""Safely inventory image archives; retain all originals and deduplicate by bytes."""
import zipfile,hashlib,json,re,pathlib,shutil
from PIL import Image
ROOT=pathlib.Path('/mnt/user-uploads/project'); OUT=pathlib.Path('/tmp/clinical-plates'); OUT.mkdir(exist_ok=True)
files=sorted(set(ROOT.glob('Medical_Images_*.zip'))|set(ROOT.glob('Medical_and_Cannabis_Images_Part_*.zip')))
rows={}; archives=[]; sources=[]
for f in files:
 with zipfile.ZipFile(f) as z:
  for x in z.infolist():
   p=pathlib.PurePosixPath(x.filename)
   if '..' in p.parts or p.is_absolute() or '.git' in p.parts: continue
   if p.suffix.lower() not in {'.png','.jpg','.jpeg','.webp','.gif'}: continue
   if x.file_size>50*1024*1024: continue
   data=z.read(x); sha=hashlib.sha256(data).hexdigest()
   source={'archive':f.name,'path':x.filename}
   if sha in rows: rows[sha]['sources'].append(source); continue
   group=next((part for part in p.parts if re.match(r'^\d{2}_',part)), '13_Anatomy_and_Other_Clinical_Guides')
   target=OUT/'images'/group/(sha[:16]+p.suffix.lower()); target.parent.mkdir(parents=True,exist_ok=True); target.write_bytes(data)
   with Image.open(target) as im: w,h=im.size
   excluded=group.startswith('03_') or bool(re.search(r'flap|excision|circumcision|sutur|skin surgery|surgical technique|incision|biopsy|wedge resection|nail avulsion',p.name,re.I))
   rows[sha]={'sha256':sha,'title':p.stem,'group':group,'file':str(target),'width':w,'height':h,'excluded':excluded,'sources':[source]}
  archives.append({'name':f.name,'bytes':f.stat().st_size,'imageEntries':sum(pathlib.PurePosixPath(n).suffix.lower() in {'.jpg','.jpeg','.png','.webp','.gif'} for n in z.namelist())})
# Prefer classified copies to flat copies when an identical asset appeared first elsewhere.
for r in rows.values():
 for s in r['sources']:
  g=next((x for x in pathlib.PurePosixPath(s['path']).parts if re.match(r'^\d{2}_',x)),None)
  if g: r['group']=g; break
 if r['group'].startswith('03_'): r['excluded']=True
manifest=list(rows.values()); (OUT/'inventory.json').write_text(json.dumps({'archives':archives,'plates':manifest},indent=2))
batch=[{'file':r['file'],'pointer':str(OUT/'pointers'/r['group']/(r['sha256'][:16]+pathlib.Path(r['file']).suffix+'.asset.json'))} for r in manifest if not r['excluded']]
(OUT/'batch.json').write_text(json.dumps(batch))
print('archives',len(archives),'unique images',len(rows),'excluded procedure images',sum(r['excluded'] for r in manifest),'active plates',len(batch))
print(json.dumps({g:sum(r['group']==g for r in manifest) for g in sorted({r['group'] for r in manifest})},indent=2))
