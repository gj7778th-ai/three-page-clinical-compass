"""Append structured, authored procedures without deleting the original card notes."""
import html,json,pathlib,re
P=pathlib.Path('public/exam-modules/amc-physical-exam-cards.html')
D=json.loads(pathlib.Path('scripts/amc-short-card-steps.json').read_text())
START='<!-- amc-procedure:'
def clean(t):
 return re.sub(r'<!-- amc-procedure:[^>]+ -->.*?<!-- /amc-procedure -->','',t,flags=re.S)
def build(t):
 t=clean(t)
 found=[]
 def patch(m):
  key=m.group(1); inner=m.group(2)
  if key not in D:return m.group(0)
  found.append(key); d=D[key]
  block=f'{START}{key} --><div class="amc-procedure"><h3>Preparation and positioning</h3><p>{html.escape(d["preparation"])}</p><h3>Numbered examination steps</h3><ol>'
  for i,s in enumerate(d['steps'],1):
   block+=f'<li><h4>Step {i} — {html.escape(s["title"])}</h4><p><strong>How:</strong> {html.escape(s["how"])}</p></li>'
  block+='</ol><h3>Key findings, red flags and clinical notes</h3></div><!-- /amc-procedure -->'
  # Keep the original clinical paragraph byte-for-byte below the new steps.
  heading=re.match(r'<h2>.*?</h2>',inner,re.S)
  assert heading,key
  return f'<section id="{key}">'+inner[:heading.end()]+block+inner[heading.end():]+'</section>'
 t=re.sub(r'<section id="([^"]+)">(.*?)</section>',patch,t,flags=re.S)
 assert set(found)==set(D),(set(D)-set(found))
 style='''<!-- amc-card-style --><style>.amc-procedure{margin:1rem 0}.amc-procedure h3{color:var(--primary);margin:.8rem 0 .4rem}.amc-procedure ol{padding-left:1.6rem}.amc-procedure li{padding:.65rem .5rem;border-bottom:1px solid var(--border)}.amc-procedure h4{font-weight:700;color:var(--primary);margin:0 0 .3rem}.amc-procedure p{margin:.25rem 0}section[id]{scroll-margin-top:6rem}@media(max-width:600px){.amc-procedure li{padding:.5rem .2rem}}</style><!-- /amc-card-style -->'''
 t=re.sub(r'<!-- amc-card-style -->.*?<!-- /amc-card-style -->','',t,flags=re.S)
 return style+t
if __name__=='__main__':
 old=P.read_text(); new=build(old)
 assert clean(re.sub(r'<!-- amc-card-style -->.*?<!-- /amc-card-style -->','',new,flags=re.S))==clean(re.sub(r'<!-- amc-card-style -->.*?<!-- /amc-card-style -->','',old,flags=re.S))
 P.write_text(new)
 print(f'{len(D)} cards formatted; original content unchanged; {sum(len(v["steps"]) for v in D.values())} steps')
