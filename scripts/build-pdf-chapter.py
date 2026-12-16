#!/usr/bin/env python3
"""Deterministic: owner chat-export PDF -> public/chat-guides/<slug>.html with its pictures in reading order.
Usage: build-pdf-chapter.py SRC.pdf SLUG "Start heading"  (pictures cropped at 150 dpi into /tmp/pdfchap/<slug>/,
uploaded by the caller with lovable-assets; pointer map read from src/assets/chapters/<slug>/map.json if present).
Text is copied verbatim; chat headers/footers and the request prompt are dropped. No AI."""
import sys, re, html, json, os, subprocess, pdfplumber
from chapter_layout import repair_layout
src, slug, start = sys.argv[1], sys.argv[2], sys.argv[3]
crop_dir=f"/tmp/pdfchap/{slug}"; os.makedirs(crop_dir, exist_ok=True)
mapf=f"src/assets/chapters/{slug}/map.json"; urlmap=json.load(open(mapf)) if os.path.exists(mapf) else {}
skip=re.compile(r"^(\d\d/\d\d/\d{4}, \d\d:\d\d|https://chatgpt\.com|You said:|ChatGPT said:)")
e=html.escape; out=[]; para=[]; table=[]; started=False; lst=False
def fp():
  global para
  if para: out.append(f"<p>{e(' '.join(para))}</p>"); para=[]
def ft():
  global table
  if table:
    table=[[c[1] for c in r] for r in table]
    w=max(len(r) for r in table); rows=[r+['']*(w-len(r)) for r in table]
    out.append("<table><thead><tr>"+"".join(f"<th>{e(c)}</th>" for c in rows[0])+"</tr></thead><tbody>"+"".join("<tr>"+"".join(f"<td>{e(c)}</td>" for c in r)+"</tr>" for r in rows[1:])+"</tbody></table>")
    table=[]
def cells(line):
  ws=line['chars']; cs=[]; cur=ws[0]['text']; last=ws[0]['x1']; x=ws[0]['x0']
  for c in ws[1:]:
    if c['x0']-last>14: cs.append((x,cur.strip())); cur=c['text']; x=c['x0']
    else: cur+=(' ' if c['x0']-last>1.5 and not cur.endswith(' ') and c['text']!=' ' else '')+c['text']
    last=c['x1']
  cs.append((x,cur.strip())); return [c for c in cs if c[1]]
pdf=pdfplumber.open(src); nimg=0; total_images=0; missing_images=[]
for pn,page in enumerate(pdf.pages,1):
  nsmall=0
  items=[]
  for l in page.extract_text_lines():
    t=l['text'].strip()
    if not t or skip.match(t) or re.match(r"^\d+/\d+$",t.split()[-1]) and 'chatgpt' in t: continue
    items.append((l['top'],'t',l))
  for im in page.images:
    w,h=im['x1']-im['x0'],im['bottom']-im['top']
    items.append((im['top'],'i',im))
  items.sort(key=lambda x:x[0])
  for top,k,o in items:
    if k=='t':
      t=o['text'].strip(); ch=o['chars'][0]; sz=round(ch['size']); bold='Semibold' in ch['fontname'] or 'Bold' in ch['fontname']
      if not started:
        if t.startswith(start): started=True
        else: continue
      if t.startswith('https://chatgpt.com') or re.search(r"chatgpt\.com/c/",t): continue
      if sz<=7:
        fp(); cs=cells(o)
        if table and (len(cs)<len(table[0]) or cs[0][1][:1].islower()) and len(table)>1:
          for x,t in cs:
            j=min(range(len(table[-1])),key=lambda k:abs(table[-1][k][0]-x)) if all(isinstance(c,tuple) for c in table[-1]) else 0
            table[-1][j]=(table[-1][j][0],(table[-1][j][1]+' '+t).strip())
          continue
        if table and len(table)==1 and len(cs)<len(table[0]): pass
        table.append(cs); continue
      ft()
      if sz>=12: fp(); out.append(f"<h1>{e(t)}</h1>")
      elif sz>=10: fp(); out.append(f"<h2>{e(t)}</h2>")
      elif sz>=9 or (bold and len(t)<90): fp(); out.append(f"<h3>{e(t)}</h3>")
      elif re.match(r"^[•◦▪]",t): fp(); out.append(f"<p>• {e(t.lstrip('•◦▪ '))}</p>")
      else: para.append(t)
    else:
      if not started: continue
      fp(); ft(); total_images+=1
      if o['x1']-o['x0']<60 or o['bottom']-o['top']<60:
        nsmall+=1; name=f"p{pn:03d}-small-{nsmall:03d}.jpg"
      else:
        nimg+=1; name=f"p{pn:03d}-{nimg:03d}.jpg"
      bb=(max(0,o['x0']),max(0,o['top']),min(page.width,o['x1']),min(page.height,o['bottom']))
      path=f"{crop_dir}/{name}"
      if not os.path.exists(path) and name not in urlmap: page.crop(bb).to_image(resolution=150).original.convert('RGB').save(path,quality=85)
      u=urlmap.get(name)
      if u: out.append(f'<figure><img src="{u}" alt="" loading="lazy" style="max-width:100%;height:auto"/></figure>')
      else: missing_images.append(name)
fp(); ft()
if missing_images: raise ValueError(f'Upload these pictures before rebuilding; refusing to drop them: {missing_images}')
os.makedirs("public/chat-guides",exist_ok=True)
open(f"public/chat-guides/{slug}.html","w").write(repair_layout("\n".join(out)+"\n", slug))
print(slug,len(out),"blocks",total_images,"pictures",len(urlmap),"mapped")
