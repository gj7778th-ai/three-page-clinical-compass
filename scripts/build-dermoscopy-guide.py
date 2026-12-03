#!/usr/bin/env python3
"""Build public/chat-guides/dermoscopy.html: dermoscopy, trichoscopy and inflammoscopy guide.
Own words, inline schematic SVG pictures, links to real-picture searches. Deterministic, zero runtime AI."""
import random, html, urllib.parse, pathlib

R = random.Random(7)
def svg(body, bg="#f3dcc8"):
    return f'<svg viewBox="0 0 120 120" width="120" height="120"><circle cx="60" cy="60" r="57" fill="{bg}" stroke="#7a5a44" stroke-width="2"/>{body}</svg>'

def dots(n, col, r=(1.2,2.2), cx=60, cy=60, rad=40):
    s=""
    for _ in range(n):
        a=R.random()*6.283; d=rad*R.random()**0.5
        import math
        s+=f'<circle cx="{cx+d*math.cos(a):.1f}" cy="{cy+d*math.sin(a):.1f}" r="{R.uniform(*r):.1f}" fill="{col}"/>'
    return s

def network(col="#6b3e22", w=1.6, thick=False, irregular=False):
    s=""
    for i in range(20,101,9):
        jit = (lambda: R.uniform(-4,4)) if irregular else (lambda: 0)
        s+=f'<path d="M20 {i+jit():.0f} Q60 {i+jit()+3:.0f} 100 {i+jit():.0f}" stroke="{col}" stroke-width="{w*(R.uniform(1,2.6) if thick else 1)}" fill="none"/>'
        s+=f'<path d="M{i+jit():.0f} 20 Q{i+jit()+3:.0f} 60 {i+jit():.0f} 100" stroke="{col}" stroke-width="{w*(R.uniform(1,2.6) if thick else 1)}" fill="none"/>'
    return f'<g clip-path="url(#c)">{s}</g>'

import math
CLIP='<defs><clipPath id="c"><circle cx="60" cy="60" r="42"/></clipPath></defs>'
def blob(col, r=42, op=1): return f'<circle cx="60" cy="60" r="{r}" fill="{col}" opacity="{op}"/>'
def streaks(col="#3b2314"):
    s=""
    for k in range(18):
        a=k/18*6.283
        s+=f'<line x1="{60+34*math.cos(a):.1f}" y1="{60+34*math.sin(a):.1f}" x2="{60+48*math.cos(a):.1f}" y2="{60+48*math.sin(a):.1f}" stroke="{col}" stroke-width="2.4"/><circle cx="{60+48*math.cos(a):.1f}" cy="{60+48*math.sin(a):.1f}" r="2.2" fill="{col}"/>'
    return s
def vessels(kind):
    s=""
    if kind=="dotted":
        s=dots(60,"#c0182a",(1,1.6))
    elif kind=="glomerular":
        for _ in range(28):
            x,y=R.uniform(25,95),R.uniform(25,95)
            if (x-60)**2+(y-60)**2<1500: s+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="3" fill="none" stroke="#c0182a" stroke-width="1.6"/>'
    elif kind=="arborising":
        s='<path d="M25 70 C45 60 55 55 95 45 M55 57 C60 40 70 35 78 28 M45 62 C40 80 50 90 62 96 M70 52 C80 62 90 70 96 78" stroke="#c0182a" stroke-width="2.4" fill="none"/><path d="M62 47 l6 -8 M80 49 l4 -9 M50 80 l-7 4" stroke="#c0182a" stroke-width="1.2"/>'
    elif kind=="hairpin":
        for _ in range(14):
            x,y=R.uniform(30,88),R.uniform(30,88); a=R.uniform(0,6.28)
            s+=f'<path d="M{x:.0f} {y:.0f} l{8*math.cos(a):.1f} {8*math.sin(a):.1f} a2 2 0 1 0 {3*math.sin(a):.1f} {-3*math.cos(a):.1f} l{-8*math.cos(a):.1f} {-8*math.sin(a):.1f}" stroke="#c0182a" fill="none" stroke-width="1.3"/>'
        s='<circle cx="60" cy="60" r="40" fill="#fff6e0" opacity=".6"/>'+s
    elif kind=="polygonal":
        s=network("#c0182a",1.4,irregular=True)
    elif kind=="crown":
        for k in range(10):
            a=k/10*6.283
            s+=f'<path d="M{60+40*math.cos(a):.1f} {60+40*math.sin(a):.1f} Q{60+30*math.cos(a+.2):.1f} {60+30*math.sin(a+.2):.1f} {60+18*math.cos(a):.1f} {60+18*math.sin(a):.1f}" stroke="#c0182a" stroke-width="1.6" fill="none"/>'
        s='<circle cx="60" cy="60" r="44" fill="#fbe7c9"/>'+s
    elif kind=="lacunae":
        for _ in range(16):
            x,y=R.uniform(30,90),R.uniform(30,90)
            if (x-60)**2+(y-60)**2<1000: s+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{R.uniform(5,8):.0f}" fill="#a3122a" stroke="#f4d0d4" stroke-width="2"/>'
    return s

