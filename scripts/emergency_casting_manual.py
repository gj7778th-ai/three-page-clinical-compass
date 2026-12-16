"""Photographic plaster and fibreglass splinting and casting manual for the orthopaedic emergency guide.

Hand-written from the sources in REF (opened 15-16 December 2026). Owner rule (16 December 2026): no generated
or redrawn procedure pictures. Every picture is a real photograph or training-video still whose licence allows
reuse, stored as an app asset and listed in scripts/emergency-casting-photos.json (written by
scripts/ingest-casting-photos.py). Techniques without such a photograph show a "no verified photograph" note
and external demonstration links only. No AI or network at build time. Status: AI-drafted, unreviewed.
"""
import json
from pathlib import Path
from html import escape

PHOTO_REG = json.loads((Path(__file__).parent / "emergency-casting-photos.json").read_text())

REF = {
    "pccm": ("Queensland Health and RFDS — Primary Clinical Care Manual, 12th edition 2025 (v1.03, July 2026), Plaster backslab, printed page 153 (rural and remote Australia; CC BY-NC-SA, link only)", "https://www.health.qld.gov.au/__data/assets/pdf_file/0022/1447051/PCCM_full.pdf#page=161"),
    "pch": ("Perth Children's Hospital — Plaster application, Emergency Department guideline, March 2025 (paediatric, Western Australia; link only)", "https://pch.health.wa.gov.au/For-health-professionals/Emergency-Department-Guidelines/Plaster-application"),
    "pch-be": ("Perth Children's Hospital — Below elbow backslab, instructional video (paediatric; link only)", "https://pch.health.wa.gov.au/For-health-professionals/Emergency-Department-Guidelines/Plaster-application/Below-elbow-backslab"),
    "pch-ae": ("Perth Children's Hospital — Above elbow dorsal cast, instructional video (paediatric; link only)", "https://pch.health.wa.gov.au/For-health-professionals/Emergency-Department-Guidelines/Plaster-application/Above-elbow-dorsal-cast"),
    "pch-ae34": ("Perth Children's Hospital — Above elbow three-quarter cast, instructional video (paediatric; link only)", "https://pch.health.wa.gov.au/For-health-professionals/Emergency-Department-Guidelines/Plaster-application/Above-elbow-three-quarter"),
    "pch-ak": ("Perth Children's Hospital — Above knee backslab, instructional video (paediatric; link only)", "https://pch.health.wa.gov.au/For-health-professionals/Emergency-Department-Guidelines/Plaster-application/Above-knee-backslab"),
    "pch-bk": ("Perth Children's Hospital — Below knee backslab, instructional video (paediatric; link only)", "https://pch.health.wa.gov.au/For-health-professionals/Emergency-Department-Guidelines/Plaster-application/Below-knee-backslab"),
    "pch-thumb": ("Perth Children's Hospital — Thumb splint, instructional video (paediatric; link only)", "https://pch.health.wa.gov.au/For-health-professionals/Emergency-Department-Guidelines/Plaster-application/Thumb-splint"),
    "pch-gutter": ("Perth Children's Hospital — Volar ulnar gutter backslab, instructional video (paediatric; link only)", "https://pch.health.wa.gov.au/For-health-professionals/Emergency-Department-Guidelines/Plaster-application/Vular-ulnar-gutter-backslab"),
    "ajgp": ("RACGP, Australian Journal of General Practice, November 2025 — Basic fracture management in general practice (link only)", "https://ajgp.racgp.org.au/issues/november-2025/professional-basic-fracture-management-in-general-practice"),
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
    "kansas": ("Kansas Journal of Medicine 2020 — splinting workshop with photographs (US; CC BY-NC-ND, link only)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7053410/"),
    "jposna-ucast": ("JPOSNA 2025 — Upper Extremity Cast Application (paediatric, US; CC BY-NC-ND, link only)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12341709/"),
    "jposna-lcast": ("JPOSNA 2025 — Lower Extremity Cast Application (paediatric, US; CC BY-NC-ND, link only)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12345343/"),
    "peds-cast": ("Iowa Orthopaedic Journal 2023 — Pediatric Casting Techniques, Pearls and Pitfalls (US; link only)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10777705/"),
    "gho-video": ("Global HELP Organization 2015 — Long Leg Cast Application, video (CC BY 3.0, Wikimedia Commons)", "https://commons.wikimedia.org/wiki/File:Long_Leg_Cast_Application_-_by_GHO_2015-04-13.webm"),
    "cfp-removal": ("Canadian Family Physician 2018 — Removing a cast", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6234930/"),
}


def cite(*keys):
    return " <span class=\"refs\">[" + "; ".join(f'<a href="{REF[k][1]}">{escape(REF[k][0].split(" — ")[0])}</a>' for k in keys) + "]</span>"


UP = "Australian sources: Queensland manual 10–12 layers of 15–20 cm plaster bandage folded to the measured length (rural practice, all ages, owner-checked); Perth Children's Hospital 10 layers (children). United States example: 6–10 layers (AAFP); the paediatric splinting article uses about 10 layers and advises not exceeding 10 in children. Not a fixed number."
LOW = "Australian sources: Queensland manual 10–12 layers of 15–20 cm plaster bandage folded to the measured length (rural practice, all ages, owner-checked); Perth Children's Hospital 10 layers for the back slab (children). United States example: 12–15 layers for an adult lower limb (AAFP); the paediatric splinting article uses 10–12 for a short-leg slab. Not a fixed number."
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
        flat_text="No opened source gives a step-by-step adult long leg cast method; this entry gives extent and principles only and is flagged for clinician review."),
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
        f"Stockinette beyond both ends, then padding (Queensland manual: 2–3 layers with 25–50% overlap; Perth Children's Hospital: one-third overlap; other sources 2–4 layers), with extra pieces over {s['pad_text']}. Dry-fit before wetting." + cite("afp-principles", "msd-cast"),
        f"{s['position']} The {'cast' if s['cast'] else 'slab'} runs {s['extent']}." + c,
        mould,
        f"Fold stockinette and padding back over the edges. {s['free']} stay visible and moving. Record colour, warmth, capillary refill, feeling, movement and pain, and give written cast care." + cite("msd-cast"),
    ]


