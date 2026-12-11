"""Pack original uploads unchanged into bounded ZIP backups; never into the repository."""
import argparse, hashlib, json, zipfile
from pathlib import Path

def pack(source, output, max_bytes=450*1024*1024):
    output.mkdir(parents=True, exist_ok=True)
    files=sorted(p for p in source.rglob('*') if p.is_file() and '.git' not in p.relative_to(source).parts)
    groups=[]; current=[]; size=0
    for p in files:
        n=p.stat().st_size
        if n>max_bytes: raise ValueError('One upload exceeds the backup part size')
        if current and size+n>max_bytes: groups.append(current);current=[];size=0
        current.append(p);size+=n
    if current: groups.append(current)
    manifest={'version':1,'fileCount':len(files),'totalBytes':sum(p.stat().st_size for p in files),'parts':[]}
    for i,group in enumerate(groups,1):
        name=f'uploads-{i:03d}.zip'; path=output/name; entries=[]
        with zipfile.ZipFile(path,'x',compression=zipfile.ZIP_STORED,allowZip64=True) as z:
            for p in group:
                print('Reading original '+p.name,flush=True)
                digest=hashlib.sha256()
                for attempt in range(3):
                    try:
                        digest=hashlib.sha256(); blocks=[]
                        with p.open('rb') as f:
                            while block:=f.read(1024*1024):digest.update(block);blocks.append(block)
                        break
                    except OSError:
                        if attempt == 2: raise OSError('Cannot read original upload: '+p.name)
                rel=p.relative_to(source).as_posix();z.writestr(rel,b''.join(blocks));del blocks
                entries.append({'name':rel,'bytes':p.stat().st_size,'sha256':digest.hexdigest()})
            z.writestr('BACKUP-CONTENTS.json',json.dumps(entries,indent=2))
        with zipfile.ZipFile(path) as z:
            if z.testzip() is not None:raise ValueError('ZIP integrity failed')
        digest=hashlib.sha256()
        with path.open('rb') as f:
            while block:=f.read(1024*1024):digest.update(block)
        manifest['parts'].append({'name':name,'bytes':path.stat().st_size,'sha256':digest.hexdigest(),'files':entries})
        print(f'Packed and checked {name}: {len(entries)} uploads',flush=True)
    (output/'manifest.json').write_text(json.dumps(manifest,indent=2))
    return manifest
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);a=p.parse_args();pack(a.source,a.output)
