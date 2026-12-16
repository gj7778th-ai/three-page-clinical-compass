"""Lossless layout of the flattened tables in the owner's consultation chapter.
Each table is found by its exact header cells; every cell line is kept verbatim."""
import html
import re

# (anchor cells, columns, has_header, column_wise)
TABLES = [
    (('Dimension', 'Questions the doctor should consider'), 2, True, False),
    (('Consultation model', 'Principal approach'), 2, True, False),
    (('Clinically stable', 'Alert and oriented'), 2, True, True),
    (('Situation', 'Suggested dialogue'), 2, True, False),
    (('Question type', 'Example', 'Purpose'), 3, True, False),
    (('Letter', 'Meaning', 'Suggested question'), 3, True, False),
    (('Patient cue', 'Possible significance', 'Appropriate response'), 3, True, False),
    (('Quality', 'Meaning', 'Example'), 3, True, False),
    (('Component', 'Example'), 2, True, False),
    (('Transition', 'Suggested dialogue'), 2, True, False),
    (('Error', 'Description'), 2, True, False),
    (('Avoid saying', 'Prefer saying'), 2, True, False),
    (('Situation', 'Suggested response'), 2, True, False),
    (('Patient group or setting', 'Important considerations'), 2, True, False),
    (('Introduction and initial assessment', '1 min'), 2, False, False),
    (('Consultation stage', 'Dialogue'), 2, True, False),
    (('Critical error', 'Potential consequence'), 2, True, False),
]

def _cell(text):
    return html.escape(text)

def _table(cells, cols, header, column_wise):
    if column_wise:
        half = len(cells) // cols
        columns = [cells[i * half:(i + 1) * half] for i in range(cols)]
        rows = [list(r) for r in zip(*columns)]
    else:
        rows = [cells[i:i + cols] for i in range(0, len(cells), cols)]
    out = ['<div class="ac-wrap"><table class="ac-t">']
    for n, row in enumerate(rows):
        tag = 'th' if header and n == 0 else 'td'
        cls = ' class="ac-k1"' if tag == 'td' else ''
        out.append('<tr>' + ''.join(f'<{tag}{cls if i == 0 else ""}>{_cell(c)}</{tag}>' for i, c in enumerate(row)) + '</tr>')
    out.append('</table></div>')
    return ''.join(out)

def extract_tables(body):
    """Replace table cell lines with marker lines; return (body, {marker: html})."""
    lines = body.replace('\r', '').split('\n')
    tables = {}
    used = set()
    for spec_no, (anchor, cols, header, column_wise) in enumerate(TABLES):
        found = None
        for i in range(len(lines)):
            if i in used:
                continue
            j, k, ok = i, 0, True
            while k < len(anchor):
                if j >= len(lines) or lines[j].strip() != anchor[k]:
                    ok = False; break
                k += 1; j += 1
                while j < len(lines) and not lines[j].strip() and k < len(anchor):
                    j += 1
            if ok:
                found = i; break
        if found is None:
            raise ValueError(f'Table anchor not found: {anchor}')
        idx = [found]
        j = found + 1
        while True:
            while j < len(lines) and not lines[j].strip():
                j += 1
            if j >= len(lines):
                break
            # a cell must be a one-line block
            prev_blank = not lines[j - 1].strip()
            next_blank = j + 1 >= len(lines) or not lines[j + 1].strip()
            if not (prev_blank and next_blank):
                break
            idx.append(j); j += 1
        stop = len(idx) - len(idx) % cols if not column_wise else len(idx) - len(idx) % cols
        if column_wise:
            # two lists of equal length: both header lines are short labels
            stop = len(idx) - len(idx) % cols
        idx = idx[:stop]
        if len(idx) < cols * 2:
            raise ValueError(f'Table too short: {anchor}')
        cells = [lines[n].strip() for n in idx]
        marker = f'@@TABLE{spec_no}@@'
        tables[marker] = _table(cells, cols, header, column_wise)
        lines[idx[0]] = marker
        for n in idx[1:]:
            lines[n] = ''
        used.update(idx)
    return '\n'.join(lines), tables

LABEL = re.compile(r'<p>([^<>]{1,40}?)<br/>([^<>]+)</p>')
LABEL3 = re.compile(r'<p>([A-Z])<br/>([^<>]{1,40}?)<br/>([^<>]+)</p>')

def finish(rendered, tables):
    for marker, table in tables.items():
        rendered = rendered.replace(f'<p>{marker}</p>', table)
        rendered = rendered.replace(marker, table)
    rendered = LABEL3.sub(r'<p class="ac-pair"><b class="ac-k">\1 — \2</b>: \3</p>', rendered)
    def pair(m):
        label = m.group(1)
        if label.endswith(('.', '?', ':', ',', '”')) or len(label.split()) > 5:
            return m.group(0)
        return f'<p class="ac-pair"><b class="ac-k">{label}</b> — {m.group(2)}</p>'
    return LABEL.sub(pair, rendered)

KEYWORDS = r'\b(SOCRATES|ICE|SPIKES|NURSE|BATHE|PEARLS|Calgary–Cambridge|teach-back|Teach-back|safety netting|Safety netting|safety-netting|red flags|shared decision-making|Shared decision-making|agenda setting|signposting|Signposting)\b'

def colour_keywords(rendered):
    parts = re.split(r'(<[^>]+>)', rendered)
    inside_heading = False
    for n, part in enumerate(parts):
        if part.startswith('<'):
            if re.match(r'<h\d|<a ', part): inside_heading = True
            elif re.match(r'</h\d|</a>', part): inside_heading = False
            continue
        if not inside_heading:
            # wrap the whole word including trailing punctuation so text tokens stay identical
            parts[n] = re.sub(KEYWORDS + r'([^\s<]*)', r'<b class="ac-kw">\1\2</b>', part)
    return ''.join(parts)

STYLE = ('<style>'
 '.ac-doc h1{color:#5b3d8c;font-weight:800}'
 '.ac-doc h2{color:#1f5f3a;font-weight:800;border-bottom:2px solid #d9e8dd;padding-bottom:2px;margin-top:1.4em}'
 '.ac-doc h2[id^="consult-"]:is([id]){}'
 '.ac-doc h3{color:#8a3b12;font-weight:700}'
 '.ac-doc .ac-part{color:#5b3d8c;border-bottom-color:#e4dcf0}'
 '.ac-k,.ac-k1{color:#8a3b12;font-weight:700}'
 '.ac-kw{color:#1f5f3a;font-weight:700}'
 '.ac-pair{margin:.25em 0}'
 '.ac-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:8px 0}'
 '.ac-t{border-collapse:collapse;font-size:14px;width:100%;min-width:520px}'
 '.ac-t td,.ac-t th{border:1px solid #c9bedb;padding:5px 9px;vertical-align:top;word-break:normal;overflow-wrap:normal;min-width:110px}'
 '.ac-t th{background:#ece5f5;color:#3d2766;text-align:left;font-weight:700}'
 '.ac-t tr:nth-child(even) td{background:#faf8fd}'
 '</style>')
