#!/usr/bin/env python3
"""Lossless owner uploads: prepare source records/media, then rebuild static guides.

Usage: --prepare UPLOAD_DIRECTORY; upload /tmp/clinical-chapters/uploads.json
with lovable-assets create --batch, then --build. No AI, no source overwrites.
PDF page facsimiles preserve vector drawings, tables and every embedded image;
an accessible transcript and section links accompany the original page layout.
DOCX is read in XML order, retaining tables, inline formatting and pictures.
"""
import argparse
import hashlib
import html
import io
import json
import re
from pathlib import Path
from zipfile import ZipFile
import xml.etree.ElementTree as ET

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'drafts/chapter-sources/clinical-uploads'
TEMP = Path('/tmp/clinical-chapters')
ASSETS = ROOT / 'src/assets/clinical-chapters'
NS = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
      'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
      'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
W = '{' + NS['w'] + '}'
R = '{' + NS['r'] + '}'
E = html.escape
DOCUMENTS = [
    ('Foetal_monitoring', 'foetal-monitoring', 'Foetal monitoring – CTG, Doppler and foetal wellbeing', 'Gynaecology & Obstetrics'),
    ('Eeg_EEG_ECG_NCS', 'electrophysiology-illustrated', 'Illustrated EEG, ECG, EMG and NCS interpretation', 'Combined Pathology and Imaging – Test Selection & Interpretation'),
    ('Illustrated_pathology', 'illustrated-pathology', 'Illustrated Pathology Atlas – laboratory and histopathology interpretation', 'Combined Pathology and Imaging – Test Selection & Interpretation'),
    ('Syndromes', 'clinical-syndromes', 'Illustrated Atlas of Clinical Syndromes', 'Atlas'),
    ('How_antideoressants_and_antiosychotic', 'neuropsychopharmacology', 'Neuropsychopharmacology – how psychiatric medicines change brain function', 'Mental health'),
    ('Infection_response_and_inflammation', 'infection-immunity-inflammation', 'Infection, immune response and inflammation', 'Infections & Immunology'),
    ('Megatable_of_pharmacokinetics', 'pharmacology-megatables', 'Mega Pharmacology and Therapeutics Tables', 'Prescribing'),
    ('Atlas_2', 'allergy-immunology-atlas', 'Illustrated Allergy and Clinical Immunology Atlas', 'Infections & Immunology'),
    ('bloods_dyscrasias', 'haematology-atlas', 'Illustrated Haematology Atlas – blood dyscrasias and bone marrow disorders', 'Blood & Bone Marrow'),
    ('pathology_micro', 'microbiology-parasitology-virology', 'Illustrated Microbiology, Parasitology and Virology – diagnostic tests', 'Infections & Immunology'),
    ('Drug_classifications', 'drug-classification-prescribing', 'Drug Classification and Prescribing Atlas – adult and paediatric doses', 'Prescribing'),
]
uploads = {}

def asset(data, extension):
    digest = hashlib.sha256(data).hexdigest()
    name = digest + extension
    pointer = ASSETS / (name + '.asset.json')
    if not pointer.exists():
        path = TEMP / name
        path.write_bytes(data)
        uploads[name] = {'file': str(path), 'pointer': str(pointer)}
    return '{{asset:' + name + '}}'

def inline(node, rels, archive, images):
    result = []
    for child in node:
        tag = child.tag.split('}')[-1]
        if tag == 'r':
            pieces = []
            for item in child:
                t = item.tag.split('}')[-1]
                if t == 't': pieces.append(E(item.text or ''))
                elif t == 'tab': pieces.append(' ')
                elif t == 'br': pieces.append('<br>')
                elif t in ('drawing', 'pict'):
                    ids = [n.get(R + 'embed') for n in item.iter() if n.get(R + 'embed')]
                    ids += [n.get(R + 'id') for n in item.iter() if n.tag.endswith('imagedata') and n.get(R + 'id')]
                    for rid in ids:
                        target = rels[rid]
                        data = archive.read('word/' + target.lstrip('/').removeprefix('word/'))
                        ext = Path(target).suffix.lower()
                        image = Image.open(io.BytesIO(data))
                        url = asset(data, ext)
                        images.append(hashlib.sha256(data).hexdigest())
                        pieces.append(f'<img src="{url}" width="{image.width}" height="{image.height}" alt="Owner-supplied teaching illustration {len(images)}" loading="lazy" style="max-width:100%;height:auto">')
            text = ''.join(pieces)
            prop = child.find('w:rPr', NS)
            if prop is not None:
                for name, tagname in [('b','strong'),('i','em'),('u','u')]:
                    v = prop.find('w:' + name, NS)
                    if v is not None and v.get(W + 'val') not in ('0', 'false', 'none'): text = f'<{tagname}>{text}</{tagname}>'
                vert = prop.find('w:vertAlign', NS)
                if vert is not None:
                    tagname = 'sup' if vert.get(W + 'val') == 'superscript' else 'sub'
                    text = f'<{tagname}>{text}</{tagname}>'
            result.append(text)
        elif tag == 'hyperlink':
            content = inline(child, rels, archive, images)
            target = rels.get(child.get(R + 'id'), '')
            result.append(f'<a href="{E(target, quote=True)}" target="_blank" rel="noopener">{content}</a>' if target.startswith(('https://','http://')) else content)
        elif tag not in ('pPr', 'rPr'): result.append(inline(child, rels, archive, images))
    return ''.join(result)

