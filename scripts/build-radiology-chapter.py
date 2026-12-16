#!/usr/bin/env python3
"""Readable radiology chapter from the owner's PDF (owner 12 Dec 2026).

Text flows under its own heading, tables are rebuilt as real tables (joined
across page breaks) and every embedded picture is cropped and placed where it
sits in the PDF. Only the owner's prompt, chat timing and source chips are dropped.
Usage: --prepare PDF (writes /tmp/rad/uploads.json for lovable-assets), then --build.
"""
import argparse, hashlib, html, io, json, re
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'src/assets/clinical-chapters'
TEMP = Path('/tmp/rad')
SRC = ROOT / 'drafts/chapter-sources/radiology-flow.json'
OUT = ROOT / 'public/chat-guides/radiology-interpretation.html'
E = html.escape
H2 = re.compile(r'^\d+\. (?:How to read|Fundamental|Fifty important|Radiological emergenc|Which imaging|Final radiology|Recommended radiology)')
H3 = re.compile(r'^\d+\.\d+ \S')
CHIP = re.compile(r'^[A-Za-z][\w .\-]*\.(?:org|nl|com|au|net|gov|edu)[\w.]*(?:\+\d+)?$|^The Medical Journal of Australia\+\d+$')

def inside(o, b): return b[0]-2 <= (o['x0']+o['x1'])/2 <= b[2]+2 and b[1]-2 <= (o['top']+o['bottom'])/2 <= b[3]+2

def prepare(pdf_path):
    import pdfplumber, pypdfium2 as pdfium
    TEMP.mkdir(parents=True, exist_ok=True); uploads = {}
    render = pdfium.PdfDocument(Path(pdf_path).read_bytes()); blocks = []
    with pdfplumber.open(pdf_path) as pdf:
        for i, page in enumerate(pdf.pages):
            tables = page.find_tables()
            items = []
            for t in tables: items.append((t.bbox[1], 'table', [[(c or '').replace('\n', ' ').strip() for c in r] for r in t.extract()]))
            pics = [im for im in page.images if (im['x1']-im['x0']) > 40 and (im['bottom']-im['top']) > 40]
            if pics:
                pil = render[i].render(scale=2).to_pil()
                for im in pics:
                    crop = pil.crop((int(im['x0']*2), int(im['top']*2), int(im['x1']*2), int(im['bottom']*2)))
                    buf = io.BytesIO(); crop.save(buf, format='WEBP', quality=90); data = buf.getvalue()
                    name = hashlib.sha256(data).hexdigest() + '.webp'; pointer = ASSETS / (name + '.asset.json')
                    if not pointer.exists():
                        (TEMP/name).write_bytes(data); uploads[name] = {'file': str(TEMP/name), 'pointer': str(pointer)}
                    items.append((im['top'], 'img', {'name': name, 'w': crop.width, 'h': crop.height}))
            for ln in page.extract_text_lines():
                if any(inside(ln, t.bbox) for t in tables): continue
                items.append((ln['top'], 'line', ln['text'].strip()))
            items.sort(key=lambda x: x[0])
            for _, kind, val in items: blocks.append([kind, val, i+1])
    start = next(k for k, b in enumerate(blocks) if b[0] == 'line' and b[1] == 'GP Atlas of Clinical Radiology')
    blocks = [b for b in blocks[start:] if not (b[0] == 'line' and (not b[1] or CHIP.match(b[1])))]
    SRC.write_text(json.dumps(blocks, ensure_ascii=False))
    (TEMP/'uploads.json').write_text(json.dumps(list(uploads.values())))
    print(len(blocks), 'blocks;', len(uploads), 'pictures to upload')

def slug(t): return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')[:60]

