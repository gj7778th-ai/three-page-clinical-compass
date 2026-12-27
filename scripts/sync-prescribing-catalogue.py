"""Keep the offline prescribing seed identical to the editable catalogue. Dry-run by default."""
import argparse
import json
import re
from pathlib import Path

def synchronise(write=False):
    catalogue = json.loads(Path('public/tools/prescribing/catalogue.json').read_text())
    page = Path('public/tools/prescribing/index.html')
    text = page.read_text()
    pattern = r'(<script id="seed" type="application/json">)(.*?)(</script>)'
    matches = list(re.finditer(pattern, text, re.S))
    if len(matches) != 1:
        raise ValueError('Expected exactly one offline medicine seed')
    match = matches[0]
    same = json.loads(match.group(2)) == catalogue
    if write and not same:
        payload = json.dumps(catalogue, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
        page.write_text(text[:match.start(2)] + payload + text[match.end(2):])
    return same

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    same = synchronise(args.write)
    print('Catalogue and offline copy match' if same else 'Offline copy updated' if args.write else 'Offline copy differs; use --write')
    if not same and not args.write:
        raise SystemExit(1)