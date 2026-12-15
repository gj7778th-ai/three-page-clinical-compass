"""Illustrated plaster and fibreglass splinting and casting manual for the orthopaedic emergency guide.

Hand-written from the sources in REF (opened 15-16 December 2026); original schematic SVG plates come from
emergency_casting_svg.py. No AI or network at build time. Status: AI-drafted, unreviewed; diagrams pending
clinician review. Layer counts, roll widths and lengths are illustrative examples, never fixed requirements.
"""
from html import escape

import emergency_casting_svg as g

REF = {
    "msd-cast": ("MSD Manual — How To Apply a Cast", "https://www.msdmanuals.com/professional/injuries-poisoning/how-to-do-casting-procedures/how-to-apply-a-cast"),
    "msd-arm": ("MSD Manual — How To Apply a Short Arm Cast", "https://www.msdmanuals.com/professional/injuries-poisoning/how-to-do-casting-procedures/how-to-apply-a-short-arm-cast"),
    "msd-leg": ("MSD Manual — How To Apply a Short Leg Cast", "https://www.msdmanuals.com/professional/injuries-poisoning/how-to-do-casting-procedures/how-to-apply-a-short-leg-cast"),
    "afp-methods": ("AAFP 2009 — Splints and Casts: Indications and Methods (US)", "https://www.aafp.org/afp/2009/0901/p491"),
    "afp-principles": ("AAFP 2009 — Principles of Casting and Splinting (US)", "https://www.aafp.org/afp/2009/0101/p16"),
    "rch-cast": ("RCH Melbourne — Cast Care (paediatric, local protocol)", "https://www.rch.org.au/rchcpg/hospital_clinical_guideline_index/Cast_Care/"),
    "rch-videos": ("RCH Melbourne — Fracture casting videos (paediatric)", "https://www.rch.org.au/clinicalguide/guideline_index/Fracture_casting_videos/"),
    "rch-principles": ("RCH Melbourne — Fracture management principles (paediatric)", "https://www.rch.org.au/fracture-education/management_principles/management_principles/"),
    "jposna-upper": ("JPOSNA 2025 — Upper Extremity Splint Application (paediatric orthopaedics, US)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12341944/"),
    "jposna-lower": ("JPOSNA 2025 — Lower Extremity Splint Application (paediatric orthopaedics, US)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12341714/"),
    "orthoinfo": ("AAOS OrthoInfo — Care of Casts and Splints (US patient information)", "https://www.orthoinfo.org/treatment/nonsurgical-treatments/care-of-casts-and-splints/"),
    "cfp-removal": ("Canadian Family Physician 2018 — Removing a cast", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6234930/"),
}


def cite(*keys):
    return " <span class=\"refs\">[" + "; ".join(f'<a href="{REF[k][1]}">{escape(REF[k][0].split(" — ")[0])}</a>' for k in keys) + "]</span>"


UP = "Illustrative adult plaster example: 6–10 layers (AAFP); the paediatric splinting article uses about 10 layers and advises not exceeding 10 in children. Not a fixed number."
LOW = "Illustrative plaster example: 12–15 layers for an adult lower limb (AAFP); the paediatric splinting article uses 10–12 for a short-leg slab. Not a fixed number."
SLABS = [
    dict(id="plate-volar-below-elbow", name="Volar below-elbow slab", model="forearm", paths=["volar"], cast=False, flat="thumb_relief",
        a="mid to proximal forearm on the palm side", b="distal palmar crease", pads=[(168, 99), (168, 125)], pad_text="the ulnar and radial styloids",
        position="Wrist slightly extended; thumb and all fingers free.", extent="along the palm side of the forearm and stops at the distal palmar crease so the knuckle joints bend fully", pos_label="Wrist slightly extended",
        palms=[((105, 136), 0), ((188, 124), -18)], free="Fingers and thumb", layers=UP, src=["afp-methods", "jposna-upper"],
        flat_text="A relief cut beside the thumb avoids trapping it. Ending beyond the distal palmar crease is a common error that blocks the knuckles."),
    dict(id="plate-dorsal-below-elbow", name="Dorsal below-elbow slab", model="forearm", paths=["dorsal"], cast=False, flat="rect",
        a="mid to proximal forearm on the back", b="just short of the knuckles", pads=[(168, 99), (168, 125)], pad_text="the ulnar and radial styloids and the back of the hand",
        position="Wrist slightly extended; thumb and all fingers free.", extent="along the back of the forearm and hand and stops proximal to the knuckle joints", pos_label="Wrist slightly extended",
        palms=[((105, 88), 0), ((190, 84), -18)], free="Fingers and thumb", layers=UP, src=["afp-methods"],
        flat_text="A plain rectangle; width covers about half the forearm so the edges cannot meet."),
    dict(id="plate-sugar-tong", name="Sugar-tong forearm slab", model="arm90", paths=["sugar"], cast=False, flat="long", fold="elbow",
        a="palm-side crease of the hand", b="back of the knuckles, passing around the elbow", a_off=(0, 22), pads=[(64, 148), (84, 126), (204, 152)], pad_text="the olecranon, both epicondyles and the ulnar styloid",
        position="Elbow at 90°, forearm neutral, wrist slightly extended.", extent="from the palm, along the palm side of the forearm, around the back of the elbow and back along the top of the forearm to the knuckles; it must not cross the palmar crease", pos_label="Elbow 90°, forearm neutral",
        palms=[((140, 160), 0), ((140, 116), 0)], free="Fingers and thumb", layers=UP, src=["afp-methods", "jposna-upper"],
        flat_text="One long strip, wide enough to support both surfaces without the edges meeting. At the elbow use small relaxing cuts or pinch, fold and smooth so no ridge forms."),
    dict(id="plate-above-elbow-posterior", name="Above-elbow posterior slab", model="arm90", paths=["long_arm_post"], cast=False, flat="rect",
        a="upper arm below the axilla", b="palmar crease along the little-finger border", a_off=(-14, -6), b_off=(0, 22), pads=[(64, 148), (84, 126), (204, 152)], pad_text="the olecranon, both epicondyles and the ulnar styloid, with no bulky padding in the elbow crease",
        position="Elbow at 90° unless the injury dictates otherwise; forearm neutral; wrist slightly extended.", extent="down the back of the upper arm, over the point of the elbow and along the ulnar border of the forearm to the palmar crease", pos_label="Elbow 90° (injury-dependent)",
        palms=[((58, 80), 90), ((140, 160), 0)], free="Fingers and thumb", layers=UP, src=["afp-methods", "jposna-upper", "rch-videos"],
        flat_text="An assistant's thumb and index finger at the top of the arm stop the slab riding into the axilla."),
    dict(id="plate-thumb-spica", name="Thumb spica slab", model="hand", paths=["spica"], cast=False, flat="rect", pos_model="forearm", pos_paths=["spica_side"],
        a="proximal third of the forearm on the thumb side", b="just beyond the thumb's end joint", pads=[(148, 84), (166, 80)], pad_text="the radial styloid and the thumb web",
        position="Forearm neutral, wrist extended about 25°, thumb as if holding a drink can.", extent="along the thumb side of the forearm and around the thumb to just beyond its end joint", pos_label="Wrist about 25° extended",
        palms=[((105, 136), 0), ((212, 118), 40)], free="Fingers", layers=UP, src=["afp-methods"],
        flat_text="A narrower strip that wraps the thumb; fingers stay completely free."),
    dict(id="plate-radial-gutter", name="Radial gutter slab", model="hand", paths=["radial"], cast=False, flat="thumb_hole", pos_model="forearm_flexed", pos_paths=["gutter_side"],
        a="proximal forearm on the thumb side", b="just beyond the end joints of the index and middle fingers", pads=[(148, 86), (200, 90)], pad_text="the radial styloid, the knuckles and between the two fingers",
        position="Wrist slightly extended, knuckle joints 70–90° flexed, finger joints 5–10° flexed.", extent="along the thumb side of the forearm and folds around the index and middle fingers, with the thumb passing through a cut-out", pos_label="Knuckles 70–90° flexed",
        palms=[((105, 136), 0), ((226, 118), 80)], free="Thumb, ring and little fingers", layers=UP, src=["afp-methods", "jposna-upper"],
        flat_text="A thumb hole is cut before wetting. Padding goes between the fingers."),
    dict(id="plate-ulnar-gutter", name="Ulnar gutter slab", model="hand", paths=["ulnar"], cast=False, flat="rect", pos_model="forearm_flexed", pos_paths=["gutter_side"],
        a="proximal forearm on the little-finger side", b="just beyond the end joints of the ring and little fingers", pads=[(148, 122), (200, 118)], pad_text="the ulnar styloid, the ulnar border of the hand and between the two fingers",
        position="Wrist slightly extended, knuckle joints 70–90° flexed, finger joints 5–10° flexed. For a reduced knuckle (boxer's) fracture the mould holds the reduction and need not be this exact position.", extent="along the little-finger side of the forearm and folds around the ring and little fingers", pos_label="Knuckles 70–90° flexed",
        palms=[((105, 136), 0), ((226, 118), 80)], free="Thumb, index and middle fingers", layers=UP, src=["afp-methods", "jposna-upper"],
        flat_text="Padding goes between the ring and little fingers. Apply with the hand already in position rather than bending a setting slab."),
    dict(id="plate-coaptation", name="Coaptation U-slab (humeral shaft)", model="arm_front", paths=["coapt"], cast=False, flat="long", fold="elbow",
        a="axilla (inner upper arm)", b="over the tip of the shoulder", a_off=(-14, 4), b_off=(-16, -2), pads=[(151, 62), (176, 22), (160, 170)], pad_text="the axilla, the tip of the shoulder and the elbow",
        position="Elbow at 90° with the forearm supported in a sling or collar and cuff.", extent="from the axilla down the inner arm, under the elbow and up the outer arm over the shoulder", pos_label="Elbow 90°, then sling",
        palms=[((136, 100), 90), ((204, 100), 90)], free="Hand and fingers", layers=UP, src=["jposna-upper"],
        flat_text="One long strip wide enough to support the inner and outer arm without meeting. Relaxing cuts or pinch, fold and smooth at the elbow."),
    dict(id="plate-posterior-below-knee", name="Posterior below-knee slab", model="leg", paths=["post_leg"], cast=False, flat="long", fold="heel",
        a="about 5 cm (two finger-breadths) below the fibular head", b="the ball of the foot (beyond the toes for a toe injury)", a_off=(-14, 0), b_off=(0, 24), pads=[(110, 200), (126, 184), (107, 44), (134, 100)], pad_text="the heel, both malleoli, the shin crest and the fibular head",
        position="Ankle at 90° (neutral). Lying prone with the knee bent lets gravity bring the ankle to 90°.", extent="down the back of the calf, under the heel and along the sole to the ball of the foot, ending well below the fibular head to protect the common peroneal nerve", pos_label="Ankle 90°",
        palms=[((92, 120), 90), ((165, 222), 6)], free="Toes", layers=LOW, src=["afp-methods", "jposna-lower"],
        flat_text="Plaster shrinks slightly when wet, so the paediatric article adds 1–2 cm. Trim a slab that is too long rather than folding it. Do not lever a half-set slab across the ankle: that creates heel pressure."),
    dict(id="plate-ankle-stirrup", name="Ankle stirrup (U-slab)", model="leg_front", paths=["stirrup"], cast=False, flat="long", fold="heel",
        a="inner calf", b="outer calf, ending below the neck of the fibula", a_off=(-14, 0), b_off=(16, 0), pads=[(132, 188), (168, 188), (170, 42), (150, 216)], pad_text="both malleoli, the heel and the fibular head",
        position="Ankle at 90° (neutral).", extent="from the inner calf, under the heel and up the outer calf; AAFP describes mid-calf to mid-calf, the paediatric article a longer strip ending just below the fibular neck", pos_label="Ankle 90°, front view",
        palms=[((112, 130), 90), ((188, 130), 90)], free="Toes", layers="Illustrative plaster example: 10–12 layers for a U-slab (paediatric splinting article). Not a fixed number.", src=["afp-methods", "jposna-lower"],
        flat_text="Never end the strip at the fibular head or neck."),
    dict(id="plate-posterior-plus-stirrup", name="Combined posterior slab and stirrup", model="leg", paths=["post_leg"], extra=["stirrup_side"], cast=False, flat="long", fold="heel",
        a="below the fibular head", b="the ball of the foot", a_off=(-14, 0), b_off=(0, 24), pads=[(110, 200), (126, 184), (107, 44), (134, 100)], pad_text="the heel, both malleoli, the shin crest and the fibular head",
        position="Ankle at 90° (neutral).", extent="as a posterior slab first, then a stirrup placed slightly towards the back so its edges do not meet the slab or each other at the front", pos_label="Posterior slab + side strand",
        palms=[((92, 120), 90), ((165, 222), 6)], free="Toes", layers=LOW, src=["jposna-lower", "afp-methods"],
        flat_text="Two separate strips are cut. If the edges join at the front the splint behaves like a full cast and cannot accommodate swelling."),
    dict(id="plate-posterior-long-leg", name="Posterior long-leg slab", model="leg_long", paths=["post_leg_long"], cast=False, flat="long", fold="knee and heel",
        a="just below the buttock crease", b="the ball of the foot", a_off=(16, -4), b_off=(0, 24), pads=[(120, 210), (136, 196), (118, 116), (146, 98)], pad_text="the heel, malleoli, fibular head, shin crest and kneecap",
        position="Knee in at least 20–30° of flexion, never fully straight; ankle plantigrade (90°).", extent="down the back of the thigh and calf, under the heel to the ball of the foot; the AAFP knee splint variant stops just above the malleoli", pos_label="Knee 20–30° flexed, ankle 90°",
        palms=[((100, 150), 90), ((172, 232), 6)], free="Toes", layers="Illustrative plaster example: 12–15 layers for the posterior strip (AAFP and paediatric splinting article). Not a fixed number.", src=["jposna-lower", "afp-methods"],
        flat_text="A straight knee strains the vessels and nerves behind it. Use the uninjured leg to measure."),
]
CASTS = [
    dict(id="plate-short-arm-cast", name="Complete short arm (below-elbow) cast", model="forearm", paths=["short_arm_cast"], cast=True, flat="roll",
        a="junction of the middle and upper thirds of the forearm", b="distal palmar crease (just short of the knuckles on the back)", pads=[(168, 99), (168, 125)], pad_text="the ulnar and radial styloids",
        position="Elbow held at 90° during casting; wrist neutral, about 20° of extension; knuckle joints and thumb free.", extent="from the upper forearm to the distal palmar crease in front and just short of the knuckles behind", pos_label="Wrist about 20° extended",
        palms=[((105, 138), 0), ((105, 86), 0)], free="Fingers and thumb", roll="7.5–10 cm (MSD example)", src=["msd-arm", "afp-methods", "rch-videos"],
        flat_text="Leave about 2.5 cm of padding and stockinette beyond each end to fold back before the last layer."),
    dict(id="plate-long-arm-cast", name="Complete long arm (above-elbow) cast", model="arm90", paths=["long_arm_cast"], cast=True, flat="roll",
        a="mid upper arm", b="distal palmar crease (just short of the knuckles on the back)", a_off=(-18, 0), b_off=(0, -18), pads=[(64, 148), (84, 126), (204, 152)], pad_text="the olecranon, both epicondyles and the ulnar styloid",
        position="Elbow at 90°; wrist neutral and slightly extended; knuckle joints free.", extent="from mid upper arm to the distal palmar crease in front and just short of the knuckles behind", pos_label="Elbow 90°",
        palms=[((58, 86), 90), ((140, 162), 0)], free="Fingers and thumb", roll="product-dependent; no figure in the checked sources", src=["afp-methods", "rch-videos"],
        flat_text="The checked sources give the extent and position; roll width and layer details follow the product instructions and the general cast method."),
    dict(id="plate-short-leg-cast", name="Complete short leg (below-knee) cast", model="leg", paths=["short_leg_cast"], cast=True, flat="roll",
        a="5 cm below the fibular head", b="just short of the ball of the foot", a_off=(-18, 0), b_off=(0, 26), pads=[(110, 200), (126, 184), (107, 44)], pad_text="the fibular head, both malleoli and the heel",
        position="Ankle neutral at 90° and held there until the cast has hardened.", extent="from 5 cm below the fibular head to just short of the ball of the foot; a toe plate extends it beyond the toes when prescribed", pos_label="Ankle 90°",
        palms=[((92, 120), 90), ((160, 224), 6)], free="Toes", roll="10 cm (MSD example)", src=["msd-leg", "afp-methods", "rch-videos"],
        flat_text="A standard short leg cast is not strong enough to walk on unless built as a walking cast with extra material and a heel; no weight until cleared."),
    dict(id="plate-long-leg-cast", name="Complete long leg (above-knee) cast", model="leg_long", paths=["long_leg_cast"], cast=True, flat="roll",
        a="upper thigh", b="just short of the ball of the foot", a_off=(18, -2), b_off=(0, 26), pads=[(120, 210), (136, 196), (118, 116), (146, 98)], pad_text="the heel, malleoli, fibular head and kneecap",
        position="Knee slightly flexed, ankle at 90°; the exact knee angle is set by the treating orthopaedic service.", extent="from the upper thigh to just short of the ball of the foot", pos_label="Knee slightly flexed, ankle 90°",
        palms=[((100, 150), 90), ((172, 232), 6)], free="Toes", roll="product-dependent; no figure in the checked sources", src=["afp-methods", "rch-videos"],
        flat_text="No opened source gives a step-by-step adult long leg cast method; this plate shows extent and principles only and is flagged for clinician review."),
]
PLATES = SLABS + CASTS


def _captions(s):
    c = cite(*s["src"])
    if s["cast"]:
        cut = (f"<strong>Rolls, not flat sheets.</strong> A complete cast is wound from rolls with each turn covering half of the last; it is never cut as a flat pattern. Illustrative roll width: {s['roll']}. "
               "Typical wall: 8–10 layers of plaster or 2–4 layers of fibreglass, depending on the product, the load and the size of the limb." + cite("msd-cast"))
        mould = "Roll on without tension from the far end towards the body, smooth each layer with the palms so the layers bond, and hold the joint position until hard (typically 10–15 minutes). " + s["flat_text"] + cite("msd-cast", s["src"][0])
    else:
        cut = (f"<strong>Raw plaster:</strong> cut or fold equal strips to the measured length and stack them. {s['layers']} {s['flat_text']} "
               "<strong>Pre-padded fibreglass:</strong> one strip cut to the same length, prepared as the product instructions direct." + c)
        mould = "Lay the wet slab on, then a loose bandage from the far end towards the body. Support the shape with flat palms until set; do not re-bend a setting slab or pull the bandage tight." + cite("afp-principles", "jposna-upper")
    return [
        f"<strong>Measure on this patient</strong> from A ({s['a']}) to B ({s['b']}), using the uninjured limb as a template if feasible. Width supports the limb without the edges meeting. Lengths are measured, not taken from a template." + c,
        cut,
        f"Stockinette beyond both ends, then padding with half-width overlap (typically 2–4 layers, per local guidance), with extra pieces over {s['pad_text']}. Dry-fit before wetting." + cite("afp-principles", "msd-cast"),
        f"{s['position']} The {'cast' if s['cast'] else 'slab'} runs {s['extent']}." + c,
        mould,
        f"Fold stockinette and padding back over the edges. {s['free']} stay visible and moving. Record colour, warmth, capillary refill, feeling, movement and pain, and give written cast care." + cite("msd-cast"),
    ]


def plate(s):
    caps = _captions(s)
    panels = ""
    for i, (label, fn) in enumerate(g.PANELS):
        uid = f"{s['id']}-p{i+1}"
        panels += f'<div class="cast-panel" data-panel><div class="cast-panel-art">{fn(s, uid)}</div><p><strong>{i+1}. {label}.</strong> {caps[i]}</p></div>'
    return (f'<figure class="cast-plate" id="{s["id"]}" data-cast-plate><figcaption><strong>Plate: {escape(s["name"])}</strong> — original schematic, not to scale; diagram pending clinician review.</figcaption>'
            f'<div class="cast-panels">{panels}</div></figure>')


def _fig(svg, caption):
    return f'<figure class="cast-single"><div class="cast-panel-art">{svg}</div><figcaption>{caption}</figcaption></figure>'


CARE = [
    ("elevate", "Raise the limb", "A limb in a cast resting on a wedge so that it lies above the level of the heart.", "Keep the limb raised above heart level as much as possible for the first 24–72 hours."),
    ("move", "Move fingers or toes", "A cast with free fingers and movement lines.", "Wriggle the fingers or toes that are outside the cast gently and often."),
    ("dry", "Keep it dry", "A cast with water drops crossed out.", "Keep it dry unless you have a waterproof liner and have been told you can wet it. Cover it to shower; never put it under water."),
    ("objects", "Nothing inside", "A cast with a stick being pushed inside, crossed out.", "Do not push anything inside to scratch. No powder or lotion inside. Do not trim or break off the edges."),
    ("walk", "Walking", "A lower leg in a cast between two crutches.", "Put weight on it only if you have been told you can and the cast is fully hard for that product. Use crutches as prescribed."),
    ("danger", "Warning signs", "A red warning triangle.", "Get urgent help for any warning sign listed below."),
]


def manual():
    idx = " · ".join(f'<a href="#{s["id"]}">{escape(s["name"])}</a>' for s in PLATES)
    care = "".join(f'<div class="cast-panel"><div class="cast-panel-art">{g.icon(k, f"care-{k}", t, d)}</div><p><strong>{t}.</strong> {txt}</p></div>' for k, t, d, txt in CARE)
    refs = "".join(f'<li><a href="{u}">{escape(t)}</a></li>' for t, u in REF.values())
    return f'''<section id="casting-manual">
<h2>Illustrated plaster and fibreglass splinting and casting manual</h2>
<aside role="note" data-testid="casting-manual-review-status"><strong>AI-drafted, unreviewed. Diagrams pending clinician review.</strong> For trained staff only. The plates are original labelled schematics, not life drawings and not to scale. Lengths, roll widths and layer counts are worked examples for illustration, never fixed requirements: measure every patient and follow the product instructions for use and local policy.</aside>
<nav aria-label="Casting manual contents"><strong>In this manual:</strong> <a href="#cm-materials">Materials and layers</a> · <a href="#cm-checklist">Application checklist</a> · <a href="#cm-slabs">Splint plates</a> · <a href="#cm-casts">Complete cast plates</a> · <a href="#cm-three-point">Three-point moulding</a> · <a href="#cm-examples">Worked examples</a> · <a href="#cm-care-card">Cast care card</a> · <a href="#cm-removal">Removal and bivalving</a> · <a href="#cm-videos">Videos</a> · <a href="#cm-links">Related sheets</a> · <a href="#cm-refs">Sources</a></nav>

<article id="cm-materials">
<h3>M1. Materials, layers and safe handling</h3>
<ul>
<li><strong>Acute swelling:</strong> use a non-circumferential slab. A complete cast is for later, definitive care by a trained casting clinician.{cite("afp-methods", "rch-principles")}</li>
<li><strong>Raw plaster slabs:</strong> measure, then cut or fold equal strips. Typical adult examples are 6–10 layers for the upper limb and 12–15 for the lower limb. More layers add strength but also heat, weight and bulk; avoid thick overlapping folds.{cite("afp-principles")}</li>
<li><strong>Complete casts:</strong> typically 8–10 layers of plaster or 2–4 layers of fibreglass, wound from rolls with half overlap. These are product, load and size dependent.{cite("msd-cast")}</li>
<li><strong>Fibreglass splints:</strong> the number of layers is set by the product. Do not carry cast layer numbers across to splints. A cast that will bear weight needs the strength stated in the product instructions and clinician clearance.{cite("msd-leg")}</li>
<li><strong>Pre-padded fibreglass splint:</strong> measure, cut one strip to length with suitable scissors, trim the resin core back from the padding at each end if the product permits, reseal the unused roll, then wet or activate and smooth exactly as the instructions for use direct. Do not stack arbitrary extra pre-padded strips. <em>These handling steps come from product instructions; none of the opened sources describes them in detail, so they are flagged for clinician review.</em>{cite("rch-cast")}</li>
<li><strong>Padding:</strong> typically 2–4 layers depending on local guidance (half overlap gives two layers; some sources use 3–4), smooth and wrinkle-free, with extra pieces over bony prominences and stockinette folded back at the edges. Padding wrapped too tightly can itself raise compartment pressure.{cite("afp-principles", "msd-cast", "jposna-upper")}</li>
<li><strong>Water and heat:</strong> cool or room-temperature water as the instructions for use direct. Squeeze gently; never wring plaster. Do not rest a setting slab on a plastic-covered pillow, which traps heat.{cite("rch-cast", "jposna-upper", "msd-cast")}</li>
<li><strong>Hands:</strong> gloves for fibreglass resin. Smooth and support with the palms; fingertips leave dents that become pressure sores.{cite("afp-principles", "msd-cast")}</li>
<li><strong>Position and wrap:</strong> no excessive joint flexion and no tight outer wrap; add another bandage rather than stretching one.{cite("jposna-upper")}</li>
</ul>
<div class="cast-panels">
<div class="cast-panel"><div class="cast-panel-art">{g.layers_vs_passes("cm-layers")}</div><p><strong>Counting layers versus passes.</strong> A slab is counted strip by strip. On a roll, one pass with half overlap lays two layers, so count the thickness of the wall, not the number of passes.{cite("afp-principles", "msd-cast")}</p></div>
<div class="cast-panel"><div class="cast-panel-art">{g.prepadded("cm-prepadded")}</div><p><strong>Pre-padded fibreglass.</strong> One strip cut to the measured length, padding covering the cut ends, unused roll resealed, no stacking. Follow the product instructions for use.</p></div>
</div>
</article>

<article id="cm-checklist">
<h3>M2. Application checklist (trained staff)</h3>
<ol>
<li>Confirm the injury, the indication and that this splint or cast is the right construct; analgesia given; consent.</li>
<li>Record skin and neurovascular findings; remove rings and tight clothing.</li>
<li>Gather equipment and measure on the patient, using the uninjured limb if feasible.</li>
<li>Stockinette, then smooth padding with extra over bony points; dry-fit.</li>
<li>Position the joints as the plate shows and have an assistant hold that position throughout.</li>
<li>Wet or activate as the instructions for use direct; apply; smooth with the palms; loose outer bandage for slabs.</li>
<li>Hold until set. Fold back the edges. Check digits are free and moving.</li>
<li>Repeat and record the neurovascular check; obtain X-ray after any reduction where indicated.</li>
<li>Give the cast care card, the review time and the warning signs.</li>
</ol>
<p class="refs">Sources:{cite("afp-principles", "msd-cast", "jposna-upper", "jposna-lower")}</p>
</article>

<article id="cm-slabs">
<h3>M3. Splint (slab) plates</h3>
<p><strong>Jump to a plate:</strong> {idx}</p>
{"".join(plate(s) for s in SLABS)}
</article>

<article id="cm-casts">
<h3>M4. Complete cast plates</h3>
<p>Complete casts are wound from rolls. They are shown here for recognition and safe checking; application belongs to trained casting staff once swelling allows.</p>
{"".join(plate(s) for s in CASTS)}
</article>

<article id="cm-three-point">
<h3>M5. Three-point moulding</h3>
{_fig(g.three_point("cm-three-point-svg"), "<strong>Three-point moulding, principle only.</strong> One broad central corrective force at the fracture level and two broad counterforces on the opposite side, applied with the heels of the hands. Original schematic; diagram pending clinician review.")}
<ul>
<li>Moulding is fracture-specific and is done only after reduction, with alignment confirmed on X-ray and neurovascular checks before and after. There is no universal direction that applies across injuries.</li>
<li><strong>Paediatric example (RCH):</strong> most distal radius fractures in children displace dorsally. After reduction a below-elbow cast is moulded over the back of the wrist at the fracture level, with the wrist in <strong>slight</strong> flexion, using the heel of the hand rather than fingers or thumbs. The cast must not extend so far that the knuckle joints cannot bend.{cite("rch-principles")}</li>
<li>Do not force the wrist into hyperflexion. Forearm casts are moulded oval rather than round in cross-section.{cite("rch-principles")}</li>
<li>Most casts applied after a reduction are split once dry to allow for swelling.{cite("rch-principles", "rch-videos")}</li>
</ul>
</article>

<article id="cm-examples">
<h3>M6. Worked examples (illustrative only)</h3>
<div style="overflow-x:auto"><table><thead><tr><th>Example</th><th>Construct and plate</th><th>Illustrative preparation</th><th>Key checks</th></tr></thead><tbody>
<tr><td>Adult wrist fracture, swollen, first day</td><td><a href="#plate-volar-below-elbow">Volar below-elbow slab</a>, or <a href="#plate-sugar-tong">sugar-tong</a> after a reduction. See <a href="#fx-distal-radius-adult">distal radius — adult</a>.</td><td>Measure mid-forearm to distal palmar crease on the other arm. Example only: a plaster slab of 8 layers, 10 cm wide; or one pre-padded fibreglass strip cut to that length.</td><td>Knuckles bend fully; wrist not flexed; X-ray after reduction; sling and elevation.</td></tr>
<tr><td>Adult little-finger knuckle (boxer's) fracture</td><td><a href="#plate-ulnar-gutter">Ulnar gutter slab</a>. See <a href="#fx-metacarpal">metacarpal shaft or neck</a>.</td><td>Measure proximal forearm to just beyond the end joints of the ring and little fingers. Example only: 8 layers, 7.5–10 cm wide, folded around the two fingers.</td><td>No rotation with fingers flexed; any wound over the knuckle is treated as a possible bite; padding between fingers.</td></tr>
<tr><td>Adult stable ankle injury needing a slab</td><td><a href="#plate-posterior-below-knee">Posterior below-knee slab</a>. See <a href="#fx-ankle-stable">ankle — stable pattern</a>.</td><td>Measure from 5 cm below the fibular head, around the heel, to the ball of the foot. Example only: 12 layers, 15 cm wide.</td><td>Ankle at 90°; slab clear of the fibular head; heel padded; weight-bearing as the fracture line states; venous thromboembolism risk assessed.</td></tr>
</tbody></table></div>
<h4>Children — separate examples</h4>
<div style="overflow-x:auto"><table><thead><tr><th>Example</th><th>Construct</th><th>Notes</th></tr></thead><tbody>
<tr><td>Buckle fracture of the distal radius</td><td>Removable wrist splint or below-elbow backslab. See <a href="#fx-distal-radius-buckle">child buckle</a>.</td><td>Confirm both cortices are intact. RCH's local backslab protocol uses padded fibreglass, or 10–12 layers if plaster is used; that figure is local to RCH.{cite("rch-cast", "rch-principles")}</td></tr>
<tr><td>Dorsally displaced distal radius after reduction</td><td>Below-elbow cast with three-point moulding in slight wrist flexion. See <a href="#fx-distal-radius-complete">child complete metaphyseal</a>.</td><td>Applied by staff accredited for reduction and casting; X-ray in cast; split when dry for swelling; fracture clinic within 7 days.{cite("rch-principles")}</td></tr>
<tr><td>Undisplaced supracondylar fracture</td><td>Above-elbow backslab. See <a href="#fx-supracondylar">supracondylar</a> and the RCH video.</td><td>Thermal risk is higher in children: no more than about 10 layers of plaster, room-temperature water, plaster never touching skin.{cite("jposna-upper", "rch-videos")}</td></tr>
</tbody></table></div>
</article>

<article id="cm-care-card">
<h3>M7. Cast and splint care — patient card</h3>
<div class="cast-panels cast-care">{care}</div>
<div style="overflow-x:auto"><table><thead><tr><th>When</th><th>What to do</th></tr></thead><tbody>
<tr><td><strong>Emergency — go to an emergency department or call 000</strong></td><td>Pain that keeps getting worse or is not eased by pain relief and raising the limb; pain when the fingers or toes are gently straightened; numbness or pins and needles; cool, pale or blue fingers or toes; new weakness or being unable to move them; marked swelling beyond the cast. <strong>Chest pain or shortness of breath: call 000.</strong></td></tr>
<tr><td><strong>Same-day assessment</strong></td><td>A wet, cracked, soft, damaged or loose cast; rubbing, burning or a sore under the cast; fever, a bad smell or discharge; calf pain or swelling in an immobilised leg.</td></tr>
<tr><td><strong>For the clinician</strong></td><td>Assess venous thromboembolism risk for lower-limb immobilisation according to local policy. Do not tell a patient that present pulses exclude compartment syndrome.</td></tr>
</tbody></table></div>
<p class="refs">Sources:{cite("orthoinfo", "rch-cast", "msd-leg")} The patient information source says fibreglass takes about one hour and plaster two to three days to harden enough for a walking cast; follow the product and the treating clinician.</p>
</article>

<article id="cm-removal">
<h3>M8. Removal and bivalving (clinicians)</h3>
{_fig(g.bivalve("cm-bivalve-svg"), "<strong>Bivalving.</strong> Repeated in-and-out cuts along two opposite sides, then a spreader and blunt-tipped scissors. Original schematic; diagram pending clinician review.")}
<ol>
<li><strong>Consent and explanation:</strong> the saw oscillates rather than spins, is loud and vibrates; the patient can ask you to stop at any time, and you stop.</li>
<li><strong>Position and support:</strong> patient sitting or, preferably, lying; limb supported by an assistant.</li>
<li><strong>Trained operator only:</strong> oscillating saw, eye and hearing protection, and dust extraction where fitted.</li>
<li><strong>Controlled in-and-out cuts:</strong> insert through the hard shell, withdraw completely, move 5–10 mm and repeat. Never drag the blade along the cast or hold prolonged pressure. Always assume the padding is thin.</li>
<li><strong>Heat:</strong> blades heat with long cuts and with wet or recently applied casts. If the patient feels heat, stop, withdraw and let the blade cool.</li>
<li><strong>Open:</strong> spreader in the cut, then blunt-tipped scissors through the padding and stockinette.</li>
<li><strong>After removal:</strong> inspect skin, repeat the neurovascular check, assess healing and arrange re-imaging as the treatment plan states.</li>
</ol>
<p><strong>Burns and lacerations happen</strong> with poor technique. <strong>Suspected compartment syndrome:</strong> split or remove the cast and every layer of padding down to skin at once, keep the limb at heart level and escalate as an emergency. <strong>Patients and families must never cut off a rigid cast themselves.</strong></p>
<p class="refs">Sources:{cite("cfp-removal", "rch-cast", "orthoinfo")}</p>
</article>

<article id="cm-videos">
<h3>M9. Instructional videos (children)</h3>
<p><a href="https://www.rch.org.au/clinicalguide/guideline_index/Fracture_casting_videos/">Royal Children's Hospital Melbourne — Fracture casting videos</a>: above-elbow complete cast, above-elbow backslab for supracondylar fracture, above- and below-elbow fibreglass backslabs, temporary elbow splint, below-elbow complete cast, above- and below-knee complete casts, and splitting a cast. Paediatric technique from one hospital; opens on the RCH website.</p>
</article>

<article id="cm-links">
<h3>M10. Related Atlas sheets</h3>
<ul>
<li>Fracture lines in this guide: <a href="#upper-matrix">upper limb</a> · <a href="#lower-matrix">lower limb</a> · <a href="#plaster-layers">plaster layers and padding</a> · <a href="#cast-review-removal">review and removal</a> · <a href="#referral-tiers">referral tiers</a></li>
<li>Emergency sheets: <a href="/emergency/EMG-132">EMG-132 Open fracture</a> · <a href="/emergency/EMG-133">EMG-133 Compartment syndrome</a> · <a href="/emergency/EMG-207">EMG-207 Ankle fracture-dislocation</a> · <a href="/emergency/EMG-209">EMG-209 Elbow dislocation</a> · <a href="/emergency/EMG-210">EMG-210 Finger and toe dislocation</a> · <a href="/emergency/EMG-211">EMG-211 Wound or laceration</a> · <a href="/emergency/EMG-213">EMG-213 Motor vehicle collision</a></li>
<li>Presentations: <a href="/p/171">I have fractured a bone</a> · <a href="/p/155">I have wrist pain</a> · <a href="/p/159">I have ankle pain</a> · <a href="/p/172">I think I have sprained my ankle</a> · <a href="/p/3010">Pain under a cast</a> · <a href="/p/3076">Numb, cold fingers after a cast</a></li>
<li>Procedure sheets (Part 4 access rules still apply): <a href="/procedures/det-014-plaster-splints-casts">Plaster Splints and Casts</a> · <a href="/procedures/safpm-111-apply-plaster-casts-and-splints">Apply plaster casts and splints</a> · <a href="/procedures/det-034-distal-radius-fracture-reduction-splint">Distal radius reduction and splint</a> · <a href="/procedures/det-035-ankle-fracture-reduction-splint">Ankle fracture reduction and splint</a></li>
</ul>
</article>

<article id="cm-refs">
<h3>M11. Sources for this manual and what is still unverified</h3>
<p>All twelve links were opened 15–16 December 2026. United States, Canadian and paediatric sources are labelled and do not replace Australian adult protocols or product instructions.</p>
<ul>{refs}</ul>
<p><strong>Pending clinician review:</strong> every diagram; the long leg cast plate (no step-by-step adult source opened); the long arm cast roll width; pre-padded fibreglass handling steps (product instructions, not an opened source); padding layer range (sources give two, 2–3, 3–4 and four); the paediatric article's limit of about 10 plaster layers set beside the adult 12–15 lower-limb figure; the stirrup length (sources differ); dust extraction and protective equipment for saw use (owner's specification, not stated in the opened removal article).</p>
</article>
</section>
'''
