"""Keep the owner's five original radiology signs posters in the Radiology and ultrasound plates.

Owner 31 Dec 2026: the originals removed when six replacement posters arrived must stay listed beside them.
Idempotent: adds an entry only when its SHA is absent, reading the URL from the stored pointer; never edits or
removes another entry. Cross-listing of the imaging signs posters lives in scripts/plate-regroup.json ("also").
Called at the end of build-uploaded-plate-index.py; run alone after any manifest rebuild."""
import json, pathlib, subprocess, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
GROUP = "01_Radiology_and_Ultrasound"
P = ROOT / "public/data/uploaded-clinical-plates.json"
ORIGINALS = [
    ("5100a9f1921ddc8462fb740e59a6e7d264534868078deffe922a41b2969c5c02", "100 Key Radiology Signs Atlas"),
    ("eddee404f218497c65ea25b70a8fba879db18f08e4980a6ec7d6c0cd141fbd09", "100 Key Radiology Signs Atlas(1)"),
    ("6c7aab2d4077664a123513659b0b861fc98581c76b1bf36f4e241742d3d338ae", "Illustrated Radiology Signs Atlas"),
    ("102cceb7f8e9cf68a574778758ca2fb23de62be5be0d8ed498626594f5cfa3b2", "Illustrated Radiology Signs Atlas(1)"),
    ("e9ea4016cf8569d0f0fc0c90ca12ecd5dbb48300e508c128ce5a77b0d7ce847d", "Radiology Signs Illustrated Clinical Atlas"),
]
# Owner 31 Dec 2026: second copy of the adenoids and epiglottitis guide, listed after its first copy.
EXTRA = [("1a1a9f62eeb984b0edcf0d6d27d92cc93064dc65a3ada780419c832b284fb2bb", "Adenoids and Epiglottitis X-ray Guide(1)", "png", "Adenoids and Epiglottitis X-ray Guide")]
plates = json.loads(P.read_text()); have = {r["sha256"] for r in plates}; add = []
for sha, title in ORIGINALS:
    if sha in have: continue
    pointer = json.loads((ROOT / "src/assets/clinical-plates" / GROUP / f"{sha[:16]}.jpg.asset.json").read_text())
    add.append({"sha256": sha, "title": title, "group": GROUP, "width": 1536, "height": 1024, "url": pointer["url"], "bannered": False})
if add:
    # After the six replacement posters, before the rest of the chapter.
    at = max((i for i, r in enumerate(plates) if r["group"] == GROUP and r["title"].startswith("Radiology Signs – Poster ")), default=-1) + 1
    plates[at:at] = add
    P.write_text(json.dumps(plates, ensure_ascii=False))
extra = 0
for sha, title, ext, after in EXTRA:
    if any(r["sha256"] == sha for r in plates): continue
    pointer = json.loads((ROOT / "src/assets/clinical-plates" / GROUP / f"{sha[:16]}.{ext}.asset.json").read_text())
    at = next((i for i, r in enumerate(plates) if r["group"] == GROUP and r["title"] == after), len(plates) - 1) + 1
    plates.insert(at, {"sha256": sha, "title": title, "group": GROUP, "width": 1536, "height": 1024, "url": pointer["url"], "bannered": False}); extra += 1
if extra: P.write_text(json.dumps(plates, ensure_ascii=False))
print(f"{len(add)} original radiology posters restored; {len(plates)} plates")
subprocess.run([sys.executable, str(ROOT / "scripts/add-radiology-sign-pictures.py")], check=True)
if "--no-regroup" not in sys.argv:
    subprocess.run([sys.executable, str(ROOT / "scripts/regroup-uploaded-plates.py")], check=True)
