#!/usr/bin/env python3
"""Build four offline Part 2 ZIPs: full sheets and three-page quick summaries."""
import html, json, re, zipfile
from pathlib import Path

ROOT = Path(".")
OUT = ROOT / "dist" / "part2"
OUT.mkdir(parents=True, exist_ok=True)

def esc(x):
    if isinstance(x, (dict, list)):
        x = json.dumps(x, ensure_ascii=False, indent=2)
    return html.escape(str(x if x is not None else ""))

def page(title, body, subtitle="GP Atlas · Part 2"):
    return f"""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>{esc(title)}</title>
<style>
@page{{size:A4;margin:15mm}}body{{font:10.5pt/1.45 Arial,sans-serif;color:#18313c;max-width:900px;margin:24px auto;padding:0 18px}}
h1{{font-size:22pt;color:#174f60;border-bottom:3px solid #4c8790;padding-bottom:8px}}h2{{font-size:14pt;color:#176579;margin:16px 0 5px}}
h3{{font-size:11pt;margin:10px 0 3px}}.meta{{color:#536b73;font-size:9pt}}.warn{{background:#fff1df;border-left:4px solid #b46d23;padding:8px}}
section{{break-inside:avoid}}.page{{break-after:page;min-height:255mm}}.page:last-child{{break-after:auto}}li{{margin:3px 0}}pre{{white-space:pre-wrap;overflow-wrap:anywhere;font:9pt/1.35 Arial}}
</style><body><div class="meta">{esc(subtitle)}</div><h1>{esc(title)}</h1>{body}</body></html>"""

def render_value(v):
    if isinstance(v, list):
        return "<ul>" + "".join("<li>"+esc(x)+"</li>" for x in v) + "</ul>"
    if isinstance(v, dict):
        return "<dl>" + "".join("<dt><b>"+esc(k)+"</b></dt><dd>"+esc(x)+"</dd>" for k,x in v.items()) + "</dl>"
    return "<p>"+esc(v)+"</p>"

def emergency_html(s):
    sections = [(k,v) for k,v in s.items() if k not in {"id","title","category","review","reviewDate","region"}]
    body = f'<p class="meta">{esc(s.get("id"))} · {esc(s.get("category"))} · {esc(s.get("region",""))} · {esc(s.get("review","AI-drafted, unreviewed"))}</p>'
    body += "".join(f"<section><h2>{esc(k)}</h2>{render_value(v)}</section>" for k,v in sections)
    body += '<p class="warn"><b>Use safely:</b> Follow current local emergency protocols, scope of practice and receiving-service advice. This educational resource does not replace clinical judgement.</p>'
    return page(s.get("title",s.get("id","Emergency")),body)

def emergency_summary(s):
    groups = [
      ("PAGE 1 · RECOGNISE & RESPOND", ["initialNotification","urgency","first30Seconds","first5Minutes","teamDelegation","primarySurvey"]),
      ("PAGE 2 · ASSESS & DECIDE", ["discriminatingQuestions","focusedHistory","examination","investigations","differentials","specialPopulations"]),
      ("PAGE 3 · TREAT & TRANSFER", ["management","medications","procedures","reassessment","disposition","isbar","documentation","safetyNetting","criticalErrors","checklist","references"]),
    ]
    pages=[]
    for heading, keys in groups:
        body=f'<p class="meta">{esc(s.get("id"))} · {esc(s.get("category"))} · {esc(s.get("review","AI-drafted, unreviewed"))}</p><h2>{heading}</h2>'
        for k in keys:
            if k in s and s[k] not in (None,"",[],{}):
                body += f"<section><h3>{esc(k)}</h3>{render_value(s[k])}</section>"
        pages.append('<div class="page">'+body+'</div>')
    pages.append('<p class="warn"><b>Clinical safety:</b> this is a rapid-reference summary, not a substitute for the complete sheet, current local guidelines, emergency services or clinical judgement. Check doses, contraindications and formulations against an authoritative current source.</p>')
    return page(s.get("title",s.get("id","Emergency")),"".join(pages))

def strip_html(raw):
    raw = re.sub(r"(?is)<(script|style)\b.*?</\1>", " ", raw)
    raw = re.sub(r"(?i)<br\s*/?>|</(p|li|h[1-6]|div|tr)>", "\n", raw)
    raw = re.sub(r"<[^>]+>", " ", raw)
    for a,b in (("&amp;","&"),("&lt;","<"),("&gt;",">"),("&nbsp;"," "),("&quot;",'"'),("&#39;","'")): raw=raw.replace(a,b)
    return re.sub(r"[ \t]+"," ",raw).strip()

def pathway_summary(slug, raw):
    # Keep complete pathway wording, grouping whole heading sections across three pages.
    matches = list(re.finditer(r"(?is)<h([1-4])\\b[^>]*>(.*?)</h\\1>", raw))
    parts = []
    if matches:
        for i, match in enumerate(matches):
            heading = strip_html(match.group(2))
            end = matches[i+1].start() if i+1 < len(matches) else len(raw)
            body = strip_html(raw[match.end():end])
            parts.append((heading, body))
    else:
        parts = [("Pathway content", strip_html(raw))]
    buckets = [[], [], []]
    weights = [0, 0, 0]
    for heading, body in parts:
        target = min(range(3), key=lambda i: weights[i])
        buckets[target].append((heading, body))
        weights[target] += len(heading) + len(body)
    pages = []
    for i, bucket in enumerate(buckets, 1):
        body = "".join("<h3>"+esc(heading)+"</h3><p>"+esc(text)+"</p>" for heading, text in bucket)
        pages.append(f'<div class="page"><p class="meta">{esc(slug)} · QUICK SUMMARY · PAGE {i}/3</p>{body}</div>')
    pages[-1] += '<p class="warn">Quick summary generated from the pathway text. Consult the complete pathway and current local guidance before decisions.</p>'
    return page(slug, "".join(pages))

def make_zip(name, files):
    target=OUT/name
    with zipfile.ZipFile(target,"w",compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for arc,src in files:
            z.write(src,arcname=arc)
    size=target.stat().st_size
    if size >= 20*1024*1024:
        raise SystemExit(f"{name} is {size} bytes; exceeds 20 MB")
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
    path_full.append((slug+".html",f))
    q=OUT/(slug+"-3-page.html"); q.write_text(pathway_summary(slug,f.read_text(encoding="utf-8")),encoding="utf-8")
    path_summary.append((slug+"-3-page.html",q))

make_zip("emergencies-full.zip",emg_full)
make_zip("emergencies-3-page-summaries.zip",emg_summary)
make_zip("clinical-pathways-full.zip",path_full)
make_zip("clinical-pathways-3-page-summaries.zip",path_summary)
