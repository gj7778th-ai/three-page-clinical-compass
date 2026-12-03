"""Lossless presentation repairs shared by owner PDF chapter builders."""
import re
import json
from pathlib import Path

PLATE = '<figure class="eating-plate" style="margin:1rem 0;text-align:center">\n<svg role="img" aria-labelledby="plate-t plate-d" viewBox="0 0 500 280" style="width:100%;max-width:560px;height:auto">\n<title id="plate-t">The healthy eating plate</title>\n<desc id="plate-d">A plate divided in three: half vegetables and salad, a quarter wholegrain carbohydrates, a quarter lean protein. Beside it: water, fruit, and healthy fats and dairy.</desc>\n<circle cx="140" cy="140" r="128" fill="#f3f4f6" stroke="#9ca3af" stroke-width="3"/>\n<path d="M140 30 A110 110 0 0 0 140 250 Z" fill="#15803d"/>\n<path d="M140 140 L140 30 A110 110 0 0 1 250 140 Z" fill="#b45309"/>\n<path d="M140 140 L250 140 A110 110 0 0 1 140 250 Z" fill="#b91c1c"/>\n<g fill="#fff" font-family="sans-serif" font-weight="700" text-anchor="middle">\n<text x="88" y="132" font-size="26">50%</text><text x="88" y="154" font-size="13">Vegetables</text><text x="88" y="170" font-size="13">and salad</text>\n<text x="190" y="88" font-size="20">25%</text><text x="190" y="106" font-size="11">Wholegrain</text><text x="190" y="120" font-size="11">carbohydrates</text>\n<text x="190" y="188" font-size="20">25%</text><text x="190" y="206" font-size="11">Lean protein</text>\n</g>\n<g font-family="sans-serif" font-size="13" font-weight="700" fill="#1f2937">\n<path d="M300 28 L340 28 L334 92 L306 92 Z" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2"/><text x="352" y="66">Water</text>\n<path d="M296 128 A24 24 0 0 0 344 128 Z" fill="#fca5a5" stroke="#b91c1c" stroke-width="2"/><circle cx="312" cy="122" r="8" fill="#f97316"/><circle cx="328" cy="121" r="8" fill="#dc2626"/><text x="352" y="138">Fruit</text>\n<ellipse cx="320" cy="214" rx="26" ry="14" fill="#fef3c7" stroke="#a16207" stroke-width="2"/><text x="352" y="208">Healthy fats</text><text x="352" y="224">and dairy</text>\n</g>\n</svg>\n</figure>'

def repair_layout(content, slug):
    if slug == "lifestyle-diet-exercise":
        pointer = Path('src/assets/chapters/lifestyle-diet-exercise/original-food-plate.jpg.asset.json')
        original_plate = '<figure class="eating-plate"><img src="' + json.loads(pointer.read_text())['url'] + '" alt="The healthy eating plate: 50% vegetables and salad, 25% wholegrain carbohydrates, 25% lean protein; water, fruit, healthy fats and dairy." /></figure>'
        # The PDF plate is vector artwork, not a raster image. Replace only its
        # extracted labels, leaving its explanatory sentence and all other text.
        pattern = r'(<h[1-4]>The healthy eating plate</h[1-4]>)(?:\s*<h1>[^<]+</h1>)+'
        content, count = re.subn(pattern, lambda m: m[1] + "\n" + original_plate + "\n", content, flags=re.S)
        content = re.sub(r'<figure class="eating-plate"[^>]*>.*?</figure>', lambda m: original_plate, content, flags=re.S)
        if count != 1 and 'class="eating-plate"' not in content:
            raise ValueError("Healthy plate anchor missing or duplicated; refusing incomplete output")
    # Group adjacent pictures without removing any image or caption.
    if 'class="guide-image-grid"' not in content:
        content = re.sub(r'(?:<figure>(?:(?!</figure>).)*</figure>\s*){2,}', lambda m: '<div class="guide-image-grid">' + m[0] + '</div>', content, flags=re.S)
    return content