P = {}
P["Reticular network (benign naevus)"] = svg(CLIP+blob("#b98256",42,.5)+network())
P["Atypical network (melanoma clue)"] = svg(CLIP+blob("#a36a43",42,.6)+network("#2b160b",1.4,True,True)+'<path d="M64 30 Q92 50 80 90 Q70 75 64 30Z" fill="#5a6f92" opacity=".7"/>')
P["Globular pattern"] = svg(blob("#c69067",42,.5)+dots(55,"#6b3a1c",(2,3.6)))
P["Homogeneous blue (blue naevus)"] = svg(blob("#3f5c8c",40))
P["Starburst (Spitz/Reed)"] = svg(blob("#3a2415",30)+streaks())
P["Blue-white veil"] = svg(CLIP+blob("#7a4a2c",42)+'<ellipse cx="66" cy="62" rx="26" ry="20" fill="#9fb6d4" opacity=".85"/>'+dots(10,"#111",(1.5,2.5),60,60,44))
P["Regression: peppering"] = svg(blob("#e9d9cf",42)+dots(80,"#6f7b8f",(.8,1.3)))
P["Shiny white lines (crystalline)"] = svg(CLIP+blob("#b46d5a",42)+"".join(f'<line x1="{R.uniform(30,85):.0f}" y1="{R.uniform(30,85):.0f}" x2="{R.uniform(30,85):.0f}" y2="{R.uniform(30,85):.0f}" stroke="#fff" stroke-width="2"/>' for _ in range(10))+"".join(f'<line x1="{x}" y1="40" x2="{x+12}" y2="40" stroke="#fff" stroke-width="2"/>' for x in ()))
P["Seborrhoeic keratosis: milia cysts & comedo openings"] = svg(blob("#8b5a33",42)+dots(14,"#fff7d6",(2.5,3.5))+dots(10,"#2a160a",(2.5,4))+"".join(f'<path d="M{R.uniform(25,80):.0f} {R.uniform(30,85):.0f} q8 -5 16 0" stroke="#e8c79c" stroke-width="2" fill="none"/>' for _ in range(8)))
P["Dermatofibroma: central white patch"] = svg(CLIP+blob("#b8835a",42,.6)+network("#7b4a28",1.1)+'<circle cx="60" cy="60" r="16" fill="#fbf6ef"/>')
P["Haemangioma: red lacunae"] = svg(vessels("lacunae"),"#f4d0d4")
P["BCC: arborising vessels"] = svg(vessels("arborising")+'<ellipse cx="35" cy="45" rx="7" ry="5" fill="#3f5c8c" opacity=".8"/><ellipse cx="82" cy="80" rx="5" ry="4" fill="#3f5c8c" opacity=".8"/>',"#f6d6cd")
P["BCC: leaf-like areas & spoke-wheel"] = svg("".join(f'<g transform="rotate({k*90+20} 60 60)"><path d="M60 22 q10 6 0 18 q-10 -6 0 -18" fill="#4a5d80"/><circle cx="60" cy="31" r="3" fill="#1d2840"/></g>' for k in range(4))+'<circle cx="60" cy="60" r="9" fill="#2a3756"/>'+"".join(f'<line x1="60" y1="60" x2="{60+15*math.cos(k):.0f}" y2="{60+15*math.sin(k):.0f}" stroke="#2a3756" stroke-width="2"/>' for k in range(8)),"#f6d6cd")
P["SCC / keratoacanthoma: keratin & hairpin vessels"] = svg(vessels("hairpin")+'<circle cx="60" cy="60" r="12" fill="#fdf3c4" stroke="#d9b65e" stroke-width="2"/>',"#f2c9bb")
P["Actinic keratosis: strawberry pattern"] = svg(CLIP+blob("#e7958a",42)+"".join(f'<circle cx="{x}" cy="{y}" r="3.5" fill="#fff4dc"/>' for x in range(28,96,12) for y in range(28,96,12) if (x-60)**2+(y-60)**2<1600)+dots(30,"#b31b2a",(.6,1)))
P["Solar lentigo: moth-eaten border"] = svg('<path d="M25 55 q10 -30 35 -28 q30 0 32 20 q-8 8 2 16 q-5 25 -30 26 q-10 -8 -20 -2 q-22 -6 -19 -32Z" fill="#b07a4c"/>'+network("#7a4d2a",.9))
P["Freckle (ephelis): faint pale-brown network"] = svg(CLIP+blob("#d9a77c",42,.4)+network("#b98256",.8))
P["Lentigo maligna: annular-granular, rhomboids"] = svg(blob("#b88c6a",42,.6)+"".join(f'<circle cx="{x}" cy="{y}" r="6" fill="none" stroke="#5c6f8a" stroke-width="2" stroke-dasharray="2 2"/>' for x in range(32,96,16) for y in range(32,96,16) if (x-60)**2+(y-60)**2<1300)+'<path d="M40 40 l10 -6 10 6 -10 6Z M66 70 l10 -6 10 6 -10 6Z" fill="none" stroke="#2b1a10" stroke-width="2"/>')
P["Acral naevus: parallel furrow (benign)"] = svg("".join(f'<line x1="22" y1="{y}" x2="98" y2="{y}" stroke="#e7cdb6" stroke-width="3"/><line x1="25" y1="{y+4}" x2="95" y2="{y+4}" stroke="#6b3a1c" stroke-width="1.6"/>' for y in range(26,96,9)),"#efd9c4")
P["Acral melanoma: parallel ridge (malignant)"] = svg("".join(f'<line x1="22" y1="{y}" x2="98" y2="{y}" stroke="#3b2010" stroke-width="5"/><line x1="25" y1="{y+4}" x2="95" y2="{y+4}" stroke="#f2e2d2" stroke-width="1"/>' for y in range(26,96,9)),"#efd9c4")
P["Sebaceous hyperplasia: crown vessels"] = svg(vessels("crown")+dots(6,"#fff2b0",(3,4),60,60,10))
P["Syringoma: pale-brown delicate network, white structureless"] = svg(CLIP+blob("#f3e2cf",42)+network("#c69b74",.7)+dots(8,"#fffaf2",(4,6),60,60,30))
P["Clear cell acanthoma: string of pearls"] = svg("".join(f'<circle cx="{60+30*math.cos(k/30*6.28+math.sin(k)*.2):.1f}" cy="{60+22*math.sin(k/30*6.28):.1f}" r="1.6" fill="#c0182a"/>' for k in range(30))+"".join(f'<circle cx="{60+14*math.cos(k/16*6.28):.1f}" cy="{60+10*math.sin(k/16*6.28):.1f}" r="1.6" fill="#c0182a"/>' for k in range(16)),"#f2cfc6")
# inflammoscopy
P["Psoriasis: regular dotted vessels, white scale"] = svg(CLIP+blob("#e48a86",42)+"".join(f'<circle cx="{x+R.uniform(-1,1):.1f}" cy="{y+R.uniform(-1,1):.1f}" r="1.6" fill="#a1101f"/>' for x in range(24,100,7) for y in range(24,100,7))+'<path d="M30 40 q20 -10 40 5 q15 10 25 0" stroke="#fff" stroke-width="5" opacity=".8" fill="none"/>')
P["Eczema: patchy dotted vessels, yellow serocrusts"] = svg(CLIP+blob("#e7a29a",42)+dots(26,"#a1101f",(1.1,1.6),45,50,25)+dots(12,"#a1101f",(1.1,1.6),78,78,14)+'<ellipse cx="70" cy="45" rx="10" ry="6" fill="#e8c044"/><ellipse cx="45" cy="80" rx="7" ry="4" fill="#e8c044"/>')
P["Rosacea: polygonal vascular network, follicular plugs"] = svg(vessels("polygonal")+dots(10,"#f5f0d8",(1.8,2.6)),"#f2b4ac")
P["Lichen planus: Wickham striae"] = svg(blob("#8a5a8a",42,.7)+'<path d="M30 50 L90 55 M40 35 L70 90 M35 75 L85 40 M55 30 L58 92" stroke="#f8f8ff" stroke-width="2.5"/>'+dots(18,"#c0182a",(1,1.4),60,60,46))
P["Scabies: jet with contrail (delta-wing)"] = svg('<path d="M30 80 C45 70 55 60 72 48" stroke="#d8cfc0" stroke-width="5" fill="none" stroke-dasharray="3 2"/><path d="M72 40 l10 10 -12 2Z" fill="#5a3a24"/><circle cx="76" cy="47" r="5" fill="none" stroke="#8a7a66" stroke-width="1.5"/>',"#f0cfbf")
P["Tinea / pityriasis versicolor: scale in furrows"] = svg("".join(f'<path d="M22 {y} Q60 {y+6} 98 {y}" stroke="#fffaf0" stroke-width="2.4" fill="none"/>' for y in range(28,96,10)),"#c9a07c")
P["Molluscum: central umbilication, crown vessels"] = svg(vessels("crown")+'<circle cx="60" cy="60" r="14" fill="#fffce8" stroke="#f0e2a8" stroke-width="3"/><circle cx="60" cy="60" r="4" fill="#d9c27a"/>')
P["Viral wart: dotted/looped vessels in white halos"] = svg("".join(f'<circle cx="{x}" cy="{y}" r="5" fill="#fff1df"/><circle cx="{x}" cy="{y}" r="1.6" fill="#a1101f"/>' for x in range(28,96,11) for y in range(28,96,11) if (x-60)**2+(y-60)**2<1500),"#e9c6b0")
P["Pediculosis: nit on hair shaft"] = svg('<line x1="20" y1="100" x2="100" y2="20" stroke="#3a2a1a" stroke-width="3"/><ellipse cx="62" cy="58" rx="10" ry="5" transform="rotate(-45 62 58)" fill="#f0e6c8" stroke="#a08d60" stroke-width="1.5"/>',"#f4e2d0")
# trichoscopy
def hairs(kind):
    s=""
    if kind=="yellow":
        s="".join(f'<circle cx="{x+R.uniform(-3,3):.0f}" cy="{y+R.uniform(-3,3):.0f}" r="4" fill="#e9c24a" opacity=".9"/>' for x in range(28,96,12) for y in range(28,96,12) if (x-60)**2+(y-60)**2<1500)
        s+='<circle cx="44" cy="52" r="2.5" fill="#111"/><circle cx="72" cy="70" r="2.5" fill="#111"/><path d="M58 36 l6 -14" stroke="#222" stroke-width="2.6"/><path d="M58 36 l3 -7" stroke="#222" stroke-width="1.2"/>'
        s+='<path d="M78 40 L86 26" stroke="#222" stroke-width="1"/><path d="M78 40 L80 36" stroke="#222" stroke-width="3"/>'
    elif kind=="aga":
        for x in range(28,96,10):
            for y in range(28,96,10):
                if (x-60)**2+(y-60)**2<1500:
                    w=R.choice([.7,1,2.2,2.6]); s+=f'<line x1="{x}" y1="{y}" x2="{x+9}" y2="{y-10}" stroke="#2a1a10" stroke-width="{w}"/>'
        s+='<circle cx="44" cy="46" r="5" fill="none" stroke="#8b6a50" stroke-width="1.5"/>'
    elif kind=="tinea":
        s='<path d="M40 60 c4 -6 8 6 12 0" stroke="#222" stroke-width="2.4" fill="none"/><path d="M62 44 q6 -2 10 6 q2 6 -4 8" stroke="#222" stroke-width="2.4" fill="none"/><path d="M50 78 l4 0 M54 76 l4 4 l4 -4 l4 4" stroke="#222" stroke-width="2.2" fill="none"/><circle cx="74" cy="72" r="2.4" fill="#111"/><circle cx="36" cy="42" r="2.4" fill="#111"/>'+dots(20,"#f7f3ea",(1.5,2.5))
    elif kind=="lpp":
        for x,y in [(40,45),(65,40),(50,70),(78,68)]:
            s+=f'<circle cx="{x}" cy="{y}" r="8" fill="none" stroke="#efe9d8" stroke-width="5"/><line x1="{x-2}" y1="{y}" x2="{x+6}" y2="{y-12}" stroke="#2a1a10" stroke-width="2"/><line x1="{x+2}" y1="{y}" x2="{x+10}" y2="{y-10}" stroke="#2a1a10" stroke-width="2"/>'
        s='<circle cx="60" cy="60" r="44" fill="#f4e7dc"/>'+s
    elif kind=="dle":
        s='<circle cx="60" cy="60" r="44" fill="#f2d8e0"/>'+dots(14,"#e6b64a",(3,5))+vessels("arborising").replace("#c0182a","#d33")
    elif kind=="tricho":
        for x in range(28,96,8):
            L=R.uniform(4,26); s+=f'<line x1="{x}" y1="90" x2="{x+R.uniform(-4,4):.0f}" y2="{90-L:.0f}" stroke="#2a1a10" stroke-width="2"/>'
        s+='<path d="M50 60 q3 -10 0 -20 q-3 -6 2 -10" stroke="#2a1a10" stroke-width="2" fill="none"/><path d="M68 70 l6 -10 l-2 -4 l6 -8" stroke="#2a1a10" stroke-width="2" fill="none"/>'
    elif kind=="pso":
        s='<circle cx="60" cy="60" r="44" fill="#f0b9b0"/>'+dots(40,"#a1101f",(1,1.5))+'<path d="M28 50 q30 -14 60 4" stroke="#fff" stroke-width="6" opacity=".85" fill="none"/>'+"".join(f'<line x1="{x}" y1="80" x2="{x+6}" y2="60" stroke="#2a1a10" stroke-width="2"/>' for x in (38,52,66,80))
    elif kind=="normal":
        for x in range(30,92,15):
            for y in range(36,96,15):
                if (x-60)**2+(y-60)**2<1300:
                    for d in (0,3,6): s+=f'<line x1="{x+d}" y1="{y}" x2="{x+d+10}" y2="{y-12}" stroke="#2a1a10" stroke-width="2.2"/>'
    return s
