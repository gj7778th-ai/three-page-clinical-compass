#!/usr/bin/env python3
"""One-off, development-time ingest of real dislocation photographs and radiographs for the orthopaedic emergency guide.

Usage: python3 scripts/ingest-dislocation-images.py <workdir>
<workdir> holds info.json ({"info": {Commons file title: imageinfo}}), sel.json ([[n, title], ...]), web/<n> (the Commons
1280-pixel rendering, or the original when it is smaller) and pmc/<file>.jpg (figures from open-access case reports whose
licence was read from the article's own permissions statement).
Only public domain, CC0, CC BY and CC BY-SA files are accepted; a file whose upstream source carries a non-commercial
licence is refused even when Commons shows a freer one. Uploads each file once through lovable-assets, writes
src/assets/dislocation-images/<key>.jpg.asset.json and the register scripts/emergency-dislocation-images.json.
Existing pointers are never overwritten. No picture is generated, redrawn or annotated here.
"""
import html, json, re, subprocess, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src/assets/dislocation-images"
REG = ROOT / "scripts/emergency-dislocation-images.json"
OK_LICENCE = re.compile(r"^(Public domain|CC0|CC BY(-SA)? [234]\.[05])$")
# key -> index in sel.json (Wikimedia Commons)
COMMONS = {"sh-ant-ap-before": 0, "sh-ant-y-before": 1, "sh-ant-y-after": 2, "sh-ant-before-after": 3, "sh-ant-annotated": 4, "sh-ant-right-ap": 5,
           "sh-post-axillary": 7, "sh-post-two-views": 8, "sh-post-lightbulb": 60, "sh-post-ct": 58, "sh-inf-erecta": 9, "sh-inf-ap": 10,
           "ac-weighted": 11, "ac-arrow": 12, "ac-clinical": 13, "hip-native-ap": 15, "hip-native-left": 16, "hip-post-ct": 17,
           "hip-prosthesis-ap": 18, "hip-prosthesis-lateral": 19, "pat-before-after": 22, "pat-ap": 23, "pat-clinical": 25, "pat-subluxation": 27,
           "pat-child": 28, "elbow-lateral": 29, "elbow-ap": 30, "elbow-post-ap": 31, "elbow-post-lateral": 32, "ankle-lateral": 34,
           "finger-clinical": 37, "finger-xray": 38, "thumb-clinical": 40, "finger-mcp": 43, "finger-pip-before-after": 45, "finger-pip-lateral": 46,
           "toe-hallux-before-after": 50, "perilunate": 57,
           "finger-dip": 42, "finger-dip-before-after": 44, "thumb-ip": 48, "lunate-ap": 53, "lunate-lateral": 54}
# key -> figure from an open-access case report; licence as stated in the article's permissions block
PMC = {
    "tmj-xray": dict(file="1752-1947-7-243-1.jpg", name="Figure 1", author="Pillai S, Konia MR", work="Unrecognized bilateral temporomandibular joint dislocation after general anesthesia with a delay in diagnosis and management: a case report. Journal of Medical Case Reports 2013;7:243", source="https://pmc.ncbi.nlm.nih.gov/articles/PMC4016029/", crop=None),
    "tmj-clinical": dict(file="pamj-05-23-g002.jpg", name="Figure 2", author="El Bouazzaoui A, Labib S, Derkaoui A, et al.", work="Dislocation of temporo-mandibular joint — an uncommon circumstance of occurrence: vaginal delivery. Pan African Medical Journal 2010;5:23", source="https://pmc.ncbi.nlm.nih.gov/articles/PMC3032625/", crop=0.93),
    "tmj-ct": dict(file="pamj-05-23-g003.jpg", name="Figure 3", author="El Bouazzaoui A, Labib S, Derkaoui A, et al.", work="Dislocation of temporo-mandibular joint — an uncommon circumstance of occurrence: vaginal delivery. Pan African Medical Journal 2010;5:23", source="https://pmc.ncbi.nlm.nih.gov/articles/PMC3032625/", crop=0.60),
}
PMC_LICENCE = ("CC BY 2.0", "https://creativecommons.org/licenses/by/2.0")
REFUSED_UPSTREAM = ("radiopaedia.org", "PMC2850837")  # upstream non-commercial terms: link only


def upload(key, im, work):
    pointer = OUT / f"{key}.jpg.asset.json"
    if not pointer.exists():
        tmp = work / f"up-{key}.jpg"; im.save(tmp, "JPEG", quality=90)
        pointer.write_text(subprocess.run(["lovable-assets", "create", "--file", str(tmp), "--filename", f"dislocation-{key}.jpg"], check=True, capture_output=True, text=True).stdout)
    return pointer, json.loads(pointer.read_text())


def main(work):
    d = json.loads((work / "info.json").read_text())["info"]; sel = dict(json.loads((work / "sel.json").read_text()))
    reg = json.loads(REG.read_text()) if REG.exists() else {}
    OUT.mkdir(parents=True, exist_ok=True)
    for key, n in COMMONS.items():
        src = work / f"web/{n:03d}"
        if not src.exists() or src.stat().st_size < 2000: print("not downloaded, skipped:", key); continue
        title = sel[n]; v = d[title]
        if not OK_LICENCE.match(v["lic"]): raise SystemExit(f"{key}: licence {v['lic']!r} is not reusable")
        if any(x in v["credit"] for x in REFUSED_UPSTREAM): raise SystemExit(f"{key}: upstream source is non-commercial")
        im = Image.open(src).convert("RGB"); w, h = im.size
        pointer, p = upload(key, im, work)
        author = html.unescape(v["artist"]).split(" Author info")[0].strip() or "Not stated on the source page"
        change = f"resized to {w} pixels wide" if w < v["w"] else "re-saved as JPEG at the original size"
        reg[key] = dict(url=p["url"], width=w, height=h, file=title.removeprefix("File:"), author=author, licence=v["lic"], licence_url=v["licurl"], source=v["page"],
                        original_sha1=v["sha1"], change=change, pointer=str(pointer.relative_to(ROOT)), checked="2026-12-16")
    for key, m in PMC.items():
        im = Image.open(work / "pmc" / m["file"]).convert("RGB")
        change = "re-saved as JPEG at the published size"
        if m["crop"]: im = im.crop((0, 0, im.width, int(im.height * m["crop"]))); change = "cropped to remove the printed figure caption below the picture; nothing else altered"
        pointer, p = upload(key, im, work)
        reg[key] = dict(url=p["url"], width=im.width, height=im.height, file=f'{m["name"]} in: {m["work"]}', author=m["author"], licence=PMC_LICENCE[0], licence_url=PMC_LICENCE[1], source=m["source"],
                        original_sha1=None, change=change, pointer=str(pointer.relative_to(ROOT)), checked="2026-12-16")
    REG.write_text(json.dumps(reg, indent=1, ensure_ascii=False) + "\n"); print(len(reg), "images registered")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