# key -> (alt text, caption). Captions say only what the photograph shows.
PHOTO_TEXT = {
    "la-06": ("Stockinette being rolled up an adult forearm.", "Stockinette is rolled on from the hand towards the elbow."),
    "la-09": ("Stockinette covering the arm from knuckles to upper arm, being trimmed with scissors.", "Stockinette covers the whole length to be splinted, with an opening for the thumb; the top is trimmed."),
    "la-11": ("A roll of padding being wound around the forearm over stockinette.", "Padding is rolled over the stockinette."),
    "la-14": ("A gloved clinician holding a long strip of synthetic slab along the arm.", "The slab is measured against the patient's own arm, gloves on for the resin material."),
    "la-16": ("A gloved clinician cutting a strip of slab material on a table beside the padded arm.", "The measured slab is cut to length with scissors before it is applied."),
    "la-18": ("Gloved hands laying a slab along the forearm and hand.", "The slab is laid along the forearm and hand, with the fingers left free."),
    "la-20": ("Slab in place along the arm from the hand to above the elbow.", "The slab is in position from the hand to above the elbow; the elbow is flexed."),
    "la-24": ("Two gloved hands holding the slab against the hand and wrist.", "The slab is smoothed and held with the flat of the hands."),
    "la-26": ("An outer bandage being rolled around the upper forearm.", "An outer wrap is rolled on to hold the slab. The photographer's description does not name the wrap material."),
    "la-31": ("Scissors cutting the end of the wrap near the hand.", "The wrap is cut and finished at the hand; the thumb and fingers remain free."),
    "la-38": ("The outer wrap being completed at the upper arm; elbow flexed, fingers free.", "The wrap is completed at the upper arm. The elbow is flexed and the fingers stay visible for checking."),
    "la-02": ("A rigid arm cast being lifted off an arm by hand.", "A previous rigid cast, already opened, is lifted off before the new one is applied."),
    "ll-01": ("Stockinette being rolled onto a foot, with an assistant holding the leg.", "Still 1 (0:12). Stockinette is rolled on from the toes while an assistant supports the leg."),
    "ll-02": ("Stockinette covering the leg to the upper thigh.", "Still 2 (0:40). Stockinette reaches the upper thigh."),
    "ll-03": ("A roll of padding being wound around the knee.", "Still 3 (1:15). Padding is rolled on with overlapping turns."),
    "ll-04": ("Leg fully padded from toes to thigh.", "Still 4 (1:55). Padding complete from the toes to the upper thigh."),
    "ll-05": ("A wet plaster roll being wound around the lower leg.", "Still 5 (2:30). The plaster roll is wound on below the knee first."),
    "ll-08": ("Assistant holding the foot by the stockinette at the toes while the below-knee plaster sets.", "Still 6 (4:10). The foot is held by the stockinette beyond the toes, not by fingers pressing into wet plaster."),
    "ll-09": ("Below-knee part complete, clinician with plaster-covered hands at the knee.", "Still 7 (4:50). The below-knee part is complete before the cast is carried above the knee."),
    "ll-11": ("Two clinicians' open palms around the knee part of the cast.", "Still 8 (6:00). The thigh and knee section is smoothed and supported with open palms."),
    "ll-12": ("Completed long leg plaster cast supported by both clinicians.", "Still 9 (6:32). Completed long leg plaster cast, still supported while it sets."),
    "stockinette-forearm": ("Stockinette on a forearm with the thumb through a hole.", "Stockinette on the forearm with a thumb hole, before padding."),
    "short-arm-fibreglass": ("A finished fibreglass short arm cast, palm up.", "Finished fibreglass below-elbow cast: the fingers and thumb are free and the stockinette is folded over the edge."),
    "plaster-backslab": ("Left: layered plaster strips lying flat. Right: a plaster slab on a forearm.", "Left: plaster strips stacked flat before wetting. Right: the slab on the forearm. A teaching demonstration, not a patient."),
    "volar-shell": ("Three views of a plaster shell on the palm side of a forearm and hand.", "A palm-side plaster shell shown from three sides. It was made in an orthotics workshop on an uninjured arm, so it shows shape and extent only."),
    "navy-apply-arm": ("A hospital corpsman applying cast material to another sailor's wrist.", "Cast material being applied around the wrist and hand."),
    "navy-mould-arm": ("A corpsman supporting a setting plaster slab on a forearm with his hands.", "A plaster slab is held and moulded while it sets."),
    "dorsal-slab-bandaged": ("A wrist splint held on with a bandage; fingers free.", "An emergency plaster splint on the back of a broken wrist, held by a bandage, with the fingers free."),
    "fifth-mc-cast": ("Four views of a plaster cast on the hand and forearm.", "Plaster immobilisation after a fifth metacarpal (boxer's) fracture, four views. This is a different construct from a gutter slab."),
    "scaphoid-cast": ("A blue fibreglass cast on the forearm, wrist and base of the thumb.", "Fibreglass cast after a scaphoid fracture. The thumb tip is free; this is shown as a finished example, not as a step-by-step thumb spica."),
    "leg-stockinette-padding": ("A lower leg covered in stockinette and padding.", "Lower leg with stockinette and padding in place before the casting material. The photographer notes padding under the toes for a toe plate."),
    "navy-leg-plaster": ("A gloved corpsman holding wet plaster around a lower leg and foot.", "Plaster being held to the lower leg and foot in a splinting demonstration."),
    "pop-short-leg": ("A person sitting with a white plaster below-knee cast, leg raised on a cushion.", "Plaster of Paris short leg cast, with the leg raised and the toes visible."),
    "synthetic-short-leg": ("A white synthetic below-knee cast.", "Synthetic (fibreglass-type) short leg cast."),
    "trimming-cast": ("Scissors trimming stockinette at the toe end of a cast.", "The edge at the toes is trimmed by the casting clinician so the toes are free."),
    "long-leg-cast": ("A blue long leg cast from thigh to foot.", "Finished long leg cast for a tibial fracture: the knee is slightly bent and the toes are free."),
    "saw-leg": ("An orthopaedic resident using a cast saw on a below-knee cast.", "A cast being removed with an oscillating saw by a trained clinician."),
    "saw-arm": ("A cast saw with a vacuum hose cutting an arm cast.", "Cast saw with dust extraction cutting an arm cast."),
}
PHOTOS = {
    "plate-volar-below-elbow": ["plaster-backslab", "volar-shell", "navy-mould-arm"],
    "plate-dorsal-below-elbow": ["dorsal-slab-bandaged"],
    "plate-above-elbow-posterior": ["la-06", "la-09", "la-11", "la-14", "la-16", "la-18", "la-20", "la-24", "la-26", "la-31", "la-38"],
    "plate-thumb-spica": ["scaphoid-cast"],
    "plate-ulnar-gutter": ["fifth-mc-cast"],
    "plate-posterior-below-knee": ["leg-stockinette-padding", "navy-leg-plaster"],
    "plate-short-arm-cast": ["stockinette-forearm", "navy-apply-arm", "short-arm-fibreglass"],
    "plate-short-leg-cast": ["leg-stockinette-padding", "pop-short-leg", "synthetic-short-leg", "trimming-cast"],
    "plate-long-leg-cast": ["ll-01", "ll-02", "ll-03", "ll-04", "ll-05", "ll-08", "ll-09", "ll-11", "ll-12", "long-leg-cast"],
}
PHOTO_NOTE = {
    "plate-above-elbow-posterior": "Adult patient, Dornbirn hospital, Austria, 2020. Synthetic slab. Eleven of the photographer's forty steps are shown in order.",
    "plate-long-leg-cast": "Training demonstration in plaster (Global HELP Organization, 2015). Nine stills in order, then one finished cast from another source. The knee angle shown is the demonstrator's choice; the angle for a patient is set by the injury and the treating service.",
    "plate-thumb-spica": "No step-by-step photographs of a thumb spica with a reusable licence were found.",
    "plate-ulnar-gutter": "No step-by-step photographs of an ulnar gutter slab with a reusable licence were found.",
    "plate-short-arm-cast": "Three separate sources; not one continuous sequence.",
    "plate-short-leg-cast": "Four separate sources; not one continuous sequence.",
    "plate-volar-below-elbow": "Three separate sources; not one continuous sequence.",
}
# External demonstrations: (REF key, what to look at). These photographs are not reproduced here.
DEMO = {
    "plate-volar-below-elbow": [("pccm", "short arm backslab diagram"), ("pch-be", "below elbow backslab video (children)"), ("jposna-upper", "Figures 6–9, short arm splint (children)"), ("afp-methods", "volar splint photographs")],
    "plate-dorsal-below-elbow": [("pch-be", "below elbow backslab video (children)"), ("afp-methods", "forearm splint photographs")],
    "plate-sugar-tong": [("kansas", "Appendix C, sugar tong, step photographs"), ("jposna-upper", "Figures 13–16 (children)")],
    "plate-above-elbow-posterior": [("pccm", "long arm backslab diagram"), ("pch-ae", "above elbow dorsal cast video (children)"), ("pch-ae34", "above elbow three-quarter cast video (children)"), ("jposna-upper", "Figures 10–12, long arm splint (children)"), ("rch-videos", "above-elbow backslab videos (children)")],
    "plate-thumb-spica": [("pch-thumb", "thumb splint video (children)"), ("kansas", "Appendix C, thumb spica, step photographs"), ("afp-methods", "thumb spica photographs")],
    "plate-radial-gutter": [("pch", "gutter splint photograph and plaster widths (children)"), ("afp-methods", "radial gutter splint photograph"), ("jposna-upper", "Figures 1–5, hand fracture splints (children)")],
    "plate-ulnar-gutter": [("pch-gutter", "volar ulnar gutter backslab video (children)"), ("kansas", "Appendix C, ulnar gutter, step photographs"), ("afp-methods", "ulnar gutter splint photograph")],
    "plate-coaptation": [("jposna-upper", "Figures 17–20, coaptation splint (children)")],
    "plate-posterior-below-knee": [("pccm", "short leg backslab diagram"), ("pch-bk", "below knee backslab video (children)"), ("kansas", "Appendix C, lower leg splint, step photographs"), ("jposna-lower", "short leg splint figures (children)")],
    "plate-ankle-stirrup": [("pch-bk", "below knee backslab with stirrups video (children)"), ("kansas", "Appendix C, posterior leg splint with stirrup"), ("jposna-lower", "stirrup figures (children)")],
    "plate-posterior-plus-stirrup": [("pch-bk", "below knee backslab with stirrups video (children)"), ("kansas", "Appendix C, posterior leg splint with stirrup"), ("jposna-lower", "posterior slab with stirrup (children)")],
    "plate-posterior-long-leg": [("pccm", "long leg backslab diagram"), ("pch-ak", "above knee backslab video (children)"), ("jposna-lower", "long leg splint figures (children)")],
    "plate-short-arm-cast": [("jposna-ucast", "short arm cast figures (children)"), ("msd-arm", "short arm cast video and steps"), ("rch-videos", "below-elbow complete cast video (children)")],
    "plate-long-arm-cast": [("peds-cast", "Figures 1–5, long arm cast (children)"), ("jposna-ucast", "long arm cast figures (children)"), ("rch-videos", "above-elbow complete cast video (children)")],
    "plate-short-leg-cast": [("jposna-lcast", "short leg cast figures (children)"), ("msd-leg", "short leg cast video and steps"), ("rch-videos", "below-knee complete cast video (children)")],
    "plate-long-leg-cast": [("gho-video", "the full 6 min 42 s video the stills come from"), ("peds-cast", "Figures 6–7, long leg cast (children)"), ("jposna-lcast", "long leg cast figures (children)")],
}
STEP_LABELS = ["Measure", "Cut or prepare", "Stockinette and padding", "Position and placement", "Apply and mould with the palms", "Finish and check"]