def prepare_docx(folder, filename, slug, title, group):
    with ZipFile(folder / (filename + '.docx')) as z:
        body = ET.fromstring(z.read('word/document.xml')).find('w:body', NS)
        rels = {n.get('Id'): n.get('Target') for n in ET.fromstring(z.read('word/_rels/document.xml.rels'))}
        images, headings, expected, removed = [], [], [], []
        first = True
        def blocks(parent):
            nonlocal first
            out = []
            for node in parent:
                if node.tag == W + 'p':
                    text = ''.join(n.text or '' for n in node.iter() if n.tag.split('}')[-1] == 't')
                    if first:
                        first = False
                        removed.append(text)
                        continue
                    expected.append(text)
                    h = inline(node, rels, z, images)
                    if not h: continue
                    style = node.find('w:pPr/w:pStyle', NS)
                    is_heading = (style is not None and 'heading' in (style.get(W+'val') or '').lower()) or bool(re.match(r'^(?:\d+(?:\.\d+)*[.)]?\s|Part [IVX\d]|PART [IVX\d])', text))
                    if is_heading and len(text) < 180:
                        ident = 'section-' + str(len(headings) + 1)
                        headings.append({'id':ident, 'text':text})
                        level = 'h3' if re.match(r'^\d+\.\d+',text) else 'h2'
                        out.append(f'<{level} id="{ident}">{h}</{level}>')
                    else: out.append('<p>' + h + '</p>')
                elif node.tag == W+'tbl':
                    rows = []
                    for tr in node.findall('w:tr', NS):
                        cells = []
                        for tc in tr.findall('w:tc', NS):
                            span = tc.find('w:tcPr/w:gridSpan',NS)
                            attr = f' colspan="{span.get(W+"val")}"' if span is not None else ''
                            cells.append('<td'+attr+'>'+''.join(blocks(tc))+'</td>')
                        rows.append('<tr>'+''.join(cells)+'</tr>')
                    out.append('<div class="upload-table"><table><tbody>'+''.join(rows)+'</tbody></table></div>')
                elif node.tag != W+'sectPr': out.extend(blocks(node))
            return out
        content = '\n'.join(blocks(body))
        record = {'slug':slug,'title':title,'group':group,'html':content,'headings':headings,'expectedText':expected,'images':images,'removedPrompts':removed}
        (SOURCE/(slug+'.json')).write_text(json.dumps(record,ensure_ascii=False))
        print(slug, len(expected),'paragraphs', len(images),'image occurrences')

def prepare_pdf(folder):
    import pdfplumber
    import pypdfium2 as pdfium
    src = folder/'Radiology_interpretation.pdf'
    render = pdfium.PdfDocument(src.read_bytes())
    pages, headings = [], []
    with pdfplumber.open(src) as pdf:
        for index, page in enumerate(pdf.pages):
            lines = page.extract_text_lines()
            top = 0
            if index == 0:
                top = next(x['top'] for x in lines if x['text']=='GP Atlas of Clinical Radiology') - 2
                lines = [x for x in lines if x['top'] >= top]
            objects = [o for o in page.chars+page.images+page.curves+page.rects+page.lines if o.get('bottom',0) > top]
            left = max(0,min(o['x0'] for o in objects)-3)
            right = min(page.width,max(o['x1'] for o in objects)+3)
            lower = min(page.height,max(o['bottom'] for o in objects)+3)
            upper = max(top,min(o['top'] for o in objects)-3)
            image = render[index].render(scale=1.8).to_pil()
            image = image.crop((int(left*1.8),int(upper*1.8),int(right*1.8+1),int(lower*1.8+1)))
            data = io.BytesIO(); image.save(data,format='WEBP',quality=92)
            section = next((x['text'] for x in lines if re.match(r'^\d+\. (?:How to read|Fundamental|Fifty important|Radiological emergenc|Which imaging|Final radiology|Recommended radiology)',x['text'])),None)
            if section: headings.append({'id':f'page-{index+1}','text':section})
            pages.append({'n':index+1,'text':'\n'.join(x['text'] for x in lines),'image':asset(data.getvalue(),'.webp'),'width':image.width,'height':image.height,'embeddedImages':len(page.images)})
    record={'slug':'radiology-interpretation','title':'How to Interpret Radiology – X-ray, CT, MRI, Ultrasound and Doppler','group':'Combined Pathology and Imaging – Diagnostic Imaging & Interpretation','pages':pages,'headings':headings,'removedPrompts':['Opening owner request before GP Atlas of Clinical Radiology; chat timing line.']}
    (SOURCE/'radiology-interpretation.json').write_text(json.dumps(record,ensure_ascii=False))
    print('radiology',len(pages),'pages',sum(x['embeddedImages'] for x in pages),'embedded images',len(headings),'section links')

