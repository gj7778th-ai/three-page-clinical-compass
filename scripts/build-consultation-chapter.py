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