P["Alopecia areata: yellow dots, black dots, exclamation-mark hairs"] = svg(hairs("yellow"),"#f4e2d0")
P["Androgenetic alopecia: hair-diameter variation >20%, peripilar sign"] = svg(hairs("aga"),"#f4e2d0")
P["Tinea capitis: comma, corkscrew, zigzag & Morse-code hairs"] = svg(hairs("tinea"),"#f4e2d0")
P["Lichen planopilaris: perifollicular scale (tubular casts), no follicles"] = svg(hairs("lpp"))
P["Discoid lupus: follicular red dots, yellow plugs, branching vessels"] = svg(hairs("dle"))
P["Trichotillomania: broken hairs of different lengths, flame & V-sign"] = svg(hairs("tricho"),"#f4e2d0")
P["Scalp psoriasis: dotted vessels & white scale"] = svg(hairs("pso"))
P["Normal scalp: follicular units of 2–4 hairs"] = svg(hairs("normal"),"#f4e2d0")

def fig(name, links=True):
    q = urllib.parse.quote(name.split(":")[0].split("(")[0].strip()+" dermoscopy")
    l = (f'<br><a href="https://commons.wikimedia.org/w/index.php?search={q}&amp;title=Special:MediaSearch&amp;type=image" target="_blank" rel="noopener">Real pictures (Wikimedia)</a> · '
         f'<a href="https://dermoscopedia.org/index.php?search={q}" target="_blank" rel="noopener">dermoscopedia</a> · '
         f'<a href="https://dermnetnz.org/search?q={q}" target="_blank" rel="noopener">DermNet</a>') if links else ""
    return f'<figure class="dm-f">{P[name]}<figcaption><b>{html.escape(name)}</b>{l}</figcaption></figure>'

