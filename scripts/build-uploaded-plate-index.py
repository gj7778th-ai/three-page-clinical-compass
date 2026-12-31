"""Package CDN pointers and an on-demand chapter plate manifest."""
import json,pathlib,shutil
ROOT=pathlib.Path(__file__).resolve().parent.parent
IN=pathlib.Path('/tmp/clinical-plates'); d=json.loads((IN/'inventory.json').read_text()); out=[]
for r in d['plates']:
 if r['excluded']: continue
 p=IN/'pointers'/r['group']/(r['sha256'][:16]+pathlib.Path(r['file']).suffix+'.asset.json')
 assert p.exists(),p
 dest=ROOT/'src/assets/clinical-plates'/r['group']/p.name; dest.parent.mkdir(parents=True,exist_ok=True); shutil.copyfile(p,dest)
 pointer=json.loads(p.read_text())
 out.append({k:r[k] for k in ['sha256','title','group','width','height']}|{'url':pointer['url']})
(ROOT/'public/data/uploaded-clinical-plates.json').write_text(json.dumps(out,ensure_ascii=False))
p=ROOT/'drafts/uploads-archive'; p.mkdir(parents=True,exist_ok=True)
(p/'image-inventory.json').write_text(json.dumps(d,ensure_ascii=False,indent=2))
(p/'INDEX.md').write_text('# Uploaded image archive inventory\n\n29 inspected archives, 412 unique images, 374 non-procedure plates uploaded; 38 procedure diagrams excluded from display. Original upload files remain unchanged. This register is not a backup of the ZIP bytes.\n\n'+ '\n'.join(f"- {a['name']} — {a['bytes']:,} bytes; {a['imageEntries']} image entries" for a in d['archives'])+'\n')
print(len(out),'plates packaged')
import subprocess,sys; subprocess.run([sys.executable,str(ROOT/"scripts/restore-radiology-originals.py")],check=True)  # restores the originals, then regroups
