#!/usr/bin/env python3
"""Acquire a small, explicitly licensed subset of teaching images for staging.
No image is approved for clinical or subscription use by this script.
"""
import hashlib, json, pathlib, urllib.request, urllib.parse, re, time
from html.parser import HTMLParser
from PIL import Image
from io import BytesIO
ROOT=pathlib.Path.cwd()
BASE=ROOT/'exam-bank-staging/visual'
OUT=BASE/'recovered-assets'
OUT.mkdir(exist_ok=True)
index=json.loads((BASE/'rash-tropical-image-recovery-001.json').read_text())
# Only records with a clearly stated public-domain or CC licence. Restricted images stay links.
records=[]
for r in index['rash']:
    if r['id'] in {'RASH-01','RASH-03','RASH-04','RASH-06','RASH-07','RASH-09'}: records.append(r)
for r in index['tropical']:
    if r['topic']=='Malaria':records.append(r)
class Parser(HTMLParser):
    def __init__(self):super().__init__();self.imgs=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='img' and a.get('src'):self.imgs.append(a)
def fetch(url,limit):
    req=urllib.request.Request(url,headers={'User-Agent':'VitaClinicalAtlas/1.0 (educational image retrieval; attributed source copies)'})
    with urllib.request.urlopen(req,timeout=15) as f:
        b=f.read(limit+1)
        if len(b)>limit:raise ValueError('file exceeds staging size limit')
        return b
def resolve(r):
    if r.get('imageUrl'):return r['imageUrl']
    page=r['sourcePage']
    if 'wwwn.cdc.gov/phil/' not in page.lower():raise ValueError('no explicit direct URL')
    p=Parser();p.feed(fetch(page,2_000_000).decode('utf-8','replace'))
    # Select only PHIL photographs from the image hosting path, never a header/logo.
    candidates=[]
    for a in p.imgs:
        src=urllib.parse.urljoin(page,a['src'])
        u=urllib.parse.urlparse(src)
        if u.hostname in {'wwwn.cdc.gov','phil.cdc.gov','www.cdc.gov'} and re.search(r'/phil_images/|/phil/details|/phil/images/',u.path,re.I) and re.search(r'\.(?:jpe?g|png|gif)$',u.path,re.I):candidates.append(src)
    if len(set(candidates))!=1:raise ValueError('CDC image URL not unambiguously identified')
    return candidates[0]
result=[]
for r in records:
    entry={'id':r['id'],'topic':r['topic'],'sourcePage':r['sourcePage'],'credit':r.get('credit') or r.get('description'),'license':r['license'],'status':'not_retrieved'}
    try:
        url=resolve(r);entry['imageUrl']=url
        raw=fetch(url,22_000_000)
        im=Image.open(BytesIO(raw));im.verify()
        im=Image.open(BytesIO(raw)).convert('RGB')
        if min(im.size)<150:raise ValueError('image too small')
        # Re-encode to strip EXIF and compress; maintain content and aspect ratio.
        im.thumbnail((1600,1600))
        p=OUT/(r['id'].lower()+'.jpg')
        im.save(p,'JPEG',quality=92,optimize=True)
        entry.update({'status':'downloaded_staging_only','path':str(p.relative_to(ROOT)),'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'width':im.width,'height':im.height,'modification':'JPEG re-encoding, metadata removal and proportional size reduction; same source licence retained','review':'Clinical match, patient privacy and all licensing conditions require final review; not for live assessment'})
    except Exception as e:entry['error']=str(e)[:250]
    result.append(entry)
    time.sleep(1)
report={'requested':len(records),'downloaded':sum(r['status']=='downloaded_staging_only' for r in result),'items':result,'status':'staging_only','notes':'Only successfully decoded image files are counted. Source and attribution must accompany reuse; no deployment or automatic publication.'}
(BASE/'recovered-assets-report-001.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
