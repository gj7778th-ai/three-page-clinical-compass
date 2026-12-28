#!/usr/bin/env python3
"""Show the owner's own captioned sign pictures beside the matching entry on the three classified signs pages.

Deterministic, idempotent, no words removed. A picture is attached only when BOTH hold:
  1. the entry's name equals the picture's caption name as a whole (case, punctuation and possessive 's ignored);
  2. the picture's own caption description shares a significant word (5+ letters) with the entry's own text,
     so a same-named sign from another context (for example two different "target signs") is not attached.
Everything else is left without a picture and counted; nothing is guessed. Sources: the captioned Illustrated
Medical Signs Atlas page and the two volume pages (run caption-signs-volumes.py first).
Writes docs/audits/sign-picture-attachment-20261228.json.  --check exits 1 if a page still needs the pass.
"""
import re, sys, html, json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
G = ROOT / 'public/chat-guides'
PAGES = ['clinical-signs-physical', 'clinical-signs-radiology', 'clinical-signs-pathology']
STOP = set('which their there these those about after before during within without between usually often commonly associated suggests suggestive typical typically classic finding findings appearance pattern patterns disease diseases syndrome clinical patient patients normal abnormal cause causes caused indicates indicate presence present other others include includes including sign signs seen small large'.split())
plain = lambda t: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', t))).strip()
norm = lambda t: re.sub(r'[^a-z0-9]+', ' ', html.unescape(t).lower().replace('’', "'").replace("'s", '')).strip()
words = lambda t: {w for w in re.findall(r'[a-z]{5,}', html.unescape(t).lower()) if w not in STOP}

def pictures():
    caps = {}
    s = (G / 'clinical-signs-illustrated-atlas-pictures.html').read_text()
    for f in re.findall(r'<figure>(.*?)</figure>', s, flags=re.S):
        m = re.search(r'<figcaption><strong>(.*?)</strong>(.*?)</figcaption>', f, flags=re.S)
        im = re.search(r'<img src="([^"]+)"[^>]*width="(\d+)" height="(\d+)"', f)
        if m and im:
            caps.setdefault(norm(m.group(1)), []).append((im.group(1), im.group(2), im.group(3), plain(m.group(1)), plain(m.group(2)), 'clinical-signs-illustrated-atlas-pictures'))
    for p in ('1', '2'):
        slug = f'clinical-signs-volumes-pictures-{p}'
        s = (G / f'{slug}.html').read_text()
        for m in re.finditer(r'<div class="sign-card">.*?<img src="([^"]+)" width="(\d+)" height="(\d+)"[^>]*>.*?<p>(.*?)</p></div>', s, flags=re.S):
            lines = m.group(4).split('<br>')
            caps.setdefault(norm(lines[0]), []).append((m.group(1), m.group(2), m.group(3), plain(lines[0]), plain(' '.join(lines[1:])), slug))
    return caps

def fig(pic):
    u, w, h, name, desc, src = pic
    cap = html.escape(name) + (f' — {html.escape(desc)}' if desc else '')
    return (f'<figure class="sign-pic" data-sign-picture><img src="{u}" width="{w}" height="{h}" alt="{html.escape(name, quote=True)}" loading="lazy" decoding="async">'
            f'<figcaption>{cap} <a href="/guide/{src}">(owner picture page)</a></figcaption></figure>')

STYLE = '<style data-sign-pictures>.sign-pic{margin:.4em 0;max-width:260px}.sign-pic img{max-height:180px!important;max-width:100%!important;width:auto;height:auto;border-radius:6px;border:1px solid #c9bedb}.sign-pic figcaption{font-size:.8em;color:#444}</style>'

def run(slug, caps, write):
    path = G / f'{slug}.html'
    s = path.read_text()
    if 'data-sign-pictures' in s:
        return None
    st = {'attached': [], 'sameNameDifferentContext': [], 'entries': 0}
    def pick(name, context):
        st['entries'] += 1
        cands = caps.get(norm(name))
        if not cands:
            return None
        cw = words(context) - words(name)
        for c in cands:
            if words(c[4]) & cw:
                st['attached'].append(plain(name)); return c
        st['sameNameDifferentContext'].append(plain(name)); return None
    def row(m):
        cells = re.findall(r'<td[^>]*>.*?</td>', m.group(0), flags=re.S)
        if len(cells) < 2: return m.group(0)
        c = pick(re.sub(r'<[^>]+>', '', cells[0]), ' '.join(cells[1:]))
        if not c: return m.group(0)
        last = cells[-1]
        return m.group(0).replace(last, last[:-5] + fig(c) + '</td>')
    new = re.sub(r'<tr>\s*<td.*?</tr>', row, s, flags=re.S)
    def head(m):
        name = re.sub(r'^\s*\d+[\.\)]\s*', '', plain(m.group(2)))
        c = pick(name, m.group(4)[:1500])
        return m.group(0) if not c else m.group(1) + fig(c) + m.group(4)
    new = re.sub(r'(<(h[34])[^>]*>.*?</\2>)(.{0}?)((?:(?!<h[234]).)*)', lambda m: head(re.match(r'(<h[34][^>]*>(.*?)</h[34]>)()(.*)', m.group(0), flags=re.S)), new, flags=re.S)
    new = STYLE + new
    stripped = re.sub(r'<figure class="sign-pic".*?</figure>', '', new.replace(STYLE, ''), flags=re.S)
    assert stripped == s, f'{slug}: existing content changed'
    if write: path.write_text(new)
    return st

if __name__ == '__main__':
    check = '--check' in sys.argv
    caps = pictures(); report = {'date': '2026-12-28', 'rule': 'exact whole-name match plus a shared significant word between the picture caption and the entry text; no guessed matches', 'captionedPictureNames': len(caps), 'pages': {}}
    pending = False
    for slug in PAGES:
        st = run(slug, caps, not check)
        if st is None: print(f'{slug}: already done'); continue
        pending = True
        report['pages'][slug] = {'entriesChecked': st['entries'], 'picturesAttached': len(st['attached']), 'attached': st['attached'], 'sameNameButContextNotConfirmed': st['sameNameDifferentContext']}
        print(f"{slug}: {len(st['attached'])} pictures attached; {len(st['sameNameDifferentContext'])} same-name pictures withheld; {st['entries']} entries checked")
    if not check and report['pages']:
        (ROOT / 'docs/audits/sign-picture-attachment-20261228.json').write_text(json.dumps(report, indent=1, ensure_ascii=False) + '\n')
    sys.exit(1 if check and pending else 0)