def gal(names): return '<div class="dm-g">'+"".join(fig(n) for n in names)+'</div>'

H = []
a = H.append
a('<h1>Dermoscopy, Trichoscopy &amp; Inflammoscopy</h1>')
a('<p><b>AI-drafted, unreviewed.</b> Algorithms, structures and lesion patterns for Australian general practice, written in our own words after dermoscopedia.org (International Dermoscopy Society), DermNet, the Australasian College of Dermatologists, Cancer Council Australia melanoma guidelines and RACGP/AJGP skin-cancer articles. <b>Pictures are teaching schematics</b> drawn for this book, not photographs – each has links to real photographs on Wikimedia Commons, dermoscopedia and DermNet.</p>')
a('''<style>.dm-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:8px 0 14px}.dm-f{margin:0;border:1px solid #d9c6b6;border-radius:8px;padding:6px;background:#fffaf6;text-align:center}.dm-f svg{display:block;margin:0 auto}.dm-f figcaption{font-size:11.5px;line-height:1.3;color:#4a3a30;margin-top:4px}.dm-f a{font-size:10.5px}
table.dm{border-collapse:collapse;font-size:13.5px;width:100%;margin:6px 0 12px}table.dm td,table.dm th{border:1px solid #c9b3a2;padding:4px 7px;vertical-align:top}table.dm th{background:#f4e4d8;text-align:left}.dm-box{border-left:5px solid #8a4b2a;background:#fbf2ea;padding:6px 10px;border-radius:6px;margin:8px 0}</style>''')
a('<div class="dm-box"><b>Contents:</b> 1 Technique · 2 Two-step algorithm · 3 Melanoma algorithms (pattern analysis, ABCD, 7-point, Menzies, 3-point, CASH, Chaos &amp; Clues, TADA, BLINCK, ugly duckling, EFG) · 4 Structures &amp; colours · 5 Lesion atlas (freckles, lentigines, moles, lumps &amp; bumps, cancers) · 6 Special sites · 7 Inflammoscopy (psoriasis, eczema, rosacea, lichen planus, scabies, infections) · 8 Trichoscopy · 9 When to excise, refer or monitor</div>')

a('<h2>1 Technique</h2><ul><li><b>Non-polarised contact</b> (fluid interface: alcohol gel/ultrasound gel): best for milia-like cysts, comedo openings, blue-white veil, superficial scale.</li><li><b>Polarised (contact or non-contact)</b>: best for vessels (no pressure – pressure blanches them), shiny white structures (crystalline lines), deeper pigment. Switching modes (“blink sign”) helps.</li><li>Use light pressure for vessels; clean the lens between patients; photograph with a ruler and site label; record mode used.</li><li><b>Colour depth:</b> black = upper epidermis/stratum corneum · brown = dermo-epidermal junction · grey/blue = dermis (Tyndall effect) · red = vessels · white = fibrosis/regression or keratin · yellow = keratin, sebum or serum.</li></ul>')

a('<h2>2 Two-step algorithm (first question: melanocytic or not?)</h2><table class="dm"><tr><th>Step 1 – structure</th><th>Points to</th></tr><tr><td>Pigment network, aggregated globules, streaks, homogeneous blue, parallel pattern (acral)</td><td><b>Melanocytic</b> → go to Step 2</td></tr><tr><td>Arborising vessels, leaf-like areas, spoke-wheels, large blue-grey ovoid nests, ulceration</td><td><b>Basal cell carcinoma</b></td></tr><tr><td>Milia-like cysts, comedo-like openings, fissures/ridges (brain-like), fingerprint, moth-eaten border, sharp demarcation</td><td><b>Seborrhoeic keratosis / solar lentigo</b></td></tr><tr><td>Red-blue lacunae separated by septa</td><td><b>Vascular lesion</b> (haemangioma, angiokeratoma)</td></tr><tr><td>Central white scar-like patch with delicate peripheral network</td><td><b>Dermatofibroma</b></td></tr><tr><td>Keratin, white circles, hairpin/glomerular vessels, blood spots</td><td><b>Keratinocyte lesion</b> (AK, Bowen disease, SCC, keratoacanthoma)</td></tr><tr><td>None of these</td><td><b>Treat as melanocytic</b> (default) and go to Step 2</td></tr></table>')
a('<p><b>Step 2 – is the melanocytic lesion benign, suspicious or melanoma?</b> Use one of the scoring or pattern algorithms below. No algorithm replaces history of change.</p>')

