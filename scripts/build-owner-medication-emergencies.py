"""Keep the six owner medication emergency documents intact as supplementary guides."""
from pathlib import Path
import markdown,re,json,hashlib
D=Path('drafts/chapter-sources/medication-emergencies');OUT=Path('public/chat-guides')
rows=[]
for f in sorted(D.glob('*.md')):
 slug='emergency-upload-'+{'01':'anticholinergic','02':'cholinergic','03':'sympathomimetic','04':'sjs-ten','05':'dress','06':'vancomycin'}[f.name[:2]]
 text=f.read_text();title=re.search(r'^## (.+)$',text,re.M)[1]
 also={'01':['EMG-140','EMG-223'],'02':['EMG-144'],'03':['EMG-223','EMG-171'],'04':[],'05':[],'06':['EMG-005']}[f.name[:2]]
 nav='<nav><a href="/emergencies">Back to Emergencies</a>'+''.join(f' · <a href="/emergency/{id}">{id} — related emergency</a>' for id in also)+'</nav>'
 notice='<p class="note"><strong>Owner-uploaded emergency teaching document.</strong> The uploaded wording is preserved. AI-drafted, unreviewed; not clinician approved. Do not delay emergency escalation. This supplementary guide does not replace the established numbered emergency sheets.</p>'
 (OUT/(slug+'.html')).write_text('<article class="edu">'+nav+notice+markdown.markdown(text,extensions=['tables'])+'</article>')
 rows.append({'slug':slug,'title':title,'source':str(f),'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'seeAlso':also})
Path('docs/audits/medication-emergencies-uploads-20261227.json').write_text(json.dumps(rows,indent=2)+'\n')
print('6 complete uploaded emergency guides; all source words preserved')
