#!/usr/bin/env python3
"""Owner diet articles (upload 25 Dec 2026): drafts/chapter-sources/diet-handbooks/{booklet,clinical-guide,expanded-article,
illustrated-article}.pdf -> public/chat-guides/<slug>.html. Deterministic, zero AI, every word kept in source order:
headings by font size, bold lead-ins kept bold, ruled tables rebuilt from the PDF's own cells, page footers dropped.
Pictures: the documents carry no captions and reuse one picture under several diets, so a picture is shown only under a
heading that names the diet it depicts (ALLOW); the rest are printed as omitted. Run: python3 scripts/build-diet-articles.py"""
import re, html, json, pathlib, pdfplumber, importlib.util
ROOT = pathlib.Path(__file__).resolve().parent.parent
_s = importlib.util.spec_from_file_location('dh', ROOT / 'scripts/build-diet-handbooks.py'); dh = importlib.util.module_from_spec(_s); _s.loader.exec_module(dh)
SRC, OUT, STYLE = dh.SRC, dh.OUT, dh.STYLE
PLATES = ROOT / 'src/assets/diet-plates'
BOOKS = {
    'therapeutic-diets-booklet': 'booklet.pdf',
    'therapeutic-diets-clinical-guide': 'clinical-guide.pdf',
    'therapeutic-diets-expanded-article': 'expanded-article.pdf',
    'therapeutic-diets-illustrated-article': 'illustrated-article.pdf',
}
# picture -> (caption, heading words under which it may be shown). All pictures are illustrations, not patient meals.
PICS = {
    'mediterranean-diet': ('Mediterranean-style meal', r'mediterranean|^therapeutic diets|comprehensive illustrated guide'),
    'dash-style-diet': ('DASH-style foods', r'dash|heart health'),
    'low-sodium-meal': ('Low-sodium meal', r'sodium|salt'),
    'balanced-diabetes-plate': ('Balanced plate for diabetes', r'diabet'),
    'renal-meal-example': ('Example meal for a kidney diet', r'renal|kidney'),
    'low-glycaemic-index-meal': ('Low-glycaemic-index meal', r'glycaemic|low-gi'),
    'high-fibre-meal': ('High-fibre foods', r'high-fibre|gastrointestinal'),
    'portion-controlled-meal': ('Portion-controlled meal', r'energy-restricted|weight[ -]management'),
    'balanced-wholefood-meal': ('Balanced wholefood plant meal', r'plant-based'),
    'dairy-food-example': ('Dairy food example', r'lactose'),
    'ketogenic-meal': ('Ketogenic meal', r'ketogenic|specialist diets'),
    'high-protein-meal': ('High-protein, high-energy foods', r'high-protein|nutritional rehabilitation'),
    'purine-aware-meal': ('Purine-aware meal', r'purine'),
    'pureed-texture': ('Pureed texture', r'texture'),
    'soft-bite-sized-texture': ('Soft and bite-sized texture', r'texture'),
    'clear-fluids': ('Clear fluids', r'clear'),
}
# (page, order on page) -> picture, identified once by comparing each page picture with the owner's named picture files.
PLACE = json.loads((ROOT / 'scripts/diet-article-pictures.json').read_text())
e = html.escape
BUL = '(cid:127)'
FIG_STYLE = '<style>.dh figure.dp{margin:.6rem 0;max-width:260px}.dh figure.dp img{width:100%;max-width:260px;height:auto;border-radius:6px;border:1px solid #1e2a4422}.dh figure.dp figcaption{font-size:.8rem;color:#445}</style>'

def url(pic): return json.loads((PLATES / f'{pic}.jpg.asset.json').read_text())['url']
def figure(pic):
    cap = PICS[pic][0]
    return f'<figure class="dp" data-diet-plate="{pic}"><img src="{url(pic)}" alt="{e(cap)} (illustration)" width="318" height="289" loading="lazy"/><figcaption>{e(cap)} — illustrative example, not a diet prescription.</figcaption></figure>'

def runs(line):
    """words of one line -> html with bold runs kept"""
    out, cur, curb = [], [], None
    for w in line:
        b = 'Bold' in w['fontname']
        if b != curb and cur: out.append((curb, ' '.join(cur))); cur = []
        curb = b; cur.append(w['text'])
    if cur: out.append((curb, ' '.join(cur)))
    return ' '.join(f'<b>{e(t)}</b>' if b else e(t) for b, t in out)

