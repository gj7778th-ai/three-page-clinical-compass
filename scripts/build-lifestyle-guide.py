"""Deterministic: Therapeutic_Health_Chapter.pdf -> public/chat-guides/lifestyle-diet-exercise.html.
Reads pdftotext -layout output; multi-column lines become table rows, chat headers/footers are dropped."""
import re, html, subprocess
SRC="drafts/chat-extracts/raw/Therapeutic_Health_Chapter.pdf"; OUT="public/chat-guides/lifestyle-diet-exercise.html"
txt=subprocess.run(["pdftotext","-layout",SRC,"-"],capture_output=True,text=True).stdout
skip=re.compile(r"^(\d\d/\d\d/\d{4}, \d\d:\d\d|https://chatgpt\.com|You said:|ChatGPT said:)")
lines=[l.rstrip() for l in txt.replace("\f","\n").split("\n")]
i=next(k for k,l in enumerate(lines) if l.strip().startswith("GP Atlas – Therapeutic Diets"))
blocks=[]; table=None; para=[]
def segs(l): return [(m.start(),m.group().strip()) for m in re.finditer(r"\S(?:.*?\S)?(?=\s{3,}|$)",l)]
def flushp():
  global para
  if para: blocks.append(("p"," ".join(para))); para=[]
def flusht():
  global table
  if table: blocks.append(("t",table)); table=None
for l in lines[i:]:
  s=l.strip()
  if not s: flushp(); continue
  if skip.match(s): continue
  sg=segs(l)
  if len(sg)>=2:
    flushp()
    starts=[a for a,_ in sg]
    if table and len(sg)==len(table["cols"]) or table is None or len(sg)!=len(table["cols"]) and sg[0][0]<=table["cols"][0]+2:
      if table is None or len(sg)!=len(table["cols"]): flusht(); table={"cols":starts,"rows":[]}
      table["rows"].append([t for _,t in sg]); continue
    # continuation with fewer cells
  if table and len(sg)>=1 and (sg[0][0]>table["cols"][0]+2 or len(sg)>=2):
    for a,t in sg:
      c=min(range(len(table["cols"])),key=lambda j:abs(table["cols"][j]-a))
      table["rows"][-1][c]=(table["rows"][-1][c]+" "+t).strip()
    continue
  if table and sg[0][0]<=table["cols"][0]+2 and len(table["cols"])>=2 and table["rows"] and not re.match(r"^(Part \d+\.|\d+\.\d+ )",s) and len(s)<40 and blocks and False: pass
  if table and len(sg)==1 and sg[0][0]<=table["cols"][0]+2 and len(s)<35 and s[:1].islower():
    table["rows"][-1][0]+=" "+s; continue
  if not table and not para and blocks and blocks[-1][0]=="t" and len(sg)==1 and len(s)<35 and s[:1].islower():
    blocks[-1][1]["rows"][-1][0]+=" "+s; continue
  flusht()
  if re.match(r"^Part \d+ ?[–.-]",s): flushp(); blocks.append(("h2",s)); continue
  if (re.match(r"^\d+\. [A-Z]",s) and len(s)<80 and not s.endswith(".")): flushp(); blocks.append(("h3",s)); continue
  if re.match(r"^[•◦▪]|^\d+\. ",s): flushp(); blocks.append(("li",s.lstrip("•◦▪ "))); continue
  para.append(s)
flushp(); flusht()
m=[]
for b in blocks:
  if b[0]=="t" and len(b[1]["rows"])<2: m.append(("p"," ".join(b[1]["rows"][0]))); continue
  if b[0]=="t" and m and m[-1][0]=="t" and len(m[-1][1]["cols"])==len(b[1]["cols"]): m[-1][1]["rows"]+=b[1]["rows"]
  else: m.append(b)
blocks=m
e=html.escape; out=[]; inlist=False
for k,v in blocks:
  if k!="li" and inlist: out.append("</ul>"); inlist=False
  if k=="li":
    if not inlist: out.append("<ul>"); inlist=True
    out.append(f"<li>{e(v)}</li>")
  elif k=="t":
    r=v["rows"]; out.append("<table><thead><tr>"+"".join(f"<th>{e(c)}</th>" for c in r[0])+"</tr></thead><tbody>"+"".join("<tr>"+"".join(f"<td>{e(c)}</td>" for c in x)+"</tr>" for x in r[1:])+"</tbody></table>")
  else: out.append(f"<{k}>{e(v)}</{k}>")
if inlist: out.append("</ul>")
open(OUT,"w").write("\n".join(out)+"\n"); print(len(out),"blocks", sum(1 for k,_ in blocks if k=="t"),"tables", sum(1 for k,_ in blocks if k=="h2"),"parts")
