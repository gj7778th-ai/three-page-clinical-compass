#!/usr/bin/env python3
"""Give every picture on the signs-volume pages and the radiology interpretation chapter the caption the owner's
uploaded text holds for it. Deterministic and idempotent; no existing words changed.

In the owner's PDFs the caption sits BELOW its picture, but the first import named every volume picture after the
text ABOVE it, so each carried the previous sign's name (checked by eye on 40 pictures, 28 Dec 2026).
  - A single picture directly followed by a paragraph takes that paragraph's first line as its name (alt text,
    used by the picture banner) and the two are wrapped in one card.
  - A picture inside a run of pictures has no caption of its own in the uploaded text: it is labelled with its
    section heading and its position ("picture 3 of 8"), marked data-uncaptioned, and never given a guessed name.
Run after build-signs-pictures.py --build / build-radiology-chapter.py --build.  --check exits 1 if a page needs the pass.
"""
import re, sys, html
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
PAGES = {
    'clinical-signs-volumes-pictures-1': r'<div class="sign-row"[^>]*>.*?</div>',
    'clinical-signs-volumes-pictures-2': r'<div class="sign-row"[^>]*>.*?</div>',
    'radiology-interpretation': r'<figure class="rad-fig">.*?</figure>',
}
STYLE = '<style data-signs-cards>.sign-card{border:1px solid #c9bedb;border-left:5px solid #5b3d8c;border-radius:8px;padding:.5em .8em;margin:.9em 0;background:#faf8fd;break-inside:avoid}.sign-card p{margin:.4em 0 0}.sign-card p::first-line{font-weight:800;color:#5b3d8c}figcaption[data-section-label]{font-size:.85em;color:#444;text-align:center}</style>'
plain = lambda t: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', t))).strip()
LABEL = re.compile(r'<figcaption data-section-label>.*?</figcaption>', re.S)

def run(slug, write):
    path = ROOT / 'public/chat-guides' / f'{slug}.html'
    s = path.read_text()
    if 'data-signs-cards' in s:
        return 0, 0, False
    img = re.compile(PAGES[slug], re.S)
    tok = re.compile(PAGES[slug] + r'|<h[1-4][^>]*>.*?</h[1-4]>|<p>.*?</p>|<table.*?</table>|<ul.*?</ul>|<ol.*?</ol>', re.S)
    toks = list(tok.finditer(s))
    is_img = [bool(img.fullmatch(m.group(0))) for m in toks]
    adjacent = lambda a, b: not s[toks[a].end():toks[b].start()].strip()
    plan, heading, group = {}, '', []          # index -> ('card', name) | ('loose', heading)
    for i, m in enumerate(toks):
        t = m.group(0)
        if t.startswith('<h'):
            heading = plain(t)
        if not is_img[i]:
            continue
        in_run = (i > 0 and is_img[i - 1] and adjacent(i - 1, i)) or (i + 1 < len(toks) and is_img[i + 1])
        nxt = toks[i + 1].group(0) if i + 1 < len(toks) else ''
        if not in_run and nxt.startswith('<p>') and adjacent(i, i + 1):
            plan[i] = ('card', plain(nxt.split('<br>')[0]))
        else:
            plan[i] = ('loose', heading)
    totals = {}
    for kind, h in plan.values():
        if kind == 'loose': totals[h] = totals.get(h, 0) + 1
    seen, out, pos, i, carded, loose = {}, [], 0, 0, 0, 0
    while i < len(toks):
        m = toks[i]; t = m.group(0)
        out.append(s[pos:m.start()]); pos = m.end()
        if i in plan:
            kind, name = plan[i]
            if kind == 'card':
                t = re.sub(r'alt="[^"]*"', lambda _: f'alt="{html.escape(name, quote=True)}"', t)
                out.append(f'<div class="sign-card">{t}{toks[i + 1].group(0)}</div>')
                pos = toks[i + 1].end(); i += 2; carded += 1
                continue
            seen[name] = seen.get(name, 0) + 1
            label = f'{name} — picture {seen[name]} of {totals[name]}' if totals[name] > 1 else name
            t = re.sub(r'alt="[^"]*"', lambda _: f'alt="{html.escape(label, quote=True)}" data-uncaptioned="1"', t)
            t = t.replace('</figure>', f'<figcaption data-section-label>{html.escape(label)}</figcaption></figure>', 1)
            loose += 1
        out.append(t); i += 1
    out.append(s[pos:])
    new = STYLE + ''.join(out)
    assert plain(LABEL.sub('', new.replace(STYLE, ''))) == plain(s), f'{slug}: existing words changed'
    assert new.count('<img') == s.count('<img')
    if write:
        path.write_text(new)
    return carded, loose, True

if __name__ == '__main__':
    check = '--check' in sys.argv
    pending = False
    for slug in PAGES:
        c, l, changed = run(slug, not check)
        pending |= changed
        print(f'{slug}: {"needs pass" if check and changed else "done" if changed else "already done"}; {c} pictures bound to their own caption, {l} labelled by section only')
    sys.exit(1 if check and pending else 0)
