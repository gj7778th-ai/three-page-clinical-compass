"""Restore the complete owner consultation article, excluding only its opening prompt.
The earlier draft stays as a supplement; source bytes remain available for audit."""
from pathlib import Path
import html
import re
from owner_text import render_owner_text

source = Path('drafts/chapter-sources/art-of-consultation.txt').read_text()
prompt, separator, body = source.partition('The Art of Consultation in Medicine')
if not separator or prompt.strip() != 'write an article on art if consultaionnin medicine':
    raise ValueError('Unexpected owner prompt boundary; refusing to trim source')
body = separator + body
rendered, headings = render_owner_text(body, 'consult')
out = ['<h1>The Art of Consultation in Medicine</h1>', rendered]
section = sum(bool(re.match(r'^\d+\. ', title)) for _,title in headings)
if section != 43:
    raise ValueError(f'Expected 43 original sections; found {section}')
out.append('<h2>Additional consultation notes</h2>')
out.append(Path('drafts/chapter-sources/art-of-consultation-supplement.html').read_text())
Path('public/chat-guides/art-of-consultation.html').write_text('\n'.join(out))
print('Restored', section, 'complete sections and retained the earlier supplement')