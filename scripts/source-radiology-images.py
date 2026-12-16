"""Dev-time Commons discovery only: candidates never become atlas pictures automatically.
Run searches for unfilled clinical targets, cache licence/description metadata, then
review the chosen file and image before adding it to sourced-images.json.
No runtime search, AI or hotlinked media is introduced.
"""
import concurrent.futures
import json
from pathlib import Path
import re
import time
import requests
from bs4 import BeautifulSoup

DIRECTORY = Path('drafts/radiology-album')
CACHE = DIRECTORY / 'discovery.json'
MODALITY = {'X-ray': 'radiograph', 'CT': 'CT', 'MRI': 'MRI', 'Ultrasound': 'ultrasound', 'Doppler': 'Doppler', 'Echo': 'echocardiography'}
def plain(value):
    return BeautifulSoup(value or '', 'html.parser').get_text(' ', strip=True)

def discover(target):
    params = {'action':'query','format':'json','generator':'search','gsrsearch':f'filetype:bitmap {target["topic"]} {MODALITY.get(target["modality"], target["modality"])}',
              'gsrnamespace':6,'gsrlimit':5,'prop':'imageinfo','iiprop':'url|extmetadata','iiurlwidth':900}
    try:
        response = requests.get('https://commons.wikimedia.org/w/api.php', params=params, headers={'User-Agent':'VitaClinicalEducationAtlas/1.0 educational image discovery'}, timeout=25)
        response.raise_for_status()
        pages = response.json().get('query',{}).get('pages',{}).values()
        out=[]
        for page in sorted(pages, key=lambda p:p.get('index',99)):
            infos=page.get('imageinfo',[])
            if not infos: continue
            info=infos[0]; metadata=info.get('extmetadata',{})
            field=lambda key:plain(metadata.get(key,{}).get('value',''))
            licence=field('LicenseShortName')
            if not re.match(r'^(CC0|CC BY(?:-SA)? [1-4]\.0|Public domain|PD)',licence): continue
            out.append({'file':page['title'].removeprefix('File:'),'description':field('ImageDescription'), 'author':field('Artist'),
                        'license':licence,'license_url':field('LicenseUrl'),'source':info['descriptionurl'],
                        'download':info.get('thumburl',info['url']),'original':info['url']})
        return target['id'], {'target':target,'candidates':out}
    except Exception as error:
        return target['id'], {'target':target,'candidates':[], 'error':str(error)}

if __name__=='__main__':
    cached=json.loads(CACHE.read_text()) if CACHE.exists() else {}
    targets=json.loads((DIRECTORY/'clinical_targets.json').read_text())
    targets=[t for t in targets if t['id'] not in cached or cached[t['id']].get('error')]
    for index,target in enumerate(targets,1):
        key,value=discover(target)
        cached[key]=value
        temporary=CACHE.with_suffix('.tmp')
        temporary.write_text(json.dumps(cached,ensure_ascii=False,indent=1)); temporary.replace(CACHE)
        if value.get('error') and any(code in value['error'] for code in ['429', '403']):
            print('Source refused further requests; saved progress and stopped.',flush=True)
            break
        if index%25==0: print('Searched',index,'of',len(targets),flush=True)
        time.sleep(3)
    print('Total targets searched:',len(cached),'with licensed candidates:',sum(bool(v['candidates']) for v in cached.values()))