def photo(key):
    r = PHOTO_REG[key]
    alt, cap = PHOTO_TEXT[key]
    lic = f'<a href="{r["licence_url"]}">{escape(r["licence"])}</a>' if r.get("licence_url") else escape(r["licence"])
    return (f'<figure class="cast-photo" data-cast-photo="{key}"><img src="{r["url"]}" alt="{escape(alt)}" width="{r["width"]}" height="{r["height"]}" loading="lazy" decoding="async">'
            f'<figcaption>{cap} <span class="cast-credit">Photograph: {escape(r["author"])}. Licence: {lic}. <a href="{r["source"]}">Source file</a>. Change made: {escape(r["change"])}.</span></figcaption></figure>')


def plate(s):
    caps = _captions(s)
    keys = PHOTOS.get(s["id"], [])
    steps = "".join(f"<li><strong>{STEP_LABELS[i]}.</strong> {c}</li>" for i, c in enumerate(caps))
    demos = "".join(f'<li><a href="{REF[k][1]}">{escape(REF[k][0])}</a> — {escape(what)}</li>' for k, what in DEMO[s["id"]])
    note = PHOTO_NOTE.get(s["id"], "")
    if keys:
        status = f'<p class="cast-status" data-photo-status="stored"><strong>Real photographs stored in the Atlas: {len(keys)}.</strong> {escape(note)}</p>'
        pics = f'<div class="cast-photos">{"".join(photo(k) for k in keys)}</div>'
    else:
        status = '<p class="cast-status" data-photo-status="none"><strong>No verified reusable photograph.</strong> Nothing has been drawn in its place. Use the external demonstrations below.</p>'
        pics = ""
    return (f'<section class="cast-plate" id="{s["id"]}" data-cast-plate><h4>{escape(s["name"])}</h4>{status}{pics}'
            f'<ol class="cast-steps">{steps}</ol>'
            f'<p><strong>External demonstrations (links only; their photographs are not licensed for reuse here):</strong></p><ul>{demos}</ul></section>')


