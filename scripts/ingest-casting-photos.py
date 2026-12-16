#!/usr/bin/env python3
"""One-off, development-time ingest of real casting photographs for the orthopaedic emergency guide.

Usage: python3 scripts/ingest-casting-photos.py <workdir>
<workdir> holds info.json (Wikimedia Commons imageinfo per file title: url, sha1, licence, artist, page),
web/<n>.jpg (the Commons 1280-pixel rendering, or the original when it is smaller) and vs/<key>.jpg
(frames cut with ffmpeg from the CC BY 3.0 Global HELP long leg cast video).
Only public domain, CC0, CC BY and CC BY-SA files are accepted. Uploads each file once through
lovable-assets, writes src/assets/casting-photos/<key>.jpg.asset.json and the register
scripts/emergency-casting-photos.json. Existing pointers are never overwritten.
"""
import html, json, re, subprocess, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src/assets/casting-photos"
REG = ROOT / "scripts/emergency-casting-photos.json"
OK_LICENCE = re.compile(r"^(Public domain|CC0|CC BY(-SA)? [234]\.0)$")
STILLS = {"la-06": 5, "la-09": 8, "la-11": 10, "la-14": 13, "la-16": 15, "la-18": 17, "la-20": 19, "la-24": 23, "la-26": 25, "la-31": 30, "la-38": 37, "la-02": 1,
          "stockinette-forearm": 46, "short-arm-fibreglass": 47, "plaster-backslab": 53, "volar-shell": 42, "navy-apply-arm": 59, "navy-mould-arm": 75,
          "dorsal-slab-bandaged": 41, "fifth-mc-cast": 64, "scaphoid-cast": 60, "leg-stockinette-padding": 52, "navy-leg-plaster": 74, "pop-short-leg": 69,
          "synthetic-short-leg": 67, "trimming-cast": 58, "long-leg-cast": 51, "saw-leg": 76, "saw-arm": 81}
VIDEO = "File:Long Leg Cast Application - by GHO 2015-04-13.webm"
FRAMES = {"ll-01": 12, "ll-02": 40, "ll-03": 75, "ll-04": 115, "ll-05": 150, "ll-08": 250, "ll-09": 290, "ll-11": 360, "ll-12": 392}


def main(work):
    info = json.loads((work / "info.json").read_text()); titles = list(info)
    reg = json.loads(REG.read_text()) if REG.exists() else {}
    OUT.mkdir(parents=True, exist_ok=True)
    jobs = [(k, titles[n], work / f"web/{n:03d}.jpg", None) for k, n in STILLS.items()] + [(k, VIDEO, work / f"vs/{k}.jpg", t) for k, t in FRAMES.items()]
    for key, title, src, t in jobs:
        v = info[title]
        if not OK_LICENCE.match(v["lic"]): raise SystemExit(f"{key}: licence {v['lic']!r} is not reusable")
        pointer = OUT / f"{key}.jpg.asset.json"
        if not pointer.exists():
            im = Image.open(src).convert("RGB"); tmp = work / f"up-{key}.jpg"; im.save(tmp, "JPEG", quality=88)
            pointer.write_text(subprocess.run(["lovable-assets", "create", "--file", str(tmp), "--filename", f"casting-{key}.jpg"], check=True, capture_output=True, text=True).stdout)
        p = json.loads(pointer.read_text()); w, h = Image.open(src).size
        author = html.unescape(v["artist"]).strip() or html.unescape(v["credit"]).strip() or "Not stated on the source page"
        if t is not None: author, change = "Global HELP Organization (demonstration by Dr Cristian Artigas)", f"single frame taken from the video at {t // 60}:{t % 60:02d}"
        else: change = f"resized to {w} pixels wide" if w < v["w"] else "re-saved as JPEG at the original size"
        reg[key] = dict(url=p["url"], width=w, height=h, file=title.removeprefix("File:"), author=author, licence=v["lic"], licence_url=v["licurl"], source=v["page"],
                        original_sha1=v["sha1"], change=change, pointer=str(pointer.relative_to(ROOT)), checked="2026-12-16")
    REG.write_text(json.dumps(reg, indent=1, ensure_ascii=False) + "\n"); print(len(reg), "photographs registered")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
