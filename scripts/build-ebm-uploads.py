#!/usr/bin/env python3
"""Owner EBM and medical statistics uploads -> parts of the Medical Statistics chapter. Deterministic, no model calls,
no rewriting: every kept line of the source appears in the same order.

  --extract <uploads dir> <work dir>   read the four PDFs: text lines with position, size and bold runs, ruled tables,
                         pictures -> drafts/chapter-sources/ebm-uploads/layout.json (kept in the project, so a rebuild
                         needs no upload), <work>/img, <work>/batch.json (`lovable-assets create --batch`, then copy
                         <work>/pointers/*.asset.json to src/assets/ebm-upload)
  --build                write public/chat-guides/<slug>.html, public/chat-guides/ebm-term-index.json and
                         docs/audits/ebm-uploads-20261226.json

Left out, and counted in the audit: the owner's typed requests, the chat page header/footer (page count, address,
"Take your curiosity further", "Scan to get the ChatGPT app"), chat interface labels and dead download chips, and the
blurred page-shadow images of the chat export. Checked corrections live in FIXES and are shown with a visible note.
"""
import sys, json, re, html, hashlib, io
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'drafts/chapter-sources/ebm-uploads'
PTR = ROOT / 'src/assets/ebm-upload'
OUT = ROOT / 'public/chat-guides'
AUDIT = ROOT / 'docs/audits/ebm-uploads-20261226.json'
E = html.escape
# slug, file, title, kind (word = Word export, chat = chat print, print = typeset booklet), id prefix
DOCS = [
  ('ebm-statistics-definitions-upload', 'Ebmmedstats.pdf', 'EBM and Medical Statistics – definitions, terms, statistical tests, hypothesis testing and values', 'word', 'def'),
  ('ebm-practical-booklet-upload', 'EBM_Booklet_Preparation.pdf', 'Evidence-Based Medicine – practical booklet: definition, scope, applications, terminology and methodology', 'chat', 'ebm'),
  ('medical-statistics-textbook-upload', 'Medical_Statistics_Booklet.pdf', 'Medical Statistics – full article: definitions, methodology, terminology, tests, calculations and examples', 'chat', 'art'),
  ('medical-statistics-practical-booklet', 'Medical_Statistics_Practical_Booklet_3.pdf', 'Medical Statistics – practical clinical booklet: concepts, tests, interpretation and worked examples', 'print', 'bk'),
]
# (slug, exact source text, corrected text, reason) — only errors confirmed by recalculation or a standard definition.
FIXES = []
# Stacked fraction fragments exactly as they print (joined with ' | ') -> the formula written on one line.
FORMULAS = {}
FORMULA_FILE = ROOT / 'scripts/ebm_upload_formulas.json'
if FORMULA_FILE.exists(): FORMULAS = json.loads(FORMULA_FILE.read_text())
FIX_FILE = ROOT / 'scripts/ebm_upload_fixes.json'
if FIX_FILE.exists(): FIXES = [tuple(x) for x in json.loads(FIX_FILE.read_text())]

CHAT_FURN = re.compile(r'^(\d+ ?/ ?\d+$|https?://chatgpt\.com|Take your curiosity further$|Scan to get the ChatGPT app$)')
CHAT_UI = re.compile(r'^(Worked for \d+s|Thought for .*|Writing|PDF prepared|Download .{3,60}|[\w-]+\.pdf)$')
CHAT_TITLE = {'ebm-practical-booklet-upload': 'EBM Booklet Preparation', 'medical-statistics-textbook-upload': 'Medical Statistics Booklet'}
SYMBOL = dict(zip('abcdglmnprstxyzDSW', 'αβχδγλμνπρστξψζΔΣΩ')); SYMBOL.update({'ﬁ': '→', '-': '−', '(cid:214)': '√'})
PRINT_FURN = re.compile(r'^MEDICAL STATISTICS — PRACTICAL CLINICAL BOOKLET( Page \d+)?$|^Page \d+$')

