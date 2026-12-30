#!/usr/bin/env python3
"""Build polished, print-friendly Part 2 HTML and ZIP exports."""
import html, json, re, zipfile
from pathlib import Path

ROOT = Path(".")
OUT = ROOT / "dist" / "part2"
OUT.mkdir(parents=True, exist_ok=True)

CSS = """
:root{--ink:#26343d;--muted:#65737b;--navy:#203f57;--teal:#356f70;--rule:#d9e0e3;--soft:#f5f7f7;--alert:#fbf5ed;--alert-rule:#b47a42}
*{box-sizing:border-box}
html{background:#eef1f2}
body{font-family:"Source Sans 3","Segoe UI",Arial,sans-serif;font-size:10.5pt;line-height:1.48;color:var(--ink);max-width:850px;margin:24px auto;padding:38px 48px;background:#fff}
.masthead{display:flex;justify-content:space-between;align-items:baseline;gap:16px;border-bottom:1px solid var(--rule);padding:0 0 9px;margin-bottom:23px;color:var(--muted);font-size:8pt;letter-spacing:.04em}
.brand{font-weight:700;color:var(--navy);letter-spacing:.09em}
h1{font-size:23pt;line-height:1.13;letter-spacing:-.02em;color:var(--navy);font-weight:700;margin:0 0 10px}
h2{font-size:13pt;line-height:1.22;color:var(--teal);font-weight:650;margin:22px 0 8px;padding:0 0 5px;border-bottom:1px solid var(--rule)}
h3{font-size:10.5pt;line-height:1.25;color:var(--navy);font-weight:700;margin:13px 0 4px}
p{margin:0 0 7px}
.meta{font-size:8.5pt;line-height:1.4;color:var(--muted);margin:0 0 13px}
.chips{display:flex;flex-wrap:wrap;gap:5px;margin:9px 0 17px}
.chip{font-size:7.7pt;color:#465b65;background:var(--soft);border:1px solid var(--rule);border-radius:2px;padding:3px 7px}
section{margin:0 0 14px;break-inside:avoid}
ul,ol{padding-left:19px;margin:5px 0 9px}
li{padding-left:2px;margin:0 0 4px}
.card{background:var(--soft);border-left:2px solid #b9c9ca;padding:8px 11px;margin:6px 0 8px;break-inside:avoid}
.card p{margin:0 0 4px}
.card p:last-child{margin-bottom:0}
.card strong,.card b{color:var(--navy)}
dl{display:grid;grid-template-columns:minmax(112px,.30fr) 1fr;gap:5px 12px;margin:6px 0 10px}
dt{font-weight:700;color:var(--navy)}
dd{margin:0}
.callout{background:var(--alert);border-left:3px solid var(--alert-rule);padding:9px 12px;margin:17px 0;color:#514638}
.safety{font-size:8.2pt;color:var(--muted);border-top:1px solid var(--rule);padding-top:9px;margin-top:20px}
.page{break-after:page;page-break-after:always;min-height:245mm}
.page:last-child{break-after:auto;page-break-after:auto}
.page-kicker{font-size:7.7pt;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:700;margin:0 0 6px}
.summary-section{margin:0 0 10px;break-inside:avoid}
.summary-section h3{margin:0 0 3px}
.summary-section ul{margin-top:3px}
table{width:100%;border-collapse:collapse;margin:7px 0 11px;font-size:9.2pt}
th{text-align:left;background:var(--soft);color:var(--navy);font-weight:700}
th,td{border:1px solid var(--rule);padding:6px 8px;vertical-align:top}
@page{size:A4;margin:16mm}
@media print{html{background:#fff}body{max-width:none;margin:0;padding:0;font-size:10pt}.page{min-height:265mm}a{color:inherit;text-decoration:none}}
@media(max-width:700px){body{margin:0;padding:22px 18px}h1{font-size:20pt}dl{grid-template-columns:1fr;gap:1px}dd{margin:0 0 6px}}
"""

def esc(x):
    if isinstance(x, (dict, list)):
        x = json.dumps(x, ensure_ascii=False, indent=2)
    return html.escape(str(x if x is not None else ""))