a('<h2>3 Melanoma algorithms</h2>')
a('<table class="dm"><tr><th>Algorithm</th><th>How it works</th><th>Threshold</th></tr>'
  '<tr><td><b>Pattern analysis</b> (classic; revised by Kittler with descriptive terms)</td><td>Identify the global pattern (reticular, globular, homogeneous, starburst, parallel, multicomponent, non-specific) and local features (network, dots/globules, streaks, blotches, regression, blue-white veil, vessels). Benign lesions show one or two patterns symmetrically; melanoma shows several, asymmetrically.</td><td>Multicomponent asymmetric pattern or melanoma-specific structures → excise</td></tr>'
  '<tr><td><b>ABCD rule of dermoscopy</b> (Stolz)</td><td>A asymmetry in 0–2 axes ×1.3; B abrupt border cut-off in 0–8 segments ×0.1; C colours 1–6 (white, red, light brown, dark brown, blue-grey, black) ×0.5; D differential structures 1–5 (network, structureless areas, dots, globules, streaks) ×0.5. Total = TDS.</td><td>TDS &lt;4.75 benign · 4.75–5.45 suspicious · &gt;5.45 melanoma likely</td></tr>'
  '<tr><td><b>7-point checklist</b> (Argenziano)</td><td>Major (2 points each): atypical network, blue-white veil, atypical vascular pattern. Minor (1 point each): irregular streaks, irregular dots/globules, irregular blotches, regression structures. Revised 7-point: all criteria 1 point.</td><td>≥3 → excise (revised: ≥1)</td></tr>'
  '<tr><td><b>Menzies method</b></td><td>Negative features (must have neither): symmetry of pattern, single colour. Positive features (any one): blue-white veil, multiple brown dots, pseudopods, radial streaming, scar-like depigmentation, peripheral black dots/globules, 5–6 colours, multiple blue/grey dots, broadened network.</td><td>Both negative absent + ≥1 positive → melanoma</td></tr>'
  '<tr><td><b>3-point checklist</b> (screening, IDS)</td><td>Asymmetry of colour/structure; atypical network; blue-white structures (veil or regression).</td><td>≥2 → refer/excise</td></tr>'
  '<tr><td><b>CASH</b></td><td>Colour (1–3), Architecture disorder (0–2), Symmetry (0–2), Homogeneity/heterogeneity of structures (1–3).</td><td>≥8 suspicious</td></tr>'
  '<tr><td><b>Chaos and Clues</b> (Rosendahl/Kittler, Australian GP favourite)</td><td>Chaos = asymmetry of pattern or colour. If chaos, look for 9 clues: eccentric structureless zone; thick reticular lines; grey or blue structures; peripheral black dots/clods; segmental radial lines or pseudopods; white lines; polymorphous vessels; parallel ridge pattern (acral); elevated/firm/growing (nodular). Exception list: typical SK, haemangioma, dermatofibroma.</td><td>Chaos + any clue → biopsy unless confidently benign</td></tr>'
  '<tr><td><b>TADA</b> (Triage Amalgamated Dermoscopic Algorithm)</td><td>1) Is it clearly an angioma, dermatofibroma or SK? If yes, stop. 2) Architectural disorder? 3) Starburst or blue-black/grey? 4) Shiny white structures, negative network, ulcer/erosion, vessels? Any yes → biopsy. Works for pigmented and non-pigmented lesions.</td><td>Any positive → excise</td></tr>'
  '<tr><td><b>BLINCK</b></td><td>Benign pattern? (−1) · Lonely (ugly duckling, +1) · Irregular (+1) · Nervous (patient-reported change, +1) · Change on monitoring (+1) · Known clues (+1).</td><td>≥2 suspicious</td></tr>'
  '<tr><td><b>Ugly duckling sign</b></td><td>The lesion that looks different from the patient’s other naevi (clinical or dermoscopic signature pattern).</td><td>Outlier → examine carefully, consider excision</td></tr>'
  '<tr><td><b>EFG rule</b> (nodular melanoma)</td><td>Elevated, Firm, Growing progressively for &gt;1 month. Nodular melanoma is often symmetric, pink or skin-coloured and fails ABCD.</td><td>Any EFG lump → excise urgently</td></tr>'
  '<tr><td><b>Clinical ABCDE</b> (naked eye)</td><td>Asymmetry, Border irregular, Colour variegated, Diameter &gt;6 mm, Evolving.</td><td>Supports, never replaces, dermoscopy</td></tr></table>')
a(gal(["Reticular network (benign naevus)","Globular pattern","Homogeneous blue (blue naevus)","Starburst (Spitz/Reed)","Atypical network (melanoma clue)","Blue-white veil","Regression: peppering","Shiny white lines (crystalline)"]))

a('<h2>4 Structures and their meaning</h2><table class="dm"><tr><th>Structure</th><th>Benign when</th><th>Worry when</th></tr>'
  '<tr><td>Pigment network (lines)</td><td>Thin, regular, fading at edge</td><td>Thick, branched, abruptly ending; negative (white) network</td></tr>'
  '<tr><td>Dots and globules (clods)</td><td>Central or evenly distributed; peripheral rim in a growing young naevus</td><td>Irregular size, peripheral black dots in adults</td></tr>'
  '<tr><td>Streaks / pseudopods</td><td>Symmetrical all round (Spitz/Reed in a child)</td><td>Segmental (part of the edge) in an adult</td></tr>'
  '<tr><td>Blotch</td><td>Central, symmetric</td><td>Eccentric, off-centre structureless area</td></tr>'
  '<tr><td>Blue / grey</td><td>Homogeneous steel-blue (blue naevus, stable)</td><td>Blue-white veil, grey dots (peppering), regression</td></tr>'
  '<tr><td>Vessels</td><td>Comma (dermal naevus), hairpin with white halo (SK), crown (sebaceous hyperplasia), lacunae (angioma)</td><td>Dotted + linear-irregular (polymorphous), milky-red areas, arborising (BCC), glomerular (Bowen)</td></tr></table>')

