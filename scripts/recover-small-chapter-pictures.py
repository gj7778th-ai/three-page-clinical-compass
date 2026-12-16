"""Recover every previously filtered small PDF picture without rewriting chapter text.
Prepare crops and an upload manifest, then run --attach after lovable-assets uploads.
Keeps original large-picture names and inserts missing pictures in source order.
"""
import argparse
import json
import io
from pathlib import Path
import pdfplumber

parser = argparse.ArgumentParser()
parser.add_argument('source'); parser.add_argument('slug'); parser.add_argument('--attach', action='store_true')
args = parser.parse_args()
root = Path('/tmp/chapter-pictures') / args.slug
root.mkdir(parents=True, exist_ok=True)
mapping_path = Path('src/assets/chapters') / args.slug / 'map.json'
mapping = json.loads(mapping_path.read_text())
chapter_path = Path('public/chat-guides') / (args.slug + '.html')
content = chapter_path.read_text()
manifest = []; order = []; big = 0
with pdfplumber.open(io.BytesIO(Path(args.source).read_bytes())) as pdf:
    for pn, page in enumerate(pdf.pages, 1):
        small = 0; raster = None
        for image in sorted(page.images, key=lambda image: image['top']):
            w = image['x1'] - image['x0']; h = image['bottom'] - image['top']
            if w >= 60 and h >= 60:
                big += 1; name = f'p{pn:03d}-{big:03d}.jpg'; order.append((name, False)); continue
            small += 1; name = f'p{pn:03d}-small-{small:03d}.jpg'; order.append((name, True))
            pointer = mapping_path.parent / f'{args.slug}-{name}.asset.json'
            if args.attach:
                if not pointer.exists(): raise ValueError(f'Picture not uploaded: {name}')
                mapping[name] = json.loads(pointer.read_text())['url']
                continue
            if pointer.exists(): continue
            if raster is None: raster = page.to_image(resolution=180).original.convert('RGB')
            scale = 180 / 72; crop = root / name
            raster.crop((int(image['x0'] * scale), int(image['top'] * scale), int(image['x1'] * scale), int(image['bottom'] * scale))).save(crop, quality=95)
            manifest.append({'file': str(crop), 'pointer': str(pointer)})
if not args.attach:
    (root / 'uploads.json').write_text(json.dumps(manifest))
    print('Prepared', len(manifest), 'missing pictures:', root / 'uploads.json')
else:
    import re
    for index, (name, is_small) in enumerate(order):
        if not is_small or mapping[name] in content: continue
        figure = f'<figure><img src="{mapping[name]}" alt="Original chapter illustration" loading="lazy" /></figure>\n'
        next_name = next((n for n, small in order[index + 1:] if not small and n in mapping and mapping[n] in content), None)
        if next_name:
            match = re.search(r'<figure[^>]*>\s*<img[^>]*src="' + re.escape(mapping[next_name]) + '"', content)
            if not match: raise ValueError('Picture-order anchor missing: ' + next_name)
            content = content[:match.start()] + figure + content[match.start():]
        else: content += figure
    mapping_path.write_text(json.dumps(mapping))
    chapter_path.write_text(content)
    print('Attached all original pictures without changing text:', len(mapping))