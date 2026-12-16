"""Named stable heading slots; no generated pictures and no clinical text changes."""
from pathlib import Path
import re,json,unicodedata
from bs4 import BeautifulSoup
catalog=[]
s=Path('src/lib/chatGuides.ts').read_text()
for m in re.finditer(r'\{ slug: "([^"]+)", title: "([^"]+)", group: "([^"]+)"[^}]*\}',s):
 slug,title,group=m.groups(); p=Path('public/chat-guides',slug+'.html')
 if not p.exists() or 'aesthetic' in slug: continue
 soup=BeautifulSoup(p.read_text(),'html.parser'); seen={}
 for h in soup.find_all(['h2','h3']):
  text=h.get_text(' ',strip=True)
  if len(text)<5 or text.lower() in ['contents','references','sources','australian references and further reading','safety, consent and follow-through']: continue
  key=re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFKD',text).encode('ascii','ignore').decode().lower()).strip('-')[:90]
  seen[key]=seen.get(key,0)+1; sid=slug+'--'+key+('-'+str(seen[key]) if seen[key]>1 else '')
  catalog.append({'id':sid,'guide':slug,'title':title,'chapter':group,'heading':text})
Path('public/data/guide-picture-slots.json').write_text(json.dumps(catalog,ensure_ascii=False,separators=(',',':')))
print('Named picture slots:',len(catalog))
