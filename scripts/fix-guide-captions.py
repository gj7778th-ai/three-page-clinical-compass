"""Caption every guide image from its exact existing caption, label, or nearby heading.
No picture diagnosis is inferred from its pixels. Exact URL matches to a labelled copy take priority.
Unidentified pictures get an honest section label, data-uncaptioned=1 and the existing editor tools.
The pass changes image attributes and inserts captions only; it never changes existing prose or pictures.
Run after rebuilding guides. --check is read-only, --write updates guide HTML and the audit.
"""
import pathlib, json, re, html, sys
from bs4 import BeautifulSoup
ROOT=pathlib.Path(__file__).resolve().parents[1]; P=ROOT/'public/chat-guides'
GENERIC=re.compile(r'^\s*(?:\d+[.)]\s|owner.supplied teaching illustration|teaching illustration \d|picture \d|image \d|figure \d|clinical illustration \d|illustration \d)',re.I)
def plain(s): return re.sub(r'\s+',' ',BeautifulSoup(s,'html.parser').get_text(' ',strip=True)).strip()
def meaningful(s): return bool(s and len(s.strip())>2 and not GENERIC.search(s))
# Exact source URL -> caption from a labelled copy. Never overwrite an existing caption.
labels={}; conflict=set()
for f in sorted(P.glob('*.html')):
    soup=BeautifulSoup(f.read_text(),'html.parser')
    for im in soup.find_all('img'):
        src=im.get('src',''); fig=im.find_parent('figure'); cap=fig.find('figcaption') if fig else None
        title=cap.find(['strong','b']) if cap else None
        label=title.get_text(' ',strip=True) if title else im.get('alt','')
        if meaningful(label) and not im.has_attr('data-uncaptioned'):
            if src in labels and labels[src] != label: conflict.add(src)
            else: labels[src]=label
for src in conflict: labels.pop(src,None)
changes=[]; unresolved=[]
for f in sorted(P.glob('*.html')):
    s=f.read_text(); soup=BeautifulSoup(s,'html.parser'); imgs=soup.find_all('img')
    if not imgs: continue
    # locate original img strings (so all other bytes stay the same)
    tags=list(re.finditer(r'<img\b[^>]*>',s,re.I)); assert len(tags)==len(imgs),f.name
    edits=[]; ncap=nalt=nexact=0; section_count={}
    for idx,(im,m) in enumerate(zip(imgs,tags)):
        fig=im.find_parent('figure'); cap=fig.find('figcaption') if fig else None
        if cap is None:
            nxt=im.find_next_sibling()
            if nxt and nxt.has_attr('data-owner-caption-pass'): cap=nxt
        # A figure containing several pictures receives individual labels but only one caption.
        own=im.get('alt','').strip(); src=im.get('src','')
        heading=im.find_previous(['h2','h3','h4']); h=heading.get_text(' ',strip=True) if heading else f.stem.replace('-',' ').title()
        title=cap.find(['strong','b']) if cap else None
        label=title.get_text(' ',strip=True) if title else labels.get(src) or (own if meaningful(own) else '')
        exact=bool(labels.get(src) and not (title or meaningful(own)))
        unresolved_label=False
        if not label:
            section_count[h]=section_count.get(h,0)+1
            label=f'{h} — picture {section_count[h]}'
            unresolved_label=True
        elif label==h or GENERIC.search(label) or im.has_attr('data-uncaptioned'):
            unresolved_label=True
            if not re.search(r'— picture \d',label):
                section_count[h]=section_count.get(h,0)+1
                label=f'{h} — picture {section_count[h]}'
        tag=m.group(0)
        if own!=label and (not own or GENERIC.search(own) or own==h or exact):
            if re.search(r'\balt\s*=',tag): tag=re.sub(r'\balt\s*=\s*(["\']).*?\1',lambda _:f'alt="{html.escape(label,quote=True)}"',tag,flags=re.S)
            else: tag=tag[:-2]+f' alt="{html.escape(label,quote=True)}"/>' if tag.endswith('/>') else tag[:-1]+f' alt="{html.escape(label,quote=True)}">'
            nalt+=1
        if unresolved_label and 'data-uncaptioned' not in tag: tag=tag.replace('<img','<img data-uncaptioned="1"',1)
        if tag!=m.group(0): edits.append((m.start(),m.end(),tag))
        if not cap:
            text=label+(' — individual identification needs a caption; section label only.' if unresolved_label else '')
            caption=f'<figcaption data-owner-caption-pass="20270102"'+(' data-section-label=""' if unresolved_label else '')+f'>{html.escape(text)}</figcaption>'
            # Figure end following the img, or wrap the img (and its anchor) in a figure.
            if fig:
                end=s.find('</figure>',m.end()); assert end>=0,f.name
                # only one new caption per multi-picture figure
                if not any(e[0]==end and e[1]==end for e in edits): edits.append((end,end,caption)); ncap+=1
            else:
                # Leave the existing parent intact; a caption directly after an image is associated by the web picture tools.
                edits.append((m.end(),m.end(),f'<span class="guide-image-caption" data-owner-caption-pass="20270102">{html.escape(text)}</span>'));ncap+=1
        if exact: nexact+=1
        if unresolved_label: unresolved.append({'guide':f.stem,'image':idx+1,'src':src,'label':label})
    if edits:
        out=s
        for a,b,t in sorted(edits,key=lambda e:(e[0],e[1]),reverse=True):out=out[:a]+t+out[b:]
        assert [i.get('src') for i in BeautifulSoup(out,'html.parser').find_all('img')]==[i.get('src') for i in imgs],f.name
        # Strip newly inserted caption markup and compare all original text.
        after=BeautifulSoup(out,'html.parser')
        for c in after.select('[data-owner-caption-pass]'):c.decompose()
        before=BeautifulSoup(s,'html.parser')
        for c in before.select('[data-owner-caption-pass]'):c.decompose()
        assert before.get_text(' ',strip=True)==after.get_text(' ',strip=True),f.name+' original words changed'
        if '--write' in sys.argv:f.write_text(out)
        changes.append({'guide':f.stem,'images':len(imgs),'captionsAdded':ncap,'labelsChanged':nalt,'exactCopyLabels':nexact})
audit={'date':'2027-01-02','rule':'Exact image URL to existing label first; existing specific alt text second; otherwise section heading only, marked uncaptioned. No pixel-based diagnosis or invented clinical label. Original picture URLs and text preserved.','guidesChanged':len(changes),'captionsAdded':sum(c['captionsAdded'] for c in changes),'labelsChanged':sum(c['labelsChanged'] for c in changes),'exactCopyLabels':sum(c['exactCopyLabels'] for c in changes),'unidentifiedPictures':len(unresolved),'changes':changes,'unidentified':unresolved}
if '--write' in sys.argv and '--preserve-audit' not in sys.argv:(ROOT/'docs/audits/guide-captions-20270102.json').write_text(json.dumps(audit,ensure_ascii=False,indent=1))
print(json.dumps({k:v for k,v in audit.items() if k not in ('changes','unidentified')},indent=1))
