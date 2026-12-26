#!/usr/bin/env python3
"""Owner signs documents with their pictures in place. Deterministic, no model calls, no rewriting.

  --extract <uploads dir> <work dir>   read the three signs PDFs: every embedded picture (deduplicated by SHA-256)
                                       and every text line with its position -> <work>/layout.json, <work>/img, <work>/batch.json
  --build <work dir>                   write public/chat-guides/<slug>.html from layout.json and the CDN pointers
                                       in src/assets/signs-upload (created with `lovable-assets create --batch <work>/batch.json`)

Every text line of a page is kept in reading order; only the browser print header and footer (date/title line,
chat address and page count) are left out, they stay in the text-only source pages. A picture sits where it sits on
the page. In picture grids the words under each picture, within that picture's column, become its caption.
"""
import sys, json, re, html, hashlib
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
PTR = ROOT / 'src/assets/signs-upload'
OUT = ROOT / 'public/chat-guides'
DOCS = [
  ('clinical-signs-illustrated-atlas-pictures', 'Illustrated_Medical_Signs_Atlas.pdf', 'Illustrated Medical Signs Atlas – with pictures'),
  ('clinical-signs-volumes-pictures-1', 'Volumes_signs.pdf', 'Grand Illustrated Atlas of Clinical Signs – volumes with pictures (1)'),
  ('clinical-signs-volumes-pictures-2', 'Volumes_signs_2.pdf', 'Grand Illustrated Atlas of Clinical Signs – volumes with pictures (2)'),
]
TEXT_PAGES = [
  ('clinical-signs-master-catalogue', 'Master Catalogue of Clinical, Radiological, Pathological and Specialty Signs'),
  ('clinical-signs-illustrated-upload', 'Illustrated Medical Signs Atlas – source text'),
  ('clinical-signs-volume-8', 'Grand Illustrated Atlas of Clinical Signs – Volume 8 – source text'),
]
E = html.escape
HEAD = re.compile(r'^(Part|Volume|Chapter|Section|Batch)\s+[\dIVXL]+\b|^\d{1,3}\.\s+[A-Z]')
FURN = re.compile(r'^\d{2}/\d{2}/\d{4}, \d{2}:\d{2}|^https?://chatgpt\.com/')

def extract(up, work):
    import pdfplumber
    work = Path(work); (work / 'img').mkdir(parents=True, exist_ok=True)
    layout, batch, seen = {}, [], set()
    for slug, name, _ in DOCS:
        pages = []
        with pdfplumber.open(str(Path(up) / name)) as pdf:
            for pg in pdf.pages:
                ims = []
                for im in pg.images:
                    raw = im['stream'].rawdata
                    if len(raw) < 3000 or raw[:3] != b'\xff\xd8\xff': continue
                    h = hashlib.sha256(raw).hexdigest()
                    if h not in seen:
                        seen.add(h); f = work / 'img' / f'{h[:20]}.jpg'; f.write_bytes(raw)
                        batch.append({'file': str(f), 'pointer': str(work / 'pointers' / f'{h[:20]}.jpg.asset.json')})
                    w, hh = im.get('srcsize', (0, 0))
                    ims.append({'h': h[:20], 'x0': im['x0'], 'x1': im['x1'], 'top': im['top'], 'bottom': im['bottom'], 'w': int(w), 'ht': int(hh)})
                lines = {}
                for wd in pg.extract_words(keep_blank_chars=False, x_tolerance=2, y_tolerance=3):
                    key = next((k for k in lines if abs(k - wd['top']) <= 3), None)
                    if key is None: key = wd['top']; lines[key] = []
                    lines[key].append(wd)
                out = []
                for top in sorted(lines):
                    ws = sorted(lines[top], key=lambda w: w['x0']); segs = []
                    for w in ws:
                        if segs and w['x0'] - segs[-1]['x1'] <= 14: segs[-1]['t'] += ' ' + w['text']; segs[-1]['x1'] = w['x1']
                        else: segs.append({'t': w['text'], 'x0': w['x0'], 'x1': w['x1']})
                    out.append({'top': top, 'segs': segs})
                pages.append({'w': pg.width, 'images': ims, 'lines': out})
        layout[slug] = pages
        print(name, 'pages', len(pages), 'pictures', sum(len(p['images']) for p in pages), flush=True)
    (work / 'layout.json').write_text(json.dumps(layout))
    (work / 'batch.json').write_text(json.dumps(batch))
    print('unique pictures', len(batch))

