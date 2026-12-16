"""Lossless heading/paragraph rendering of owner-authored plain-text chapters."""
import html
import re

def render_owner_text(body, prefix):
    out = []; paragraph = []; headings = []
    def flush():
        if paragraph:
            out.append('<p>' + '<br/>'.join(html.escape(line) for line in paragraph) + '</p>')
            paragraph.clear()
    for line in body.splitlines():
        line = line.strip()
        if not line:
            flush()
        elif re.match(r'^\d+\. [A-Z]', line) or line.startswith(('Part ', 'References and further reading')):
            flush()
            anchor = f'{prefix}-{len(headings) + 1}'
            headings.append((anchor, line))
            out.append(f'<h2 id="{anchor}">{html.escape(line)}</h2>')
        else:
            paragraph.append(line)
    flush()
    contents = '<h2>Contents</h2><ol>' + ''.join(f'<li><a href="#{anchor}">{html.escape(title)}</a></li>' for anchor, title in headings) + '</ol>'
    return contents + '\n' + '\n'.join(out), headings