a('<h2>5 Lesion atlas – freckles, lentigines, moles, lumps and bumps</h2>')
a('<table class="dm"><tr><th>Lesion (other names)</th><th>Clinical</th><th>Dermoscopy</th><th>GP action</th></tr>'
  '<tr><td><b>Freckle</b> (ephelis, ephelides)</td><td>Small tan macules, sun-exposed, fade in winter; fair/red-haired children</td><td>Faint, pale-brown, ill-defined network or structureless light brown</td><td>Reassure; sun protection</td></tr>'
  '<tr><td><b>Solar lentigo</b> (liver spot, age spot, senile lentigo)</td><td>Flat brown patch on chronically sun-damaged skin</td><td>Sharply demarcated, moth-eaten (scalloped) border, fingerprint lines, homogeneous light brown</td><td>Reassure; cryo/laser cosmetically; biopsy if grey dots or asymmetric follicular pigment (lentigo maligna)</td></tr>'
  '<tr><td><b>Lentigo simplex</b></td><td>Small even dark macule, any site, childhood</td><td>Regular delicate network</td><td>Reassure; consider Peutz-Jeghers / LEOPARD if multiple mucosal</td></tr>'
  '<tr><td><b>Ink-spot lentigo</b> (reticulated black solar lentigo)</td><td>Black, irregular-looking macule on back</td><td>Thick black, sharply cut-off network, no other structures</td><td>Reassure if classic; biopsy if doubt</td></tr>'
  '<tr><td><b>Junctional naevus</b> (mole)</td><td>Flat, even brown</td><td>Reticular network, fading periphery</td><td>Reassure / monitor</td></tr>'
  '<tr><td><b>Compound naevus</b></td><td>Slightly raised centre</td><td>Central globules + peripheral network</td><td>Reassure</td></tr>'
  '<tr><td><b>Intradermal (dermal) naevus</b> (Unna/Miescher naevus)</td><td>Soft dome, skin-coloured, wobbles</td><td>Comma vessels, remnant globules, homogeneous tan</td><td>Reassure; shave if catching</td></tr>'
  '<tr><td><b>Congenital naevus</b></td><td>Present from birth, may be hairy</td><td>Globular/cobblestone, target network, perifollicular hypopigmentation, terminal hairs</td><td>Large/giant (&gt;20 cm adult size) → dermatology; check for nodules</td></tr>'
  '<tr><td><b>Dysplastic / atypical naevus</b> (Clark naevus)</td><td>&gt;6 mm, fuzzy edge, variegated</td><td>Mild network irregularity, eccentric hyperpigmentation, but symmetric overall</td><td>Baseline photographs; digital monitoring 3 months; excise if change</td></tr>'
  '<tr><td><b>Spitz / Reed naevus</b> (pigmented spindle cell naevus)</td><td>Rapidly growing pink or black papule in a child</td><td>Starburst; dotted vessels (pink Spitz)</td><td>Under 12: monitor if classic; ≥12 or atypical → excise</td></tr>'
  '<tr><td><b>Blue naevus</b></td><td>Steel-blue papule, stable</td><td>Homogeneous blue structureless</td><td>Excise if new in adult or changing</td></tr>'
  '<tr><td><b>Halo naevus</b> (Sutton naevus)</td><td>Mole with white ring</td><td>Central benign pattern, symmetric white halo</td><td>Reassure; full skin check for melanoma elsewhere</td></tr>'
  '<tr><td><b>Melanoma</b> (superficial spreading, nodular, lentigo maligna, acral lentiginous, amelanotic, desmoplastic)</td><td>Changing, ugly duckling, EFG</td><td>Chaos + clues; blue-white veil; atypical network; polymorphous vessels; shiny white lines</td><td>Excise with 2 mm margin (narrow excision), full thickness; never shave a suspected melanoma; refer as per Cancer Council guideline</td></tr>'
  '<tr><td><b>Lentigo maligna</b> (Hutchinson melanotic freckle)</td><td>Slowly enlarging irregular brown patch on face, elderly</td><td>Asymmetric pigmented follicular openings, annular-granular grey dots, rhomboid structures, obliterated follicles</td><td>Biopsy (broad shave or incisional of darkest area) / refer</td></tr>'
  '<tr><td><b>Seborrhoeic keratosis</b> (seborrhoeic wart, basal cell papilloma, “barnacle”)</td><td>Stuck-on, waxy, any colour</td><td>Milia-like cysts, comedo-like openings, fissures and ridges (cerebriform), hairpin vessels with white halo, sharp border</td><td>Reassure; cryo/curette if irritated; biopsy if atypical</td></tr>'
  '<tr><td><b>Dermatosis papulosa nigra</b></td><td>Small dark papules, face, darker skin</td><td>As small SK</td><td>Reassure; avoid aggressive cryo (pigment loss)</td></tr>'
  '<tr><td><b>Dermatofibroma</b> (benign fibrous histiocytoma)</td><td>Firm button on leg, dimples on pinching (Fitzpatrick sign)</td><td>Central white scar-like patch, delicate peripheral network, ring-like globules</td><td>Reassure; excise if atypical/growing (DFSP)</td></tr>'
  '<tr><td><b>Cherry angioma</b> (Campbell de Morgan spot, senile haemangioma)</td><td>Bright red papule</td><td>Red lacunae with white septa</td><td>Reassure</td></tr>'
  '<tr><td><b>Angiokeratoma</b></td><td>Dark red-black papule (scrotum, vulva, leg)</td><td>Dark lacunae, whitish veil, peripheral erythema</td><td>Reassure; multiple in bathing-trunk area → consider Fabry disease</td></tr>'
  '<tr><td><b>Pyogenic granuloma</b> (lobular capillary haemangioma)</td><td>Rapid, friable, bleeding</td><td>Red homogeneous areas, white collarette, white rail lines</td><td>Curette and send for histology (amelanotic melanoma mimic)</td></tr>'
  '<tr><td><b>Sebaceous hyperplasia</b></td><td>Yellow umbilicated papules on forehead</td><td>Yellow lobules (popcorn), crown vessels not crossing centre</td><td>Reassure (BCC mimic)</td></tr>'
  '<tr><td><b>Syringoma</b> (eccrine duct tumour)</td><td>Multiple small skin-coloured/yellowish papules on lower eyelids; Down syndrome, women</td><td>Faint delicate light-brown network, white-yellow structureless areas, few dotted vessels</td><td>Reassure; laser/electrosurgery cosmetic; eruptive or multiple – think diabetes, Down syndrome</td></tr>'
  '<tr><td><b>Milia</b></td><td>White 1–2 mm keratin cysts</td><td>White-yellow structureless globule</td><td>Needle extraction</td></tr>'
  '<tr><td><b>Epidermoid (sebaceous) cyst</b></td><td>Dome with punctum</td><td>Central pore, ivory-white area, linear vessels</td><td>Excise intact when quiet</td></tr>'
  '<tr><td><b>Lipoma</b></td><td>Soft, mobile, subcutaneous</td><td>Not helpful (deep); ultrasound</td><td>Excise if &gt;5 cm, deep, painful or growing → USS/MRI</td></tr>'
  '<tr><td><b>Skin tag</b> (acrochordon, fibroepithelial polyp)</td><td>Pedunculated, flexures</td><td>Cerebriform, comma/linear vessels</td><td>Snip / cryo</td></tr>'
  '<tr><td><b>Clear cell acanthoma</b> (Degos acanthoma)</td><td>Moist red papule, leg</td><td>Dotted/glomerular vessels in a string-of-pearls network</td><td>Excise for histology</td></tr>'
  '<tr><td><b>Actinic keratosis</b> (solar keratosis)</td><td>Rough, sandpaper, sun-damaged</td><td>Strawberry pattern: red pseudonetwork round white-yellow follicles; rosettes (polarised)</td><td>Cryo, fluorouracil cream, imiquimod, PDT</td></tr>'
  '<tr><td><b>Bowen disease</b> (SCC in situ, intraepidermal carcinoma)</td><td>Red scaly plaque, leg</td><td>Glomerular vessels in clusters, surface scale; pigmented: brown dots in lines</td><td>Fluorouracil, imiquimod, curette, excision, PDT</td></tr>'
  '<tr><td><b>SCC / keratoacanthoma</b></td><td>Tender keratotic nodule, rapid (KA weeks)</td><td>Central keratin mass, white circles, hairpin vessels with halo, blood spots, ulceration</td><td>Excise 4–6 mm margin; urgent for lip/ear/immunosuppressed</td></tr>'
  '<tr><td><b>BCC</b> (rodent ulcer; nodular, superficial, morphoeic, pigmented)</td><td>Pearly, telangiectatic, rolled edge</td><td>Arborising vessels, blue-grey ovoid nests/globules, leaf-like areas, spoke-wheels, ulceration, shiny white structures; superficial: short fine telangiectasias</td><td>Superficial: imiquimod/fluorouracil/curette; nodular: excise 3–4 mm; morphoeic/facial H-zone → refer</td></tr></table>')