def _fig(keys):
    return f'<div class="cast-photos">{"".join(photo(k) for k in keys)}</div>'



CARE = [
    ("Raise the limb", "Keep the limb raised above heart level as much as possible for the first 24–72 hours."),
    ("Move fingers or toes", "Wriggle the fingers or toes that are outside the cast gently and often."),
    ("Keep it dry", "Keep it dry unless you have a waterproof liner and have been told you can wet it. Cover it to shower; never put it under water."),
    ("Nothing inside", "Do not push anything inside to scratch. No powder or lotion inside. Do not trim or break off the edges."),
    ("Walking", "Put weight on it only if you have been told you can and the cast is fully hard for that product. Use crutches as prescribed."),
    ("Warning signs", "Get urgent help for any warning sign listed below."),
]


def manual():
    idx = " · ".join(f'<a href="#{s["id"]}">{escape(s["name"])}</a>' for s in PLATES)
    care = "".join(f"<li><strong>{t}.</strong> {txt}</li>" for t, txt in CARE)
    stored = sorted({k for ks in PHOTOS.values() for k in ks} | {"la-02", "saw-leg", "saw-arm"})
    credits = "".join(f'<tr><td>{escape(PHOTO_REG[k]["file"])}</td><td>{escape(PHOTO_REG[k]["author"])}</td><td>{escape(PHOTO_REG[k]["licence"])}</td><td>{escape(PHOTO_REG[k]["change"])}</td><td><a href="{PHOTO_REG[k]["source"]}">Source</a></td></tr>' for k in stored)
    refs = "".join(f'<li><a href="{u}">{escape(t)}</a></li>' for t, u in REF.values())
    return f'''<section id="casting-manual">
<h2>Plaster and fibreglass splinting and casting manual with real photographs</h2>
<aside role="note" data-testid="casting-manual-review-status"><strong>AI-drafted, unreviewed. Not clinician approved.</strong> For trained staff only. Every picture in this manual is a real photograph or a still from a real training video; nothing is drawn or computer-generated. Each one names its photographer, licence, source and any change made. Where no photograph with a reusable licence was found, the manual says so and links to an external demonstration instead. A photograph shows the practice of one clinician on one patient or model: the written steps, the product instructions for use and local policy decide what is done. Lengths, roll widths and layer counts are worked examples, never fixed requirements.</aside>
<nav aria-label="Casting manual contents"><strong>In this manual:</strong> <a href="#cm-australian">Australian primary references</a> · <a href="#cm-materials">Materials and layers</a> · <a href="#cm-checklist">Application checklist</a> · <a href="#cm-slabs">Splint plates</a> · <a href="#cm-casts">Complete cast plates</a> · <a href="#cm-three-point">Three-point moulding</a> · <a href="#cm-examples">Worked examples</a> · <a href="#cm-care-card">Cast care card</a> · <a href="#cm-removal">Removal and bivalving</a> · <a href="#cm-videos">Videos</a> · <a href="#cm-links">Related sheets</a> · <a href="#cm-refs">Sources</a></nav>

<article id="cm-australian" data-testid="australian-primary-references">
<h3>Australian primary references — start here</h3>
<p>These are the first sources to follow in Australian practice. Their pictures and videos are not copied into the Atlas because their licences do not allow reuse in a subscription product; each link opens the original.</p>
<div style="overflow-x:auto"><table><thead><tr><th>Source</th><th>Applies to</th><th>What it gives</th><th>Status</th></tr></thead><tbody>
<tr><td><a href="{REF["pccm"][1]}"><strong>Queensland Health and Royal Flying Doctor Service — Primary Clinical Care Manual</strong>, 12th edition 2025, version 1.03 (July 2026), “Plaster backslab”, printed page 153 (page 161 of the file)</a></td><td>Rural, remote and isolated practice in Australia; plaster of Paris backslabs</td><td>Plaster bandage 15–20 cm wide; <strong>10–12 layers</strong> folded to the measured length; padding 7.5–10 cm wide, <strong>2–3 layers with 25–50% overlap</strong>; stockinette 2–3 cm beyond the slab; cool water; smooth and mould; non-circumferential; neurovascular check before and after; four diagrams (short and long arm, short and long leg); cast care. Printed page 152: closed limb fracture, next-day review in the rural pathway.</td><td>Figures checked by the owner on the page. The Queensland Health site blocks automated reading, so they were not re-read during this update. Licence CC BY-NC-SA 4.0: link only unless Queensland Health grants permission (ip_officer@health.qld.gov.au).</td></tr>
<tr><td><a href="{REF["pch"][1]}"><strong>Perth Children's Hospital — Plaster application</strong>, Emergency Department guideline, endorsed March 2025, review March 2028</a></td><td><strong>Children only</strong>; plaster backslabs in a paediatric emergency department. A local guideline, not an adult standard.</td><td>Stockinette measured with extra length to roll over the slab end; padding rolled from the far end with <strong>one-third overlap</strong> and extra over prominent points; basic slab <strong>10 layers</strong> (five sheets measured to length and doubled over). Plaster width: arm slabs 20 cm for big arms, 15 cm for small arms; leg back slab 20 cm (big leg) or 15 cm (small leg and baby) plus <strong>two stirrups of 5 layers</strong>, 10 cm wide, or 5 cm for a baby; gutter splint 15 cm (big arm) or 10 cm (small arm). Real photographs of each step and instructional videos.</td><td>Opened and read 16 December 2026. Western Australian Government copyright: link only. Videos: <a href="{REF["pch-be"][1]}">below elbow backslab</a> · <a href="{REF["pch-ae"][1]}">above elbow dorsal cast</a> · <a href="{REF["pch-ae34"][1]}">above elbow three-quarter cast</a> · <a href="{REF["pch-bk"][1]}">below knee backslab</a> · <a href="{REF["pch-ak"][1]}">above knee backslab</a> · <a href="{REF["pch-thumb"][1]}">thumb splint</a> · <a href="{REF["pch-gutter"][1]}">volar ulnar gutter backslab</a></td></tr>
<tr><td><a href="{REF["rch-videos"][1]}"><strong>Royal Children's Hospital Melbourne — Fracture casting videos</strong></a> and <a href="{REF["rch-cast"][1]}"><strong>Cast Care nursing guideline</strong></a></td><td><strong>Children only</strong>; one hospital's technique and local protocol</td><td>Videos of fibreglass above- and below-elbow backslabs, complete plaster casts, leg casts and splitting a cast. Cast Care: backslab of padded fibreglass, or 10–12 layers if plaster is used; assessment, removal and family advice.</td><td>Opened 15–16 December 2026. Link only.</td></tr>
<tr><td><a href="{REF["ajgp"][1]}"><strong>RACGP, Australian Journal of General Practice, November 2025 — Basic fracture management in general practice</strong></a></td><td>Australian general practice; low-risk fractures managed without surgery</td><td>Examine the injury, the joint above and below and neurovascular status; two X-ray views; written cast care handout; <strong>first review usually at 7–14 days</strong> with X-ray; further review at three or more weeks (upper limb) or four or more weeks (lower limb); orthopaedic involvement for open, displaced or neurovascularly compromised fractures, proximal pole of scaphoid, talus, calcaneus and Salter–Harris III to V; refer if not healed by 10 weeks. No layer counts.</td><td>Opened and read 16 December 2026. RACGP copyright: link only.</td></tr>
</tbody></table></div>
<p><strong>How the numbers differ:</strong> the Queensland manual (10–12 layers, any age, rural plaster backslab), Perth Children's Hospital (10 layers, children) and the Royal Children's Hospital (10–12 layers, children, local) describe <strong>plaster</strong>. United States figures further down (6–10 upper limb, 12–15 lower limb) come from a different source and patient group. <strong>Fibreglass</strong> is never counted from these figures: follow the product instructions for use. Review timing also differs by setting: next day in the Queensland rural pathway, 7–14 days for the first fracture review in the RACGP article; follow the pathway that applies to the patient.</p>
</article>

<article id="cm-materials">
<h3>M1. Materials, layers and safe handling</h3>
<ul>
<li><strong>Acute swelling:</strong> use a non-circumferential slab. A complete cast is for later, definitive care by a trained casting clinician.{cite("afp-methods", "rch-principles")}</li>
<li><strong>Raw plaster slabs:</strong> measure, then cut or fold equal strips. Typical adult examples are 6–10 layers for the upper limb and 12–15 for the lower limb. More layers add strength but also heat, weight and bulk; avoid thick overlapping folds.{cite("afp-principles")}</li>
<li><strong>Complete casts:</strong> typically 8–10 layers of plaster or 2–4 layers of fibreglass, wound from rolls with half overlap. These are product, load and size dependent.{cite("msd-cast")}</li>
<li><strong>Fibreglass splints:</strong> the number of layers is set by the product. Do not carry cast layer numbers across to splints. A cast that will bear weight needs the strength stated in the product instructions and clinician clearance.{cite("msd-leg")}</li>
<li><strong>Pre-padded fibreglass splint:</strong> measure, cut one strip to length with suitable scissors, trim the resin core back from the padding at each end if the product permits, reseal the unused roll, then wet or activate and smooth exactly as the instructions for use direct. Do not stack arbitrary extra pre-padded strips. <em>These handling steps come from product instructions; none of the opened sources describes them in detail, so they are flagged for clinician review.</em>{cite("rch-cast")}</li>
<li><strong>Padding:</strong> Queensland manual 2–3 layers of 7.5–10 cm padding with 25–50% overlap and stockinette 2–3 cm beyond the slab (owner-checked); Perth Children's Hospital one-third overlap (children); United States sources 2–4 layers, smooth and wrinkle-free, with extra pieces over bony prominences and stockinette folded back at the edges. Padding wrapped too tightly can itself raise compartment pressure.{cite("afp-principles", "msd-cast", "jposna-upper")}</li>
<li><strong>Water and heat:</strong> cool or room-temperature water as the instructions for use direct. Squeeze gently; never wring plaster. Do not rest a setting slab on a plastic-covered pillow, which traps heat.{cite("rch-cast", "jposna-upper", "msd-cast")}</li>
<li><strong>Hands:</strong> gloves for fibreglass resin. Smooth and support with the palms; fingertips leave dents that become pressure sores.{cite("afp-principles", "msd-cast")}</li>
<li><strong>Position and wrap:</strong> no excessive joint flexion and no tight outer wrap; add another bandage rather than stretching one.{cite("jposna-upper")}</li>
</ul>
<h4>Layer ranges by material, construct and age</h4>
<div style="overflow-x:auto"><table data-testid="layer-table"><thead><tr><th>Material and construct</th><th>Adult (examples)</th><th>Child (examples)</th><th>What decides the number</th></tr></thead><tbody>
<tr><td><strong>Plaster backslab — Queensland Primary Clinical Care Manual</strong> (rural and remote Australia)</td><td colspan="2">10–12 layers of 15–20 cm plaster bandage folded to the measured length; the manual does not give separate adult and child numbers (owner-checked){cite("pccm")}</td><td>Measured length on the patient; limb size</td></tr>
<tr><td><strong>Plaster backslab — Perth Children's Hospital</strong> (paediatric)</td><td>Not applicable</td><td>10 layers (five sheets doubled); stirrups 5 layers each; widths by limb size{cite("pch")}</td><td>Size of the child's limb</td></tr>
<tr><td>Plaster slab, upper limb — United States sources</td><td>6–10 layers; forearm commonly 6–8{cite("afp-principles")}</td><td>About 10; do not exceed about 10{cite("jposna-upper")}</td><td>Limb size, plaster brand, heat</td></tr>
<tr><td>Plaster slab, lower limb — United States sources</td><td>12–15 layers (owner's working range 10–15: below knee commonly 10–12, long leg 12–15){cite("afp-principles")}</td><td>10–12 for a short-leg slab or U-slab{cite("jposna-lower")}</td><td>Limb size, load, heat</td></tr>
<tr><td>Plaster backslab, Royal Children's Hospital local protocol</td><td>Not applicable</td><td>10–12 layers when plaster is used. A local paediatric protocol, not a universal rule.{cite("rch-cast")}</td><td>Local policy</td></tr>
<tr><td>Complete plaster cast (rolls)</td><td>Typically 8–10 layers{cite("msd-cast")}</td><td>No separate figure in the checked sources</td><td>Counted as thickness; one pass with half overlap lays two layers</td></tr>
<tr><td>Complete fibreglass cast (rolls)</td><td>Typically 2–4 layers{cite("msd-cast")}</td><td>No separate figure in the checked sources</td><td>Product instructions, load, limb size</td></tr>
<tr><td>Fibreglass slab cut from roll material</td><td colspan="2">No number in the checked sources. Do not carry cast layer numbers across to splints.</td><td>Product instructions</td></tr>
<tr><td>Pre-padded fibreglass splint</td><td colspan="2">One strip cut to the measured length. Do not stack extra pre-padded strips.</td><td>Product instructions</td></tr>
<tr><td>Padding under any of these</td><td colspan="2">Queensland manual: 2–3 layers, 7.5–10 cm wide, 25–50% overlap{cite("pccm")} Perth Children's Hospital: one-third overlap (children){cite("pch")} United States sources: 2–4 layers, with extra over bony points{cite("afp-principles", "msd-cast")}</td><td>Local guidance</td></tr>
</tbody></table></div>
<p><strong>Counting layers versus passes:</strong> a slab is counted strip by strip. On a roll, each turn covers half of the last, so one pass lays two layers; count thickness, not turns.{cite("msd-cast")}</p>
<p><strong>Pre-padded fibreglass:</strong> one strip cut to the measured length, padding covering the cut ends, unused roll resealed, no stacking. These handling steps come from product instructions, not from an opened source; no reusable photograph was found.</p>
</article>

<article id="cm-checklist">
<h3>M2. Application checklist (trained staff)</h3>
<ol>
<li>Confirm the injury, the indication and that this splint or cast is the right construct; analgesia given; consent.</li>
<li>Record skin and neurovascular findings; remove rings and tight clothing.</li>
<li>Gather equipment and measure on the patient, using the uninjured limb if feasible.</li>
<li>Stockinette, then smooth padding with extra over bony points; dry-fit.</li>
<li>Position the joints as the technique steps state and have an assistant hold that position throughout.</li>
<li>Wet or activate as the instructions for use direct; apply; smooth with the palms; loose outer bandage for slabs.</li>
<li>Hold until set. Fold back the edges. Check digits are free and moving.</li>
<li>Repeat and record the neurovascular check; obtain X-ray after any reduction where indicated.</li>
<li>Give the cast care card, the review time and the warning signs.</li>
</ol>
<p class="refs">Sources:{cite("afp-principles", "msd-cast", "jposna-upper", "jposna-lower")}</p>
</article>

<article id="cm-slabs">
<h3>M3. Splints (slabs): steps, photographs and demonstrations</h3>
<p><strong>Jump to a technique:</strong> {idx}</p>
{"".join(plate(s) for s in SLABS)}
</article>

<article id="cm-casts">
<h3>M4. Complete casts: steps, photographs and demonstrations</h3>
<p>Complete casts are wound from rolls. They are shown here for recognition and safe checking; application belongs to trained casting staff once swelling allows.</p>
{"".join(plate(s) for s in CASTS)}
</article>

<article id="cm-three-point">
<h3>M5. Three-point moulding</h3>
<p class="cast-status" data-photo-status="none"><strong>No verified reusable photograph.</strong> Nothing has been drawn in its place. Hand positions for the three-point, interosseous and supracondylar moulds are photographed in <a href="{REF["peds-cast"][1]}">Pediatric Casting Techniques, Figure 4</a> (children; link only) and shown in the <a href="{REF["rch-videos"][1]}">RCH casting videos</a>.</p>
<p><strong>Principle:</strong> one broad corrective force at the fracture level and two broad counterforces on the opposite side, above and below it, applied with the heels of the hands.</p>
<ul>
<li>Moulding is fracture-specific and is done only after reduction, with alignment confirmed on X-ray and neurovascular checks before and after. There is no universal direction that applies across injuries.</li>
<li><strong>Paediatric example (RCH):</strong> most distal radius fractures in children displace dorsally. After reduction a below-elbow cast is moulded over the back of the wrist at the fracture level, with the wrist in <strong>slight</strong> flexion, using the heel of the hand rather than fingers or thumbs. The cast must not extend so far that the knuckle joints cannot bend.{cite("rch-principles")}</li>
<li>Do not force the wrist into hyperflexion. Forearm casts are moulded oval rather than round in cross-section.{cite("rch-principles")}</li>
<li>Most casts applied after a reduction are split once dry to allow for swelling.{cite("rch-principles", "rch-videos")}</li>
</ul>
</article>

<article id="cm-examples">
<h3>M6. Worked examples (illustrative only)</h3>
<div style="overflow-x:auto"><table><thead><tr><th>Example</th><th>Construct</th><th>Illustrative preparation</th><th>Key checks</th></tr></thead><tbody>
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
<ul class="cast-care">{care}</ul>
<div style="overflow-x:auto"><table><thead><tr><th>When</th><th>What to do</th></tr></thead><tbody>
<tr><td><strong>Emergency — go to an emergency department or call 000</strong></td><td>Pain that keeps getting worse or is not eased by pain relief and raising the limb; pain when the fingers or toes are gently straightened; numbness or pins and needles; cool, pale or blue fingers or toes; new weakness or being unable to move them; marked swelling beyond the cast. <strong>Chest pain or shortness of breath: call 000.</strong></td></tr>
<tr><td><strong>Same-day assessment</strong></td><td>A wet, cracked, soft, damaged or loose cast; rubbing, burning or a sore under the cast; fever, a bad smell or discharge; calf pain or swelling in an immobilised leg.</td></tr>
<tr><td><strong>For the clinician</strong></td><td>Assess venous thromboembolism risk for lower-limb immobilisation according to local policy. Do not tell a patient that present pulses exclude compartment syndrome.</td></tr>
</tbody></table></div>
<p class="refs">Sources:{cite("orthoinfo", "rch-cast", "msd-leg")} The patient information source says fibreglass takes about one hour and plaster two to three days to harden enough for a walking cast; follow the product and the treating clinician.</p>
</article>

<article id="cm-removal">
<h3>M8. Removal and bivalving (clinicians)</h3>
{_fig(["saw-leg", "saw-arm", "la-02"])}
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
<p>The Australian primary references are listed first. The Queensland manual could not be opened by automated reading; its figures are as checked by the owner. All other links were opened 15–16 December 2026. United States, Canadian and paediatric sources are labelled and do not replace Australian adult protocols or product instructions.</p>
<ul>{refs}</ul>
<h4>Photographs stored in the Atlas</h4>
<p>Each file was opened and checked on 16 December 2026. Only public domain, CC0, CC BY and CC BY-SA files were stored. Articles under CC BY-NC-ND and the AAFP articles are linked, not copied.</p>
<div style="overflow-x:auto"><table data-testid="photo-credits"><thead><tr><th>Wikimedia Commons file</th><th>Author</th><th>Licence</th><th>Change made</th><th>Link</th></tr></thead><tbody>{credits}</tbody></table></div>
<p><strong>Pending clinician review:</strong> whether each photograph shows acceptable technique; the long leg cast (no step-by-step adult source opened); the long arm cast roll width; pre-padded fibreglass handling steps (product instructions, not an opened source); padding layer range (sources give two, 2–3, 3–4 and four); the paediatric article's limit of about 10 plaster layers set beside the adult 12–15 lower-limb figure; the stirrup length (sources differ); dust extraction and protective equipment for saw use (owner's specification, not stated in the opened removal article).</p>
</article>
</section>
'''
