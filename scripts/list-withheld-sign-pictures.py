#!/usr/bin/env python3
"""List, at the end of each classified signs page, the owner pictures that were NOT attached to an entry:
  - pictures filed under the same name as an entry but whose caption context could not be confirmed;
  - on the radiology page, the radiology pictures that carry no individual caption;
  - on the pathology page, the grouped pictures with no individual caption.
Nothing is matched or guessed here: each picture is shown with the name it was filed under and where it came from,
so the owner can add a caption, hide or delete it with the picture tools. Idempotent (marker block), existing text unchanged.
Run after attach-sign-pictures.py.  --check exits 1 when a page still needs the block."""
import re, sys, html, json, importlib.util
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
G = ROOT / 'public/chat-guides'
spec = importlib.util.spec_from_file_location('attach', ROOT / 'scripts/attach-sign-pictures.py'); attach = importlib.util.module_from_spec(spec); spec.loader.exec_module(attach)
OPEN, CLOSE = '<!-- withheld-sign-pictures -->', '<!-- /withheld-sign-pictures -->'
STYLE = '<style>.sign-gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:.6em;margin:.6em 0}.sign-gallery figure{margin:0;border:1px solid #c9bedb;border-radius:6px;padding:.3em;break-inside:avoid}.sign-gallery img{width:100%!important;height:auto!important;max-height:190px!important;object-fit:contain;border-radius:4px}.sign-gallery figcaption{font-size:.8em;color:#333;overflow-wrap:anywhere}.sign-gallery .held{display:block;font-size:.9em;color:#7a2e0e}</style>'

def card(u, w, h, name, desc, src, note):
    cap = f'<strong>{html.escape(name)}</strong>' + (f' — {html.escape(desc)}' if desc else '')
    return (f'<figure data-withheld-sign><img src="{u}" width="{w}" height="{h}" alt="{html.escape(name, quote=True)}" loading="lazy" decoding="async">'
            f'<figcaption>{cap}<span class="held">{note} <a href="/guide/{src}">Source page</a></span></figcaption></figure>')

def uncaptioned(slug):
    s = (G / f'{slug}.html').read_text(); out = []
    for m in re.finditer(r'<img\b[^>]*data-uncaptioned[^>]*>', s):
        t = m.group(0); g = lambda a: (re.search(rf'\b{a}="([^"]*)"', t) or [None, ''])[1]
        out.append(card(g('src'), g('width'), g('height'), html.unescape(g('alt')), '', slug, 'No individual caption in the uploaded text.'))
    return out

def block(slug, audit, caps):
    used = set()
    names = audit['pages'][slug]['sameNameButContextNotConfirmed']
    held = []
    for n in names:
        for c in caps.get(attach.norm(n), []):
            if c[0] in used: continue
            used.add(c[0]); held.append(card(c[0], c[1], c[2], c[3], c[4], c[5], 'Filed under this name; not matched to the entry text.'))
    parts = [OPEN, STYLE, '<section><h2>Sign pictures without confirmed context</h2><p>These owner pictures are listed for completeness. They are shown under the name they were filed with and have <strong>not</strong> been matched to an entry on this page.</p>']
    parts.append(f'<h3>Same name as an entry — context not confirmed ({len(held)})</h3><div class="sign-gallery">{"".join(held)}</div>')
    extra = uncaptioned('radiology-interpretation') if slug.endswith('radiology') else uncaptioned('clinical-signs-volumes-pictures-1') + uncaptioned('clinical-signs-volumes-pictures-2') if slug.endswith('pathology') else []
    if extra: parts.append(f'<h3>No individual caption — labelled by section only ({len(extra)})</h3><div class="sign-gallery">{"".join(extra)}</div>')
    parts.append('</section>' + CLOSE)
    return ''.join(parts), len(held), len(extra)

if __name__ == '__main__':
    check = '--check' in sys.argv; pending = False
    audit = json.loads((ROOT / 'docs/audits/sign-picture-attachment-20261228.json').read_text()); caps = attach.pictures()
    for slug in attach.PAGES:
        p = G / f'{slug}.html'; s = p.read_text()
        base = re.sub(re.escape(OPEN) + '.*?' + re.escape(CLOSE), '', s, flags=re.S)
        b, held, extra = block(slug, audit, caps)
        new = base + b
        if new != s:
            pending = True
            if not check: p.write_text(new)
        print(f'{slug}: {held} same-name pictures listed; {extra} uncaptioned pictures listed')
        audit['pages'][slug]['listedWithoutContext'] = {'sameName': held, 'uncaptioned': extra}
    if not check: (ROOT / 'docs/audits/sign-picture-attachment-20261228.json').write_text(json.dumps(audit, indent=1, ensure_ascii=False) + '\n')
    sys.exit(1 if check and pending else 0)
