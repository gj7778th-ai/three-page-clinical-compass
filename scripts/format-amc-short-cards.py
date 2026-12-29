"""Append structured, authored procedures without deleting the original card notes."""
import html,json,pathlib,re
P=pathlib.Path('public/exam-modules/amc-physical-exam-cards.html')
D=json.loads(pathlib.Path('scripts/amc-short-card-steps.json').read_text())
START='<!-- amc-procedure:'
def clean(t):
 return re.sub(r'<!-- amc-procedure:[^>]+ -->.*?<!-- /amc-procedure -->','',t,flags=re.S)
def pieces(text):
 """One action per dot point: split at sentence ends and semicolons, never inside brackets; words unchanged."""
 out=[];depth=0;cur=''
 for i,ch in enumerate(text):
  cur+=ch
  if ch in '([':depth+=1
  elif ch in ')]':depth=max(0,depth-1)
  elif depth==0 and (ch==';' or (ch=='.' and (i+1==len(text) or (text[i+1]==' ' and i+2<len(text) and text[i+2].isupper())))):
   out.append(cur);cur=''
 if cur.strip():out.append(cur)
 return [x.strip().rstrip(';').strip() for x in out if x.strip().rstrip(';').strip()]
def points(text):
 return '<ul>'+''.join(f'<li>{html.escape(x[0].upper()+x[1:])}</li>' for x in pieces(text))+'</ul>'
def notes(inner):
 """An original note paragraph (already HTML) as dot points; a 'Red flags:' sentence becomes its own marked point."""
 items=[]
 for x in pieces(html.unescape(inner)) if '<' not in inner else [inner]:
  x=html.escape(x) if '<' not in inner else x
  m=re.match(r'(Red flags?|Urgent|Emergency)(:)\s*(.*)$',x,re.S)
  items.append(f'<li class="amc-red"><strong>{m.group(1)}{m.group(2)}</strong> {m.group(3)}</li>' if m else f'<li>{x[0].upper()+x[1:]}</li>')
 return '<ul class="amc-notes">'+''.join(items)+'</ul>'
def words(t):
 return re.findall(r'[a-z0-9]+',html.unescape(re.sub(r'<[^>]+>',' ',t)).lower())
def build(t):
 t=clean(t)
 found=[]
 def patch(m):
  key=m.group(1); inner=m.group(2)
  if key not in D:return m.group(0)
  found.append(key); d=D[key]
  block=f'{START}{key} --><div class="amc-procedure"><h3>Preparation and positioning</h3>{points(d["preparation"])}<h3>Numbered examination steps</h3><ol>'
  for i,s in enumerate(d['steps'],1):
   block+=f'<li><h4>Step {i} — {html.escape(s["title"])}</h4>{points(s["how"])}</li>'
  block+='</ol><h3>Key findings, red flags and clinical notes</h3></div><!-- /amc-procedure -->'
  # The original card note stays below the steps, word for word, laid out as dot points (owner 29 Dec 2026: no inline run-on lines).
  heading=re.match(r'<h2>.*?</h2>',inner,re.S)
  assert heading,key
  rest=re.sub(r'<p>(.*?)</p>',lambda p:notes(p.group(1)),inner[heading.end():],flags=re.S)
  return f'<section id="{key}">'+inner[:heading.end()]+block+rest+'</section>'
 t=re.sub(r'<section id="([^"]+)">(.*?)</section>',patch,t,flags=re.S)
 assert set(found)==set(D),(set(D)-set(found))
 style='''<!-- amc-card-style --><style>.amc-procedure{margin:1rem 0}.amc-procedure h3{color:var(--primary);margin:.8rem 0 .4rem}.amc-procedure ol{padding-left:1.6rem}.amc-procedure li{padding:.65rem .5rem;border-bottom:1px solid var(--border)}.amc-procedure h4{font-weight:700;color:var(--primary);margin:0 0 .3rem}.amc-procedure p{margin:.25rem 0}.amc-procedure ul,ul.amc-notes{list-style:disc;padding-left:1.4rem;margin:.3rem 0}.amc-procedure ul li{padding:.1rem 0;border:0}ul.amc-notes li{padding:.15rem 0}li.amc-red{color:#b91c1c}section[id]{scroll-margin-top:6rem}@media(max-width:600px){.amc-procedure li{padding:.5rem .2rem}}</style><!-- /amc-card-style -->'''
 t=re.sub(r'<!-- amc-card-style -->.*?<!-- /amc-card-style -->','',t,flags=re.S)
 return style+t
if __name__=='__main__':
 old=P.read_text(); new=build(old)
 strip=lambda t:clean(re.sub(r'<!-- amc-card-style -->.*?<!-- /amc-card-style -->','',t,flags=re.S))
 assert words(strip(new))==words(strip(old)),'original card words changed'
 assert build(new)==new,'not idempotent'
 P.write_text(new)
 print(f'{len(D)} cards formatted; original words unchanged; {sum(len(v["steps"]) for v in D.values())} steps; {new.count("<li>")+new.count("<li class")} list lines')