def rows_of(images):
    rows = []
    for im in sorted(images, key=lambda i: (i['top'], i['x0'])):
        for r in rows:
            # Same row = tops close together; clipped boxes can overlap the row below, so overlap alone is not used.
            if abs(im['top'] - r['top']) <= 25: r['ims'].append(im); r['bottom'] = max(r['bottom'], im['bottom']); break
        else: rows.append({'top': im['top'], 'bottom': im['bottom'], 'ims': [im]})
    for r in rows:
        r['ims'].sort(key=lambda i: i['x0'])
        # Clipped pictures report a taller box than is drawn, so captions start under the shortest picture of the row.
        r['cap_from'] = min(i['bottom'] for i in r['ims']) - 4
    return rows

def build(work):
    layout = json.loads((Path(work) / 'layout.json').read_text())
    url = {p.name.split('.')[0]: json.loads(p.read_text())['url'] for p in PTR.glob('*.asset.json')}
    report = {}
    for slug, name, title in DOCS:
        body, toc, n_img, n_words, missing = [], [], 0, 0, 0
        para, table = [], []
        def flush():
            nonlocal para, table
            if para: body.append('<p>' + '<br>'.join(E(x) for x in para) + '</p>'); para = []
            if table:
                cols = max(len(r) for r in table)
                body.append('<div class="source-table"><table>' + ''.join('<tr>' + ''.join(f'<td>{E(c)}</td>' for c in r + [''] * (cols - len(r))) + '</tr>' for r in table) + '</table></div>'); table = []
        last_short = ''
        # Stack the pages into one column so a caption that runs over a page break stays with its picture.
        flat = {'w': layout[slug][0]['w'] if layout[slug] else 595, 'images': [], 'lines': []}; off = 0.0
        prompt = False
        for pg0 in layout[slug]:
            ls = []
            for l in pg0['lines']:
                t = ' '.join(x['t'] for x in l['segs']).strip()
                # The owner's own prompts are the only words left out: "You said:" up to "ChatGPT said:", and a lone "go".
                if t == 'You said:': prompt = True; continue
                if t == 'ChatGPT said:': prompt = False; continue
                if prompt or FURN.match(t) or t.lower() == 'go': continue
                ls.append(l)
            tops = [l['top'] for l in ls] + [i['top'] for i in pg0['images']]
            if not tops: continue
            base = min(tops); end = max([l['top'] + 12 for l in ls] + [i['bottom'] for i in pg0['images']])
            flat['lines'] += [{'top': l['top'] - base + off, 'segs': l['segs']} for l in ls]
            flat['images'] += [dict(i, top=i['top'] - base + off, bottom=i['bottom'] - base + off) for i in pg0['images']]
            off += end - base + 14
        for pno, pg in [(0, flat)]:
            lines = pg['lines']
            rows = rows_of(pg['images'])
            margin = min([sg['x0'] for l in lines for sg in l['segs']] or [45.0]) - 1
            used = set()
            # Grid captions: words under a row of two or more pictures, inside one picture's column, before the next row or heading.
            for ri, r in enumerate(rows):
                k = len(r['ims']); r['caps'] = [[] for _ in r['ims']]
                if k < 2: continue
                # Captions follow the document's three-column text grid from the left text margin; clipped picture boxes do not.
                left = margin; width = (pg['w'] - 2 * left) / (2 if k == 2 and r['ims'][1]['x0'] > pg['w'] * 0.45 else max(k, 3))
                limit = min(r['cap_from'] + 100, rows[ri + 1]['cap_from'] if ri + 1 < len(rows) else 1e9)
                for li, l in enumerate(lines):
                    if li in used or l['top'] < r['cap_from'] or l['top'] >= limit: continue
                    text = ' '.join(s['t'] for s in l['segs'])
                    if HEAD.match(text): break
                    cells = [max(0, int((s['x0'] + 2 - left) // width)) for s in l['segs']]
                    if any(c >= k for c in cells): break
                    if any(s['x1'] > left + (c + 1) * width + 12 for s, c in zip(l['segs'], cells)) or len(set(cells)) != len(cells): break
                    for s, c in zip(l['segs'], cells): r['caps'][c].append(s['t'])
                    used.add(li)
            items = [('row', r['top'], r) for r in rows] + [('line', l['top'], l) for i, l in enumerate(lines) if i not in used]
            for kind, _, x in sorted(items, key=lambda t: t[1]):
                if kind == 'line':
                    cells = [s['t'] for s in x['segs']]; text = ' '.join(cells); n_words += len(text.split())
                    if len(cells) > 1: 
                        if para: flush()
                        table.append(cells); continue
                    if table: flush()
                    if HEAD.match(text) and len(text) < 110:
                        flush(); i = len(toc) + 1; toc.append((i, text)); body.append(f'<h2 id="section-{i}">{E(text)}</h2>'); last_short = text
                    else:
                        para.append(text)
                        if len(text.split()) <= 7 and not text.rstrip().endswith('.'): last_short = text
                else:
                    flush(); figs = []
                    for im, cap in zip(x['ims'], x['caps']):
                        u = url.get(im['h'])
                        if not u: missing += 1; continue
                        n_img += 1; n_words += sum(len(c.split()) for c in cap)
                        name_ = cap[0] if cap else (last_short or title)
                        size = f' width="{im["w"]}" height="{im["ht"]}"' if im['w'] and im['ht'] else ''
                        figs.append(f'<figure><img src="{u}"{size} alt="{E(name_)}" loading="lazy" decoding="async">' + (f'<figcaption><strong>{E(cap[0])}</strong>' + (f'<br>{E(" ".join(cap[1:]))}' if len(cap) > 1 else '') + '</figcaption>' if cap else '') + '</figure>')
                    if figs: body.append(f'<div class="sign-row" data-n="{len(figs)}">' + ''.join(figs) + '</div>')
        flush()
        nav = '<nav aria-label="Chapter contents"><strong>Contents</strong><ul>' + ''.join(f'<li><a href="#section-{i}">{E(t)}</a></li>' for i, t in toc) + '</ul></nav>' if toc else ''
        style = '<style>.edu{overflow-wrap:anywhere}.edu h2{background:#14532d;color:white!important;padding:.6rem .8rem;border-radius:6px;margin:1.7rem 0 .7rem}.edu p{margin:.6rem 0}.edu .source-table{overflow-x:auto;margin:.8rem 0}.edu table{border-collapse:collapse;width:100%}.edu td{border:1px solid #94a3b855;padding:.45rem;vertical-align:top}.edu nav{background:#f1f5f9;border:1px solid #cbd5e1;padding:1rem;border-radius:8px}.edu nav ul{columns:2}.edu .sign-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:.8rem;margin:.9rem 0}.edu .sign-row[data-n="1"]{display:block;max-width:440px}.edu .sign-row figure{margin:0;border:1px solid #cbd5e1;border-radius:8px;padding:.4rem;background:#fff}.edu .sign-row img{width:100%;height:auto;border-radius:4px}.edu .sign-row figcaption{font-size:.9rem;margin-top:.35rem}@media(max-width:640px){.edu nav ul{columns:1}}</style>'
        (OUT / f'{slug}.html').write_text(f'<!--owner-full-chapter-->\n{style}<article class="edu"><h1>{E(title)}</h1><p class="note">Owner-supplied teaching document: {E(name)}. Pictures are shown where they sit in the document.</p>{nav}{"".join(body)}</article>\n')
        report[slug] = {'pictures': n_img, 'missing_pointers': missing, 'words': n_words, 'sections': len(toc)}
    # Chapter front page: every signs document in one list, plus the three separately supplied sign pictures.
    extra = ROOT / 'src/assets/clinical-signs'
    pics = [(json.loads(f.read_text())['url'], f.name.split('.')[0].replace('-', ' ').capitalize()) for f in sorted(extra.glob('*.asset.json'))] if extra.exists() else []
    links = [(sl, t, f"{report[sl]['pictures']} pictures") for sl, _, t in DOCS] + [(sl, t, 'text') for sl, t in TEXT_PAGES if (OUT / f'{sl}.html').exists()]
    figs = ''.join(f'<figure><img src="{u}" alt="{E(c)}" loading="lazy" decoding="async"><figcaption><strong>{E(c)}</strong></figcaption></figure>' for u, c in pics)
    (OUT / 'clinical-signs-compendium.html').write_text('<!--owner-full-chapter-->\n<style>.edu .sign-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:.8rem;margin:.9rem 0}.edu .sign-row figure{margin:0;border:1px solid #cbd5e1;border-radius:8px;padding:.4rem;background:#fff}.edu .sign-row img{width:100%;height:auto;border-radius:4px}.edu ul.docs{list-style:none;padding:0}.edu ul.docs li{margin:.5rem 0;padding:.6rem .8rem;border:1px solid #cbd5e1;border-radius:8px}</style><article class="edu"><h2>Signs documents</h2><ul class="docs">'
        + ''.join(f'<li><a href="/guide/{sl}"><strong>{E(t)}</strong></a> · {n}</li>' for sl, t, n in links) + '</ul>'
        + (f'<h2>Additional sign pictures</h2><div class="sign-row">{figs}</div>' if figs else '') + '</article>\n')
    print(json.dumps(report, indent=1))

if __name__ == '__main__':
    if sys.argv[1] == '--extract': extract(sys.argv[2], sys.argv[3])
    elif sys.argv[1] == '--build': build(sys.argv[2])
