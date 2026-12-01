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

# Replace text fragments of the healthy eating plate with an inline SVG figure.
PLATE='''<figure class="eating-plate" style="margin:1rem 0;text-align:center">
<svg role="img" aria-labelledby="plate-t plate-d" viewBox="0 0 440 280" style="width:100%;max-width:560px;height:auto">
<title id="plate-t">The healthy eating plate</title>
<desc id="plate-d">A plate divided in three: half vegetables and salad, a quarter wholegrain carbohydrates, a quarter lean protein. Beside it: water, fruit, and healthy fats and dairy.</desc>
<circle cx="140" cy="140" r="128" fill="#f3f4f6" stroke="#9ca3af" stroke-width="3"/>
<path d="M140 30 A110 110 0 0 0 140 250 Z" fill="#15803d"/>
<path d="M140 140 L140 30 A110 110 0 0 1 250 140 Z" fill="#b45309"/>
<path d="M140 140 L250 140 A110 110 0 0 1 140 250 Z" fill="#b91c1c"/>
<g fill="#fff" font-family="sans-serif" font-weight="700" text-anchor="middle">
<text x="88" y="132" font-size="26">50%</text><text x="88" y="154" font-size="13">Vegetables</text><text x="88" y="170" font-size="13">and salad</text>
<text x="190" y="88" font-size="20">25%</text><text x="190" y="106" font-size="11">Wholegrain</text><text x="190" y="120" font-size="11">carbohydrates</text>
<text x="190" y="188" font-size="20">25%</text><text x="190" y="206" font-size="11">Lean protein</text>
</g>
<g font-family="sans-serif" font-size="13" font-weight="700" fill="#1f2937">
<path d="M300 28 L340 28 L334 92 L306 92 Z" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2"/><text x="352" y="66">Water</text>
<path d="M296 128 A24 24 0 0 0 344 128 Z" fill="#fca5a5" stroke="#b91c1c" stroke-width="2"/><circle cx="312" cy="122" r="8" fill="#f97316"/><circle cx="328" cy="121" r="8" fill="#dc2626"/><text x="352" y="138">Fruit</text>
<ellipse cx="320" cy="214" rx="26" ry="14" fill="#fef3c7" stroke="#a16207" stroke-width="2"/><text x="352" y="208">Healthy fats</text><text x="352" y="224">and dairy</text>
</g>
</svg>
</figure>'''
h=open(OUT).read()
a=h.index("<p>The healthy eating plate</p>"); b=h.index("<p>Practical main-meal proportions")
h=h[:a]+"<p><b>The healthy eating plate</b></p>\n"+PLATE+"\n"+h[b:]
open(OUT,"w").write(h)