def convert(slug, pdf_path):
    out, para, items, toc, omitted = [], [], [], [], []
    head = ''
    def flush():
        nonlocal para, items
        if para: out.append('<p>' + re.sub(r'</b> <b>', ' ', ' '.join(para)) + '</p>'); para = []
        if items: out.append('<ul>' + ''.join(f'<li>{re.sub("</b> <b>", " ", i)}</li>' for i in items) + '</ul>'); items = []
    pdf = pdfplumber.open(pdf_path)
    for page in pdf.pages:
        tables = page.find_tables(); boxes = [t.bbox for t in tables]
        els = [(t.bbox[1], 'table', t) for t in tables]
        imgs = sorted(page.images, key=lambda i: i['top'])
        want = PLACE[slug].get(str(page.page_number), [])
        assert len(imgs) == len(want), (slug, page.page_number, len(imgs), want)
        for im, pic in zip(imgs, want): els.append((im['top'], 'img', pic))
        words = page.extract_words(extra_attrs=['fontname', 'size'], use_text_flow=False)
        lines = []
        for w in sorted(words, key=lambda w: (round(w['top']), w['x0'])):
            mid = (w['top'] + w['bottom']) / 2
            if any(b[1] - 1 <= mid <= b[3] + 1 for b in boxes): continue
            if lines and abs(lines[-1][0]['top'] - w['top']) < 3: lines[-1].append(w)
            else: lines.append([w])
        for l in lines: l.sort(key=lambda w: w['x0']); els.append((min(w['top'] for w in l), 'line', l))
        els.sort(key=lambda x: x[0])
        prev_bottom = None; in_bullet = False
        for top, kind, x in els:
            if kind == 'table':
                flush(); rows = [[dh.clean(c or '') for c in r] for r in x.extract()]; rows = [r for r in rows if any(r)]
                if rows:
                    out.append('<div class="dh-scroll"><table><thead><tr>' + ''.join(f'<th>{e(c)}</th>' for c in rows[0]) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td>{e(c)}</td>' for c in r) + '</tr>' for r in rows[1:]) + '</tbody></table></div>')
                prev_bottom = x.bbox[3]; in_bullet = False; continue
            if kind == 'img':
                flush(); in_bullet = False
                if re.search(PICS[x][1], head, re.I): out.append(figure(x))
                else:
                    # Preserve every supplied picture, but never imply a mismatched meal is the prescription.
                    out.append('<p><small>Illustration retained in its original source position; it is not a condition-specific food prescription.</small></p>' + figure(x))
                continue
            w0 = x[0]; size = max(w['size'] for w in x); bold = 'Bold' in w0['fontname']; text = ' '.join(w['text'] for w in x)
            bottom = max(w['bottom'] for w in x); gap = (top - prev_bottom) if prev_bottom is not None else 99
            bullet = text.startswith(BUL) or 'Zapf' in w0['fontname']
            if bold and size >= 20:
                flush(); out.append(f'<p><b>{e(text)}</b></p>'); head = (head + ' ' + text) if out[-2:-1] and out[-2].startswith('<p><b>') and not toc else text; in_bullet = False
            elif bold and size >= 13.5:
                flush(); toc.append(text); out.append(f'<h2 id="dh{len(toc)}">{e(text)}</h2>'); head = text; in_bullet = False
            elif bold and size >= 11.5:
                flush(); out.append(f'<h3>{e(text)}</h3>'); in_bullet = False
            elif bullet:
                flush() if para else None
                items.append(runs(x[1:] if (x[0]['text'] == BUL or 'Zapf' in x[0]['fontname']) else x).removeprefix(e(BUL)).strip()); in_bullet = True
            elif in_bullet and gap < 6 and items:
                items[-1] += ' ' + runs(x)
            else:
                if items or gap > 6: flush()
                in_bullet = False; para.append(runs(x))
            prev_bottom = bottom
        flush()
    return out, toc, omitted

def build(slug, name):
    out, toc, omitted = convert(slug, SRC / name)
    contents = '<nav class="dh-toc"><b>Contents of this chapter</b><ol>' + ''.join(f'<li><a href="#dh{i+1}">{e(re.sub(r"^[0-9]+[.] ", "", t))}</a></li>' for i, t in enumerate(toc)) + '</ol></nav>'
    first = next(i for i, b in enumerate(out) if b.startswith('<h2'))
    page = '<!--owner-full-chapter-->' + STYLE + FIG_STYLE + '<div class="dh">' + '\n'.join(out[:first]) + contents + '\n'.join(out[first:]) + '</div>\n'
    import subprocess
    text = subprocess.check_output(['pdftotext', '-layout', str(SRC / name), '-'], text=True)
    page += '<details class="dh"><summary>Complete supplied text — source transcript</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere;font:inherit">' + e(text) + '</pre></details>'
    (OUT / f'{slug}.html').write_text(page, encoding='utf-8')
    return page, toc, omitted

if __name__ == '__main__':
    for slug, name in BOOKS.items():
        page, toc, omitted = build(slug, name)
        print(slug, len(page), 'bytes;', len(toc), 'sections;', page.count('<table>'), 'tables;', page.count('<figure'), 'pictures shown;', len(omitted), 'omitted')
        for o in omitted: print('   omitted p%d %s under "%s"' % o)
