#!/usr/bin/env python3
"""Radiology Album: drafts/radiology-album/*.json -> public/chat-guides/radiology-album.html.
Deterministic; pictures fetched once from Wikimedia Commons, re-hosted via lovable-assets
(pointers cached in drafts/radiology-album/assets.json). Zero runtime AI, no hotlinking."""
import json, os, subprocess, urllib.parse, urllib.request, html, re, collections, time
D = "drafts/radiology-album"; OUT = "public/chat-guides/radiology-album.html"
T = json.load(open(f"{D}/clinical_targets.json")); S = json.load(open(f"{D}/source_candidates.json"))
AP = f"{D}/assets.json"; A = json.load(open(AP)) if os.path.exists(AP) else {}
ct = [s for s in S if s["license"].startswith("CC0 series")]
clin = [s for s in S if not s["license"].startswith("CC0 series")]
strip = [ct[i] for i in range(0, len(ct), max(1, len(ct)//8))][:8]
def fetch(s):
    f = s["file"]
    if f in A: return A[f]
    if not re.search(r"\.(jpe?g|png|gif)$", f, re.I): return None
    url = "https://commons.wikimedia.org/wiki/Special:FilePath/" + urllib.parse.quote(f.replace(" ", "_")) + "?width=330"
    tmp = "/tmp/rad_" + re.sub(r"[^A-Za-z0-9.]", "_", f)
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "GPAtlas-build/1.0 (education)"})
        for k in range(4):  # polite pacing + retry: Commons rate-limits bulk fetches
            time.sleep(5 + 15 * k)
            try: open(tmp, "wb").write(urllib.request.urlopen(req, timeout=40).read()); break
            except Exception as ex:
                if k == 3: raise ex
        name = "radiology-" + re.sub(r"[^a-z0-9.]+", "-", f.lower())
        out = subprocess.run(["lovable-assets", "create", "--file", tmp, "--filename", name], capture_output=True, text=True, check=True).stdout
        A[f] = {"url": json.loads(out)["url"], "source": url.split("?")[0]}
    except Exception as e:
        print("skip", f, e); return None
    json.dump(A, open(AP, "w"), indent=1); return A[f]
e = html.escape
def tile(s, info):
    src = info["source"].replace("Special:FilePath/", "File:") if info else ""
    pic = f'<img loading="lazy" src="{info["url"]}" alt="{e(s["topic"])} – {e(s["modality"])}">' if info else '<div class="ra-empty">Picture to come</div>'
    cap = f'<small>Source: <a href="{e(src)}" target="_blank" rel="noopener">Wikimedia Commons – {e(s["file"])}</a> · {e(s["license"])}</small>' if info else ""
    return f'<figure class="ra-tile" data-mod="{e(s["modality"])}" data-t="{e(s["topic"].lower())}">{pic}<figcaption><b>{e(s["topic"])}</b> <span class="ra-mod">{e(s["modality"])}</span><em>Illustration unverified</em>{cap}</figcaption></figure>'
st = "".join(tile(s, fetch(s)) for s in strip)  # anatomy strip first
have = {(s["region"], s["topic"].lower()) for s in clin}
by = collections.defaultdict(list)
for s in clin: by[s["region"]].append(tile(s, fetch(s)))
for t in T:
    if (t["region"], t["topic"].lower()) in have: continue
    by[t["region"]].append(tile(t, None))
mods = sorted({t["modality"] for t in T} | {s["modality"] for s in clin})
css = """<style>.ra-bar{display:flex;gap:8px;flex-wrap:wrap;position:sticky;top:0;background:inherit;padding:8px 0;z-index:2}.ra-bar input,.ra-bar select{padding:6px 10px;border:1px solid #9bb;border-radius:6px}
.ra-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}.ra-strip{display:flex;gap:10px;overflow-x:auto}.ra-strip .ra-tile{min-width:200px}
.ra-tile{margin:0;border:1px solid #cfdde4;border-radius:8px;padding:8px;background:#fff}.ra-tile img,.ra-empty{width:100%;height:180px;object-fit:contain;background:#0b0d0f;border-radius:5px;display:block}
.ra-empty{display:flex;align-items:center;justify-content:center;color:#8aa;background:#eef3f5;font-size:13px}.ra-tile figcaption{font-size:13px;margin-top:6px;display:flex;flex-direction:column;gap:2px}
.ra-mod{font-size:11px;color:#176579;font-weight:600}.ra-tile em{font-size:11px;color:#a0522d}.ra-tile small{font-size:10.5px;color:#567;word-break:break-word}</style>"""
js = """<script>(function(){var q=document.getElementById('ra-q'),m=document.getElementById('ra-m');function f(){var v=q.value.toLowerCase(),mm=m.value;document.querySelectorAll('.ra-sec .ra-tile').forEach(function(t){t.style.display=(!v||t.dataset.t.indexOf(v)>-1)&&(!mm||t.dataset.mod===mm)?'':'none'})}q.oninput=f;m.onchange=f})()</script>"""
secs = "".join(f'<section class="ra-sec"><h2>{e(r)}</h2><div class="ra-grid">{"".join(v)}</div></section>' for r, v in by.items())
n = sum(1 for s in clin if A.get(s["file"]))
body = f"""<h1>Radiology Album – Family Medicine Imaging</h1>
<p>Companion to <a href="/guide/diagnostic-imaging">Diagnostic Imaging and Interpretation</a>. {len(T)} target findings across X-ray, CT, MRI and ultrasound, grouped by body region; {n} free-licence pictures shown so far, the rest marked “Picture to come”. Every picture is unverified until owner review; licences and sources are listed under each picture.</p>
{css}<div class="ra-bar"><input id="ra-q" placeholder="Search topic…" aria-label="Search topic"><select id="ra-m" aria-label="Modality"><option value="">All modalities</option>{"".join(f'<option>{e(x)}</option>' for x in mods)}</select></div>
<section><h2>Normal CT – anatomy strip (one study)</h2><div class="ra-strip">{st}</div></section>{secs}{js}"""
open(OUT, "w").write(body); print("wrote", OUT, "pictures", n, "strip", sum(1 for s in strip if A.get(s['file'])))
if os.path.exists(f"{D}/sourced-images.json"):
    subprocess.run(["python3", "-B", "scripts/attach-sourced-radiology.py"], check=True)
