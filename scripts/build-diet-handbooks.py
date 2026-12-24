#!/usr/bin/env python3
"""Owner handbooks (upload 24 Dec 2026): drafts/chapter-sources/diet-handbooks/*.pdf -> public/chat-guides/<slug>.html.
Deterministic, zero AI, words kept: headings by font size, bullets, ruled tables rebuilt from the PDF's own cells,
page headers/footers dropped, a repeated running heading shown once. Run: python3 scripts/build-diet-handbooks.py"""
import re, html, pathlib, pdfplumber
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'drafts/chapter-sources/diet-handbooks'; OUT = ROOT / 'public/chat-guides'
BOOKS = {
    'therapeutic-diets-volume-1': 'volume-1.pdf',
    'therapeutic-diets-volume-2': 'volume-2.pdf',
    'therapeutic-diets-volume-2a': 'volume-2a.pdf',
    'nutrition-rehabilitation-handbook': 'nutrition-rehabilitation.pdf',
}
STYLE = ('<style>.dh h2{color:#fff;background:#1f6b4a;padding:.4rem .8rem;border-radius:6px;margin-top:2rem}.dh h3{color:#1e2a44;border-bottom:2px solid #1e2a4433;padding-bottom:.2rem;margin-top:1.2rem}'
         '.dh-scroll{overflow-x:auto}.dh table{border-collapse:collapse;width:100%;margin:.6rem 0}.dh th,.dh td{border:1px solid #1e2a4433;padding:.35rem .5rem;vertical-align:top;text-align:left}.dh th{background:#e6f1ec}'
         '.dh-toc{border:1px solid #1e2a4433;border-radius:8px;padding:.8rem 1rem;background:#f4f7f5}.dh-toc ol{columns:2;margin:.4rem 0 0 1.2rem}@media(max-width:640px){.dh-toc ol{columns:1}}.dh-flow{font-weight:600;color:#1f6b4a}</style>')
e = html.escape
BUL = '(cid:127)'
def clean(s): return re.sub(r'\s+', ' ', s.replace(BUL, '·')).strip()
def label(s):
    m = re.match(r'^([A-Z][A-Za-z0-9 ,/&()–-]{2,48}:)(\s.*)$', s)
    return f'<b>{e(m.group(1))}</b>{e(m.group(2))}' if m else e(s)

def convert(pdf_path):
    out, para, items, toc = [], [], [], []
    last_h2 = None; flows = set()
    def flush():
        nonlocal para, items
        if para: out.append(f'<p>{label(clean(" ".join(para)))}</p>'); para = []
        if items: out.append('<ul>' + ''.join(f'<li>{label(clean(i))}</li>' for i in items) + '</ul>'); items = []
    pdf = pdfplumber.open(pdf_path)
    for page in pdf.pages:
        tables = page.find_tables()
        boxes = [t.bbox for t in tables]
        els = [(t.bbox[1], 'table', t) for t in tables]
        for l in page.extract_text_lines():
            if l['top'] > 795 or not l['text'].strip(): continue
            mid = (l['top'] + l['bottom']) / 2
            if any(b[1] - 1 <= mid <= b[3] + 1 for b in boxes): continue
            els.append((l['top'], 'line', l))
        els.sort(key=lambda x: x[0])
        prev_bottom = None; in_bullet = False
        for top, kind, x in els:
            if kind == 'table':
                flush(); rows = [[clean(c or '') for c in r] for r in x.extract()]
                rows = [r for r in rows if any(r)]
                if rows:
                    out.append('<div class="dh-scroll"><table><thead><tr>' + ''.join(f'<th>{e(c)}</th>' for c in rows[0]) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td>{e(c)}</td>' for c in r) + '</tr>' for r in rows[1:]) + '</tbody></table></div>')
                prev_bottom = x.bbox[3]; in_bullet = False; continue
            chars = [c for c in x['chars'] if c['text'].strip() and not c['text'].startswith('(cid')] or x['chars']
            c0 = chars[0]; size = max(c['size'] for c in chars); bold = 'Bold' in c0['fontname']; text = x['text'].strip()
            if text.startswith(BUL + ' ' + BUL) or re.fullmatch(r'\d+', text): continue  # running header / page number
            if 'Times' in c0['fontname']:
                flush(); t = clean(text)
                if t not in flows: flows.add(t); out.append(f'<p class="dh-flow">{e(t)}</p>')
                prev_bottom = x['bottom']; continue
            gap = (top - prev_bottom) if prev_bottom is not None else 99
            if bold and size > 19:
                flush(); out.append(f'<p><b>{e(clean(text))}</b></p>'); in_bullet = False
            elif bold and size >= 13.5:
                flush(); t = clean(text)
                big = size >= 14.5 and not (size < 16.5 and any(c['size'] >= 17 for pg in pdf.pages[1:3] for c in pg.chars if 'Bold' in c['fontname']))
                if big:
                    if t != last_h2: toc.append(t); out.append(f'<h2 id="dh{len(toc)}">{e(t)}</h2>'); last_h2 = t
                else: out.append(f'<h3>{e(t)}</h3>')
                in_bullet = False
            elif bold and 10.9 <= size < 13.5 and len(text) < 90:
                flush(); out.append(f'<h3>{e(clean(text))}</h3>'); in_bullet = False
            elif text.startswith(BUL) or re.match(r'^[•▪■●-]\s', text):
                if para: flush()
                items.append(re.sub(r'^(\(cid:127\)|[•▪■●-])\s*', '', text)); in_bullet = True
            elif in_bullet and gap < size * 0.9 and items:
                items[-1] += ' ' + text
            else:
                if items or gap > size * 0.95: flush()
                in_bullet = False
                para.append(f'{text}')
            prev_bottom = x['bottom']
        flush()
    return out, toc

def build(slug, name):
    out, toc = convert(SRC / name)
    contents = ('<nav class="dh-toc"><b>Contents</b><ol>' + ''.join(f'<li><a href="#dh{i+1}">{e(re.sub(r"^[0-9]+[.] ", "", t))}</a></li>' for i, t in enumerate(toc)) + '</ol></nav>') if len(toc) > 2 else ''
    first = next((i for i, b in enumerate(out) if b.startswith('<h2')), 0)
    page = '<!--owner-full-chapter-->' + STYLE + '<div class="dh">' + '\n'.join(out[:first]) + contents + '\n'.join(out[first:]) + '</div>\n'
    (OUT / f'{slug}.html').write_text(page, encoding='utf-8')
    return page, toc

if __name__ == '__main__':
    for slug, name in BOOKS.items():
        page, toc = build(slug, name)
        print(slug, len(page), 'bytes;', len(toc), 'sections;', page.count('<table>'), 'tables;', page.count('<li>'), 'bullets')