def build():
    blocks = json.loads(SRC.read_text()); out = []; toc = []; para = []; table = None
    def flush_p():
        if para: out.append('<p>' + E(' '.join(para)) + '</p>'); para.clear()
    def flush_t():
        nonlocal table
        if table:
            w = max(len(r) for r in table)
            cell = lambda k, c: f'<th>{E(c)}</th>' if k == 0 else f'<td>{E(c)}</td>'
            rows = ''.join('<tr>' + ''.join(cell(k, c) for c in r + ['']*(w-len(r))) + '</tr>' for k, r in enumerate(table))
            out.append('<div class="rad-table"><table>' + rows + '</table></div>'); table = None
    for kind, val, page in blocks:
        if kind == 'table':
            flush_p()
            if table and len(table[0]) == len(val[0]): table += val
            else: flush_t(); table = list(val)
            continue
        if kind == 'img':
            flush_p(); flush_t()
            url = json.loads((ASSETS/(val['name']+'.asset.json')).read_text())['url']
            out.append(f'<figure class="rad-fig"><img src="{url}" width="{val["w"]}" height="{val["h"]}" alt="Radiology illustration" loading="lazy"></figure>'); continue
        flush_t(); t = val
        if H2.match(t) and len(t) < 90:
            flush_p(); i = 's-' + slug(t); toc.append((i, t)); out.append(f'<h2 id="{i}">{E(t)}</h2>')
        elif H3.match(t) and len(t) < 90:
            flush_p(); out.append(f'<h3 id="s-{slug(t)}">{E(t)}</h3>')
        elif re.match(r'^\d+\. \S', t):
            flush_p(); out.append('<p class="rad-step">' + E(t) + '</p>')
        elif t.startswith(('•', '●', '▪', '- ')):
            flush_p(); out.append('<p class="rad-li">' + E(t.lstrip('•●▪- ').strip()) + '</p>')
        else:
            para.append(t)
            if re.search(r'[.:?!]$', t) and len(t) < 70: flush_p()
    flush_p(); flush_t()
    css = ('<style>.rad{min-width:0;overflow-wrap:anywhere}.rad nav{border:1px solid var(--border);border-radius:10px;padding:1rem;margin:1rem 0}'
           '.rad nav a{display:block;margin:.3rem 0;text-decoration:underline}'
           '.rad h2{font-size:1.3rem;font-weight:800;color:var(--primary);border-left:5px solid var(--primary);padding-left:.6rem;margin:2rem 0 .6rem;scroll-margin-top:1rem}'
           '.rad h3{font-size:1.05rem;font-weight:800;color:#0f766e;margin:1.2rem 0 .4rem}.rad p{margin:.5rem 0;line-height:1.6}'
           '.rad .rad-li{padding-left:1.1rem;position:relative}.rad .rad-li:before{content:"•";position:absolute;left:.2rem}'
           '.rad-table{overflow-x:auto;margin:.8rem 0}.rad table{width:100%;min-width:480px;border-collapse:collapse}'
           '.rad th,.rad td{border:1px solid var(--border);padding:.5rem .6rem;text-align:left;vertical-align:top}'
           '.rad th{background:var(--secondary);font-weight:700}.rad tr:nth-child(even) td{background:color-mix(in oklab,var(--primary) 6%,transparent)}'
           '.rad .rad-step{font-weight:600}.rad-fig img{display:block;max-width:100%;height:auto;margin:1rem auto;border-radius:8px}</style>')
    nav = '<nav aria-label="Chapter contents"><b>Contents</b>' + ''.join(f'<a href="#{i}">{E(t)}</a>' for i, t in toc) + '</nav>'
    OUT.write_text(css + '<article class="rad">' + nav + '\n'.join(out) + '</article>')
    print('sections', len(toc), 'tables', sum(o.startswith('<div class="rad-table"') for o in out), 'pictures', sum(o.startswith('<figure') for o in out))

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('--prepare'); a.add_argument('--build', action='store_true'); a = a.parse_args()
    if a.prepare: prepare(a.prepare)
    if a.build: build()