def extract(up, work):
    import pdfplumber
    work = Path(work); (work / 'img').mkdir(parents=True, exist_ok=True)
    layout, batch, seen, sha = {}, [], set(), {}
    for slug, name, _, kind, _ in DOCS:
        pages = []
        sha[slug] = hashlib.sha256((Path(up) / name).read_bytes()).hexdigest()
        with pdfplumber.open(str(Path(up) / name)) as pdf:
            for pg in pdf.pages:
                if kind == 'print':  # Greek letters set in the Symbol font come out as Latin letters, tick boxes as n
                    for ch in pg.chars:
                        if 'Dingbats' in ch['fontname'] and ch['text'] == 'n': ch['text'] = '☐'
                        if ch['fontname'].endswith('Symbol') and ch['text'] in SYMBOL: ch['text'] = SYMBOL[ch['text']]
                tables = []
                if kind != 'chat':
                    for t in pg.find_tables():
                        rows = [[(c or '').replace('\n', ' ').strip() for c in r] for r in t.extract()]
                        if kind == 'print':
                            # Cells that overflow their column overlap on the page; each cell is drawn as one string, so
                            # the strings are read in drawing order and placed by where they start.
                            fixed = []
                            for r in t.rows:
                                cells = [c for c in r.cells if c]; b = r.bbox; row = [[] for _ in cells]; cur = None; px = None; py = None; ci = 0; pad = None
                                for ch in pg.chars:
                                    if not (b[0] - 1 <= ch['x0'] <= b[2] + 200 and b[1] - 1 <= ch['top'] and ch['bottom'] <= b[3] + 1): continue
                                    if pad is None: pad = ch['x0'] - cells[0][0]
                                    starts = [i for i, c in enumerate(cells) if i > ci and abs(ch['x0'] - (c[0] + pad)) < 0.8 and ch['text'].strip()]
                                    if px is None or ch['x0'] < px - 1 or ch['x0'] - px > 20 or abs(ch['top'] - py) > 2 or (starts and abs(ch['top'] - py) <= 2):
                                        ci = max([i for i, c in enumerate(cells) if ch['x0'] >= c[0] - 1] or [0]); cur = [ch['text']]; row[ci].append(cur)
                                    else: cur.append(ch['text'])
                                    px, py = ch['x1'], ch['top']
                                fr = [' '.join(''.join(x).strip() for x in c).replace('(cid:127)', '•').strip() for c in row]
                                for i in range(1, len(fr)):
                                    if fr[i].startswith(')'): fr[i - 1] += ')'; fr[i] = fr[i][1:].strip()
                                ex = rows[len(fixed)] if len(fixed) < len(rows) else fr
                                # a row whose columns could not be told apart keeps the plain extraction
                                fixed.append(ex if sum(not c for c in fr) > sum(not c for c in ex) else fr)
                            # The drawn strings can run past the table edge, where the plain extraction cuts them off, so they may be longer.
                            if sum(len(' '.join(r).replace(' ', '')) for r in fixed) >= sum(len(' '.join(r).replace(' ', '')) for r in rows): rows = fixed
                            else: print('  table kept as extracted (character count differs) on page', pg.page_number)
                        if rows and max(len(r) for r in rows) >= 2: tables.append({'bbox': list(t.bbox), 'rows': rows})
                def in_table(w):
                    if kind == 'print': return any(b['bbox'][0] - 1 <= w['x0'] and b['bbox'][1] - 1 <= w['top'] and w['bottom'] <= b['bbox'][3] + 1 for b in tables)
                    return any(b['bbox'][0] - 1 <= w['x0'] and w['x1'] <= b['bbox'][2] + 1 and b['bbox'][1] - 1 <= w['top'] and w['bottom'] <= b['bbox'][3] + 1 for b in tables)
                ims = []
                for im in pg.images:
                    w, h = im['x1'] - im['x0'], im['bottom'] - im['top']
                    if w >= pg.width * 0.9 and h >= pg.height * 0.75: continue  # page shadow of the chat print
                    if w < 40 or h < 40: continue
                    raw = im['stream'].rawdata
                    if raw[:3] == b'\xff\xd8\xff': data, ext = raw, 'jpg'
                    else:
                        box = (max(0, im['x0']), max(0, im['top']), min(pg.width, im['x1']), min(pg.height, im['bottom']))
                        buf = io.BytesIO(); pg.crop(box).to_image(resolution=200).original.convert('RGB').save(buf, 'PNG'); data, ext = buf.getvalue(), 'png'
                    hsh = hashlib.sha256(data).hexdigest()[:20]
                    if hsh not in seen:
                        seen.add(hsh); f = work / 'img' / f'{hsh}.{ext}'; f.write_bytes(data)
                        batch.append({'file': str(f), 'pointer': str(work / 'pointers' / f'{hsh}.{ext}.asset.json')})
                    sw, sh = im.get('srcsize', (0, 0))
                    ims.append({'h': hsh, 'x0': im['x0'], 'top': im['top'], 'bottom': im['bottom'], 'w': int(sw), 'ht': int(sh)})
                lines = {}
                for wd in pg.extract_words(keep_blank_chars=False, x_tolerance=2, y_tolerance=3, extra_attrs=['size', 'fontname']):
                    if in_table(wd): continue
                    key = next((k for k in lines if abs(k - wd['top']) <= 3), None)
                    if key is None: key = wd['top']; lines[key] = []
                    lines[key].append(wd)
                out = []
                for top in sorted(lines):
                    ws = sorted(lines[top], key=lambda w: w['x0']); segs = []
                    for w in ws:
                        bold = 'old' in w['fontname']
                        if segs and w['x0'] - segs[-1]['x1'] <= 14:
                            s = segs[-1]; s['x1'] = w['x1']
                            if s['runs'][-1][1] == bold: s['runs'][-1][0] += ' ' + w['text']
                            else: s['runs'].append([w['text'], bold])
                        else: segs.append({'x0': w['x0'], 'x1': w['x1'], 'runs': [[w['text'], bold]]})
                    ln = {'top': top, 'size': round(max(w['size'] for w in ws), 1), 'segs': segs}
                    if any('KaTeX' in w['fontname'] or 'CambriaMath' in w['fontname'] for w in ws): ln['math'] = True
                    out.append(ln)
                pages.append({'w': pg.width, 'images': ims, 'lines': out, 'tables': tables})
        layout[slug] = pages
        print(name, 'pages', len(pages), 'pictures', sum(len(p['images']) for p in pages), 'ruled tables', sum(len(p['tables']) for p in pages), flush=True)
    layout['_sha256'] = sha; SRC.mkdir(parents=True, exist_ok=True)
    (SRC / 'layout.json').write_text(json.dumps(layout)); (work / 'batch.json').write_text(json.dumps(batch))
    print('unique pictures', len(batch))

