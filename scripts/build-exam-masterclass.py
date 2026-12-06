"""Publish the owner's complete exam masterclass; remove only the opening prompt."""
from pathlib import Path
from owner_text import render_owner_text

source = Path('drafts/chapter-sources/exam-masterclass.txt').read_text()
prompt, separator, body = source.partition('GP Atlas – Medical Examination Masterclass')
if not separator or not prompt.strip().startswith('write a detailed chapter on how to attempt,'):
    raise ValueError('Unexpected owner prompt boundary; refusing to trim source')
rendered, headings = render_owner_text(separator + body, 'exam-guide')
Path('public/chat-guides/exam-masterclass.html').write_text('<h1>Medical Examination Masterclass</h1>\n' + rendered)
print('Published complete exam masterclass:', len(body), 'characters;', len(headings), 'headings')
# Styling pass (words unchanged): numbered subheadings and trigger keywords.
import re
html = Path('public/chat-guides/exam-masterclass.html').read_text()
PH = ['mc-p1', 'mc-p2', 'mc-p3', 'mc-p4']
def sub_h(m):
    num, title = m.group(1), m.group(2)
    major = int(num.split('.')[0]) if '.' in num else 0
    return f'<h3 class="mc-sub {PH[major % 4]}"><span class="mc-num">{num}</span> {title}</h3>'
html = re.sub(r'<p>(\d{1,2}\.\d{1,2}|0[1-9]) ([A-Z][^<]{2,90})</p>', sub_h, html)
html = re.sub(r'<p>(\d{1,2}\.\d{1,2}|0[1-9]) ([A-Z][^<]{2,90})<br/>', lambda m: sub_h(m) + '<p>', html)
KW = r'\b(trigger(?: words?| phrases?)?|distinguishing (?:clues?|features?)|clues?|lead-ins?|key features?|red flags?|distractors?|pitfalls?|traps?|cue words?)\b([.,;:)]?)'
def kw_text(m):
    return re.sub(KW, r'<strong class="mc-kw">\1</strong>', m.group(0), flags=re.I)
parts = re.split(r'(<[^>]+>)', html)
inside_h = False
for i, p in enumerate(parts):
    if p.startswith('<'):
        if re.match(r'<h[1-4]', p): inside_h = True
        elif re.match(r'</h[1-4]', p): inside_h = False
        continue
    if not inside_h: parts[i] = re.sub(KW, r'<strong class="mc-kw">\1\2</strong>', p, flags=re.I)
html = ''.join(parts)
STYLE = ('<style>.mc-sub{margin:1.4rem 0 .5rem;padding:.45rem .75rem;border-left:5px solid;border-radius:6px;font-weight:700}'
         '.mc-num{font-variant-numeric:tabular-nums;margin-right:.35rem}'
         '.mc-p1{border-color:#1e3a5f;color:#1e3a5f!important;background:#eef3f9}.mc-p2{border-color:#0f766e;color:#0f766e!important;background:#ecf8f6}'
         '.mc-p3{border-color:#166534;color:#166534!important;background:#eef8f0}.mc-p4{border-color:#9a3412;color:#9a3412!important;background:#fbf0ea}'
         '.mc-kw{color:#9a3412!important;font-weight:700}</style>\n')
Path('public/chat-guides/exam-masterclass.html').write_text(STYLE + html)
print('Styled', html.count('class="mc-sub'), 'subheadings;', html.count('mc-kw'), 'keywords')
