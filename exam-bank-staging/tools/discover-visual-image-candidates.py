#!/usr/bin/env python3
"""Locate actual clinical image files for visual MCQs. Never publish or auto-approve.
Use Commons API metadata, already indexed sources and existing Atlas asset pointers.
A topic match is a candidate, NOT a verified diagnosis or verified commercial licence.
Only save links and attribution, no patient photo copies or runtime hotlinking.
"""
import concurrent.futures, collections, hashlib, html, json, pathlib, re, threading, time, urllib.parse, urllib.request, urllib.error
ROOT=pathlib.Path.cwd(); BASE=ROOT/'exam-bank-staging/visual'
def read(p):return json.loads(p.read_text(encoding='utf-8'))
def write(p,obj):p.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def plain(s):return html.unescape(re.sub(r'<[^>]+>',' ',str(s or ''))).strip()
def norm(s):return re.sub(r'[^a-z0-9]+',' ',str(s).lower()).strip()
rows=[]
for p in sorted(BASE.glob('targets-*.json')):rows.extend(read(p))
assert len(rows)==200 and len({x['imageId'] for x in rows})==200
prior={x['id']:x for x in read(ROOT/'exam-bank-staging/visual-source-index-2026-12-16.json')['sources']}
# Existing actual asset pointers are evidence of a stored asset, not of its clinical correctness.
existing=[]
for p in (ROOT/'src/assets').rglob('*.asset.json'):
    try:o=read(p)
    except Exception:continue
    if isinstance(o,dict) and o.get('url'):
        existing.append({'path':str(p.relative_to(ROOT)),'url':o['url'],'filename':o.get('original_filename') or p.name.replace('.asset.json','')})
known=[]
p=ROOT/'drafts/radiology-album/sourced-images.json'
if p.exists():known=read(p)
# Direct image URLs located by image search during drafting. Rights not yet cleared.
direct={
'VIS-054':{'source':'https://www.fleury.com.br/medico/artigos-cientificos/fibrilacao-atrial','image':'https://cdn.cosmicjs.com/6eb4beb0-4b50-11ee-9385-65a0f86c805c-Figura1bx.jpg','description':'Atrial fibrillation ECG','licence':'unknown; link only'},
'VIS-122':{'source':'https://www.sjs-bremen.de/unsere-kompetenzen/augenheilkunde/behandlungsspektrum/gefaessverschluesse-im-auge.html','image':'https://www.sjs-bremen.de/fileadmin/_processed_/9/5/csm_Zentralveneverschluss_rechts_web_9adb6f9234.jpg','description':'Central retinal vein occlusion fundus','licence':'unknown; link only'},
'VIS-123':{'source':'https://step2.medbullets.com/ophthalmology/120505/retinal-vein-occlusion','image':'https://upload.medbullets.com/topic/120505/images/branch_retinal_vein_occlusion.jpg','description':'Branch retinal vein occlusion fundus','licence':'unknown; link only'}
}
# Exact candidate names previously located from the source collections.
exact={'VIS-084':'File:Spike-waves.png','VIS-111':'File:Tympanometry Type a.jpg','VIS-142':'File:Visual field bitemporal hemianopia.png'}
# Search uses a single conservative request per target. Limit rate and stop on service denial.
lock=threading.Lock(); next_request=0.0; stopped=False; errors=collections.Counter()
def request(params):
    global next_request,stopped
    with lock:
        if stopped:return None,'source access stopped'
        now=time.monotonic();delay=max(0,next_request-now);next_request=max(now,next_request)+0.30
    if delay:time.sleep(delay)
    url='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(params)
    req=urllib.request.Request(url,headers={'User-Agent':'VitaClinicalAtlas/1.0 (clinical education image discovery; Wikimedia public API)','Accept':'application/json'})
    try:
        with urllib.request.urlopen(req,timeout=10) as r:return json.load(r),None
    except Exception as e:
        err=str(e)
        with lock:
            errors[err[:120]]+=1
            if isinstance(e,urllib.error.HTTPError) and e.code in (403,429):stopped=True
            if sum(errors.values())>=12:stopped=True
        return None,err[:160]
