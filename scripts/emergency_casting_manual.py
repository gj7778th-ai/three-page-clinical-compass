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
    "cpm": ("Remote Primary Health Care Manuals (CRANAplus, CARPA, Central Australian Aboriginal Congress, Flinders University) — Clinical Procedures Manual for remote and rural practice, 5th edition 2022, Plaster of Paris slabs, printed pages 337–342 (remote and rural Australia; CC BY-NC, link only)", "https://remotephcmanuals.com.au/download/resources/manuals/Clinical_Procedures_Manual_for_remote_and_rural_practice_5th_Edition.pdf#page=351"),
    "cpm-removal": ("Clinical Procedures Manual for remote and rural practice, 5th edition 2022 — Taking off a cast, printed pages 343–344 (CC BY-NC, link only)", "https://remotephcmanuals.com.au/download/resources/manuals/Clinical_Procedures_Manual_for_remote_and_rural_practice_5th_Edition.pdf#page=357"),
    "cpm-crutches": ("Clinical Procedures Manual for remote and rural practice, 5th edition 2022 — Using crutches, printed pages 345–346 (CC BY-NC, link only)", "https://remotephcmanuals.com.au/download/resources/manuals/Clinical_Procedures_Manual_for_remote_and_rural_practice_5th_Edition.pdf#page=359"),
    "crana": ("CRANAplus — Clinical Procedures Manual for remote and rural practice, resource page", "https://www.crana.org.au/resource/resource-title-2/"),
    "qas-cast": ("Queensland Ambulance Service — Clinical Practice Procedure: Orthopaedic splinting, upper limb casting, June 2025, review June 2028 (prehospital paramedic scope; CC BY-NC-ND, link only)", "https://www.ambulance.qld.gov.au/__data/assets/pdf_file/0029/219296/CPP_Orthopaedic-splinting-Upper-limb-casting.pdf"),
    "qas-proc": ("Queensland Ambulance Service — Clinical Practice Procedures index", "https://www.ambulance.qld.gov.au/clinical/cpm/procedures"),
    "qld-ed-guide": ("Queensland Clinical Excellence — ED Reference Guideline for Common Adult Orthopaedic Limb Injuries, public description published 16 September 2024 (the guideline itself is on the Queensland Health intranet and was not read)", "https://www.clinicalexcellence.qld.gov.au/improvement-exchange/ed-reference-guideline-for-common-adult-orthopaedic-limb-injuries"),
    "qld-cpc": ("Queensland Health — Clinical Prioritisation Criteria, Orthopaedics (public referral criteria; page blocked automated reading, not read)", "https://www.health.qld.gov.au/cpc/orthopaedics"),
    "qld-ed-res": ("Queensland Health — Emergency department resources for health professionals (page blocked automated reading, not read)", "https://www.health.qld.gov.au/clinical-practice/guidelines-procedures/clinical-resources/emergency-department-resources-for-health-professionals"),
    "qte-ankle": ("Queensland Trauma Education — Ankle fracture case discussion resource kit, last updated 23 April 2026", "https://qte.csds.qld.edu.au/resources/ankle-fracture/"),
    "eci-tools": ("NSW Agency for Clinical Innovation, Emergency Care Institute — Clinical tools index", "https://aci.health.nsw.gov.au/networks/eci/clinical/tools"),
    "eci-upper": ("NSW Emergency Care Institute — Upper limb injuries, published November 2024 (adult emergency department)", "https://aci.health.nsw.gov.au/networks/eci/clinical/tools/orthopaedic-and-musculoskeletal/upper-limb-injuries"),
    "eci-lower": ("NSW Emergency Care Institute — Lower limb injuries, published October 2025 (adult emergency department)", "https://aci.health.nsw.gov.au/networks/eci/clinical/tools/orthopaedic-and-musculoskeletal/lower-limb-injuries"),
    "eci-colles": ("NSW Emergency Care Institute — Colles fracture, revised August 2025 (adult emergency department)", "https://aci.health.nsw.gov.au/networks/eci/clinical/tools/colles-fracture"),
    "eci-smith": ("NSW Emergency Care Institute — Smith's fracture, revised August 2025 (adult emergency department)", "https://aci.health.nsw.gov.au/networks/eci/clinical/tools/smiths-fracture"),
    "eci-hand": ("NSW Emergency Care Institute — Metacarpals and phalanges, revised August 2025 (adult emergency department)", "https://aci.health.nsw.gov.au/networks/eci/clinical/tools/metacarpals-phalanges"),
    "eci-femur": ("NSW Emergency Care Institute — Femur splints, with training video, revised August 2025", "https://aci.health.nsw.gov.au/networks/eci/clinical/tools/femur-splints"),
    "eci-castcare": ("NSW Emergency Care Institute — Care of temporary casts, patient fact sheet (linked from the NSW fracture pages; not read line by line)", "https://aci.health.nsw.gov.au/networks/eci/clinical/ed-factsheets/care-of-temporary-casts"),
    "ecat-limb": ("NSW Emergency Care Assessment and Treatment protocol — Isolated limb injury, adult, October 2026 (nurse-initiated protocol for registered and enrolled nurses, 16 years and over)", "https://aci.health.nsw.gov.au/ecat/adult/isolated-limb-injury"),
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
    "plate-volar-below-elbow": [("cpm", "lower arm slab, radial or universal: drawings of measuring, layering, wetting and thumb cuts (remote clinics)"), ("pccm", "short arm backslab diagram"), ("pch-be", "below elbow backslab video (children)"), ("jposna-upper", "Figures 6–9, short arm splint (children)"), ("afp-methods", "volar splint photographs")],
    "plate-dorsal-below-elbow": [("cpm", "lower arm slab laid on the back of the forearm for Colles and distal forearm fractures (remote clinics)"), ("qas-cast", "radial trauma half cast, step photographs (paramedic scope)"), ("pch-be", "below elbow backslab video (children)"), ("afp-methods", "forearm splint photographs")],
    "plate-sugar-tong": [("kansas", "Appendix C, sugar tong, step photographs"), ("jposna-upper", "Figures 13–16 (children)")],
    "plate-above-elbow-posterior": [("cpm", "full arm slab drawings, printed pages 341–342 (remote clinics)"), ("pccm", "long arm backslab diagram"), ("pch-ae", "above elbow dorsal cast video (children)"), ("pch-ae34", "above elbow three-quarter cast video (children)"), ("jposna-upper", "Figures 10–12, long arm splint (children)"), ("rch-videos", "above-elbow backslab videos (children)")],
    "plate-thumb-spica": [("qas-cast", "scaphoid or first metacarpal half cast with thumb reinforcement, step photographs (paramedic scope)"), ("cpm", "lower arm slab for scaphoid, printed pages 340–341 (remote clinics)"), ("pch-thumb", "thumb splint video (children)"), ("kansas", "Appendix C, thumb spica, step photographs"), ("afp-methods", "thumb spica photographs")],
    "plate-radial-gutter": [("qas-cast", "radial gutter half cast for second and third metacarpals, step photographs (paramedic scope)"), ("pch", "gutter splint photograph and plaster widths (children)"), ("afp-methods", "radial gutter splint photograph"), ("jposna-upper", "Figures 1–5, hand fracture splints (children)")],
    "plate-ulnar-gutter": [("qas-cast", "ulnar gutter half cast for fourth and fifth metacarpals, step photographs (paramedic scope)"), ("pch-gutter", "volar ulnar gutter backslab video (children)"), ("kansas", "Appendix C, ulnar gutter, step photographs"), ("afp-methods", "ulnar gutter splint photograph")],
    "plate-coaptation": [("jposna-upper", "Figures 17–20, coaptation splint (children)")],
    "plate-posterior-below-knee": [("cpm", "lower leg slab drawings, printed page 342 (remote clinics)"), ("pccm", "short leg backslab diagram"), ("pch-bk", "below knee backslab video (children)"), ("kansas", "Appendix C, lower leg splint, step photographs"), ("jposna-lower", "short leg splint figures (children)")],
    "plate-ankle-stirrup": [("pch-bk", "below knee backslab with stirrups video (children)"), ("kansas", "Appendix C, posterior leg splint with stirrup"), ("jposna-lower", "stirrup figures (children)")],
    "plate-posterior-plus-stirrup": [("pch-bk", "below knee backslab with stirrups video (children)"), ("kansas", "Appendix C, posterior leg splint with stirrup"), ("jposna-lower", "posterior slab with stirrup (children)")],
    "plate-posterior-long-leg": [("eci-femur", "femur traction splint training video (suspected femoral shaft fracture; not a plaster technique)"), ("pccm", "long leg backslab diagram"), ("pch-ak", "above knee backslab video (children)"), ("jposna-lower", "long leg splint figures (children)")],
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


