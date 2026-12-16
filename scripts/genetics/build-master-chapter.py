"""Deterministic Genetics master chapter from the owner's 80-page document.
Input: drafts/genetics/master-pages.json (from parse-master-pdf.py). Copies source words;
drops only the owner's prompts and chat/tool chatter. Output: public/chat-guides/genetics-master-*.html"""
import json, re, html
from pathlib import Path
E=html.escape
IMG=json.loads(Path('src/assets/chapters/inheritance-of-genetic-diseases.png.asset.json').read_text())['url']
pages=json.loads(Path('drafts/genetics/master-pages.json').read_text())
# Owner prompts and chat chatter (exact lines) — the only text removed.
DROP_EXACT={'You said:','ChatGPT said:','Worked for 2m 18s','ok','Create a picture....karge in size about inheritance if genetic diseases','How to construct a pedigree in genetic voubselling','how a pedigree is drawn...'}
DROP_PREFIX=['make a table if common genetic','chromosomal abnormality, how inheritance,salient','draw pedigree for haemochromatosis','thalassaemia, storage diseases,moataus','hyperchokesterokaemia, haemophilia, familial polypisis','cancer......','how to counsel a patient who cones','child with cystic fibrosis, sister with breast xancer','polypisis, family with hyoerchokesterolaemia','syndrome,brother with thalassaemia','brother with cardiomyoosthy','now give a pictorial view','the damikies']
# Chat/tool chatter blocks (start line → end line inclusive), not clinical content.
DROP_RANGES=[('Push in guthub','Existing clinical content Preserved'),('I can make this as a simple','so you can review whether the set matches what you want.'),('For GP Atlas, I would incorporate this chapter','structured genetic risk assessment and referral template.')]
blocks=[]
for pi,pg in enumerate(pages):
    for b in pg:
        blocks.append((pi+1,b))
def text(b): return b[1] if b[0]=='p' else None
out=[];skip=None
for pn,b in blocks:
    t=text(b)
    if t is not None:
        t=t.strip()
        if skip:
            if skip in t: skip=None
            continue
        hit=[r for r in DROP_RANGES if t.startswith(r[0])]
        if hit:
            if hit[0][1] not in t: skip=hit[0][1]
            continue
        if t in DROP_EXACT or any(t.startswith(p) for p in DROP_PREFIX) or not t: continue
        out.append(['p',t,pn])
    else:
        rows=[[c for c in r] for r in b[1]]
        if out and out[-1][0]=='table' and len(out[-1][1][0])==len(rows[0]): out[-1][1]+=rows
        else: out.append(['table',rows,pn])
# The GitHub chatter (lines up to 'Existing clinical content Preserved') included the File/Status table rows — drop tables naming git artefacts.
out=[b for b in out if not (b[0]=='table' and any('GitHub' in ' '.join(r) or 'build script' in ' '.join(r) for r in b[1]))]
# Merge wrapped lines into paragraphs.
HEAD=re.compile(r'^(\d{1,2}\.\s+[A-Z]|[A-H]\.\s+[A-Z]|Step \d|Scenario \d|Part \d)')
FORCE=['Constructing a pedigree in genetic counselling','Common genetic diseases – mutations','How to draw a genetic pedigree','Genetic counselling in general practice: eight common','Comparative summary of all 18']+[f'Scenario {n}.' for n in range(1,19)]
def is_head(t): return any(t.startswith(f) for f in FORCE) or bool(HEAD.match(t)) and len(t)<110 and not t.endswith(('.',',')) or (len(t)<70 and not re.search(r'[.,;:?]$',t) and t[:1].isupper() and len(t.split())<=9)
merged=[]
for b in out:
    if b[0]=='p' and merged and merged[-1][0]=='p':
        prev=merged[-1][1]
        if any(b[1].startswith(f) for f in FORCE): merged.append(list(b)); continue
        cont=(len(prev)>78 and not re.search(r'[.:?!]$',prev)) or (b[1][:1].islower() and not is_head(prev))
        if cont and not re.match(r'^(Patient|GP|Parent|Mother|Father):',b[1]) and not is_head(b[1]) or (len(prev)>78 and b[1][:1].islower()):
            merged[-1][1]=prev+' '+b[1]; continue
    merged.append(list(b))
def para(t):
    m=re.match(r'^(Patient|GP|Parent|Mother|Father|Doctor):\s*(.*)',t)
    if m: return f'<p class="gm-dlg gm-{"gp" if m.group(1) in ("GP","Doctor") else "pt"}"><b>{E(m.group(1))}:</b> {E(m.group(2))}</p>'
    if re.match(r'^Scenario \d',t): return f'<h2 class="gm-h2">{E(t)}</h2>'
    if is_head(t): return f'<h3 class="gm-h3{"" if t[:1].isdigit() else " gm-sub"}">{E(t)}</h3>'
    return f'<p>{E(t)}</p>'
def table(rows):
    w=max(len(r) for r in rows)
    return '<div class="genetics-table-scroll"><table>'+''.join('<tr>'+''.join(f'<td>{E(c)}</td>' for c in r+['']*(w-len(r)))+'</tr>' for r in rows)+'</table></div>'
