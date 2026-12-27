"""Source-preserving signs classification. No invented captions, no clinical rewrite."""
import pathlib,json,re,html
B=pathlib.Path('public/chat-guides');D=json.loads(pathlib.Path('scripts/signs-reorganisation-source.json').read_text());E=html.escape
MARK='<!-- signs-reorganisation -->';END='<!-- /signs-reorganisation -->'
def strip(t):return re.sub(re.escape(MARK)+'.*?'+re.escape(END),'',t,flags=re.S)
def lines(t):return ''.join('<p>'+E(x)+'</p>' for x in t.splitlines() if x.strip())
def table(rows):
 return '<div class="signs-table"><table><thead><tr>'+''.join('<th>'+E(c)+'</th>' for c in rows[0])+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+E(c).replace('\n','<br/>')+'</td>' for c in row)+'</tr>' for row in rows[1:])+'</tbody></table></div>'
style='<style>.signs-table{overflow-x:auto;margin:1rem 0}.signs-table table{width:100%;border-collapse:collapse;min-width:620px}.signs-table th,.signs-table td{border:1px solid var(--border,#cbd5e1);padding:.6rem;vertical-align:top}.signs-table th{background:#14532d;color:white}.signs-entry{border-bottom:1px solid #cbd5e1;padding:.8rem 0;scroll-margin-top:6rem}.signs-entry h3{color:#14532d}.signs-entry p{white-space:pre-wrap;overflow-wrap:anywhere}.signs-nav{display:flex;flex-wrap:wrap;gap:.6rem;margin:1rem 0}.signs-nav a{border:1px solid #cbd5e1;padding:.5rem;border-radius:.4rem}</style>'
nav='<nav class="signs-nav" aria-label="Signs categories">'+''.join(f'<a href="/guide/clinical-signs-{g}">{title}</a>' for g,title in [('physical','Physical and clinical signs'),('radiology','Radiological signs'),('pathology','Pathology and microscopy signs')])+'</nav>'
counts={}
for group in ['physical','radiology','pathology']:
 p=B/f'clinical-signs-{group}.html';original=strip(p.read_text())
 # Template teaching fields are subsections, not independent chapters. Keep their text and IDs.
 if group=='physical': original=re.sub(r'<h2 (id="clinical-(?:18|19|20|21|22|23|24|25)")>(.*?)</h2>',r'<h3 \1>\2</h3>',original)
 entries=[e for e in D['entries'] if e['group']==group];counts[group]=len(entries)
 block=MARK+style+nav+'<section id="source-catalogue"><h2>Classified source catalogue — text explanations</h2><p>Original Word catalogue tables, grouped by examination type. Visual-reference descriptions are not attached images. Clinical claims remain source-authored and require clinical review.</p>'
 for s in D['wordCatalogue']:
  if s['group']!=group:continue
  block+=f'<section id="word-part-{s["part"]}"><h3>{E(s["title"])}</h3>'
  for el in s['elements']:block+=table(el['table']) if 'table' in el else '<p>'+E(el['paragraph'])+'</p>'
  block+='</section>'
 block+='</section><section id="uploaded-signs"><h2>Additional uploaded signs — text only</h2><p>Numbering is retained from each source; it is not a new global numbering scheme. A search note is not a verified picture or licence.</p>'
 block+='<nav class="signs-nav" aria-label="Uploaded sign index">'+''.join(f'<a href="#uploaded-sign-{i}">{e["number"]}. {E(e["title"])}</a>' for i,e in enumerate(entries))+'</nav>'
 for i,e in enumerate(entries):block+=f'<section class="signs-entry" id="uploaded-sign-{i}"><h3>{e["number"]}. {E(e["title"])}</h3>{lines(e["text"])}</section>'
 block+='</section><section id="pictured-signs"><h2>With pictures — preserved source collections</h2><p>These collections retain the uploaded pictures in source order. Pictures without a confirmed sign match are not relabelled or treated as verified illustrations of a text entry.</p><ul>'+''.join(f'<li><a href="/guide/{slug}">{title}</a></li>' for slug,title in [('clinical-signs-illustrated-atlas-pictures','Illustrated signs — source pictures'),('clinical-signs-volumes-pictures-1','Grand illustrated atlas — picture volume 1'),('clinical-signs-volumes-pictures-2','Grand illustrated atlas — picture volume 2')])+'</ul></section>'+END
 p.write_text(original+block)
p=B/'clinical-signs-master-catalogue.html';original=strip(p.read_text());# retain old article, rather than deleting older source passages
# Wrap preserved old output once. New hub appears before it.
if '<!-- legacy-signs-catalogue -->' not in original: original='<!-- legacy-signs-catalogue --><details><summary>Earlier catalogue — preserved source text</summary>'+original+'</details><!-- /legacy-signs-catalogue -->'
block=MARK+style+'<h1>Clinical Signs — catalogue contents</h1><p>Browse by bedside examination, radiology or pathology. Original numbering and source passages are retained.</p>'+nav+'<h2>Uploaded document register</h2><ul>'+''.join('<li>'+E(s['name'])+(' — exact duplicate of '+E(s['duplicateOf']) if 'duplicateOf' in s else ' — preserved')+'</li>' for s in D['sources'])+'</ul><details><summary>Complete uploaded text — including source notes and repeated passages</summary>'+''.join('<section><h3>'+E(s['name'])+'</h3>'+lines(s['text'])+'</section>' for s in D['sources'] if 'text' in s)+'</details>'+END
p.write_text(block+original)
pathlib.Path('docs/audits/signs-reorganisation-20261227.json').write_text(json.dumps({'uniqueDocuments':8,'duplicateFiles':2,'numberedEntries':counts,'wordSections':18,'wordTables':24,'pictures':'Original three picture pages unchanged; unmatched images are not assigned guessed captions','clinicalVerification':'Source-preserving import, not clinical endorsement'},indent=2)+'\n')
print(counts)
