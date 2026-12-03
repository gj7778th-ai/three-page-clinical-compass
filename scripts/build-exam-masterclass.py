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