CSS = '''<style>
.uploaded-chapter nav{border:1px solid currentColor;border-radius:8px;padding:1rem;margin:1rem 0}.uploaded-chapter nav a{display:block;margin:.35rem 0;text-decoration:underline}
.uploaded-chapter img{display:block;max-width:100%;height:auto;margin:1rem auto}.uploaded-chapter .upload-table{overflow-x:auto;margin:1rem 0}.uploaded-chapter table{min-width:520px;width:100%;border-collapse:collapse}.uploaded-chapter td{vertical-align:top;border:1px solid #9ca3af;padding:.6rem}.uploaded-chapter td p{margin:.25rem 0}.uploaded-chapter tr:first-child{font-weight:bold}.uploaded-chapter h2,.uploaded-chapter h3{scroll-margin-top:1rem}.uploaded-chapter figure{margin:1.5rem 0}.uploaded-chapter summary{cursor:pointer;font-weight:bold}.uploaded-chapter pre{white-space:pre-wrap;font:inherit}.uploaded-chapter .original-page{background:white;border:1px solid #d1d5db;border-radius:6px;padding:.5rem}
</style>'''

def build():
    reports=[]
    for source in sorted(SOURCE.glob('*.json')):
        d=json.loads(source.read_text())
        if 'pages' in d: continue  # radiology is built by build-radiology-chapter.py (owner 12 Dec 2026)
        links=''.join(f'<a href="#{x["id"]}">{E(x["text"])}</a>' for x in d['headings'])
        out=[CSS,'<article class="uploaded-chapter">','<nav aria-label="Chapter contents"><b>Contents</b>'+links+'</nav>']
        if 'pages' in d:
            section_map={x['id']:x['text'] for x in d['headings']}
            for p in d['pages']:
                heading=section_map.get('page-'+str(p['n']))
                out.append(f'<section id="page-{p["n"]}">')
                if heading: out.append('<h2>'+E(heading)+'</h2>')
                loading='fetchpriority="high"' if p['n']==1 else 'loading="lazy"'
                out.append(f'<figure class="original-page"><img src="{p["image"]}" width="{p["width"]}" height="{p["height"]}" alt="Original radiology chapter, page {p["n"]}" {loading}><figcaption>Original chapter · page {p["n"]}</figcaption></figure>')
                if p['text'].strip(): out.append('<details><summary>Read page '+str(p['n'])+' text</summary><pre>'+E(p['text'])+'</pre></details>')
                out.append('</section>')
        else: out.append(d['html'])
        out.append('</article>')
        content='\n'.join(out)
        def resolve(match):
            pointer=ASSETS/(match[1]+'.asset.json')
            if not pointer.exists(): raise ValueError('Picture not uploaded: '+str(pointer))
            return json.loads(pointer.read_text())['url']
        content=re.sub(r'\{\{asset:([^}]+)\}\}',resolve,content)
        (ROOT/'public/chat-guides'/ (d['slug']+'.html')).write_text(content)
        reports.append({'slug':d['slug'],'pages':len(d.get('pages',[])),'pictures':len(d.get('images',d.get('pages',[]))),'headings':len(d['headings'])})
    (SOURCE/'../clinical-upload-report.json').write_text(json.dumps(reports,indent=2))
    print(json.dumps(reports,indent=2))

if __name__=='__main__':
    args=argparse.ArgumentParser();args.add_argument('--prepare',type=Path);args.add_argument('--build',action='store_true');a=args.parse_args()
    if a.prepare:
        SOURCE.mkdir(parents=True,exist_ok=True);TEMP.mkdir(parents=True,exist_ok=True);ASSETS.mkdir(parents=True,exist_ok=True)
        for row in DOCUMENTS: prepare_docx(a.prepare,*row)
        prepare_pdf(a.prepare)
        (TEMP/'uploads.json').write_text(json.dumps(list(uploads.values())))
        print(len(uploads),'unique pictures to upload')
    if a.build: build()