def seg_text(s): return ' '.join(r[0] for r in s['runs']).replace('(cid:127)', '•')
def line_text(l): return ' '.join(seg_text(s) for s in l['segs']).strip()
def runs_html(runs):
    out = ''
    for t, b in runs:
        if out and not re.match(r'^[,.;:)\]?!]', t): out += ' '
        out += ('<strong>' + E(t) + '</strong>') if b else E(t)
    return out.replace('(cid:127)', '•')
def all_bold(l): return all(b for s in l['segs'] for _, b in s['runs'])

def classify(kind, l, text):
    """h2 / h3 / None for a single-cell line."""
    sz, bold = l['size'], all_bold(l)
    if not bold or len(text) > 150: return None
    if kind == 'chat': return 'h2' if sz >= 14.5 else 'h3' if sz >= 12.5 else None
    if kind == 'print': return 'h2' if sz >= 15 else 'h3' if sz >= 12 else None
    letters = [c for c in text if c.isalpha()]
    upper = letters and sum(c.isupper() for c in letters) / len(letters) > 0.85
    if re.match(r'^(Chapter|CHAPTER|PART|Part)\b', text) or (upper and len(letters) > 6): return 'h2'
    if re.match(r'^(\d+\.|[A-Z]\.)\s+\S', text) and not text.rstrip().endswith('.'): return 'h3'
    return None

