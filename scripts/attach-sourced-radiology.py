"""Attach reviewed licensed scan candidates to their existing empty target slots.
Idempotent; never removes chapter text, existing images or target slots."""
import json
from pathlib import Path
from bs4 import BeautifulSoup

def attach(content, rows):
    soup = BeautifulSoup(content, 'html.parser')
    for row in rows:
        section = next((s for s in soup.select('.ra-sec') if s.h2 and s.h2.get_text(strip=True) == row['region']), None)
        if section is None:
            raise ValueError('Missing body region: ' + row['region'])
        tile = next((t for t in section.select('.ra-tile') if t.get('data-t') == row['topic'].lower() and t.get('data-mod') == row['modality']), None)
        if tile is None:
            raise ValueError('Missing clinical target: ' + row['id'])
        if tile.find('img'):
            continue
        empty = tile.select_one('.ra-empty')
        if empty is None:
            raise ValueError('Unexpected target state: ' + row['id'])
        image = soup.new_tag('img', src=row['url'], alt=row['topic'] + ' – ' + row['modality'], loading='lazy')
        empty.replace_with(image)
        note = soup.new_tag('p'); note.string = row['teaching_note']; tile.figcaption.append(note)
        credit = soup.new_tag('small')
        source = soup.new_tag('a', href=row['source'], target='_blank', rel='noopener'); source.string = 'Source: Wikimedia Commons – ' + row['file']
        credit.append(source); credit.append(' · ' + row['author'] + ' · ')
        licence = soup.new_tag('a', href=row['license_url'], target='_blank', rel='noopener'); licence.string = row['license']; credit.append(licence)
        tile.figcaption.append(credit)
    return str(soup)

if __name__ == '__main__':
    path = Path('public/chat-guides/radiology-album.html')
    rows = json.loads(Path('drafts/radiology-album/sourced-images.json').read_text())
    path.write_text(attach(path.read_text(), rows))
    print('Attached', len(rows), 'licensed scans to existing clinical target slots')