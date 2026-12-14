"""Burn the dark-green GP ATLAS title banner into each clinical plate file (deterministic, skips done plates).
Downloads each plate from the CDN, draws the banner, uploads a replacement CDN asset to the
same pointer path, deletes the old asset and records `bannered: true` in uploaded-clinical-plates.json."""
import json, pathlib, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = pathlib.Path(__file__).resolve().parent.parent
MAN = ROOT / "public/data/uploaded-clinical-plates.json"
PTR = ROOT / "src/assets/clinical-plates"
WORK = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/burn")
GREEN, WHITE = (6, 78, 59), (255, 255, 255)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def font(n):
    try: return ImageFont.truetype(FONT, n)
    except OSError: return ImageFont.load_default(n)
def burn(src: pathlib.Path, dst: pathlib.Path, title: str):
    im = Image.open(src).convert("RGB"); w, h = im.size
    bh = max(40, round(w * 0.055)); out = Image.new("RGB", (w, h + bh), GREEN); out.paste(im, (0, bh))
    d = ImageDraw.Draw(out); fb = font(round(bh * 0.36)); ft = font(round(bh * 0.42))
    badge = "GP ATLAS"; bw = d.textlength(badge, font=fb); pad = round(bh * 0.25)
    x1 = w - pad; x0 = x1 - bw - pad * 1.2
    d.rounded_rectangle([x0, pad * 0.9, x1, bh - pad * 0.9], radius=round(bh * 0.12), fill=WHITE)
    d.text(((x0 + x1) / 2, bh / 2), badge, font=fb, fill=GREEN, anchor="mm")
    t = title; maxw = x0 - pad * 2
    while d.textlength(t, font=ft) > maxw and len(t) > 4: t = t[:-2].rstrip() + "…" if not t.endswith("…") else t[:-2] + "…"
    d.text((pad, bh / 2), t, font=ft, fill=WHITE, anchor="lm")
    out.save(dst, quality=90)
plates = json.loads(MAN.read_text()); WORK.mkdir(parents=True, exist_ok=True); done = 0
import os
LIMIT = int(os.environ.get('LIMIT', '0'))
for p in plates:
    if LIMIT and done >= LIMIT: break
    if p.get("bannered"): continue
    ptr = PTR / p["group"] / (p["url"].rsplit("/", 1)[1] + ".asset.json")
    if not ptr.exists(): ptr = next(PTR.rglob(p["url"].rsplit("/", 1)[1] + ".asset.json"), ptr)
    if not ptr.exists(): print("no pointer", p["url"]); continue
    ext = ptr.name.split(".")[-3]; raw = WORK / f"{p['sha256'][:16]}.raw.{ext}"; new = WORK / f"{p['sha256'][:16]}.{ 'png' if ext == 'png' else 'jpg'}"
    g = subprocess.run(["lovable-assets", "get", "--file", str(ptr), "--output", str(raw)], capture_output=True, text=True)
    if g.returncode: print("download failed", p["title"], g.stderr[-200:]); continue
    burn(raw, new, p["title"])
    old = WORK / (ptr.name + ".old"); old.write_bytes(ptr.read_bytes()); ptr.unlink()
    bf = WORK / "batch.json"; bf.write_text(json.dumps([{"file": str(new), "pointer": str(ptr)}]))
    r = subprocess.run(["lovable-assets", "create", "--batch", str(bf)], capture_output=True, text=True)
    if r.returncode or not ptr.exists(): ptr.write_bytes(old.read_bytes()); old.unlink(); print("upload failed", p["title"], r.stderr[-200:]); continue
    subprocess.run(["lovable-assets", "delete", "--file", str(old)], capture_output=True); old.unlink(missing_ok=True)
    q = json.loads(ptr.read_text()); p["url"] = q["url"]; p["height"] = Image.open(new).size[1]; p["bannered"] = True; done += 1
    MAN.write_text(json.dumps(plates, ensure_ascii=False))
print("bannered", done)