a(gal(["Freckle (ephelis): faint pale-brown network","Solar lentigo: moth-eaten border","Lentigo maligna: annular-granular, rhomboids","Seborrhoeic keratosis: milia cysts & comedo openings","Dermatofibroma: central white patch","Haemangioma: red lacunae","Sebaceous hyperplasia: crown vessels","Syringoma: pale-brown delicate network, white structureless","Clear cell acanthoma: string of pearls","Actinic keratosis: strawberry pattern","SCC / keratoacanthoma: keratin & hairpin vessels","BCC: arborising vessels","BCC: leaf-like areas & spoke-wheel","Molluscum: central umbilication, crown vessels","Viral wart: dotted/looped vessels in white halos"]))

a('<h2>6 Special sites</h2><table class="dm"><tr><th>Site</th><th>Benign</th><th>Malignant</th></tr>'
  '<tr><td>Palms and soles (acral)</td><td>Parallel furrow, lattice-like, fibrillar (pressure areas)</td><td>Parallel ridge pattern, irregular diffuse pigment; 3-step rule: parallel ridge → excise; non-furrow/lattice &gt;7 mm → excise</td></tr>'
  '<tr><td>Face</td><td>Pseudonetwork with even follicles (solar lentigo, SK)</td><td>Asymmetric follicular pigmentation, grey dots/circles, rhomboids, obliterated follicles (lentigo maligna progression model)</td></tr>'
  '<tr><td>Nails (onychoscopy)</td><td>Regular thin parallel grey/brown lines, uniform band (melanocytic activation, naevus), subungual haemorrhage: red-purple globules moving distally</td><td>Irregular lines in width/colour/spacing, band &gt;3 mm or widening, triangular shape, Hutchinson sign (periungual pigment), nail dystrophy → refer for nail-matrix biopsy</td></tr>'
  '<tr><td>Mucosa (lip, genital)</td><td>Mucosal melanosis: structureless, ring-like or parallel</td><td>Blue/grey/white structureless with multiple colours → biopsy</td></tr></table>')
a(gal(["Acral naevus: parallel furrow (benign)","Acral melanoma: parallel ridge (malignant)"]))

a('<h2>7 Inflammoscopy (dermoscopy of rashes and infestations)</h2><p>Look at five things: <b>vessels</b> (morphology and arrangement), <b>scale</b> (colour and distribution), <b>follicular findings</b>, <b>other colours</b>, and <b>specific clues</b> (burrows, mites, Wickham striae).</p>')
a('<table class="dm"><tr><th>Condition (other names)</th><th>Dermoscopy</th><th>Distinguishing tip</th></tr>'
  '<tr><td><b>Plaque psoriasis</b></td><td>Regular, uniformly spread dotted vessels on light red background, diffuse white scale; red globular rings</td><td>Uniform dots = psoriasis vs patchy dots = eczema</td></tr>'
  '<tr><td><b>Eczema / dermatitis</b> (atopic, contact, nummular)</td><td>Patchy dotted vessels, yellow serocrusts, patchy white scale</td><td>Yellow crust favours eczema</td></tr>'
  '<tr><td><b>Seborrhoeic dermatitis</b></td><td>Dotted and linear vessels, yellowish greasy scale</td><td>Scalp: arborising vessels, yellow scale</td></tr>'
  '<tr><td><b>Lichen planus</b></td><td>Wickham striae (white crossing lines), peripheral dotted/linear vessels, grey-blue dots when resolving</td><td>Hypertrophic LP may show comedo-like openings</td></tr>'
  '<tr><td><b>Pityriasis rosea</b></td><td>Peripheral collarette scale, yellowish background, patchy dotted vessels</td><td>Scale inside edge (collarette) vs tinea’s leading-edge scale</td></tr>'
  '<tr><td><b>Rosacea</b> (acne rosacea)</td><td>Polygonal vascular network (linear vessels forming polygons), follicular plugs, Demodex tails and openings (papulopustular)</td><td>DLE has follicular red dots and scarring; lupus not polygonal</td></tr>'
  '<tr><td><b>Acne</b></td><td>Open comedones (brown/black plugs), white closed comedones, pustules</td><td>Rosacea lacks comedones</td></tr>'
  '<tr><td><b>Discoid lupus</b></td><td>Follicular keratotic plugs, perifollicular whitish halo, white scar areas, branching vessels</td><td>Biopsy + DIF</td></tr>'
  '<tr><td><b>Granulomatous disease</b> (sarcoid, granuloma annulare, lupus vulgaris)</td><td>Orange-yellow structureless areas (“apple-jelly”), linear focused vessels</td><td>Orange = granuloma → biopsy</td></tr>'
  '<tr><td><b>Urticarial vasculitis / vasculitis</b></td><td>Purpuric dots/globules, orange-brown background</td><td>Plain urticaria: red network, no purpura</td></tr>'
  '<tr><td><b>Scabies</b></td><td>“Jet with contrail” / delta-wing: dark brown triangle (mite head and legs) at the end of a whitish wavy burrow; eggs as ovoid structures</td><td>Look at finger webs, wrists, genitals; confirms diagnosis without scraping; treat household</td></tr>'
  '<tr><td><b>Head lice</b> (pediculosis capitis)</td><td>Nits: viable = ovoid brown with closed operculum; empty = translucent with flat open end; pseudonits (hair casts) slide along the hair</td><td>Distinguish from dandruff and hair casts</td></tr>'
  '<tr><td><b>Tinea corporis / cruris</b></td><td>Peripheral scale, dotted vessels in rim, broken hairs, translucent hairs</td><td>Confirm with KOH</td></tr>'
  '<tr><td><b>Pityriasis versicolor</b></td><td>Fine scale lying in skin furrows; pigment network faint</td><td>Scale accentuated by stretching (evoked scale sign)</td></tr>'
  '<tr><td><b>Molluscum contagiosum</b></td><td>White-yellow polylobular central structure, umbilication, crown vessels</td><td>Crown vessels don’t cross the centre</td></tr>'
  '<tr><td><b>Viral wart</b> (verruca vulgaris, plantar wart)</td><td>Densely packed papillae with central red/black dots (thrombosed capillaries) and white halo; plantar: interrupts dermatoglyphics</td><td>Callus keeps skin lines; corn has central translucent core</td></tr>'
  '<tr><td><b>Tungiasis</b> (sand flea, returned traveller)</td><td>Central black pore with surrounding brown ring</td><td>Travel history</td></tr>'
  '<tr><td><b>Cutaneous larva migrans</b></td><td>Translucent brownish structureless segments along track, red dotted vessels</td><td>Treat with ivermectin or albendazole</td></tr></table>')