def commons(q):
    common={'action':'query','format':'json','prop':'imageinfo','iiprop':'url|mime|size|extmetadata','iiurlwidth':'1000','iiextmetadatafilter':'LicenseShortName|LicenseUrl|Artist|ImageDescription|Credit|Restrictions'}
    if q['imageId'] in exact:common['titles']=exact[q['imageId']]
    else:common.update({'generator':'search','gsrsearch':q['searchQuery'],'gsrnamespace':6,'gsrlimit':4})
    j,err=request(common)
    if not j:return [],err
    result=[]
    for page in sorted(j.get('query',{}).get('pages',{}).values(),key=lambda p:p.get('index',99)):
        ii=page.get('imageinfo',[])
        if not ii:continue
        d=ii[0];md=d.get('extmetadata',{})
        if not d.get('url') or d.get('mime') not in ('image/jpeg','image/png','image/svg+xml','image/tiff','image/webp','image/gif'):continue
        if d.get('width',0)<250 or d.get('height',0)<150:continue
        licence=plain(md.get('LicenseShortName',{}).get('value',''))
        allowed=bool(re.match(r'^(?:CC0|CC BY(?:-SA)? [1-4]\.0|Public domain|PD(?:-|$))',licence,re.I))
        desc=plain(md.get('ImageDescription',{}).get('value',''))[:500]
        name=page.get('title','')
        result.append({'fileTitle':name,'pageId':page.get('pageid'),'sourcePage':d.get('descriptionurl'),'imageUrl':d['url'],'thumbnailUrl':d.get('thumburl'),'width':d.get('width'),'height':d.get('height'),'mime':d.get('mime'),'license':licence,'licenseUrl':plain(md.get('LicenseUrl',{}).get('value','')),'creator':plain(md.get('Artist',{}).get('value',''))[:350],'credit':plain(md.get('Credit',{}).get('value',''))[:350],'description':desc,'restrictions':plain(md.get('Restrictions',{}).get('value',''))[:350],'commercialLicenceCandidate':allowed,'clinicalMatch':'not visually reviewed'})
    return result,err
def source_target(q):
    candidates,err=commons(q)
    orig=prior.get(q.get('priorSourceId'))
    topic=norm(q['topic'])
    atlas=[]
    # Avoid auto-association with generic filenames. Only exact topic phrases of >=2 words.
    if len(topic.split())>=2:
        for x in existing:
            if topic in norm(x['filename']) and not re.search(r'poster|atlas|overview|guide|diagram|infographic|plate|montage',x['filename'],re.I):
                atlas.append(x)
                if len(atlas)>=3:break
    for x in known:
        if norm(x.get('topic'))==topic:atlas.append({'path':x.get('pointer'),'url':x.get('url'),'sourcePage':x.get('source'),'license':x.get('license'),'creator':x.get('author'),'description':x.get('teaching_note')})
    return {'imageId':q['imageId'],'topic':q['topic'],'modality':q['modality'],'searchQuery':q['searchQuery'],'commonsCandidates':candidates,'commonsError':err,'atlasCandidates':atlas,'priorSource':orig,'externalDirectCandidate':direct.get(q['imageId']),'sourceCollection':q.get('sourceCollection'),'status':'candidate_review_required' if candidates or atlas or direct.get(q['imageId']) else 'source_link_only_or_missing'}
# Use actual images returned by the public source; do not invent URLs or diagnosis labels.
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:results=list(pool.map(source_target,rows))
# Select unique image file candidates for a reviewer, prioritising explicit commercial-friendly licences.
# A candidate must have a title/description match or an explicit prior lookup. This is still not clinical validation.
used=set();selected=0;licenced=0;atlas_count=0;direct_count=0
for q in results:
    choices=sorted(q['commonsCandidates'],key=lambda c:(not c['commercialLicenceCandidate']))
    candidate=None
    for c in choices:
        u=c['imageUrl']
        if u in used:continue
        candidate={'kind':'commons_image_candidate',**c};break
    if not candidate:
        for c in q['atlasCandidates']:
            u=c.get('url')
            if not u or u in used:continue
            candidate={'kind':'existing_atlas_asset_candidate',**c};break
    if not candidate and q['externalDirectCandidate']:
        c=q['externalDirectCandidate'];u=c['image']
        if u not in used:candidate={'kind':'external_image_link_candidate',**c}
    if candidate:
        used.add(candidate.get('imageUrl') or candidate.get('url') or candidate.get('image'));selected+=1
        licenced+=candidate.get('commercialLicenceCandidate',False)
        atlas_count+=candidate['kind']=='existing_atlas_asset_candidate'
        direct_count+=candidate['kind']=='external_image_link_candidate'
        q['selectedCandidate']=candidate
    else:q['selectedCandidate']=None
report={'status':'candidate_discovery_only_not_reviewed','requested':200,'questions':200,'uniqueActualImageFileCandidates':selected,'commonsCommercialLicenceCandidates':licenced,'existingAtlasAssetCandidates':atlas_count,'externalDirectCandidates':direct_count,'missingExactImageCandidate':200-selected,'sourcePageOrCollectionLinks':sum(bool(x['priorSource'] or x['sourceCollection']) for x in results),'commonsErrors':dict(errors),'rightsAndClinicalChecksPending':True,'downloadedImages':0,'notes':['File metadata obtained from public Commons API when available. Exact image file candidates are distinct by URL; not verified by clinical visual inspection. Source links and existing Atlas pointers are not downloads.','No source images copied or deployed. Commercial use, attribution, patient anonymity and clinical matching must be reviewed before use. DermNet requires commercial permission.','Do not show diagnostic filenames, source pages, captions or teaching labels in exam mode. Keep them in answer review.','Where no file candidate is found, retain the draft question but do not activate visual testing.'], 'items':results}
write(BASE/'image-candidate-report.json',report)
print(json.dumps({k:v for k,v in report.items() if k not in ('items','notes')},indent=2))