def _cut_cards():
    def card(title, scope, items, keys):
        lis = "".join(f"<li><strong>{a}:</strong> {b}</li>" for a, b in items)
        return f'<section class="cast-plate" data-cut-card><h4>{title}</h4><p class="cast-status"><strong>Scope:</strong> {scope}</p><ul>{lis}</ul><p class="refs">Source:{cite(*keys)}</p></section>'
    Q = "Queensland Ambulance paramedics before hospital; non-displaced fracture only, authorised case by case by the service's medical officer; half cast, never circumferential. Not a general practice or adult emergency department protocol."
    C = "Remote and rural clinic; temporary slab for a fracture that has not moved out of alignment, or a soft tissue injury, until review. Remote Primary Health Care Manuals."
    return "".join([
        card("Preparing any plaster slab — Clinical Procedures Manual", C, [
            ("Width", "wide enough to cup the limb like a shallow bowl, covering no more than two-thirds of the circumference. Rolls: 5 cm for hands, 7.5 cm for lower arms, 10 cm for upper arms and legs."),
            ("Measure", "with a crepe bandage or tape measure; measure the uninjured limb if the injured one is too painful. Add about 10% because plaster shrinks when wet."),
            ("Layer", "lay the dry bandage on a flat surface to the measured length and fold it back and forth to 5–10 layers, by age and size."),
            ("Widen only if needed", "layers can be fanned out when the roll is too narrow. Fanning weakens the slab, so more layers are needed, but never more than 20 because of burns."),
            ("Thumb", "fold down one corner, or cut the slab, to make room for the thumb. Hold the dry slab against the limb to check size before wetting."),
            ("Water", "cool or tepid. Hot water sets too fast and can burn; very cold water sets too slowly. Hold the slab under water until bubbles stop, lift it upright and run two fingers down it."),
            ("Apply", "the slab goes on the side of the break. Lay it from the fingers or toes toward the body, shape and smooth with the flat of the hands, never the fingertips. Warn that it will feel hot."),
            ("Finish", "fold the underlay back over the slab ends, wrap with crepe from the far end toward the body, hold the position for 3–5 minutes, then sling or elevate. Full strength takes 24–48 hours."),
            ("Check", "colour, warmth, sensation, movement, capillary refill and pulses after application. If any is abnormal, or the person returns with pain or poor circulation or sensation, take the slab off straight away."),
        ], ["cpm"]),
        card("Lower arm slab, radial or universal (Colles and distal forearm) — Clinical Procedures Manual", C, [
            ("Underlay", "middle of the fingers to the middle of the elbow, 2 extra layers around the wrist and thumb."),
            ("Length", "base of the knuckles to three finger widths below the elbow crease; the elbow must move freely."),
            ("Placement", "on the back of the forearm, cut or folded for the thumb."),
            ("Finished check", "thumb moves freely and can touch the little finger; all fingers bend."),
        ], ["cpm"]),
        card("Lower arm slab for scaphoid or first metacarpal — Clinical Procedures Manual", C, [
            ("Underlay", "around the thumb, across the palm to the middle of the elbow, 2 extra layers around the thumb."),
            ("Length", "centre of the palm, along the inside of the arm, to three finger widths below the elbow crease."),
            ("Position", "the joint at the base of the thumb held still, the middle thumb joint free; thumb and third finger just meet. <strong>For review:</strong> this manual's text says to flex the wrist 20°, while the Queensland Ambulance procedure states 20° of wrist extension for the same injury. The difference is not resolved here."),
        ], ["cpm"]),
        card("Full arm slab — Clinical Procedures Manual", C + " For the middle and upper thirds of the radius or ulna, or the lower humerus.", [
            ("Underlay", "fingers to three finger widths below the armpit, with a second layer from the fingertips to the elbow; an extra layer around the elbow and 2 around the wrist."),
            ("Length", "centre of the palm, around the outside of the elbow, to three finger widths below the armpit."),
            ("Position", "sitting, a helper holding the elbow at 90° with the fingers pointing up."),
        ], ["cpm"]),
        card("Lower leg slab — Clinical Procedures Manual", C + " For the distal tibia, fibula, tarsus or proximal metatarsals.", [
            ("Underlay", "tips of the toes to the middle of the knee, 2 extra layers around the ankle."),
            ("Length", "back of the leg from the base of the toes to three finger widths below the base of the knee."),
            ("Position", "lying face down with knee and ankle at 90°, or sitting with the foot over the edge of the bed, ankle at 90° and a rolled towel bending the knee 15–20°. Hold the ankle at 90° until set."),
        ], ["cpm"]),
        card("Radial trauma half cast — Queensland Ambulance Service", Q, [
            ("Length and width", "palmar crease to three finger widths from the elbow crease; 20 cm bandage."),
            ("Layers", "10 (five sheets doubled over), prepared on a firm flat surface."),
            ("Cut", "fold in two lengthways and cut a small triangle from the folded corner to make the thumb opening."),
            ("Position", "elbow at 90°, forearm in neutral rotation, wrist in slight extension."),
            ("Padding", "over the thumb, around the hand and down to the elbow crease with 50% overlap; an extra split strip around the base of the thumb."),
            ("Apply", "wet briefly in room-temperature tap water and gather gently to shed water. Thumb through the opening, slab along the radial side. Leave at least one-third of the circumference uncovered. Mould with flat palms, turn the padding edges out, apply the conforming bandage before it sets, hold about 5 minutes, then crepe."),
        ], ["qas-cast"]),
        card("Scaphoid or first metacarpal half cast — Queensland Ambulance Service", Q, [
            ("Length and width", "thumb nail bed to three finger widths from the elbow crease; 20 cm bandage."),
            ("Layers", "10 (five sheets doubled over), with the same triangular thumb opening."),
            ("Thumb reinforcement", "either a 10 cm by 10 cm piece of 8 layers with a T-shaped cut, placed on the inner side of the thumb base, or a 25 cm by 5 cm strip of 5 layers wrapped around the thumb base. Do not close the plaster into a complete ring around the thumb."),
            ("Position", "elbow at 90°, forearm neutral, wrist in 20° of extension, thumb opposed toward the middle finger, as if holding a drink can."),
            ("Padding", "as for the radial trauma half cast, with an extra strip around the thumb."),
        ], ["qas-cast"]),
        card("Radial gutter half cast (second and third metacarpals) — Queensland Ambulance Service", Q, [
            ("Length and width", "far finger joint of the index finger to three finger widths from the elbow crease; 20 cm bandage."),
            ("Layers", "10 (five sheets doubled over)."),
            ("Cut", "folded lengthways, with a long narrow triangle removed from the open edge, a small corner triangle and a thumb opening marked against the clinician's own hand; fitted dry before wetting."),
            ("Position", "elbow at 90°, forearm neutral, wrist extended 20–30°, knuckle joints flexed 70–90°, finger joints fully straight."),
            ("Padding", "50% overlap over the palmar crease and knuckles to the elbow crease; strips between the enclosed fingers so that no skin touches skin."),
        ], ["qas-cast"]),
        card("Ulnar gutter half cast (fourth and fifth metacarpals) — Queensland Ambulance Service", Q, [
            ("Length and width", "base of the ring finger nail to three finger widths from the elbow crease; 15 cm bandage."),
            ("Layers", "15. <strong>For review:</strong> the procedure describes this as five sheets doubled over twice, which does not obviously make 15; the stated number is reproduced here and not re-interpreted."),
            ("Cut", "folded lengthways, a long triangle removed from the open edge and a small corner triangle."),
            ("Position", "arm held vertical and slightly back; the hand in the position of safe immobilisation."),
            ("Mould", "light pressure across the fourth and fifth knuckles with the little finger fully straight, held until set."),
            ("Padding", "50% overlap to the elbow crease; strips between the middle, ring and little fingers."),
        ], ["qas-cast"]),
        card("After any Queensland Ambulance half cast", Q, [
            ("Four checks", "circulation, sensation and movement of the fingers; an adequate uncovered gap; the fracture and the joints above and below held still; no unexplained pain."),
            ("Setting", "solid in about 5 minutes; the procedure gives 36–48 hours in one place and up to 72 hours in another to dry fully."),
            ("Emergency removal", "blunt-ended shears along the uncovered gap between the plaster edges."),
        ], ["qas-cast"]),
    ])


