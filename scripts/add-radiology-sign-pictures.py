"""Keep the owner's radiology sign pictures in the Radiology and ultrasound plates.

Owner 31 Dec 2026: pictures from GP_Atlas_1000_Images_Part_03_Radiology.zip and the radiology sign-named pictures of
GP_Atlas_Additional_Images_Part_01 are listed after the existing plates. The reviewed list (title, provenance note,
previously held items with reasons) is scripts/radiology-sign-pictures.json. Idempotent: appends an entry only when its SHA is
absent, reading the URL from the stored pointer; never edits, moves or removes another entry.
Called by restore-radiology-originals.py; run alone after any manifest rebuild."""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
GROUP = "01_Radiology_and_Ultrasound"
P = ROOT / "public/data/uploaded-clinical-plates.json"
plates = json.loads(P.read_text()); have = {r["sha256"] for r in plates}; added = 0
for r in json.loads((ROOT / "scripts/radiology-sign-pictures.json").read_text())["pictures"]:
    if r["sha256"] in have: continue
    pointer = json.loads((ROOT / "src/assets/clinical-plates" / GROUP / f"{r['sha256'][:16]}.jpg.asset.json").read_text())
    plates.append({"sha256": r["sha256"], "title": r["title"], "group": GROUP, "width": r["width"], "height": r["height"], "url": pointer["url"], "bannered": False, "note": r["note"]}); added += 1
if added: P.write_text(json.dumps(plates, ensure_ascii=False))
print(f"{added} radiology sign pictures added; {len(plates)} plates")
