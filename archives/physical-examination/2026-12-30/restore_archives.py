#!/usr/bin/env python3
"""Reconstruct and verify the original GP Atlas ZIPs from locally downloaded GitHub parts."""
import hashlib, json, os, shutil, zipfile
from pathlib import Path
ROOT = Path(__file__).resolve().parent
data = json.loads((ROOT / 'manifest.json').read_text(encoding='utf-8'))
output = ROOT / 'restored-zips'
output.mkdir(exist_ok=True)
def digest(p):
    h=hashlib.sha256()
    with p.open('rb') as f:
        for chunk in iter(lambda:f.read(1024*1024),b''): h.update(chunk)
    return h.hexdigest()
for a in data['archives']:
    dst=output/a['name']; tmp=dst.with_suffix('.zip.tmp')
    try:
        with tmp.open('wb') as f:
            for p in a['parts']:
                path=ROOT/p['path']
                if path.stat().st_size != p['size'] or digest(path)!=p['sha256']:
                    raise ValueError(f"Part verification failed: {path.name}")
                with path.open('rb') as src: shutil.copyfileobj(src,f)
        if tmp.stat().st_size!=a['bytes'] or digest(tmp)!=a['sha256']:
            raise ValueError(f"Original archive verification failed: {a['name']}")
        with zipfile.ZipFile(tmp) as z:
            if z.testzip() is not None: raise ValueError(f"ZIP CRC verification failed: {a['name']}")
        os.replace(tmp,dst)
        print(f"Verified {dst.name}")
    finally:
        if tmp.exists(): tmp.unlink()
print(f"Restored {len(data['archives'])} verified ZIPs to {output}")