CUTTING = f"""<article id="cm-cutting" data-testid="cutting-by-source">
<h3>Measuring, cutting and moulding — Australian source by source</h3>
<p>Each card below belongs to one source, one setting and one group of clinicians. The wording is our own summary; the drawings and photographs stay on the source's own pages. Do not mix the numbers from one card into another, and do not use a paramedic or remote-clinic card as an adult emergency department or general practice standard. Fibreglass and pre-padded products follow their own product instructions.</p>
{_cut_cards()}
</article>
"""

CRUTCHES = f"""<article id="cm-crutches">
<h3>Crutches after a leg slab or cast</h3>
<ul>
<li><strong>Fit:</strong> standing straight on the good leg, the top of each crutch sits 2–3 finger widths below the armpit; hand grips level with the top of the hip; elbows slightly bent (about 15°).</li>
<li><strong>Weight goes through the hands, not the armpits.</strong> Crutches that are too long press on the nerves in the armpit and can cause weak, dropped hands.</li>
<li><strong>Check:</strong> all bolts and pins secure, non-slip rubber tips, shoes with good grip.</li>
<li><strong>Stairs:</strong> going up, the good foot goes first; going down, the crutches and the injured foot go first. One step at a time.</li>
<li><strong>Turning:</strong> small steps in a circle; no pivoting on the good foot.</li>
</ul>
<p class="refs">Source:{cite("cpm-crutches")} Weight-bearing status is set by the treating clinician, not by this card.</p>
</article>
"""


