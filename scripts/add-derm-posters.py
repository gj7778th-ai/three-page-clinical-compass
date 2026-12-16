"""Insert owner-supplied dermatology posters (unchanged originals, CDN pointers in
src/assets/derm-posters) under '17 Dermatology' in the clinical picture atlas guide.
Idempotent: replaces its own marker block."""
import json,re
GUIDE="public/chat-guides/clinical-picture-atlas.html"; M="<!--derm-posters-->"
P=[("Erythemas","Erythemas","Clinical illustration poster of erythemas: labelled pictures of the main erythema patterns with their distinguishing features and causes."),
   ("Keratoses","Keratoses","Clinical illustration poster of keratoses: labelled pictures of keratotic skin lesions with their distinguishing features."),
   ("Lichenoid_Disorders","Lichenoid disorders","Clinical illustration poster of lichenoid disorders: labelled pictures of lichen planus and related lichenoid eruptions with their distinguishing features.")]
figs=""
for f,t,alt in P:
    u=json.load(open(f"src/assets/derm-posters/{f}.png.asset.json"))["url"]
    figs+=(f'<figure style="margin:1.25rem 0"><a href="{u}" target="_blank" rel="noopener" title="Open full size">'
           f'<img src="{u}" alt="{alt}" loading="lazy" style="display:block;width:100%;height:auto;border-radius:8px;border:1px solid #d6dbe3"></a>'
           f'<figcaption><strong>Clinical illustration – {t}</strong> (tap or click to view full size)</figcaption></figure>')
blk=f'{M}<section id="derm-clinical-patterns"><h3>Dermatology Clinical Patterns – clinical illustrations</h3>{figs}</section>{M}\n'
g=open(GUIDE).read()
g=re.sub(re.escape(M)+r"[\s\S]*?"+re.escape(M)+"\n?","",g)
h="<h2>17 Dermatology 600</h2>"; assert g.count(h)==1
open(GUIDE,"w").write(g.replace(h,h+"\n"+blk))
