#!/usr/bin/env python3
"""Owner chapter 'Neurochemistry, Brain Function, Genetics and Behaviour' (upload 24 Dec 2026):
drafts/chapter-sources/neurochemistry/CHAPTER.md -> public/chat-guides/neurochemistry-behaviour.html.
Deterministic, zero AI, every word of the text kept. Left out, by design: section 19 (the package's own
picture file list), repeated copies of a picture, and the overview poster plus panels 05, 10 and 13
(misspelt labels, drawn 'brain scans' per disorder and drawn faces that could be read as patient findings).
Pictures are CDN pointers in src/assets/chapters/neurochemistry."""
import re, json, pathlib, html, markdown
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'drafts/chapter-sources/neurochemistry/CHAPTER.md'
OUT = ROOT / 'public/chat-guides/neurochemistry-behaviour.html'
PTR = ROOT / 'src/assets/chapters/neurochemistry'
HELD = {'00_overview_infographic.png', '05_panel_2_1.png', '10_panel_3_2.png', '13_panel_4_1.png'}

def source_text():
    md = SRC.read_text(encoding='utf-8')
    a = md.index('## 19. Recommended illustration register'); b = md.index('## 20.')
    return md[:a] + md[b:]

def build():
    md = source_text()
    seen = set()
    def img(m):
        alt, name = m.group(1), m.group(2).split('/')[-1]
        if name in HELD or name in seen: return ''
        seen.add(name)
        url = json.loads((PTR / f'{name}.asset.json').read_text())['url']
        return f'<figure class="nc-fig"><img src="{url}" alt="{html.escape(alt)}" loading="lazy"><figcaption>{html.escape(alt)} – teaching illustration</figcaption></figure>'
    md = re.sub(r'!\[([^\]]*)\]\(([^)]+)\)', img, md)
    body = markdown.markdown(md, extensions=['tables', 'sane_lists'])
    body = body.replace('<table>', '<div class="nc-scroll"><table>').replace('</table>', '</table></div>')
    toc, n = [], 0
    def h2(m):
        nonlocal n; n += 1; toc.append((n, re.sub(r'<[^>]+>', '', m.group(1))))
        return f'<h2 id="nc{n}">{m.group(1)}</h2>'
    body = re.sub(r'<h2>(.*?)</h2>', h2, body)
    body = re.sub(r'<h1>.*?</h1>', '', body, count=1)
    contents = '<nav class="nc-toc"><b>Contents</b><ol>' + ''.join(f'<li><a href="#nc{i}">{re.sub(r"^[0-9]+[.] ", "", t)}</a></li>' for i, t in toc) + '</ol></nav>'
    style = ('<style>.nc h2{color:#fff;background:#1e2a44;padding:.4rem .8rem;border-radius:6px;margin-top:2rem}.nc h3{color:#1f6b4a;border-bottom:2px solid #1f6b4a33;padding-bottom:.2rem}'
             '.nc-toc{border:1px solid #1e2a4433;border-radius:8px;padding:.8rem 1rem;background:#f4f7f5}.nc-toc ol{columns:2;margin:.4rem 0 0 1.2rem}@media(max-width:640px){.nc-toc ol{columns:1}}'
             '.nc-scroll{overflow-x:auto}.nc table{border-collapse:collapse;width:100%;margin:.6rem 0}.nc th,.nc td{border:1px solid #1e2a4433;padding:.35rem .5rem;vertical-align:top;text-align:left}.nc th{background:#e8eef5}'
             '.nc blockquote{border-left:4px solid #1f6b4a;background:#f4f7f5;margin:.8rem 0;padding:.5rem .9rem}.nc-fig{margin:1rem auto;max-width:520px;text-align:center}.nc-fig img{max-width:100%;height:auto;border:1px solid #1e2a4426;border-radius:6px}.nc-fig figcaption{font-size:.85em;color:#4b5563}</style>')
    i = body.index('<h2 id="nc1">')
    return '<!--owner-full-chapter-->' + style + '<div class="nc">' + body[:i] + contents + body[i:] + '</div>\n'

if __name__ == '__main__':
    out = build(); OUT.write_text(out, encoding='utf-8')
    print(OUT.name, len(out), 'bytes;', out.count('<figure'), 'pictures;', out.count('<h2 '), 'sections;', out.count('<table>'), 'tables')