def manual():
    idx = " · ".join(f'<a href="#{s["id"]}">{escape(s["name"])}</a>' for s in PLATES)
    care = "".join(f"<li><strong>{t}.</strong> {txt}</li>" for t, txt in CARE)
    stored = sorted({k for ks in PHOTOS.values() for k in ks} | {"la-02", "saw-leg", "saw-arm"})
    credits = "".join(f'<tr><td>{escape(PHOTO_REG[k]["file"])}</td><td>{escape(PHOTO_REG[k]["author"])}</td><td>{escape(PHOTO_REG[k]["licence"])}</td><td>{escape(PHOTO_REG[k]["change"])}</td><td><a href="{PHOTO_REG[k]["source"]}">Source</a></td></tr>' for k in stored)
    refs = "".join(f'<li><a href="{u}">{escape(t)}</a></li>' for t, u in REF.values())
    return f'''<section id="casting-manual">
<h2>Plaster and fibreglass splinting and casting manual with real photographs</h2>
<aside role="note" data-testid="casting-manual-review-status"><strong>AI-drafted, unreviewed. Not clinician approved.</strong> For trained staff only. Every picture in this manual is a real photograph or a still from a real training video; nothing is drawn or computer-generated. Each one names its photographer, licence, source and any change made. Where no photograph with a reusable licence was found, the manual says so and links to an external demonstration instead. A photograph shows the practice of one clinician on one patient or model: the written steps, the product instructions for use and local policy decide what is done. Lengths, roll widths and layer counts are worked examples, never fixed requirements.</aside>
<nav aria-label="Casting manual contents"><strong>In this manual:</strong> <a href="#cm-australian">Australian primary references</a> · <a href="#cm-materials">Materials and layers</a> · <a href="#cm-cutting">Measuring and cutting by source</a> · <a href="#cm-crutches">Crutches</a> · <a href="#cm-checklist">Application checklist</a> · <a href="#cm-slabs">Splint plates</a> · <a href="#cm-casts">Complete cast plates</a> · <a href="#cm-three-point">Three-point moulding</a> · <a href="#cm-examples">Worked examples</a> · <a href="#cm-care-card">Cast care card</a> · <a href="#cm-removal">Removal and bivalving</a> · <a href="#cm-videos">Videos</a> · <a href="#cm-links">Related sheets</a> · <a href="#cm-refs">Sources</a></nav>

<article id="cm-australian" data-testid="australian-primary-references">
<h3>Australian primary references — start here</h3>
<p>These are the first sources to follow in Australian practice. Their pictures and videos are not copied into the Atlas because their licences do not allow reuse in a subscription product; each link opens the original.</p>
<div style="overflow-x:auto"><table><thead><tr><th>Source</th><th>Applies to</th><th>What it gives</th><th>Status</th></tr></thead><tbody>
<tr><td><a href="{REF["pccm"][1]}"><strong>Queensland Health and Royal Flying Doctor Service — Primary Clinical Care Manual</strong>, 12th edition 2025, version 1.03 (July 2026), “Plaster backslab”, printed page 153 (page 161 of the file)</a></td><td>Rural, remote and isolated practice in Australia; plaster of Paris backslabs</td><td>Plaster bandage 15–20 cm wide; <strong>10–12 layers</strong> folded to the measured length; padding 7.5–10 cm wide, <strong>2–3 layers with 25–50% overlap</strong>; stockinette 2–3 cm beyond the slab; cool water; smooth and mould; non-circumferential; neurovascular check before and after; four diagrams (short and long arm, short and long leg); cast care. Printed page 152: closed limb fracture, next-day review in the rural pathway.</td><td>Figures checked by the owner on the page. The Queensland Health site blocks automated reading, so they were not re-read during this update. Licence CC BY-NC-SA 4.0: link only unless Queensland Health grants permission (ip_officer@health.qld.gov.au).</td></tr>
<tr><td><a href="{REF["pch"][1]}"><strong>Perth Children's Hospital — Plaster application</strong>, Emergency Department guideline, endorsed March 2025, review March 2028</a></td><td><strong>Children only</strong>; plaster backslabs in a paediatric emergency department. A local guideline, not an adult standard.</td><td>Stockinette measured with extra length to roll over the slab end; padding rolled from the far end with <strong>one-third overlap</strong> and extra over prominent points; basic slab <strong>10 layers</strong> (five sheets measured to length and doubled over). Plaster width: arm slabs 20 cm for big arms, 15 cm for small arms; leg back slab 20 cm (big leg) or 15 cm (small leg and baby) plus <strong>two stirrups of 5 layers</strong>, 10 cm wide, or 5 cm for a baby; gutter splint 15 cm (big arm) or 10 cm (small arm). Real photographs of each step and instructional videos.</td><td>Opened and read 16 December 2026. Western Australian Government copyright: link only. Videos: <a href="{REF["pch-be"][1]}">below elbow backslab</a> · <a href="{REF["pch-ae"][1]}">above elbow dorsal cast</a> · <a href="{REF["pch-ae34"][1]}">above elbow three-quarter cast</a> · <a href="{REF["pch-bk"][1]}">below knee backslab</a> · <a href="{REF["pch-ak"][1]}">above knee backslab</a> · <a href="{REF["pch-thumb"][1]}">thumb splint</a> · <a href="{REF["pch-gutter"][1]}">volar ulnar gutter backslab</a></td></tr>
<tr><td><a href="{REF["rch-videos"][1]}"><strong>Royal Children's Hospital Melbourne — Fracture casting videos</strong></a> and <a href="{REF["rch-cast"][1]}"><strong>Cast Care nursing guideline</strong></a></td><td><strong>Children only</strong>; one hospital's technique and local protocol</td><td>Videos of fibreglass above- and below-elbow backslabs, complete plaster casts, leg casts and splitting a cast. Cast Care: backslab of padded fibreglass, or 10–12 layers if plaster is used; assessment, removal and family advice.</td><td>Opened 15–16 December 2026. Link only.</td></tr>
<tr><td><a href="{REF["ajgp"][1]}"><strong>RACGP, Australian Journal of General Practice, November 2025 — Basic fracture management in general practice</strong></a></td><td>Australian general practice; low-risk fractures managed without surgery</td><td>Examine the injury, the joint above and below and neurovascular status; two X-ray views; written cast care handout; <strong>first review usually at 7–14 days</strong> with X-ray; further review at three or more weeks (upper limb) or four or more weeks (lower limb); orthopaedic involvement for open, displaced or neurovascularly compromised fractures, proximal pole of scaphoid, talus, calcaneus and Salter–Harris III to V; refer if not healed by 10 weeks. No layer counts.</td><td>Opened and read 16 December 2026. RACGP copyright: link only.</td></tr>
<tr><td><a href="{REF["cpm"][1]}"><strong>Clinical Procedures Manual for remote and rural practice</strong>, 5th edition 2022 (CRANAplus, CARPA, Central Australian Aboriginal Congress, Flinders University) — “Plaster of Paris slabs” printed pages 337–342, “Taking off a cast” 343–344, “Using crutches” 345–346</a> · <a href="{REF["crana"][1]}">CRANAplus page</a></td><td>Remote and rural clinics in Australia; temporary plaster slabs for transport, while waiting for X-ray, until swelling lessens, or as the main support for a soft tissue injury</td><td>Slab no wider than <strong>two-thirds of the limb circumference</strong>; rolls 5 cm for hands, 7.5 cm for lower arms, 10 cm for upper arms and legs; <strong>5–10 layers</strong> by age and size; fanned (widened) slabs need more layers but <strong>never more than 20</strong> because of burns; underlay overlapped by half, usually 2 layers on the arm and 3–4 on the leg, 2 extra over joints; add 10% to the measured length; tepid water, never hot; hold 3–5 minutes; full strength at 24–48 hours</td><td>Read in full on 16 December 2026. Creative Commons Attribution-NonCommercial: its drawings are <strong>not copied</strong>; link only.</td></tr>
<tr><td><a href="{REF["qas-cast"][1]}"><strong>Queensland Ambulance Service — Clinical Practice Procedure: Orthopaedic splinting, upper limb casting</strong>, June 2025, review June 2028</a></td><td><strong>Paramedics before hospital only.</strong> Temporary half casts for non-displaced upper limb fractures, each one authorised by the service's medical officer. Not for open fractures, fractures needing reduction or any neurovascular compromise. Complete (circumferential) casts are never applied.</td><td>Four half casts: radial trauma, scaphoid or first metacarpal, radial gutter (second and third metacarpals), ulnar gutter (fourth and fifth metacarpals). Measured lengths, 20 cm or 15 cm bandage, 10 or 15 layers, thumb-hole cuts, limb positions and a one-third circumference gap — see <a href="#cm-cutting">measuring and cutting</a>.</td><td>Read in full on 16 December 2026. Creative Commons Attribution-NonCommercial-NoDerivatives: its step photographs are <strong>not copied</strong>; link only.</td></tr>
<tr><td><a href="{REF["eci-upper"][1]}"><strong>NSW Emergency Care Institute — Upper limb injuries</strong></a> and <a href="{REF["eci-lower"][1]}"><strong>Lower limb injuries</strong></a> (<a href="{REF["eci-tools"][1]}">clinical tools index</a>); <a href="{REF["eci-colles"][1]}">Colles</a>, <a href="{REF["eci-smith"][1]}">Smith's</a>, <a href="{REF["eci-hand"][1]}">metacarpals and phalanges</a>, <a href="{REF["eci-femur"][1]}">femur splints</a></td><td><strong>Adults in a NSW emergency department.</strong> Fracture-by-fracture assessment, referral and follow-up; not a plastering manual.</td><td>Which fractures need orthopaedic review in the department, which go to fracture clinic and when. Used line by line in the <a href="#upper-matrix">fracture tables</a>. No layer counts.</td><td>Read on 15–16 December 2026. No reuse licence stated on the pages; X-rays and diagrams are <strong>not copied</strong>.</td></tr>
<tr><td><a href="{REF["ecat-limb"][1]}"><strong>NSW Emergency Care Assessment and Treatment protocol — Isolated limb injury (adult)</strong>, October 2026, next review 2030</a></td><td><strong>Nursing scope:</strong> written for registered and enrolled nurses starting care in a NSW emergency department, patients 16 years and over, excluding fractured neck of femur. Not a medical management guideline.</td><td>Red flags that mean escalate: compartment syndrome features, haemorrhage, open fracture, skin tenting, gross deformity, neurovascular compromise, a white, pale or cool limb, suspected neck of femur fracture.</td><td>Read on 16 December 2026; link only.</td></tr>
<tr><td><a href="{REF["qld-ed-guide"][1]}"><strong>Queensland — ED Reference Guideline for Common Adult Orthopaedic Limb Injuries</strong></a>; <a href="{REF["qld-cpc"][1]}">Clinical Prioritisation Criteria, Orthopaedics</a>; <a href="{REF["qld-ed-res"][1]}">emergency department resources</a>; <a href="{REF["qte-ankle"][1]}">Queensland Trauma Education — ankle fracture</a>; <a href="{REF["qas-proc"][1]}">ambulance procedures index</a></td><td>Queensland adult emergency departments, referral to public orthopaedic clinics, trauma education</td><td>Links for local pathways only. <strong>No clinical detail from these pages is used in this guide.</strong></td><td>The adult guideline is on the Queensland Health intranet and was <strong>not read</strong>; only its public description was. The referral criteria and resources pages blocked automated reading and were <strong>not read</strong>. The trauma education page was read (overview only).</td></tr>
</tbody></table></div>
<p><strong>Five Australian sources, five numbers:</strong> Clinical Procedures Manual 5–10 layers (remote clinics, by age and size); Queensland Ambulance 10 layers for three upper limb half casts and 15 for the ulnar gutter (paramedics); Queensland Primary Clinical Care Manual 10–12; Perth Children's Hospital 10 (children); Royal Children's Hospital 10–12 (children). Each belongs to its own setting, patient group and product. None is a rule for another setting.</p>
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
<tr><td><strong>Plaster slab — Clinical Procedures Manual for remote and rural practice</strong> (remote and rural Australia)</td><td colspan="2">5–10 layers depending on age and size, "support but keep light"; if the bandage is fanned out to widen the slab use more layers, never more than 20 (burn risk){cite("cpm")}</td><td>Age, limb size, roll width available</td></tr>
<tr><td><strong>Plaster half cast — Queensland Ambulance Service</strong> (paramedics, selected non-displaced upper limb fractures)</td><td colspan="2">10 layers of 20 cm bandage for the radial trauma, scaphoid and radial gutter half casts; 15 layers of 15 cm bandage for the ulnar gutter half cast. The procedure applies to all ages unless stated.{cite("qas-cast")}</td><td>The named half cast</td></tr>
<tr><td><strong>Plaster backslab — Perth Children's Hospital</strong> (paediatric)</td><td>Not applicable</td><td>10 layers (five sheets doubled); stirrups 5 layers each; widths by limb size{cite("pch")}</td><td>Size of the child's limb</td></tr>
<tr><td>Plaster slab, upper limb — United States sources</td><td>6–10 layers; forearm commonly 6–8{cite("afp-principles")}</td><td>About 10; do not exceed about 10{cite("jposna-upper")}</td><td>Limb size, plaster brand, heat</td></tr>
<tr><td>Plaster slab, lower limb — United States sources</td><td>12–15 layers (owner's working range 10–15: below knee commonly 10–12, long leg 12–15){cite("afp-principles")}</td><td>10–12 for a short-leg slab or U-slab{cite("jposna-lower")}</td><td>Limb size, load, heat</td></tr>
<tr><td>Plaster backslab, Royal Children's Hospital local protocol</td><td>Not applicable</td><td>10–12 layers when plaster is used. A local paediatric protocol, not a universal rule.{cite("rch-cast")}</td><td>Local policy</td></tr>
<tr><td>Complete plaster cast (rolls)</td><td>Typically 8–10 layers{cite("msd-cast")}</td><td>No separate figure in the checked sources</td><td>Counted as thickness; one pass with half overlap lays two layers</td></tr>
<tr><td>Complete fibreglass cast (rolls)</td><td>Typically 2–4 layers{cite("msd-cast")}</td><td>No separate figure in the checked sources</td><td>Product instructions, load, limb size</td></tr>
<tr><td>Fibreglass slab cut from roll material</td><td colspan="2">No number in the checked sources. Do not carry cast layer numbers across to splints.</td><td>Product instructions</td></tr>
<tr><td>Pre-padded fibreglass splint</td><td colspan="2">One strip cut to the measured length. Do not stack extra pre-padded strips.</td><td>Product instructions</td></tr>
<tr><td>Padding under any of these</td><td colspan="2">Queensland manual: 2–3 layers, 7.5–10 cm wide, 25–50% overlap{cite("pccm")} Clinical Procedures Manual: overlap by about half, usually 2 layers on the arm and 3–4 on the leg, 2 extra over joints and bony points, carried 5 cm past the slab to fold back{cite("cpm")} Queensland Ambulance: 7.5 cm cotton under-bandage, 50% overlap, to the elbow crease{cite("qas-cast")} Perth Children's Hospital: one-third overlap (children){cite("pch")} United States sources: 2–4 layers, with extra over bony points{cite("afp-principles", "msd-cast")}</td><td>Local guidance</td></tr>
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

{CUTTING}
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
<p><strong>Australian patient and remote-clinic points:</strong> a plaster slab reaches full strength at 24–48 hours, so nothing rests on it before then; keep the arm in a sling or the leg raised on pillows.{cite("cpm")} Never push knitting needles, chopsticks, rulers or pencils under the plaster.{cite("qas-cast")} NSW gives patients the <a href="{REF["eci-castcare"][1]}">Care of temporary casts fact sheet</a> and advises watching for increasing pain or rising need for pain relief as a warning of pressure or compartment problems.{cite("eci-colles")}</p>
<p class="refs">Sources:{cite("orthoinfo", "rch-cast", "msd-leg")} The patient information source says fibreglass takes about one hour and plaster two to three days to harden enough for a walking cast; follow the product and the treating clinician.</p>
</article>

{CRUTCHES}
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
<h4>Remote clinic method — Clinical Procedures Manual</h4>
<ul>
<li><strong>Fibreglass</strong> comes off only with a plaster saw. <strong>Plaster</strong> comes off with a saw (best), plaster cutters (harder), or by soaking for 10–20 minutes and tearing it away piece by piece.</li>
<li><strong>Cuts:</strong> one cut down the back of the limb for plaster; two cuts, one down each side, for fibreglass. Keep away from bony points such as the ankle and wrist.</li>
<li><strong>Saw:</strong> brace the hand holding the saw on the cast; short movements down, up, then forward; never push or drag the blade. The blade gets very hot: stop every few minutes and cool it with a cold wet towel. Keep asking about heat. Stop when the plaster gives slightly and the underlay shows.</li>
<li><strong>Plaster cutters:</strong> start at the hand or foot end.</li>
<li><strong>Open:</strong> spreaders, then blunt-ended scissors through the underlay; check the skin and wash the limb.</li>
<li><strong>Protection:</strong> hearing protection, goggles and masks for the clinician and the person; outside or in a well-ventilated area.</li>
<li><strong>Tight cast that cannot be replaced locally:</strong> saw down one side for the whole length, open it with spreaders but leave it around the limb, cut the underlay, pad the gap so it cannot close, bandage, and send for replastering and review.</li>
</ul>
<p class="refs">Source:{cite("cpm-removal")} A Queensland Ambulance half cast is removed in an emergency with blunt-ended shears along its uncovered gap.{cite("qas-cast")}</p>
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
<p>The Australian primary references are listed first. The Queensland Primary Clinical Care Manual could not be opened by automated reading; its figures are as checked by the owner. The Clinical Procedures Manual for remote and rural practice (printed pages 337–346), the Queensland Ambulance upper limb casting procedure and the NSW Emergency Care Institute pages were read in full on 16 December 2026. The Queensland adult emergency department guideline (intranet), the Queensland orthopaedic referral criteria and the Queensland emergency department resources page were not read and contribute links only. All other links were opened 15–16 December 2026. United States, Canadian and paediatric sources are labelled and do not replace Australian adult protocols or product instructions.</p>
<ul>{refs}</ul>
<h4>Photographs stored in the Atlas</h4>
<p>Each file was opened and checked on 16 December 2026. Only public domain, CC0, CC BY and CC BY-SA files were stored. Articles under CC BY-NC-ND and the AAFP articles are linked, not copied.</p>
<div style="overflow-x:auto"><table data-testid="photo-credits"><thead><tr><th>Wikimedia Commons file</th><th>Author</th><th>Licence</th><th>Change made</th><th>Link</th></tr></thead><tbody>{credits}</tbody></table></div>
<p><strong>Pending clinician review:</strong> whether each photograph shows acceptable technique; the long leg cast (no step-by-step adult source opened); the long arm cast roll width; pre-padded fibreglass handling steps (product instructions, not an opened source); padding layer range (sources give two, 2–3, 3–4 and four); the paediatric article's limit of about 10 plaster layers set beside the adult 12–15 lower-limb figure; the stirrup length (sources differ); dust extraction and protective equipment for saw use (owner's specification, not stated in the opened removal article).</p>
</article>
</section>
'''