a(gal(["Psoriasis: regular dotted vessels, white scale","Eczema: patchy dotted vessels, yellow serocrusts","Rosacea: polygonal vascular network, follicular plugs","Lichen planus: Wickham striae","Scabies: jet with contrail (delta-wing)","Tinea / pityriasis versicolor: scale in furrows","Pediculosis: nit on hair shaft"]))

a('<h2>8 Trichoscopy (dermoscopy of hair and scalp)</h2><p>Look systematically: <b>hair shafts</b> (diameter, breakage, shape), <b>follicular openings</b> (present = non-scarring, absent = scarring), <b>perifollicular</b> and <b>interfollicular</b> surface (scale, vessels, pigment). Normal: follicular units of 2–4 hairs, &lt;10% vellus hairs, honeycomb pigment in darker skin.</p>')
a('<table class="dm"><tr><th>Condition (other names)</th><th>Key trichoscopic signs</th><th>GP action</th></tr>'
  '<tr><td><b>Alopecia areata</b></td><td>Yellow dots, black dots (cadaverized hairs), exclamation-mark hairs, broken hairs, tapered hairs, short regrowing vellus hairs; activity = black dots + exclamation hairs</td><td>Check thyroid, coeliac; topical/intralesional corticosteroid</td></tr>'
  '<tr><td><b>Androgenetic alopecia</b> (male/female pattern hair loss)</td><td>Hair-diameter diversity &gt;20%, increased vellus hairs, single-hair units, peripilar brown halo, yellow dots in advanced cases; frontal &gt; occipital difference</td><td>Minoxidil, finasteride (men), spironolactone (women)</td></tr>'
  '<tr><td><b>Telogen effluvium</b></td><td>Empty follicles, short regrowing hairs, no diameter diversity, frontal = occipital</td><td>Find trigger (iron, thyroid, illness, postpartum); reassure</td></tr>'
  '<tr><td><b>Tinea capitis</b> (ringworm of scalp, kerion)</td><td>Comma hairs, corkscrew hairs (darker skin), zigzag and Morse-code (bar-code) hairs, broken dystrophic hairs, scale</td><td>Scrape/pluck for culture; oral terbinafine or griseofulvin</td></tr>'
  '<tr><td><b>Trichotillomania</b> (hair-pulling disorder)</td><td>Broken hairs of varying lengths, flame hairs, V-sign, coiled hairs, hair powder, tulip hairs; no exclamation hairs ordinarily</td><td>Habit reversal therapy; screen anxiety/OCD</td></tr>'
  '<tr><td><b>Traction alopecia</b></td><td>Hair casts, broken hairs at frontal margin, fringe sign</td><td>Change hairstyle early</td></tr>'
  '<tr><td><b>Lichen planopilaris / frontal fibrosing alopecia</b></td><td>Absent follicles, perifollicular scale (tubular casts) and erythema, white scarring patches; FFA: lonely hairs, eyebrow loss</td><td>Refer – scarring, needs biopsy</td></tr>'
  '<tr><td><b>Discoid lupus of scalp</b></td><td>Large yellow dots with fine arborising vessels (red spider in yellow dot), follicular red dots (early), scarring</td><td>Biopsy; hydroxychloroquine</td></tr>'
  '<tr><td><b>Folliculitis decalvans / dissecting cellulitis</b></td><td>Tufted hairs (6+ from one opening), pustules, yellow 3D structureless areas</td><td>Swab; refer</td></tr>'
  '<tr><td><b>Scalp psoriasis</b></td><td>Red dots and globules, twisted red loops, silvery-white scale</td><td>Topical steroid scalp lotion, calcipotriol</td></tr>'
  '<tr><td><b>Seborrhoeic dermatitis of scalp</b></td><td>Arborising vessels, yellow greasy scale</td><td>Ketoconazole shampoo</td></tr>'
  '<tr><td><b>Hair-shaft disorders</b></td><td>Monilethrix (beaded), pili torti (twisted), trichorrhexis nodosa (brush-like ends), trichorrhexis invaginata (bamboo hair – Netherton), pili annulati (banded)</td><td>Refer/genetics if congenital</td></tr></table>')
a(gal(["Normal scalp: follicular units of 2–4 hairs","Alopecia areata: yellow dots, black dots, exclamation-mark hairs","Androgenetic alopecia: hair-diameter variation >20%, peripilar sign","Tinea capitis: comma, corkscrew, zigzag & Morse-code hairs","Trichotillomania: broken hairs of different lengths, flame & V-sign","Lichen planopilaris: perifollicular scale (tubular casts), no follicles","Discoid lupus: follicular red dots, yellow plugs, branching vessels","Scalp psoriasis: dotted vessels & white scale"]))

a('<h2>9 Excise, refer or monitor</h2><ul><li><b>Excise or refer now:</b> chaos + any clue; positive 3-point (≥2) or 7-point (≥3); TDS &gt;5.45; EFG nodule; ugly duckling; parallel ridge pattern; changing nail band in an adult; lesion the patient is worried about that you cannot confidently call benign.</li><li><b>Short-term digital monitoring (about 3 months):</b> flat, slightly atypical melanocytic lesion without clues – excise if <i>any</i> change. Never monitor a raised or nodular lesion.</li><li><b>Long-term surveillance (6–12 months, total body photography):</b> patients with many naevi, atypical naevus syndrome, past melanoma or strong family history; Australian high-risk skin-check programs.</li><li><b>Document:</b> site map, size in mm, dermoscopy image, algorithm used and score, plan and safety-net (photograph, report change, return).</li><li>Sun protection advice (SunSmart: slip, slop, slap, seek, slide); vitamin D balance; teach skin self-examination.</li></ul>')
a('<h2>Sources (own words)</h2><p>dermoscopedia.org (International Dermoscopy Society) chapters on algorithms, pattern analysis, trichoscopy and inflammoscopy; Kittler H et al., Dermatoscopy – pattern analysis; Rosendahl C, Chaos and Clues; Argenziano G (7-point checklist, 3-point checklist); Stolz W (ABCD rule); Menzies SW; Rogers T (TADA); Rudnicka L &amp; Olszewska M (Atlas of Trichoscopy); Errichetti E &amp; Stinco G (inflammoscopy); Cancer Council Australia clinical practice guidelines for melanoma; DermNet; Australasian College of Dermatologists; RACGP AJGP skin-cancer articles.</p>')

pathlib.Path("public/chat-guides/dermoscopy.html").write_text("\n".join(H), encoding="utf-8")
print("wrote public/chat-guides/dermoscopy.html", len(P), "pictures")