def page(title, body, subtitle="GP Atlas · PART 2"):
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>{esc(title)}</title><style>{CSS}</style></head><body>
<header class="masthead"><span class="brand">GP ATLAS</span><span>{esc(subtitle)}</span></header>
{body}
<footer class="safety">Educational clinical reference · Check current local guidance, scope of practice and emergency protocols. This material does not replace clinical judgement.</footer>
</body></html>"""

def label(key):
    """Turn camelCase and snake_case schema keys into readable headings."""
    return re.sub(r"(?<=[a-z0-9])(?=[A-Z])", " ", str(key)).replace("_", " ").strip().capitalize()

def render_value(v):
    if isinstance(v, list):
        if not v: return ""
        if all(isinstance(x, dict) for x in v):
            chunks=[]
            for item in v:
                fields=[]
                for k,val in item.items():
                    fields.append(f"<p><strong>{esc(label(k))}:</strong> {esc(val)}</p>")
                chunks.append('<div class="card">'+"".join(fields)+"</div>")
            return "".join(chunks)
        return "<ul>" + "".join("<li>"+esc(x)+"</li>" for x in v) + "</ul>"
    if isinstance(v, dict):
        return "<dl>" + "".join("<dt>"+esc(label(k))+"</dt><dd>"+esc(val)+"</dd>" for k,val in v.items()) + "</dl>"
    return "<p>"+esc(v)+"</p>"

def metadata(s):
    bits=[s.get("id"),s.get("category"),s.get("region"),s.get("review","AI-drafted, unreviewed")]
    return '<div class="chips">'+"".join('<span class="chip">'+esc(x)+'</span>' for x in bits if x)+ '</div>'

def emergency_html(s):
    excluded={"id","title","category","review","reviewDate","region","targetedReviewNotes"}
    sections=[(k,v) for k,v in s.items() if k not in excluded and v not in (None,"",[],{})]
    body=f'<p class="page-kicker">Emergency presentation · {esc(s.get("id"))}</p><h1>{esc(s.get("title",s.get("id","Emergency")))}</h1>{metadata(s)}'
    for k,v in sections:
        body+=f'<section><h2>{esc(label(k))}</h2>{render_value(v)}</section>'
    body+='<div class="callout"><strong>Safety reminder</strong><br>Follow current local emergency protocols, scope of practice and receiving-service advice.</div>'
    return page(s.get("title",s.get("id","Emergency")),body)

def emergency_summary(s):
    groups=[
      ("01 · Recognise and respond",["initialNotification","urgency","first30Seconds","first5Minutes","teamDelegation","primarySurvey"]),
      ("02 · Assess and decide",["discriminatingQuestions","focusedHistory","examination","investigations","differentials","specialPopulations"]),
      ("03 · Treat, transfer and safety-net",["management","medications","procedures","reassessment","disposition","isbar","documentation","safetyNetting","criticalErrors","checklist","references"]),
    ]
    pages=[]
    for heading,keys in groups:
        body=f'<div class="page"><p class="page-kicker">{esc(s.get("id"))} · QUICK REFERENCE</p><h1>{esc(s.get("title",s.get("id","Emergency")))}</h1>{metadata(s)}<h2>{heading}</h2>'
        for k in keys:
            if k in s and s[k] not in (None,"",[],{}):
                body+=f'<section class="summary-section"><h3>{esc(label(k))}</h3>{render_value(s[k])}</section>'
        body+='</div>'
        pages.append(body)
    pages[-1]=pages[-1].rsplit('</div>',1)[0]+'<div class="callout"><strong>Use with the full sheet.</strong> Verify doses, contraindications and formulations against current authoritative local guidance.</div></div>'
    return page(s.get("title",s.get("id","Emergency")),"".join(pages),"GP Atlas · PART 2 · THREE-PAGE QUICK REFERENCE")

def strip_html(raw):
    raw=re.sub(r"(?is)<(script|style)\b.*?</\1>"," ",raw)
    raw=re.sub(r"(?i)<br\s*/?>|</(p|li|h[1-6]|div|tr)>","\n",raw)
    raw=re.sub(r"<[^>]+>"," ",raw)
    for a,b in (("&amp;","&"),("&lt;","<"),("&gt;",">"),("&nbsp;"," "),("&quot;",'"'),("&#39;","'")): raw=raw.replace(a,b)
    return re.sub(r"[ \t]+"," ",raw).strip()

def pathway_summary(slug,raw):
    matches=list(re.finditer(r'(?is)<h([1-4])\\b[^>]*>(.*?)</h\\1>',raw))
    parts=[]
    if matches:
        for i,m in enumerate(matches):
            end=matches[i+1].start() if i+1<len(matches) else len(raw)
            heading=strip_html(m.group(2))
            fragment=raw[m.end():end].strip()
            parts.append((heading,fragment,len(heading)+len(strip_html(fragment))))
    else:
        parts=[('Pathway content',raw.strip(),len(strip_html(raw)))]
    # Keep original lists, emphasis, links and tables; divide only at heading boundaries.
    total=sum(p[2] for p in parts); target=max(1,total/3)
    buckets=[[],[],[]]; current=0; used=0
    for idx,part in enumerate(parts):
        remaining=len(parts)-idx
        if current<2 and used>=target and remaining>2-current:
            current+=1; used=0
        buckets[current].append(part); used+=part[2]
    pages=[]
    for i,bucket in enumerate(buckets,1):
        body=f'<div class="page"><p class="page-kicker">CLINICAL DECISION PATHWAY · PAGE {i}/3</p><h1>{esc(slug.replace("-"," ").title())}</h1>'
        for heading,fragment,_ in bucket:
            body+=f'<section class="summary-section"><h2>{esc(heading)}</h2>{fragment}</section>'
        if i==3: body+='<div class="callout">Quick reference derived from the complete pathway. Consult the full pathway and current local guidance before clinical decisions.</div>'
        pages.append(body+'</div>')
    return page(slug,''.join(pages),'GP Atlas · PART 2 · THREE-PAGE QUICK REFERENCE')

def make_zip(name,files):
    target=OUT/name
    with zipfile.ZipFile(target,"w",compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for arc,src in files: z.write(src,arcname=arc)
    size=target.stat().st_size
    if size>=20*1024*1024: raise SystemExit(f"{name} is {size} bytes; exceeds 20 MB")
    print(f"{target}: {size} bytes")

emergency_index=json.loads((ROOT/"public/emergency/index.json").read_text())
emg_full=[]; emg_summary=[]
for item in emergency_index:
    if item.get("written") is False: continue
    f=ROOT/"public/emergency"/(item["id"]+".json")
    if not f.exists(): continue
    s=json.loads(f.read_text())
    h=OUT/(item["id"]+".html"); h.write_text(emergency_html(s),encoding="utf-8")
    q=OUT/(item["id"]+"-3-page.html"); q.write_text(emergency_summary(s),encoding="utf-8")
    emg_full.extend([(item["id"]+".json",f),(item["id"]+".html",h)])
    emg_summary.append((item["id"]+"-3-page.html",q))

path_index=json.loads((ROOT/"public/pathways/index.json").read_text())
path_full=[]; path_summary=[]
for slug in path_index.get("written",[]):
    f=ROOT/"public/pathways"/(slug+".html")
    if not f.exists(): continue
    raw=f.read_text(encoding="utf-8")
    full_body=f'<p class="page-kicker">CLINICAL DECISION PATHWAY</p><h1>{esc(slug.replace("-"," ").title())}</h1>{raw}'
    h=OUT/(slug+"-full.html"); h.write_text(page(slug,full_body,"GP Atlas · PART 2 · FULL CLINICAL PATHWAY"),encoding="utf-8")
    path_full.append((slug+".html",h))
    q=OUT/(slug+"-3-page.html"); q.write_text(pathway_summary(slug,raw),encoding="utf-8")
    path_summary.append((slug+"-3-page.html",q))

make_zip("emergencies-full.zip",emg_full)
make_zip("emergencies-3-page-summaries.zip",emg_summary)
make_zip("clinical-pathways-full.zip",path_full)
make_zip("clinical-pathways-3-page-summaries.zip",path_summary)