def render(bs): return ''.join(para(b[1]) if b[0]=='p' else table(b[1]) for b in bs)
def find(prefix,start=0):
    for i in range(start,len(merged)):
        if merged[i][0]=='p' and merged[i][1].startswith(prefix): return i
    raise SystemExit('marker missing: '+prefix)
cuts=[('Constructing a pedigree in genetic counselling','Drawing and reading a genetic pedigree'),
      ('Common genetic diseases – mutations','Directory of genetic diseases: mutations, inheritance, features and tests'),
      ('How to draw a genetic pedigree','How to draw a pedigree, with pedigrees of common inherited diseases'),
      ('Genetic counselling in general practice: eight common','Universal framework for a genetic counselling consultation')]
cuts+=[(f'Scenario {n}.',None) for n in range(1,19)]
cuts+=[('Comparative summary of all 18','Comparative summary of the 18 consultations and types of genetic testing')]
idx=[];s=0
for p,t in cuts:
    i=find(p,s); idx.append((i,p,t)); s=i+1
segments=[]
for k,(i,p,t) in enumerate(idx):
    j=idx[k+1][0] if k+1<len(idx) else len(merged)
    bs=merged[i:j]
    title=t or bs[0][1]
    if t is None: bs=bs[1:]
    pass
    segments.append((title,bs))
STYLE=Path('scripts/genetics/master-style.css').read_text()
GROUP='Genetics, Genomics & Genetic Counselling'
dst=Path('public/chat-guides'); entries=[]
slugs=[f'genetics-master-{n:02}' for n in range(1,len(segments)+1)]
def nav(n):
    a=f'<a href="/guide/{slugs[n-2]}">← Previous</a>' if n>1 else '<a href="/guide/genetics-master">← Chapter contents</a>'
    b=f'<a href="/guide/{slugs[n]}">Next →</a>' if n<len(slugs) else '<a href="/guide/genetics-master">Chapter contents</a>'
    return f'<p class="gm-nav">{a} · <a href="/guide/genetics-master">Contents</a> · {b}</p>'
for n,(title,bs) in enumerate(segments,1):
    body=f'<style>{STYLE}.genetics-guide tr:nth-child(even) td{background:color-mix(in oklab,var(--sec-green,#15803d) 9%,transparent)}.gm tr:nth-child(even) td{background:color-mix(in oklab,var(--sec-green,#15803d) 9%,transparent)}.gm tr:first-child td{color:var(--primary)}.gm .gm-h2{color:var(--primary)!important}.gm .gm-h3{color:#b45309!important}.gm .gm-h3.gm-sub{color:#15803d!important}.genetics-guide h2{color:var(--primary)!important}.genetics-guide h3{color:#b45309!important}</style><article class="genetics-guide gm"><p class="gm-kicker">Genetics &amp; Genomics · Section {n} of {len(segments)}</p><h1>{E(title)}</h1>'+render(bs)+nav(n)+'</article>'
    (dst/f'{slugs[n-1]}.html').write_text(body); entries.append({'slug':slugs[n-1],'title':title,'group':GROUP})
toc=''.join(f'<li><a href="/guide/{s}">{E(t)}</a></li>' for s,(t,_) in zip(slugs,segments))
home=(f'<style>{STYLE}</style><article class="genetics-guide gm"><h1>Genetics &amp; Genomics in general practice</h1>'
 '<p>This chapter brings together pedigree drawing, inheritance patterns, a directory of inherited conditions, test selection and 18 complete genetic counselling consultations for Australian general practice. Genetic consultations use a counselling framework, not the emergency ABCDE approach.</p>'
 '<h2 class="gm-h2">How to use this chapter</h2><ol><li>Start with the pedigree and inheritance sections to estimate risk.</li><li>Use the directory to find genes, inheritance and principal investigations.</li><li>Open the consultation matching your patient for history, pedigree, tests, dialogue and management.</li><li>Use the genetic-test article to choose and explain tests.</li></ol>'
 f'<figure class="gm-fig"><a href="{IMG}" target="_blank" rel="noopener"><img src="{IMG}" alt="Clinical illustration: the six inheritance patterns of genetic disease – autosomal dominant, autosomal recessive, X-linked recessive, X-linked dominant, mitochondrial and Y-linked – with example pedigrees and recurrence risks" loading="lazy"></a><figcaption>Inheritance of genetic diseases – clinical illustration (tap to enlarge)</figcaption></figure>'
 f'<h2 class="gm-h2">Contents</h2><ol class="gm-toc">{toc}</ol>'
 '<h2 class="gm-h2">Related pages</h2><ul><li><a href="/guide/genetic-testing">Genetic testing in general practice – full test directory</a></li><li><a href="/guide/genetics-consultations">50 further patient consultation guides</a></li><li><a href="/guide/genetic-counselling">Earlier Genetics and Genomics chapter</a></li></ul></article>')
(dst/'genetics-master.html').write_text(home)
entries.insert(0,{'slug':'genetics-master','title':'Genetics & Genomics in general practice – chapter contents','group':GROUP})
Path('drafts/genetics/master-guides.json').write_text(json.dumps(entries,indent=1,ensure_ascii=False))
print(len(entries),'pages'); [print(e['slug'],e['title']) for e in entries]