def build():
    layout = json.loads((SRC / 'layout.json').read_text())
    url = {p.name.split('.')[0]: json.loads(p.read_text())['url'] for p in PTR.glob('*.asset.json')} if PTR.exists() else {}
    audit, index = [], {}
    def add_term(term, slug, anchor, where):
        t = re.sub(r'\s+', ' ', re.sub(r'^(CHAPTER|Chapter|PART|Part)\s+[\dIVXL]+[.:]?\s*|^\d+(\.\d+)*[.)]?\s+|^[A-Z]\.\s+', '', term)).strip(' :.–-')
        if not (2 < len(t) <= 70) or len(t.split()) > 8 or not re.search(r'[A-Za-z]{3}', t): return
        if re.match(r'^(Examples?|Uses?|Advantages|Disadvantages|Limitations|Interpretation|Formula|Contents|Important|Note|Summary|Introduction|Definition|Answer|Question|Step \d+|Clinical example|Worked example|Key points?)\b.{0,3}$', t, re.I): return
        key = re.sub(r'[^a-z0-9]+', ' ', re.sub(r'\([^)]*\)', '', t.lower())).strip()
        if len(key) < 3: return
        e = index.setdefault(key, {'term': t[0].upper() + t[1:] if t.isupper() is False else t.capitalize(), 'at': []})
        if not any(a['slug'] == slug and a['id'] == anchor for a in e['at']) and sum(a['slug'] == slug for a in e['at']) < 3: e['at'].append({'slug': slug, 'id': anchor, 'in': where})
    for slug, name, title, kind, pre in DOCS:
        fixes = [f for f in FIXES if f[0] == slug]; fixed = set()
        body, toc, n_img, kept_words, dropped, missing = [], [], 0, 0, {'prompt': 0, 'furniture': 0, 'interface': 0}, 0
        counter = {'n': 0}
        def nid(): counter['n'] += 1; return f'{pre}-{counter["n"]}'
        def fx(h):
            for i, (_, a, b, why) in enumerate(fixes):
                if E(a) in h:
                    h = h.replace(E(a), f'{E(b)} <span class="fix-note">[corrected from “{E(a)}” – {E(why)}]</span>', 1); fixed.add(i)
            return h
        # stack the pages into one column
        items, off, prompt, first = [], 0.0, False, True
        for pg in layout[slug]:
            keep = []
            for l in pg['lines']:
                t = line_text(l)
                if kind == 'chat':
                    if t == 'You': prompt = True; dropped['prompt'] += 1; continue
                    if t == 'ChatGPT': prompt = False; continue
                    if prompt: dropped['prompt'] += 1; continue
                    if CHAT_FURN.match(t) or (l['top'] < 30 and l['size'] <= 9.5) or (l['size'] <= 8.5 and 'chatgpt.com' in t): dropped['furniture'] += 1; continue
                    if CHAT_UI.match(t) or (t == CHAT_TITLE.get(slug) and l['top'] < 70): dropped['interface'] += 1; continue
                elif kind == 'print':
                    if PRINT_FURN.match(t): dropped['furniture'] += 1; continue
                else:
                    if (first and re.match(r'^write a chapter|^various values in EMB', t)) or t.startswith('add rearch types, studies and reading'): dropped['prompt'] += 1; continue
                    if re.match(r'^\d{1,3}$', t) and l['top'] > 760: dropped['furniture'] += 1; continue
                keep.append(l)
            if keep: first = False
            tops = [l['top'] for l in keep] + [i['top'] for i in pg['images']] + [t['bbox'][1] for t in pg['tables']]
            if not tops: continue
            base = min(tops); end = max([l['top'] + l['size'] * 1.3 for l in keep] + [i['bottom'] for i in pg['images']] + [t['bbox'][3] for t in pg['tables']])
            gap0 = 26 if kind != 'print' else 20
            if keep: keep[0] = dict(keep[0], first=True)
            items += [('line', l['top'] - base + off, l) for l in keep] + [('img', i['top'] - base + off, i) for i in pg['images']] + [('tbl', t['bbox'][1] - base + off, t) for t in pg['tables']]
            off += end - base + gap0
        items.sort(key=lambda x: x[1])
        lines = [x[2] for x in items if x[0] == 'line']
        from collections import Counter
        margin = Counter(round(l['segs'][0]['x0']) for l in lines if len(l['segs']) == 1).most_common(1)[0][0]
        xs = sorted(l['segs'][-1]['x1'] for l in lines); right = xs[int(len(xs) * 0.97)]
        blocks = []  # (type, payload)
        formula_words = [0]; unknown = []
        cur = None; prev_top = None; prev = None
        def close():
            nonlocal cur
            if cur: blocks.append(cur); cur = None
        for typ, top, x in items:
            if typ == 'img':
                close(); blocks.append(('img', x)); prev = None; continue
            if typ == 'tbl':
                close(); blocks.append(('table', x['rows'])); prev = None; continue
            l = x; text = line_text(l); sz = l['size']
            gap = top - prev_top if prev is not None else 99; prev_top = top
            if l.get('math') or (cur and cur[0] == 'math' and gap <= 16 and len(text) < 40):
                # Typeset formulas print as stacked fragments; the fragments of one formula are gathered and shown from FORMULAS.
                if cur and cur[0] == 'math' and gap <= 30: cur[1].append((top, l['segs'][0]['x0'], text))
                else: close(); cur = ['math', [(top, l['segs'][0]['x0'], text)]]
                formula_words[0] += len(text.split()); prev = l; continue
            kept_words += len([w for w in text.split() if w != '•'])
            wrap_gap = sz * (1.85 if kind == 'chat' else 1.62) + 1
            x0 = l['segs'][0]['x0']
            # chat tables: positional cells
            if kind == 'chat' and len(l['segs']) > 1 and not (cur and cur[0] == 'ctable'):
                close(); cur = ['ctable', [s['x0'] for s in l['segs']], [[[runs_html(s['runs'])] for s in l['segs']]]]; prev = l; continue
            if cur and cur[0] == 'ctable':
                cols = cur[1]
                where = [next((i for i, c in enumerate(cols) if abs(c - s['x0']) <= 8), None) for s in l['segs']]
                if None not in where and (len(l['segs']) > 1 or gap <= wrap_gap):
                    if gap <= wrap_gap and prev is not None:
                        for s, i in zip(l['segs'], where): cur[2][-1][i].append(runs_html(s['runs']))
                    else:
                        row = [[] for _ in cols]
                        for s, i in zip(l['segs'], where): row[i].append(runs_html(s['runs']))
                        cur[2].append(row)
                    prev = l; continue
                if len(l['segs']) > 1:  # a new table with other columns
                    close(); cur = ['ctable', [s['x0'] for s in l['segs']], [[[runs_html(s['runs'])] for s in l['segs']]]]; prev = l; continue
                close()
            h = classify(kind, l, text)
            if not h and cur and cur[0] in ('h2', 'h3') and all_bold(l) and len(l['segs']) == 1 and gap <= wrap_gap and prev is not None and prev['segs'][-1]['x1'] >= right - 80: h = cur[0]
            if l.get('math'): h = None
            if h:
                if cur and cur[0] == h and gap <= sz * 1.6 + 2: cur[1] += ' ' + text
                else: close(); cur = [h, text]
                prev = l; continue
            html_line = runs_html([r for s in l['segs'] for r in s['runs']])
            bullet = text.startswith(('•', '☐')); numbered = bool(re.match(r'^\d{1,2}\.\s+\S', text)) and kind != 'print'
            if bullet: html_line = re.sub(r'^(<strong>)?•\s*', r'\1', html_line, count=1)
            indented = x0 > margin + 8
            over_page = l.get('first') and prev is not None and text[:1].islower() and not re.search(r'[.:?!]$', line_text(prev))
            cont = cur and cur[0] in ('p', 'li') and prev is not None and (gap <= wrap_gap or over_page) and prev['segs'][-1]['x1'] >= right - 80 and not bullet and not re.match(r'^\d{1,2}\.\s', text) and abs(x0 - prev['segs'][0]['x0']) < 30
            if cont: cur[1] += ' ' + html_line
            else:
                close(); cur = ['li' if (bullet or indented or numbered) else 'p', html_line, numbered]
            prev = l
        close()
        # render
        last_head = title; in_list = False
        def end_list():
            nonlocal in_list
            if in_list: body.append('</ul>'); in_list = False
        def table_html(rows):
            cols = max(len(r) for r in rows); rows = [r + [''] * (cols - len(r)) for r in rows]
            define = cols >= 2 and re.search(r'definition|meaning|explanation|description|interpretation|what it (means|measures)', ' '.join(rows[0][1:]), re.I)
            out = ['<div class="source-table"><table><thead><tr>' + ''.join(f'<th>{c}</th>' for c in rows[0]) + '</tr></thead><tbody>']
            for r in rows[1:]:
                rid = ''
                if define:
                    plain = html.unescape(re.sub(r'<[^>]+>', '', r[0]))
                    i = nid(); rid = f' id="{i}"'; add_term(plain, slug, i, last_head)
                out.append(f'<tr{rid}>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>')
            return ''.join(out) + '</tbody></table></div>'
        for b in blocks:
            t = b[0]
            if t != 'li': end_list()
            if t in ('h2', 'h3'):
                i = nid(); last_head = b[1]
                if t == 'h2' or kind == 'word': toc.append((i, b[1], t))
                body.append(f'<{t} id="{i}">{fx(E(b[1]))}</{t}>'); add_term(b[1], slug, i, title)
            elif t == 'p':
                m = re.match(r'^<strong>([^<]{3,60}?):?</strong>', b[1])
                i = ''
                if m and (b[1].startswith('<strong>' + m.group(1) + ':') or len(re.sub(r'<[^>]+>', '', b[1])) > len(m.group(1)) + 20):
                    a = nid(); i = f' id="{a}"'; add_term(html.unescape(m.group(1)), slug, a, last_head)
                body.append(f'<p{i}>{fx(b[1])}</p>')
            elif t == 'li':
                if not in_list: body.append('<ul>'); in_list = True
                body.append(f'<li class="num">{fx(b[1])}</li>' if b[2] else f'<li>{fx(b[1])}</li>')
            elif t == 'math':
                key = ' | '.join(x[2] for x in b[1])
                if key in FORMULAS:
                    body.append(f'<p class="formula" data-restored-formula="">{E(FORMULAS[key])}</p><details class="formula-source"><summary>Original formula fragments (source typesetting)</summary><p>{E(key)}</p></details>')
                elif len(b[1]) == 1: body.append(f'<p class="formula">{E(key)}</p>'); kept_words += len(key.split()); formula_words[0] -= len(key.split())
                else: unknown.append(key); body.append(f'<p class="formula">{E(key)}</p>')
            elif t == 'table': body.append(fx(table_html([[E(c) for c in r] for r in b[1]])))
            elif t == 'ctable': body.append(fx(table_html([[' '.join(c) for c in r] for r in b[2]])))
            elif t == 'img':
                u = url.get(b[1]['h'])
                if not u: missing += 1; continue
                n_img += 1; size = f' width="{b[1]["w"]}" height="{b[1]["ht"]}"' if b[1]['w'] and b[1]['ht'] else ''
                body.append(f'<figure class="edu-fig"><img src="{u}"{size} alt="{E(re.sub(r"^[\d.]+\s*", "", last_head))} – illustration from the uploaded document" loading="lazy" decoding="async"></figure>')
        end_list()
        if unknown: print('  FORMULAS missing:', *unknown, sep='\n    ')
        unused = [fixes[i][1] for i in range(len(fixes)) if i not in fixed]
        assert not unused, f'{slug}: correction text not found: {unused}'
        out_words = len(re.sub(r'<span class="fix-note">.*?</span>|<p class="formula">.*?</p>', '', re.sub(r'<[^>]+>', ' ', ''.join(body))).split())
        table_words = sum(len(' '.join(' '.join(r) for r in t['rows']).split()) for pg in layout[slug] for t in pg['tables'])
        nav = '<nav aria-label="Contents of this part"><strong>Contents of this part</strong><ul>' + ''.join(f'<li class="{t}"><a href="#{i}">{E(x)}</a></li>' for i, x, t in toc) + '</ul></nav>' if toc else ''
        style = ('<style>.edu{overflow-wrap:anywhere}.edu h2{background:#14532d;color:white!important;padding:.6rem .8rem;border-radius:6px;margin:1.7rem 0 .7rem}.edu h3{color:#14532d;border-bottom:1px solid #14532d55;padding-bottom:.25rem;margin:1.2rem 0 .5rem}'
                 '.edu p{margin:.6rem 0}.edu li{margin:.3rem 0}.edu ul{padding-left:1.4rem;list-style:disc}.edu li.num{list-style:none;margin-left:-1rem}.edu .source-table{overflow-x:auto;margin:.8rem 0}.edu table{border-collapse:collapse;min-width:480px;width:100%}'
                 '.edu td,.edu th{border:1px solid #94a3b855;padding:.45rem;vertical-align:top;text-align:left}.edu th{background:#ecfdf5}.edu nav{background:#f1f5f9;border:1px solid #cbd5e1;padding:1rem;border-radius:8px}.edu nav ul{columns:2;list-style:none;padding-left:0}.edu nav li.h3{padding-left:1rem;font-size:.92em}'
                 '.edu .edu-fig{margin:.9rem 0}.edu .edu-fig img{max-width:100%;height:auto;border:1px solid #cbd5e1;border-radius:6px}.edu .formula{font-family:Georgia,serif;font-size:1.05em;background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:.45rem .7rem;margin:.6rem 0;overflow-x:auto;white-space:nowrap}.edu .fix-note{color:#9f1239;font-size:.88em}.edu .note{border-left:3px solid #14532d;padding:.5rem .8rem;background:#f8fafc}@media(max-width:640px){.edu nav ul{columns:1}}</style>')
        (OUT / f'{slug}.html').write_text(f'<!--owner-full-chapter-->\n{style}<article class="edu"><p class="note">Owner-supplied teaching document, shown in full and in its original order.</p>{nav}<div data-source-body>{"".join(body)}</div></article>\n')
        src_words = kept_words + table_words - sum(len(k.split()) for k in [] )
        out_words += sum(len(html.unescape(m).split()) for m in re.findall(r'<p class="formula">(.*?)</p>', ''.join(body)) if html.unescape(m) not in FORMULAS.values())
        audit.append({'slug': slug, 'source': name, 'sha256': layout['_sha256'][slug], 'source_words_kept': src_words, 'page_words': out_words, 'difference': out_words - src_words, 'word_count_note': 'Position-extracted words and HTML words differ at bold runs and restored formula fragments; originals are retained under each restored formula. These counts are not an exact token-parity certification.', 'unresolved_formulas': unknown,
                      'lines_left_out': dropped, 'formulas_retyped': sum(1 for m in re.findall(r'<p class="formula">(.*?)</p>', ''.join(body)) if html.unescape(m) in FORMULAS.values()), 'pictures': n_img, 'pictures_missing_pointer': missing, 'headings': counter['n'], 'corrections': [{'from': a, 'to': b, 'why': w} for _, a, b, w in fixes]})
        print(slug, 'words', src_words, '->', out_words, 'pictures', n_img, 'missing', missing, 'left out', dropped, flush=True)
    # terms of the existing chapter, matched by heading text at display time
    from bs4 import BeautifulSoup
    soup = BeautifulSoup((OUT / 'medical-statistics.html').read_text(), 'html.parser')
    for hd in soup.find_all(['h2', 'h3']):
        t = hd.get_text(' ', strip=True)
        if len(t) < 90: add_term(re.sub(r'\s*\([^)]*\)\s*\([^)]*\)', lambda m: ' ' + m.group(0).strip().split(')')[0] + ')', t), 'medical-statistics', t, 'Main chapter')
    terms = sorted(index.values(), key=lambda e: e['term'].lower())
    (OUT / 'ebm-term-index.json').write_text(json.dumps({'parts': {s: t for s, _, t, _, _ in DOCS}, 'terms': terms}, ensure_ascii=False))
    AUDIT.write_text(json.dumps(audit, indent=1, ensure_ascii=False))
    print('terms', len(terms))

if __name__ == '__main__':
    if sys.argv[1] == '--extract': extract(sys.argv[2], sys.argv[3])
    elif sys.argv[1] == '--build': build()
