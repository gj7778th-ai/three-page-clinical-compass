"""Restore the complete owner consultation article, excluding only its opening prompt.
Flattened tables are rebuilt as real tables (scripts/consult_tables.py) without changing any words.
The earlier draft stays as a supplement; source bytes remain available for audit."""
from pathlib import Path
import html
import re
from owner_text import render_owner_text
from consult_tables import extract_tables, finish, colour_keywords, STYLE

source = Path('drafts/chapter-sources/art-of-consultation.txt').read_text()
prompt, separator, body = source.partition('The Art of Consultation in Medicine')
if not separator or prompt.strip() != 'write an article on art if consultaionnin medicine':
    raise ValueError('Unexpected owner prompt boundary; refusing to trim source')
body = separator + body
body, tables = extract_tables(body)
rendered, headings = render_owner_text(body, 'consult')
section = sum(bool(re.match(r'^\d+\. ', title)) for _,title in headings)
if section != 43:
    raise ValueError(f'Expected 43 original sections; found {section}')
contents, _, main = rendered.partition('\n')
main = finish(main, tables)
main = re.sub(r'<h2 (id="consult-\d+")>(Part [IVX]+ )', r'<h2 class="ac-part" \1>\2', main)

supplement = Path('drafts/chapter-sources/art-of-consultation-supplement.html').read_text()
supplement = re.sub(r'<h1>.*?</h1>', '', supplement, count=1, flags=re.S)
supplement = re.sub(r'<h2>Contents</h2><ol>.*?</ol>', '', supplement, count=1, flags=re.S)
supp_heads = re.findall(r'<h2 id="(p\d+)">(.*?)</h2>', supplement)
supp_heads = [(a, re.sub(r'^\d+\.\s*', '', t)) for a, t in supp_heads]
supplement = supplement.replace('<h2 id=', '<h3 id=').replace('</h2>', '</h3>')

items = ''.join(f'<li><a href="#{a}">{html.escape(t)}</a></li>' for a, t in headings)
sub = ''.join(f'<li><a href="#{a}">{t}</a></li>' for a, t in supp_heads)
contents = (f'<h2>Contents</h2><ol>{items}<li><a href="#ac-notes">Additional consultation notes</a>'
            f'<ol>{sub}</ol></li></ol>')

out = [STYLE, '<div class="ac-doc">', '<h1>The Art of Consultation in Medicine</h1>', contents,
       colour_keywords(main), '<h2 id="ac-notes">Additional consultation notes</h2>',
       colour_keywords(supplement), '</div>']
Path('public/chat-guides/art-of-consultation.html').write_text('\n'.join(out))
print('Restored', section, 'complete sections,', len(tables), 'tables, and retained the earlier supplement')

# Colour the 12 consultation-pathway steps by phase (words unchanged).
PHASE = {**{n: 1 for n in range(1, 5)}, **{n: 2 for n in range(5, 8)}, **{n: 3 for n in range(8, 11)}, 11: 4, 12: 4}
STEP_STYLE = ('<style>.ac-steps{list-style:none;padding:0;margin:1em 0;display:grid;gap:.5em}'
  '.ac-step{display:grid;grid-template-columns:2.2em 1fr;gap:.1em .7em;align-items:start;border-left:4px solid var(--c);'
  'background:color-mix(in srgb,var(--c) 7%,white);border-radius:8px;padding:.55em .8em}'
  '.ac-step .ac-num{grid-row:span 2;width:2em;height:2em;border-radius:50%;background:var(--c);color:#fff;font-weight:800;'
  'display:flex;align-items:center;justify-content:center;font-size:.9em}'
  '.ac-step h3{margin:0;color:var(--c)!important;font-weight:800;font-size:1.05em}.ac-step h3 .ac-kw{color:inherit}'
  '.ac-step p{margin:0}'
  '.ac-phase-1{--c:#1e3a5f}.ac-phase-2{--c:#0f766e}.ac-phase-3{--c:#1f5f3a}.ac-phase-4{--c:#b4531f}'
  '.ac-doc h2.ac-phase-1,.ac-doc h2.ac-phase-2,.ac-doc h2.ac-phase-3,.ac-doc h2.ac-phase-4{color:var(--c);border-bottom-color:color-mix(in srgb,var(--c) 25%,white)}</style>')
page = Path('public/chat-guides/art-of-consultation.html').read_text()
start = page.index('id="consult-5">'); start = page.index('</h2>', start) + 5
end = page.index('<h2 id="consult-6">')
block = page[start:end].replace('<br/>', '</p>\n<p>')
paras = re.findall(r'<p>(.*?)</p>', block, re.S)
if paras[0] != '01': raise ValueError('Unexpected pathway layout')
paras = paras[1:]
steps = []
for i in range(12):
    title, desc = paras[i*3], paras[i*3+1]
    num = paras[i*3+2] if i < 11 else None
    if num is not None and num != f'{i+2:02d}': raise ValueError(f'Step number mismatch at {i+1}')
    steps.append(f'<li class="ac-step ac-phase-{PHASE[i+1]}"><span class="ac-num">{i+1:02d}</span><h3>{title}</h3><p>{desc}</p></li>')
page = page[:start] + '\n<ol class="ac-steps">' + ''.join(steps) + '</ol>\n' + page[end:]
HEAD_PHASE = {6:1,7:2,8:1,9:1,10:2,11:2,12:2,21:2,22:2,24:3,25:3}
for n, ph in HEAD_PHASE.items():
    page = page.replace(f'<h2 id="consult-{n}">', f'<h2 class="ac-phase-{ph}" id="consult-{n}">', 1)
page = re.sub(r'<h2 class="ac-part" (id="consult-\d+">Part VII)', r'<h2 class="ac-part ac-phase-4" \1', page)
page = STEP_STYLE + page
Path('public/chat-guides/art-of-consultation.html').write_text(page)
print('Coloured 12 consultation steps')
# owner 16 Dec 2026: GitHub clinical edits re-applied after every rebuild
import owner_corrections
print("Owner corrections applied:", owner_corrections.apply('public/chat-guides/art-of-consultation.html'))
