"""Deterministic tidy of clinical-picture-atlas.html: joins broken heading lines, tabulates the volume inventory, groups pictures. Words unchanged."""
import re,sys
p='public/chat-guides/clinical-picture-atlas.html'
s=open(p).read()
if 'atlas-tidy-v1' in s: sys.exit('already tidy')
lines=s.split('\n'); out=[]; i=0
H=re.compile(r'^<h([12])>(.*)</h\1>$')
real=re.compile(r'^(\d+\.\s|Grand Illustrated Atlas|Volume\s)')
def text(l):
  m=H.match(l); return m.group(2) if m else None
while i<len(lines):
  l=lines[i]; t=text(l)
  if t=='Volume Specialty and subject Proposed visual entries':
    rows=[]; i+=1
    while i<len(lines):
      t=text(lines[i])
      if t is None:
        out.append(lines[i]); i+=1; continue  # keep inserted blocks (derm posters) in place after table rows
      m=re.match(r'^(\d+|Total planned visual entries) (.*?) ?([\d,]+)$',t)
      if not m: break
      rows.append(m.groups()); i+=1
    tb='<div class="table-wrap"><table><thead><tr><th>Volume</th><th>Specialty and subject</th><th>Proposed visual entries</th></tr></thead><tbody>'
    for a,b,c in rows:
      tb+= f'<tr><td colspan="2"><strong>{a}</strong></td><td><strong>{c}</strong></td></tr>' if not a.isdigit() else f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>'
    out.append(tb+'</tbody></table></div>'); continue
  if l.startswith('<figure>'):
    figs=[]
    while i<len(lines) and lines[i].startswith('<figure>'): figs.append(lines[i]); i+=1
    out.append('<div class="atlas-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1rem;margin:1rem 0">'+''.join(figs)+'</div>'); continue
  if t is not None and l.startswith('<h1>') and not real.match(t):
    buf=[]
    while i<len(lines):
      t2=text(lines[i])
      if t2 is None or not lines[i].startswith('<h1>') or real.match(t2): break
      buf.append(t2); i+=1
    out.append('<p class="atlas-caption">'+' '.join(buf)+'</p>'); continue
  if t is not None and l.startswith('<h1>') and re.match(r'^\d+\.\s',t) and not t.startswith(('1. Master','2. Volume')) and not re.match(r'^\d+\. Volume',t):
    out.append(f'<h3>{t}</h3>'); i+=1; continue
  if t is not None and re.match(r'^\d+\.\s',t) and l.startswith('<h1>'):
    out.append(f'<h2>{t}</h2>'); i+=1; continue
  out.append(l); i+=1
r='\n'.join(out).replace('<!--picture-browser-->','<!--picture-browser--><!--atlas-tidy-v1-->',1)
w=lambda x:len(re.sub(r'<[^>]+>',' ',x).split())
print(w(s),w(r)); assert abs(w(s)-w(r))<5 or w(r)>=w(s)-0
open(p,'w').write(r)
