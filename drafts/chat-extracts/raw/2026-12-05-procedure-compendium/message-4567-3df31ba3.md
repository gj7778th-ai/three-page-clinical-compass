Summary: The AI has generated **Batch 9** of the Standardised Procedural Compendium, covering procedures **241 through 280**. Each procedure is documented with indications, contraindications, equipment, techniques, and critical safety axioms, audited against SAFPM benchmarks.

The covered procedures include:

*   **Paediatric/Neonatal:** Nursemaid’s elbow reduction, neonatal frenotomy, infant growth/head circumference tracking, and developmental milestone assessment.
*   **Minor Surgical/Dermatological:** Subungual haematoma trephination, entrapped ring removal, skin tag/seborrhoeic keratosis removal, and various aesthetic procedures (dermal filler vascular occlusion protocols with hyaluronidase, chemical peels, microneedling, sclerotherapy, and Q-switched/picosecond laser tattoo removal).
*   **General/Diagnostic:** IV iron infusions (Ferinject/Monofer), IM Vitamin B12, androgen (testosterone undecanoate) injections, intralesional triamcinolone, eyelid eversion, and visual/hearing screening.
*   **Musculoskeletal/Splinting:** Digital nerve blocks (transthecal approach), wrist/thumb spica/ulnar gutter/below-knee/long-arm splinting, and emergency ankle fracture-dislocation reduction (Quigley traction).
*   **Respiratory:** CPAP setup and non-invasive ventilation (BiPAP) titration.

**Key Technical Notes:**
*   **Safety:** Critical emphasis on preventing permanent complications, such as avoiding adrenaline in digital blocks, strictly adhering to the intradermal plane for botulinum injections, and using high-dose hyaluronidase (300–500 IU cycles) for immediate vascular occlusion management.
*   **Audit/Verification:** The AI performed an extensive audit using `code--exec` to map the `procedureAtlas.ts`, `chapters.ts`, and the `catalogue.json` to ensure the final batch seamlessly integrated with previous compendium entries.
*   **Tools:** Internal `code--exec` tools were utilized to verify existing PR chapter sequencing and content rendering.

No file changes were made in this message.

Content:
### Standardised Procedural Compendium: Batch 9 (Procedures 241–280)

---

### Procedure 241: Nursemaid's (Pulled) Elbow Reduction (PR Reductions)
* **Indications:** Subluxation of the radial head in children aged 6 months to 5 years, classically following sudden longitudinal axial traction on an extended, pronated forearm. Child holds arm limp, slightly flexed and pronated, refusing to use the limb.
* **Contraindications:** Signs of bony fracture, focal swelling, bruising, or severe tenderness over the supracondylar humerus or radial neck (obtain plain radiographs first).
* **Equipment:** Examination trolley, distraction toys, ice pack (optional; no analgesia or sedation required for uncomplicated presentation).
* **Technique:**
  * **Method 1: Hyperpronation Technique (Higher first-attempt success rate \(\approx 95\%\), less painful):**
    1. Grasp the child's elbow with non-dominant hand, placing the thumb directly over the **radial head** at the lateral joint line.
    2. Grasp the child's wrist/hand with the dominant hand in a handshake grip.
    3. Apply gentle, continuous axial compression through the forearm toward the humerus.
    4. Rapidly and smoothly **hyperpronate the forearm** (turn the palm fully downward/outward).
    5. A distinct, palpable "click" or "snap" is felt under the thumb over the radial head as the slipped annular ligament slips back into the radiocapitellar joint.
  * **Method 2: Supination-Flexion Technique (Classical Alternative):**
    1. Stabilise elbow with thumb on radial head.
    2. Fully **supinate the forearm** (palm facing upward) while applying axial pressure.
    3. Smoothly **flex the elbow fully**, bringing the child's wrist toward their ipsilateral shoulder. The click occurs at maximal flexion.
  * **Verification:** Observe child for 10–15 minutes without prompting. Successful reduction is confirmed when the child spontaneously reaches overhead for a toy or sticker with the affected arm.
* **Critical Safety Axiom:** If two reduction attempts fail, stop manipulation and obtain orthogonal radiographs of the elbow and forearm to exclude an occult supracondylar or greenstick fracture.

---

### Procedure 242: Intravenous Iron Infusion: Ferric Derisomaltose & Ferric Carboxymaltose (PR-02)
* **Indications:** Severe iron deficiency anaemia (\(\text{Hb} < 100\text{ g/L}\)) or iron deficiency intolerant of/refractory to oral iron, especially in chronic kidney disease, inflammatory bowel disease, heart failure, and 2nd/3rd trimester pregnancy.
* **Contraindications:** First trimester of pregnancy, known severe hypersensitivity to parenteral iron complexes, active systemic bacteraemia, severe hepatic dysfunction, iron overload (haemochromatosis).
* **Equipment:** 20G or 22G IV cannula, IV infusion set, normal saline 0.9%, resuscitation trolley (adrenaline 1:1000, hydrocortisone, salbutamol).
* **Dosing & Administration (Australian Formulations):**
  * **Ferric Carboxymaltose (Ferinject):**
    * Weight \(35–70\text{ kg}\): \(1000\text{ mg}\) in \(250\text{ mL}\) normal saline infused over **at least 15 minutes**.
    * Weight \(> 70\text{ kg}\) (\(\text{Hb} < 100\text{ g/L}\)): \(1000\text{ mg}\) followed by a second \(500\text{ mg}\) dose 1 week later.
    * Maximum single dose: \(1000\text{ mg}\) (or \(20\text{ mg/kg}\)).
  * **Ferric Derisomaltose (Monofer):**
    * Allows single-dose replacement up to **\(20\text{ mg/kg}\)** (maximum \(1500–2000\text{ mg}\)) in \(500\text{ mL}\) normal saline over **30 minutes**.
* **Technique:**
  1. Insert reliable IV cannula in the forearm (avoid antecubital fossa flexion creases to eliminate extravasation risk).
  2. Flush with \(10\text{ mL}\) saline; confirm blood return and painless flow.
  3. Start infusion under direct nurse/GP supervision; monitor blood pressure, pulse, and oxygen saturation at baseline, 5 minutes, 15 minutes, and completion.
  4. Flush line with \(20\text{ mL}\) plain saline post-infusion to clear residual iron before cannula removal.
  5. Post-infusion observation for 30 minutes. Warn patient of harmless delayed myalgias/arthralgias (Fishbane reaction) at 24–48 hours; reassure that it resolves spontaneously.
* **Critical Safety Axiom:** Extravasation of parenteral iron causes permanent, indelible, dark brown-black dermal tattooing and severe localized tissue necrosis; if the patient reports burning or swelling at the cannula site, halt the infusion immediately.

---

### Procedure 243: Intramuscular Hydroxocobalamin (Vitamin B12) Administration (PR-03)
* **Indications:** Pernicious anaemia, post-gastrectomy or ileal resection deficiency, severe dietary deficiency (strict veganism), and neurological manifestations of B12 deficiency (subacute combined degeneration of the spinal cord).
* **Contraindications:** Known hypersensitivity to cobalt or hydroxocobalamin, early Leber's hereditary optic neuropathy (causes rapid optic atrophy).
* **Equipment:** Hydroxocobalamin \(1000\ \mu\text{g/mL}\) ampoule, 21G draw-up needle, 23G or 25G (\(25–38\text{ mm}\)) injection needle, 2 mL syringe, alcohol wipe.
* **Dosage & Loading Regimens:**
  * **Standard Loading Schedule:** Hydroxocobalamin \(1000\ \mu\text{g}\) deep intramuscularly **three times weekly for 2 weeks** (total 6 doses).
  * **Neurological Involvement Present:** \(1000\ \mu\text{g}\) on **alternate days until neurological improvement plateaus**, then maintenance every 2 months.
  * **Maintenance:** \(1000\ \mu\text{g}\) deep IM **every 2 to 3 months for life**.
* **Technique:**
  1. Draw up red-coloured solution using 21G filter needle; swap to 23G or 25G needle for injection.
  2. Preferred site: **Ventrogluteal muscle** or thick belly of the **deltoid muscle**.
  3. Stretch skin taut; insert needle at \(90^\circ\) angle deep into muscle belly.
  4. Inject slowly over 10 seconds. Withdraw needle and apply gentle pressure with gauze.
  5. Monitor: In severe megaloblastic anaemia, intense marrow erythropoiesis following B12 initiation causes rapid intracellular potassium shifting; monitor serum potassium for **acute severe hypokalaemia** at 48 hours.
* **Critical Safety Axiom:** Never administer folic acid alone in undiagnosed megaloblastic anaemia; folate corrects the haematological megaloblastosis while masking and accelerating catastrophic, irreversible subacute combined degeneration of the spinal cord.

---

### Procedure 244: Intralesional Triamcinolone for Alopecia Areata (PR-04)
* **Indications:** Patchy alopecia areata involving \(< 50\%\) of the scalp, persistent ophiasis pattern, or eyebrow alopecia in adolescents and adults.
* **Contraindications:** Rapidly progressive alopecia totalis/universalis, active scalp folliculitis or tinea capitis, history of triamcinolone hypersensitivity.
* **Equipment:** Triamcinolone acetonide (\(10\text{ mg/mL}\) suspension, Kenacort-A 10), 1 mL Luer-lock tuberculin syringes, 30G (\(13\text{ mm}\)) needles, normal saline diluent, alcohol swabs.
* **Technique:**
  1. Dilute Triamcinolone acetonide to an effective concentration:
     * Scalp patches: **\(2.5–5.0\text{ mg/mL}\)** (mix \(0.5\text{ mL}\) of \(10\text{ mg/mL}\) with \(0.5–1.5\text{ mL}\) normal saline).
     * Eyebrows: **\(2.5\text{ mg/mL}\)**.
  2. Cleanse bald patch with alcohol.
  3. Insert 30G needle at a shallow \(30–45^\circ\) angle into the **superficial to mid-dermis** (intradermal plane).
  4. Inject a tiny micro-wheal of **\(0.05–0.1\text{ mL}\)** at each site until mild dermal blanching is visible.
  5. Space micro-injections systematically in a grid pattern **\(0.5–1.0\text{ cm}\) apart** throughout the patch, extending \(2\text{ mm}\) into the surrounding normal hair-bearing margin.
  6. Maximum total dose per session: \(20\text{ mg}\) (scalp) or \(2\text{ mg}\) (eyebrows).
  7. Repeat sessions at **4-to-6-week intervals**. Hair regrowth (fine vellus hairs progressing to pigmented terminal hairs) typically appears at 6–8 weeks.
* **Critical Safety Axiom:** Deposition of corticosteroid into the deep subcutaneous fat causes localized fat necrosis, resulting in sunken scalp contour defects ("dents") and epidermal atrophy; inject strictly into the dermal plane.

---

### Procedure 245: Intramuscular Androgen (Testosterone Undecanoate) Injection (PR-05)
* **Indications:** Confirmed male hypogonadism with documented low morning fasting total and free testosterone on at least two separate occasions, or gender-affirming hormone therapy.
* **Contraindications:** Known or suspected prostate cancer, male breast cancer, baseline haematocrit \(> 54\%\), severe obstructive sleep apnoea (untreated), severe congestive heart failure.
* **Equipment:** Testosterone undecanoate \(1000\text{ mg}\) in \(4\text{ mL}\) oily vehicle (Reandron 1000), 21G (\(38–50\text{ mm}\)) needle, 5 mL syringe, alcohol wipe.
* **Technique (Oily Depot Intramuscular Injection):**
  1. Inspect ampoule: oily vehicle is viscous; warm ampoule between palms for 2 minutes to lower viscosity and facilitate draw-up and injection.
  2. Draw up full \(4\text{ mL}\) volume using a 21G needle.
  3. Site: **Strictly Ventrogluteal muscle** (or upper outer gluteal quadrant under careful landmarking).
  4. Insert 21G long needle fully at \(90^\circ\) down to the deep muscle belly.
  5. **Aspirate for 5 full seconds:** Ensure no blood flash appears in syringe (accidental intravascular injection of oil triggers pulmonary microembolism).
  6. **Administer extremely slowly over at least 2 full minutes** (\(\approx 1\text{ mL}\) per 30 seconds). Slow injection prevents intense local pressure pain and muscular tissue tearing.
  7. Withdraw needle; apply firm pressure for 60 seconds without massaging.
  8. Dosing Schedule: Initial dose \(1000\text{ mg}\), repeat booster at 6 weeks, then maintenance injections **every 10 to 14 weeks** based on trough testosterone levels and haematocrit.
* **Critical Safety Axiom:** Accidental intravenous injection of the oily vehicle triggers pulmonary oil microembolism (POME syndrome: acute paroxysmal coughing, dyspnea, chest constriction, and syncope); always aspirate meticulously and inject over a minimum of 2 minutes.

---

### Procedure 246: Neonatal & Infant Frenotomy (Tongue-Tie Release) (PR-06)
* **Indications:** Significant ankyloglossia (Hazelbacker score \(< 14\)) causing severe maternal nipple trauma/pain, poor infant latch, inadequate breast milk transfer, and infant failure to thrive.
* **Contraindications:** Neuromuscular swallowing dysfunction, micrognathia/Pierre Robin sequence, bleeding diathesis, infant \(> 4\text{ months}\) (requires general anaesthesia due to increased vascularity).
* **Equipment:** Grooved tongue director (frenotomy director) or sterile finger guard, curved or straight blunt-ended iris/tenotomy scissors, sterile gauze \(5 \times 5\text{ cm}\), sucrose 24% drops.
* **Technique:**
  1. Swaddle infant securely. Assistant stabilises infant's head in a neutral sniffing position.
  2. Administer oral 24% sucrose solution onto tongue for non-pharmacological analgesia.
  3. Slide the slot of the **grooved tongue director** under the tongue, straddling the frenulum.
  4. Elevate the tongue toward the palate: this exposes the translucent, pale fibrous band of the lingual frenulum while shielding the deep sublingual veins and submandibular duct orifices (Wharton's ducts).
  5. Place tips of blunt iris scissors against the frenulum **\(1–2\text{ mm}\) above the tongue floor**, angling parallel to the tongue undersurface.
  6. Make a clean snip across the fibrous band toward the base of the tongue.
  7. A white, diamond-shaped mucosal wound bed opens as the tongue mobility is liberated.
  8. Compress wound bed with a sterile saline-moistened gauze square for 60 seconds to achieve complete haemostasis.
  9. Immediately place infant to the maternal breast: active suckling promotes haemostasis and verifies improved latch dynamics.
* **Critical Safety Axiom:** Never point scissor tips downward toward the floor of the mouth; maintain a \(1–2\text{ mm}\) safety margin above the tongue floor to avoid transecting Wharton's salivary ducts or the deep lingual vessels.

---

### Procedure 247: Entrapped Ring Removal: String-Wrap & Ring-Cutter Techniques (PR-07)
* **Indications:** Constrictive ring entrapment on swollen, traumatised, or arthritic digits with impending digital ischemia.
* **Contraindications:** Open digital fracture or severe laceration under the ring (proceed directly to mechanical cutting).
* **Equipment:** Dental tape, fine umbilical tape, or 2-0 silk suture; lubricant (surgical jelly); mechanical manual or electric diamond-blade ring cutter, hemostat.
* **Technique:**
  * **String-Wrap Technique (Preserves Ring Intact):**
    1. Pass the leading end of dental tape or 2-0 silk under the ring from distal to proximal using a fine needle or mosquito forceps. Leave a \(5\text{ cm}\) tail proximally.
    2. Liberally lubricate the finger distal to the ring.
    3. Beginning immediately at the distal edge of the ring, wrap the tape **tightly and circumferentially** around the swollen finger, compressing tissue in tight, contiguous coils past the proximal interphalangeal (PIP) joint.
    4. The wrapping mechanically expresses interstitial oedema distally, reducing finger girth.
    5. Grasp the proximal tail of the tape beneath the ring and begin **unwinding it in a circular motion toward the fingertip**.
    6. As the tape unwinds, it acts as an inclined plane, smoothly advancing the ring over the compressed joint until it slips off.
  * **Mechanical Ring Cutter (Definitive / Destruction Technique):**
    1. Slide the flat protective grooved footplate of the ring cutter under the ring to shield the underlying digital skin.
    2. Rotate the circular cutting wheel against the ring shank under constant downward pressure until the metal band is transected.
    3. For hard modern metals (titanium/tungsten carbide): manual brass saws fail; use a high-speed diamond burr under continuous water irrigation or crush brittle tungsten rings with locking vice-grip pliers.
    4. Grasp the cut ends with two hemostats; twist ends outward in opposite directions (never pull outward in the same plane, which pinches the digit).
* **Critical Safety Axiom:** Cutting tungsten carbide or titanium with high-speed burrs generates extreme friction heat; continuous cold saline irrigation is mandatory to prevent third-degree digital thermal burns.

---

### Procedure 248: Subungual Haematoma Trephination: Cautery & Needle Fenestration (PR-08)
* **Indications:** Acute, painful subungual haematoma involving \(> 25–50\%\) of the nail bed area presenting within 24–48 hours of crush injury.
* **Contraindications:** Non-painful, old clotted haematoma (\(> 48\text{ hours}\)), disrupted or avulsed nail plate with lacerated nail bed (requires nail plate removal and formal micro-suture repair of the nail bed).
* **Equipment:** Battery-powered handheld ophthalmic micro-cautery unit (or red-hot 18G needle / heated paperclip), alcohol wipe, sterile gauze.
* **Technique:**
  1. Clean nail surface thoroughly with antiseptic wipe; allow to air-dry completely (alcohol is flammable).
  2. Explain that the procedure is painless because the nail plate has zero nerve supply.
  3. Activate battery micro-cautery until wire tip glows red-hot.
  4. Place glowing tip perpendicular to the central zone of the haematoma on the nail plate.
  5. Apply gentle, steady downward pressure without forcing: the hot tip melts smoothly through the keratinous nail plate.
  6. **Decompression:** As the tip breaches the deep surface of the plate, a sudden give is felt, and a jet of dark decompression blood escapes around the tip.
  7. **Instantly withdraw the cautery tip the moment blood appears** to avoid touching the exquisitely sensitive nail bed beneath.
  8. Express residual blood with gentle digital pressure. Cleanse site and dress with a sterile adhesive bandage.
* **Critical Safety Axiom:** The cautery tip must be withdrawn immediately upon decompression; penetrating through the haematoma into the underlying sterile nail bed causes intense pain and creates a permanent nail bed scar that produces nail deformity.

---

### Procedure 249: Upper Eyelid Eversion & Double Eversion for Subtarsal Foreign Body (PR-09)
* **Indications:** Foreign body sensation with horizontal linear or vertical corneal scratch marks (ice-rink abrasions) on fluorescein staining, indicating a foreign body lodged beneath the upper tarsus.
* **Contraindications:** Suspected penetrating globe injury / full-thickness eye laceration.
* **Equipment:** Cotton-tipped applicator (cotton bud), Desmarres eyelid retractor (for double eversion), topical proxymetacaine 0.5%, saline irrigation.
* **Technique:**
  1. Instil 1 drop proxymetacaine 0.5% into upper conjunctival sac.
  2. Instruct patient to look **continuously downward toward the floor** throughout the procedure (relaxes the levator palpebrae superioris muscle).
  3. Grasp the eyelashes of the central upper eyelid between the non-dominant thumb and index finger; pull the lid gently downward and forward away from the globe.
  4. Place the wooden shaft of a cotton-tipped applicator horizontally against the upper lid skin along the **superior border of the tarsal plate** (\(\approx 1\text{ cm}\) above the lid margin).
  5. Push downward and forward on the applicator while simultaneously **folding the eyelid margin upward and backward** over the cotton tip.
  6. Withdraw the applicator while holding the everted eyelashes pinned against the superior orbital rim with the thumb.
  7. Inspect the palpebral conjunctiva: subtarsal foreign bodies commonly lodge in the subtarsal sulcus \(2\text{ mm}\) from the lid margin.
  8. Sweep foreign body away using a moist cotton-tipped applicator.
  9. Release eyelashes; ask patient to look upward and blink: the eyelid flips back into anatomical position.
* **Critical Safety Axiom:** If corneal fluorescein staining reveals vertical "ice-rink" abrasions, upper lid eversion is mandatory; failing to evert the lid leaves a retained subtarsal particle that will abrade the cornea with every blink.

---

### Procedure 250: Confrontation Visual Field Testing & Bedside Perimetry (PR-10)
* **Indications:** Screening for visual field loss in stroke, pituitary adenoma (bitemporal hemianopia), glaucoma, retinal detachment, or intracranial mass lesions.
* **Contraindications:** Severe cognitive impairment or inability to fixate on examiner's face.
* **Equipment:** Red-tipped pin (\(5\text{ mm}\)), small white target, examiner's fingers.
* **Technique:**
  1. Examiner sits directly opposite patient at eye level, at a distance of **1 metre**.
  2. Patient occludes their left eye with the palm of their hand; examiner closes their own right eye (examiner's visual field acts as the normal control).
  3. Patient fixates continuously on the examiner's open pupil.
  4. **Four-Quadrant Static Finger-Counting Test:**
     * Present 1, 2, or 5 outstretched fingers briefly in each of the four quadrants midway between patient and examiner.
     * Ask patient to identify the number of fingers displayed while maintaining central fixation.
  5. **Kinetic Target Testing (Red Pin / Wiggle Test):**
     * Start target in the far periphery beyond normal field of view.
     * Move target inward along diagonal meridians at a slow, uniform speed toward the centre.
     * Patient indicates the exact moment the target is first detected.
     * Compare boundaries: normal visual field extends \(60^\circ\) superiorly, \(75^\circ\) inferiorly, \(60^\circ\) nasally, and **\(100^\circ\) temporally**.
  6. **Red Desaturation Check:** Present red pin centrally and peripherally; ask if colour appears washed-out or pink (detects early chiasmal compression). Repeat for opposite eye.
* **Critical Safety Axiom:** Ensure the patient maintains steady central fixation on the examiner's pupil; searching eye movements falsely mask visual field scotomas and hemianopias.

---

### Procedure 251: Dermoscopy: Polarised vs Non-Polarised & Dermatoscopic Structures (PR-11)
* **Indications:** Differentiation of benign versus malignant melanocytic and non-melanocytic skin lesions (melanoma, basal cell carcinoma, seborrhoeic keratosis, dermatofibroma).
* **Contraindications:** Ulcerated lesions with profuse bleeding (distorts optics; achieve haemostasis first).
* **Equipment:** Handheld dermatoscope (switchable contact/non-contact and polarised/non-polarised illumination), ultrasound gel or 70% alcohol interface fluid.
* **Optical Principles & Modes:**
  * **Non-Polarised Contact Dermoscopy:**
    * Requires liquid interface (alcohol or gel) and direct glass plate contact.
    * Eliminates surface light reflection: visualises **superficial epidermal structures** (milia-like cysts, comedo-like openings, superficial pigment networks).
  * **Cross-Polarised Dermoscopy (Contact or Non-Contact):**
    * Uses orthogonal cross-polarising filters to block surface glare without fluid.
    * Penetrates into the **deep dermis**: visualises deep collagen birefringence (**chrysalis / shiny white crystalline lines**), deep vascular patterns, and dermal melanin.
* **Diagnostic Structures:**
  1. **Pigment Network:** Atypical, broadened, branching lines with irregular meshes indicate melanocytic malignancy.
  2. **Vascular Morphology:** Arborising telangiectasias (nodular BCC), hairpin vessels with white halo (keratoacanthoma/SCC), comma vessels (intradermal naevus), polymorphic/corkscrew vessels (ulcerated melanoma).
  3. **Non-Melanocytic Signs:** Spoke-wheel areas and leaf-like structures (BCC); central white scar-like patch with delicate peripheral network (dermatofibroma); moth-eaten border and fingerprinting (solar lentigo).
* **Critical Safety Axiom:** Shiny white lines (chrysalis lines) are visible ONLY under cross-polarised light; identifying these bright orthogonal white structures indicates aggressive stromal remodeling seen in invasive melanoma and desmoplastic BCC.

---

### Procedure 252: Potassium Hydroxide (KOH) Mount for Dermatophytes & Candida (PR-12)
* **Indications:** Rapid in-clinic microscopic confirmation of fungal skin infections (tinea corporis/cruris/pedis, tinea versicolor, cutaneous candidiasis).
* **Contraindications:** Ulcerated or secondarily infected bacterial lesions.
* **Equipment:** Scalpel blade No. 15, microscope slides and cover slips, 10%–20% Potassium Hydroxide (KOH) solution (with or without 40% dimethyl sulfoxide [DMSO] or Parker blue/calcofluor white stain), Bunsen burner or alcohol lamp, compound light microscope.
* **Technique:**
  1. Clean lesion with 70% alcohol to eliminate debris and bacteria.
  2. Scrape the **advancing, erythematous, scaly outer border** of the lesion with the dull edge of No. 15 scalpel held at \(45^\circ\).
  3. Deposit fine epidermal flakes onto the centre of a clean glass slide.
  4. Add 1 to 2 drops of 10% or 20% KOH solution directly over the scale. Apply cover slip.
  5. **Keratin Clearing:**
     * If standard KOH is used: pass slide gently through flame of alcohol lamp for 2–3 seconds (do NOT boil, which crystallises KOH and lyses fungal walls).
     * If KOH with DMSO is used: clearing occurs at room temperature within 10 minutes without heating.
  6. **Microscopic Examination:**
     * Lower microscope condenser; adjust diaphragm to maximize contrast under 10x objective, then confirm under 40x.
     * **Diagnostic Findings:**
       * **Dermatophytes (Tinea):** Translucent, branching, uniform-calibre, septate hyphae traversing epithelial cell borders.
       * **Tinea Versicolor (*Malassezia*):** "Spaghetti and meatballs" appearance (short, blunt, curved hyphae intermixed with round clusters of yeast spores).
       * **Candida:** Oval budding yeasts (blastospores) with elongated pseudohyphae.
* **Critical Safety Axiom:** Do not boil the KOH slide; boiling precipitates caustic crystalline artefacts that mimic fungal hyphae ("mosaic fungus"), causing false-positive interpretations.

---

### Procedure 253: Diagnostic Skin Scrapings, Hair Plucks & Nail Clippings (PR-13)
* **Indications:** Laboratory isolation and mycology culture/PCR of dermatophytes from skin, scalp, and onychomycosis.
* **Contraindications:** Performing sampling immediately after topical antifungal application (withhold antifungals for 2 weeks prior).
* **Equipment:** Scalpel No. 15, heavy toenail nippers, fine epilating forceps, sterile dry specimen container / dermapak black card.
* **Technique:**
  * **Skin Scrapings:**
    * Clean skin with alcohol; scrape scales vigorously from the active peripheral margin into folded black paper or sterile container. Collect at least a match-head volume of keratin scales.
  * **Onychomycosis (Nail Sampling):**
    * Clip and discard the distal, necrotic overhanging nail plate.
    * Use a small curette or scalpel to scrape **crumbly subungual hyperkeratotic debris as proximal as possible** beneath the nail plate near the nail bed.
    * If superficial white onychomycosis is present, scrape powdery white patches off the dorsal surface.
  * **Scalp / Tinea Capitis:**
    * Do not cut hairs with scissors.
    * Use fine epilation forceps to **pluck 10 to 15 affected, dull, broken hair shafts with intact roots/bulbs**, plus scrape perilesional scalp scale.
* **Critical Safety Axiom:** In onychomycosis, sampling the distal free edge yields non-viable fungal elements and contaminating environmental moulds; sample the deep, subungual crumbly debris closest to the living nail bed.

---

### Procedure 254: Wood's Lamp Examination for Infections & Pigmentary Disorders (PR-14)
* **Indications:** Diagnosis of fungal and bacterial skin infections, erythrasma, porphyria cutanea tarda, vitiligo, and melasma depth.
* **Contraindications:** Looking directly into the light source without UV eye protection.
* **Equipment:** Wood's lamp emitting ultraviolet A radiation (peak wavelength **\(365\text{ nm}\)**) with nickel-oxide filter, dark examination room.
* **Technique:**
  1. Room must be **completely dark** (allow examiner 2 minutes for dark adaptation).
  2. Turn on Wood's lamp 1 minute prior to allow bulb to reach operating temperature.
  3. Hold lamp **\(10–15\text{ cm}\)** away from the patient's skin.
  4. Inspect fluorescence patterns:
     * **Coral-Red / Pink Fluorescence:** **Erythrasma** (*Corynebacterium minutissimum* produces coproporphyrin III).
     * **Bright Blue-Green Fluorescence:** **Tinea Capitis** caused by *Microsporum* species (*M. canis*, *M. audouinii* produce pteridine). *Trichophyton tonsurans* does NOT fluoresce.
     * **Yellow-Orange (Copper-Orange) Fluorescence:** **Pityriasis Versicolor** (*Malassezia* produces pityrialactone).
     * **Bright White / Chalky-Blue Accentuation:** **Vitiligo** (striking contrast against normal skin; differentiates from post-inflammatory hypopigmentation).
     * **Pink-Red Urine Fluorescence:** Porphyria cutanea tarda (acidified urine).
* **Critical Safety Axiom:** Most human tinea capitis infections in urban Australia are now caused by *Trichophyton* species (*T. tonsurans*), which do NOT fluoresce under Wood's light; negative fluorescence does not exclude fungal tinea capitis.

---

### Procedure 255: Digital Nerve Block: Transthecal vs Web-Space Approaches (PR-15)
* **Indications:** Complete surgical anaesthesia of the digit for laceration repair, nail avulsion, paronychia drainage, and reduction of digital dislocations.
* **Contraindications:** Infection at injection site, poor digital collateral flow. **Absolute contraindication to adrenaline.**
* **Equipment:** 25G or 27G needle (\(16–25\text{ mm}\)), 5 mL syringe, 1% or 2% plain lidocaine or 0.5% plain bupivacaine.
* **Technique:**
  * **Traditional Web-Space (Two-Dorsal-Punctures) Method:**
    1. Insert 27G needle on the dorsal aspect of the interdigital web space at the level of the metacarpal head.
    2. Advance needle perpendicularly toward the palmar skin until the tip is felt immediately beneath the palmar dermis (do not pierce palmar skin).
    3. Aspirate; inject \(1.5–2.0\text{ mL}\) plain lidocaine around the digital neurovascular bundle.
    4. Partially withdraw needle; redirect dorsally and deposit \(0.5\text{ mL}\) subcutaneously to block the dorsal sensory nerve.
    5. Repeat on the opposite side of the digit (total \(3–4\text{ mL}\)).
  * **Transthecal (Flexor Tendon Sheath) Single-Injection Method (Faster, Less Painful):**
    1. Palpate the flexor tendon sheath at the palmar digital crease (over the A1 pulley of the metacarpophalangeal joint).
    2. Insert 27G needle at a \(45^\circ\) angle directed distally into the flexor tendon sheath.
    3. Advance until bone is touched, then withdraw 1 mm into the synovial sheath.
    4. Inject \(2.0–3.0\text{ mL}\) plain lidocaine: solution flows with minimal resistance, distending the entire sheath and diffusing circumferentially to block both digital nerves simultaneously.
* **Critical Safety Axiom:** In transthecal injection, the anaesthetic must flow with minimal resistance; high resistance indicates needle tip impingement within the solid flexor tendon substance, risking tendon rupture.

---

### Procedure 256: Volar Wrist (Cock-Up) Splinting (PR-16)
* **Indications:** Acute wrist sprains, carpal tunnel syndrome, stable non-displaced carpal fractures, triquetral fractures, and acute tenosynovitis.
* **Contraindications:** Unstable distal radius/ulna fractures requiring rigid radial or sugar-tong immobilisation.
* **Equipment:** Plaster-of-Paris (PoP) or fiberglass splint roll (\(7.5–10\text{ cm}\) wide, 8–10 layers), tubular stockinette, orthopaedic cast padding (Webril), elastic bandage, lukewarm water basin.
* **Technique:**
  1. Apply stockinette from proximal forearm to metacarpal heads; cut thumb hole.
  2. Wrap 2 to 3 layers of cast padding smoothly, overlapping by 50%; add extra padding over the ulnar styloid and radial styloid.
  3. Measure splint length: **from the palmar digital crease to the proximal two-thirds of the forearm** (leave MCP joints fully mobile to allow full finger flexion).
  4. Submerge plaster layers in water; squeeze excess water gently.
  5. Apply wet slab to the **volar surface** of the forearm and hand.
  6. **Functional Wrist Positioning:** Position wrist in **\(15–20^\circ\) of extension (dorsiflexion)** with fingers and thumb completely free.
  7. Overwrap smoothly with an elastic crepe bandage.
  8. Mould slab smoothly with the palms of the hands while plaster hardens (avoid focal fingertip indentations).
* **Critical Safety Axiom:** The distal edge of a volar wrist splint must terminate proximal to the palmar crease; blocking the metacarpophalangeal (MCP) joints causes rapid, severe finger joint stiffness.

---

### Procedure 257: Thumb Spica Plaster Splint (PR-17)
* **Indications:** Suspected or confirmed non-displaced scaphoid fractures, severe Gamekeeper's / skier's thumb (ulnar collateral ligament rupture), De Quervain tenosynovitis, 1st metacarpal fractures (Bennett's fracture initial stabilisation).
* **Contraindications:** Unreduced, displaced Bennett's fracture requiring operative pinning.
* **Equipment:** 8–10 layers of 7.5 cm plaster-of-Paris or fiberglass, stockinette, cast padding, crepe bandage.
* **Technique:**
  1. Apply narrow stockinette over thumb and forearm; pad radial wrist and thumb generously with Webril.
  2. Cut a longitudinal slab of plaster: extends from below the elbow along the radial forearm, crossing the anatomic snuffbox and encircling the thumb to the base of the thumbnail.
  3. Dip in water, laminate smoothly.
  4. Apply slab along the radial forearm and wrap the distal extension circumferentially around the proximal and distal phalanges of the thumb.
  5. **Functional Position ("Holding a Can of Soda"):**
     * Wrist in **\(20^\circ\) extension and slight radial deviation**.
     * Thumb in **\(30–40^\circ\) palmar abduction and opposition**, with the interphalangeal (IP) joint slightly flexed.
  6. Wrap with crepe bandage; mould carefully over the anatomical snuffbox and thenar eminence.
* **Critical Safety Axiom:** The thumb must be immobilised in functional palmar abduction (facing the fingers as if holding a glass); immobilising the thumb flat in adduction causes permanent loss of thumb opposition and severe hand dysfunction.

---

### Procedure 258: Ulnar Gutter Splint for Boxer's Fractures (PR-18)
* **Indications:** Fractures of the neck, shaft, or base of the 4th and 5th metacarpals ("Boxer's fracture") and proximal/middle phalangeal fractures of the 4th and 5th digits.
* **Contraindications:** Open fractures, malrotation of digits on flexion (fingers must not cross).
* **Equipment:** 6–8 layers of 7.5 cm plaster-of-Paris, stockinette, cast padding, crepe bandage.
* **Technique:**
  1. Apply stockinette and pad ulnar aspect of hand and forearm; place padding gauze between 4th and 5th fingers to prevent interdigital skin maceration.
  2. Measure slab: extends along the ulnar border of the forearm from mid-forearm to the tip of the 5th digit.
  3. Wet and laminate plaster; apply along the ulnar forearm, curling the edges over the dorsal and volar surfaces of the 4th and 5th fingers and metacarpals.
  4. **The "Edinburgh Position" / POSI (Position of Safe Immobilisation):**
     * Wrist: **\(20–30^\circ\) extension**.
     * Metacarpophalangeal (MCP) joints: **\(70–90^\circ\) flexion** (keeps MCP collateral ligaments at maximum length, preventing extension contracture).
     * Interphalangeal (IP) joints: **Full extension (\(0^\circ\))** (keeps collateral ligaments relaxed, preventing flexion contracture).
  5. Secure with elastic wrap; verify rotational alignment (all fingernails must align toward scaphoid tubercle on partial curl).
* **Critical Safety Axiom:** The MCP joints must be immobilised in \(70–90^\circ\) of flexion; immobilising MCP joints in extension allows the collateral ligaments to contract and shorten, causing permanent, irreversible MCP joint stiffness.

---

### Procedure 259: Below-Knee Posterior Plaster Backslab & Walking Boot (PR-19)
* **Indications:** Acute ankle fractures (Weber A/B), severe ankle ligamentous ruptures, stable distal tibia/fibula fractures, Achilles tendon rupture (in equinus position).
* **Contraindications:** Circumferential cast application in acute acute trauma (high compartment syndrome risk; always use a non-circumferential backslab initially).
* **Equipment:** 12–15 layers of 15 cm plaster-of-Paris or 10 cm fiberglass, cast padding, crepe bandages, water basin.
* **Technique:**
  1. Patient prone with knee flexed to \(90^\circ\) or seated with leg hanging over table edge.
  2. Wrap leg in cast padding from metatarsal heads to \(5\text{ cm}\) below the fibular head (avoids peroneal nerve compression). Pad malleoli and heel heavily.
  3. Measure plaster: from plantar surface of metatarsal heads, around the heel, extending up the posterior calf to **\(5\text{ cm}\) below the popliteal crease**.
  4. Add a "U"-shaped stirrup slab running from lateral mid-calf, under the heel, to medial mid-calf to prevent ankle inversion/eversion.
  5. **Ankle Position:** Lock the ankle strictly in **neutral \(90^\circ\) dorsiflexion** (unless treating Achilles tendon rupture, which requires \(30^\circ\) plantarflexion / equinus).
  6. Overwrap with crepe bandage; mould plaster smoothly around the malleoli and Achilles tendon.
* **Critical Safety Axiom:** The ankle must be held strictly at a \(90^\circ\) right angle during setting; allowing the ankle to set in plantarflexion (equinus) causes rapid contracture of the gastrocnemius-soleus complex, making subsequent heel-strike ambulation impossible.

---

### Procedure 260: Above-Elbow Posterior Long-Arm Splint (PR-20)
* **Indications:** Supracondylar humerus fractures, proximal forearm fractures (both-bone or Monteggia/Galeazzi fractures), and reduced acute elbow dislocations.
* **Contraindications:** Threatened compartment syndrome of the forearm (Volkmann's ischemia; requires emergent orthopaedic fasciotomy).
* **Equipment:** 10–12 layers of 10 cm or 15 cm plaster, padding, crepe bandage.
* **Technique:**
  1. Pad arm generously from upper arm to metacarpal heads, paying meticulous attention to the medial and lateral humeral epicondyles and olecranon process.
  2. Measure slab: extends from the posterior mid-humerus, down over the olecranon, along the ulnar border of the forearm to the metacarpal heads.
  3. Apply wet slab; add a secondary anterior/lateral sugar-tong slab around the humerus if treating distal humeral shaft fractures.
  4. **Functional Alignment:**
     * Elbow flexed to **\(90^\circ\)**.
     * Forearm in **neutral rotation** (thumb pointing upward).
     * Wrist in **\(15–20^\circ\) extension**.
  5. Overwrap with elastic bandage.
  6. Perform immediate post-splint neurovascular check: palpate radial pulse and verify anterior interosseous nerve function ("OK" sign) and radial nerve sensation.
* **Critical Safety Axiom:** Never immobilise an acute paediatric supracondylar fracture in extreme elbow flexion (\(> 90^\circ\)); excessive flexion kinks the brachial artery against swollen anterior structures, precipitating Volkmann's ischemic contracture.

---

### Procedure 261: Paediatric Growth Chart Plotting & Percentile Tracking (PR-21)
* **Indications:** Routine surveillance of child growth; evaluation of failure to thrive, growth deceleration, stunting, wasting, or rapid excessive weight gain.
* **Equipment:** Calibrated infant length board (infantometer for \(< 2\text{ years}\)), stadiometer (standing height for \(\ge 2\text{ years}\)), calibrated digital scales, WHO (0–2 years) and CDC (2–18 years) growth charts.
* **Technique:**
  1. **Recumbent Length (\(< 2\text{ years}\)):** Two practitioners required. Child supine; head held firmly against fixed headboard with Frankfurt plane vertical. Hold knees flat; slide movable footboard snugly against both heels with feet dorsiflexed.
  2. **Standing Height (\(\ge 2\text{ years}\)):** Barefoot; heels, buttocks, upper back, and occiput touching vertical stadiometer column. Lower headpiece to compress hair.
  3. **Weight:** Infants weighed naked on digital infant scales; older children weighed in light underwear.
  4. **Plotting:**
     * Plot parameters accurately against **exact completed chronological age (and corrected gestational age for preterms \(< 37\text{ weeks}\) until 2 years of age)**.
  5. **Clinical Red Flags:**
     * Growth curve crosses **two major percentile lines** downward (e.g. 50th \(\to\) 10th percentile).
     * Height/length percentile diverges markedly from weight percentile.
     * Measurement plots below the 3rd percentile or above the 97th percentile.
* **Critical Safety Axiom:** Always correct for prematurity until 24 months of age; plotting uncorrected chronological age in a preterm infant creates a false appearance of failure to thrive, triggering inappropriate investigations.

---

### Procedure 262: Infant Head Circumference Measurement & Tracking (PR-22)
* **Indications:** Detection of abnormal brain growth, microcephaly, hydrocephalus, craniosynostosis, or space-occupying intracranial lesions in infants aged 0 to 36 months.
* **Equipment:** Non-stretchable, flexible plastic or metal measuring tape (disposable paper tapes stretch and yield inaccurate measurements).
* **Technique:**
  1. Position infant sitting on parent's lap or lying calm.
  2. Remove hair clips, bands, or braids.
  3. Anchor tape anteriorly across the **widest part of the forehead immediately superior to the supraorbital ridges (eyebrows)**.
  4. Wrap tape circumferentially around the head, passing over the **fullest part of the occiput posteriorly** and above both ears.
  5. Pull tape snug to compress hair.
  6. Take **three separate consecutive measurements**; record the **single largest measurement to the nearest 0.1 cm**.
  7. Plot on standard head circumference-for-age chart.
  8. **Interpretation:**
     * Normal rate of growth: \(\approx 2\text{ cm/month}\) for first 3 months, \(1\text{ cm/month}\) from 4–6 months, \(0.5\text{ cm/month}\) from 7–12 months.
     * Crossing two centiles or crossing above the 97th centile warrants urgent cranial ultrasound (prior to anterior fontanelle closure) to rule out obstructive hydrocephalus.
* **Critical Safety Axiom:** Always record the maximum of three readings using a non-stretchable tape; paper and cloth tapes stretch with tension, producing spuriously low measurements that mask progressive hydrocephalus.

---

### Procedure 263: Developmental Milestone Assessment (0–5 Years) & Red Flags (PR-23)
* **Indications:** Routine developmental surveillance at 6–8 weeks, 4 months, 6 months, 12 months, 18 months, 2 years, 3 years, and 4 years (Healthy Kids Check).
* **Domains Assessed:** Gross motor, fine motor and vision, speech/language and hearing, social/emotional and adaptive behaviour.
* **Key Age-Specific Milestones & Absolute Red Flags:**
  * **6 to 8 Weeks:** Fixes and follows face through \(90^\circ\); responds to sound; smiles socially.
    * *Red flag:* No social smile by 8 weeks; no visual fixation or tracking.
  * **6 Months:** Sits with support; rolls back to front; transfers objects hand-to-hand; babbles consonants (da-da, ba-ba).
    * *Red flag:* Persistent primitive reflexes (Moro); marked head lag when pulled to sit.
  * **12 Months:** Walks with one hand held or cruises; pincer grasp; says 1–2 words with meaning; waves "bye-bye".
    * *Red flag:* Not sitting unsupported; no pincer grasp; no babbling.
  * **18 Months:** Walks independently; scribbles; vocabulary of 10–20 words; drinks from cup; points to show interest (proto-declarative pointing).
    * *Red flag:* Not walking; absence of pointing; loss of any previously acquired speech.
  * **2 Years:** Runs; climbs stairs 2 feet per step; builds 6-cube tower; 2-word phrases ("want milk"); parallel play.
    * *Red flag:* Vocabulary \(< 50\text{ words}\); no two-word spontaneous phrases.
  * **4 Years:** Hops on one foot; draws a person with 3 parts; tells stories; dresses self; cooperative play.
* **Critical Safety Axiom:** The regression or loss of any previously acquired language, motor, or social skill at any age is an absolute red flag warranting immediate paediatric neurological investigation for neurodegenerative, metabolic, or epileptic disorders.

---

### Procedure 264: Paediatric Hearing & Vision Screening (PR-24)
* **Indications:** Early detection of amblyopia, strabismus, refractive errors, and sensorineural or conductive hearing loss in preschool and school-entry children.
* **Equipment:** Snellen chart (6-metre) or Lea symbols / HOTV chart (3-metre), occluder glasses, penlight (corneal light reflex), distraction toys, calibrated otoacoustic emission (OAE) or whisper voice test.
* **Technique:**
  * **Visual Acuity (Lea Symbols / HOTV Chart for 3–5-Year-Olds):**
    1. Position child at calibrated 3-metre distance. Child identifies matching flashcard on lap.
    2. Occlude left eye with adhesive patch or occluder glasses (prevent peeking through fingers).
    3. Test right eye down to threshold line; repeat for left eye.
    4. **Passing Criteria:** Visual acuity **\(\ge 6/9\) (20/30) in each eye**, with **no more than one line difference between eyes**. A two-line discrepancy indicates amblyopia.
  * **Ocular Alignment (Hirschberg & Cover-Uncover Test):**
    1. **Hirschberg Corneal Light Reflex:** Shine penlight from 1 metre; light reflection should center symmetrically on both pupils. Decentration indicates strabismus.
    2. **Cover-Uncover Test:** Child fixates on near target; cover one eye: observe uncovered eye for refixation movement (detects manifest tropia).
  * **Hearing Assessment:**
    1. Audiometric screening at 500, 1000, 2000, and 4000 Hz at \(20–25\text{ dB}\).
    2. Failure to detect tones at \(> 25\text{ dB}\) warrants diagnostic tympanometry and audiology referral.
* **Critical Safety Axiom:** Detection and treatment of amblyopia must occur prior to the visual cortex critical period closure (age 7 to 8 years); uncorrected strabismic or anisometropic amblyopia identified after age 8 causes permanent, irreversible monocular visual impairment.

---

### Procedure 265: Ankle-Brachial Pressure Index (ABPI) Measurement (PR-25)
* **Indications:** Objective diagnosis and severity grading of peripheral arterial disease (PAD); mandatory safety screening before prescribing compression therapy for leg ulcers.
* **Contraindications:** Suspected acute deep venous thrombosis in the calf, severe leg pain preventing cuff inflation, calcified incompressible arteries (Mönckeberg's sclerosis in end-stage CKD/diabetes; use Toe-Brachial Index [TBI] instead).
* **Equipment:** Handheld 8 MHz vascular Doppler ultrasound probe, acoustic ultrasound transmission gel, calibrated aneroid sphygmomanometer with standard brachial cuffs.
* **Technique:**
  1. Patient rested, supine for at least **10 minutes** in a warm room.
  2. **Brachial Systolic Pressure (Both Arms):**
     * Apply cuff around upper arm; locate brachial artery pulse with 8 MHz Doppler probe at a \(45–60^\circ\) angle to blood flow.
     * Inflate cuff to \(20\text{ mmHg}\) above pulse disappearance; deflate slowly at \(2\text{ mmHg/sec}\). Record pressure at the first return of Doppler flow sound.
     * Repeat on opposite arm; use the **higher of the two brachial pressures** as the systemic denominator.
  3. **Ankle Systolic Pressures (Dorsalis Pedis & Posterior Tibial):**
     * Apply cuff around lower calf immediately proximal to the malleoli.
     * Locate **dorsalis pedis (DP)** pulse with Doppler probe on dorsal foot. Inflate and deflate cuff; record systolic opening pressure.
     * Locate **posterior tibial (PT)** pulse behind the medial malleolus. Inflate and deflate cuff; record systolic opening pressure.
     * Select the **higher of the DP or PT pressures** as the ankle numerator for that limb.
  4. **Calculation & Interpretation:**
     * \(\text{ABPI} = \frac{\text{Highest Ankle Pressure (DP or PT)}}{\text{Highest Brachial Pressure (L or R)}}\)
     * **Normal:** \(1.00–1.30\)
     * **Borderline / Mild PAD:** \(0.90–0.99\)
     * **Moderate PAD:** \(0.50–0.89\) (safe for modified light compression \(< 20\text{ mmHg}\) under specialist care)
     * **Severe PAD / Critical Limb Ischemia:** \(< 0.50\) (absolute contraindication to compression; urgent vascular surgical referral)
     * **Incompressible Arteries:** \(> 1.40\) (medial arterial calcification; falsely elevated; requires TBI).
* **Critical Safety Axiom:** An ABPI reading greater than 1.40 indicates rigid, heavily calcified vessels that cannot be compressed by the cuff; never interpret an ABPI of 1.40 as "normal," as underlying severe arterial insufficiency can coexist.

---

### Procedure 266: CPAP Setup, Titration & Troubleshooting in Sleep Apnoea (PR-26)
* **Indications:** Moderate-to-severe Obstructive Sleep Apnoea (OSA; Apnoea-Hypopnoea Index \(\text{AHI} \ge 15\text{ events/hour}\)) or mild OSA (\(\text{AHI} \ge 5\)) with significant daytime somnolence, hypertension, or cardiovascular disease.
* **Contraindications:** Untreated pneumothorax, massive CSF rhinorrhoea, severe facial trauma/fractures preventing mask seal.
* **Equipment:** Auto-titrating or fixed CPAP machine, heated humidifier with climate-controlled tubing, nasal mask / nasal pillows / full-face mask, sizing template.
* **Technique:**
  1. **Mask Selection & Fitting:**
     * Nasal pillows / nasal mask: preferred for obligate nasal breathers without nasal obstruction.
     * Full-face mask: mandatory for chronic mouth breathers or nasal septal obstruction.
     * Fit mask while patient is lying down (facial soft tissues shift between upright and recumbent postures).
  2. **Pressure Settings (Auto-CPAP Protocol):**
     * Initial Auto-CPAP pressure range: **\(4–16\text{ cm H}_2\text{O}\)** with ramp feature (starts at \(4\text{ cm H}_2\text{O}\) for 20 minutes to allow sleep onset).
     * Device automatically detects flow limitation, snoring, and obstructive apnoeas, adjusting pressure dynamically to maintain airway patency.
  3. **Humidification:** Set heated humidifier to level 3–4 with heated tube to eliminate rain-out (condensation droplets inside tubing).
  4. **Troubleshooting Compliance Barriers:**
     * Mask leak (\(> 24\text{ L/min}\)): Adjust headgear tension (tightening too much causes soft cushion distortion and worsens leaks; reposition mask).
     * Aerophagia / bloating: Lower maximum pressure limit or activate expiratory pressure relief (EPR).
     * Nasal congestion/dryness: Increase humidification temperature and add saline nasal spray.
* **Critical Safety Axiom:** Over-tightening CPAP mask straps to stop air leaks causes bridge-of-nose skin pressure ulceration and facial pain; fit the mask gently to allow the silicone cushion to inflate naturally against the skin.

---

### Procedure 267: Non-Invasive Ventilation (NIV / BiPAP) in Acute Hypercapnia (PR-27)
* **Indications:** Acute hypercapnic respiratory failure in COPD exacerbation (\(\text{pH} < 7.35\) and \(\text{PaCO}_2 > 45\text{ mmHg}\) despite optimal medical therapy), cardiogenic pulmonary oedema with persistent hypoxaemia, or obesity hypoventilation syndrome (OHS).
* **Contraindications:** Cardiac/respiratory arrest, severe encephalopathy (GCS \(< 8\)), facial trauma/burns, vomiting with high aspiration risk, bowel obstruction.
* **Equipment:** Dedicated NIV ventilator (BiPAP), non-vented full-face or oronasal mask with dual-limb circuit (or vented mask with exhalation port), arterial blood gas (ABG) kit.
* **Technique:**
  1. Patient positioned upright at \(45–90^\circ\). Explain sensation of positive pressure; hold mask gently over face before securing straps to reduce anxiety.
  2. **Initial Ventilator Settings (Bi-Level Positive Airway Pressure):**
     * **Inspiratory Positive Airway Pressure (IPAP):** Start at **\(10–12\text{ cm H}_2\text{O}\)** (delivers ventilatory tidal volume and blows off \(\text{CO}_2\)).
     * **Expiratory Positive Airway Pressure (EPAP):** Start at **\(4–5\text{ cm H}_2\text{O}\)** (maintains functional residual capacity and prevents airway collapse).
     * **Pressure Support (PS) = IPAP - EPAP:** Initial \(\text{PS} = 6–8\text{ cm H}_2\text{O}\).
     * Titrate \(\text{FiO}_2\) to maintain target \(\text{SpO}_2\) **\(88–92\%\)** in COPD.
  3. **Titration:**
     * If hypercapnia/acidosis persists: increment IPAP by \(2\text{ cm H}_2\text{O}\) every 15–30 minutes (up to \(18–20\text{ cm H}_2\text{O}\)) to increase tidal volume (\(6–8\text{ mL/kg}\)).
     * If hypoxemia persists: increment EPAP by \(1–2\text{ cm H}_2\text{O}\) (up to \(8–10\text{ cm H}_2\text{O}\)).
  4. Repeat arterial blood gases (ABG) at **1 hour and 4 hours**: failure to improve pH or worsening encephalopathy warrants immediate endotracheal intubation.
* **Critical Safety Axiom:** Always repeat an arterial blood gas within 1 to 2 hours of initiating NIV; a failing patient whose pH continues to drop on NIV requires urgent conversion to invasive mechanical intubation before cardiorespiratory arrest occurs.

---

### Procedure 268: Botulinum Toxin Injection for Upper Facial Rhytids (PR-28)
* **Indications:** Temporary improvement of moderate-to-severe dynamic hyperfunctional facial lines: glabella frown lines (corrugator/procerus), forehead horizontal lines (frontalis), and lateral canthal rhytids (crow's feet / orbicularis oculi).
* **Contraindications:** Myasthenia gravis, Eaton-Lambert syndrome, ALS, active infection at injection sites, pregnancy and breastfeeding, known botulinum neurotoxin allergy.
* **Equipment:** Botulinum toxin type A vial (100U onabotulinumtoxinA or incobotulinumtoxinA), preservative-free sterile normal saline 0.9% (\(2.5\text{ mL}\) dilution yields \(4\text{ U per }0.1\text{ mL}\)), 30G or 32G (\(8\text{ mm}\)) needles, 0.3 mL or 0.5 mL insulin syringes.
* **Anatomical Injection Protocols:**
  * **Glabellar Complex (20 Units Total):**
    * **Procerus:** 1 injection in midline nasal root (\(4\text{ U}\)).
    * **Corrugator Supercilii:** 2 points per side: medial corrugator belly (\(4\text{ U}\)) and lateral tail (\(2\text{ U}\)).
    * Injections must be placed strictly **\(\ge 1.0\text{ cm}\) above the superior bony orbital rim** to prevent drug diffusion through the orbital septum to the levator palpebrae superioris muscle (prevents blepharoptosis).
  * **Frontalis (Forehead Lines: 10–15 Units Total):**
    * 4 to 8 micro-injection points placed across mid-forehead in a "V" or horizontal pattern (\(1–2\text{ U}\) per point).
    * Keep all frontalis injections **at least \(2.0–2.5\text{ cm}\) above the eyebrow rim** to avoid total eyebrow ptosis.
  * **Crow's Feet (Orbicularis Oculi: 12–24 Units Total):**
    * 3 points per side (\(2–4\text{ U}\) per point) placed **\(1.0–1.5\text{ cm}\) lateral to the lateral orbital rim** in the superficial subdermal plane.
* **Critical Safety Axiom:** To avoid ptosis of the upper eyelid, never inject botulinum toxin within 1.0 cm of the superior orbital rim along the mid-pupillary line; diffusion into the levator palpebrae superioris causes 2 to 6 weeks of severe unilateral eyelid droop.

---

### Procedure 269: Botulinum Toxin for Axillary & Palmar Hyperhidrosis (PR-29)
* **Indications:** Severe primary axillary or palmar hyperhidrosis refractory to topical aluminium chloride antiperspirants, causing profound occupational, social, or emotional distress.
* **Contraindications:** Neuromuscular junction disorders, localized infection, pregnancy.
* **Equipment:** 100U Botulinum toxin Type A (reconstituted in \(4\text{ mL}\) normal saline \(= 2.5\text{ U per }0.1\text{ mL}\)), 30G needle, 1 mL tuberculin syringe, minor's iodine-starch test (topical iodine solution and cornstarch).
* **Technique:**
  * **Minor's Starch-Iodine Test (Maps Active Sweat Glands):**
    1. Dry axilla thoroughly. Paint vault with 10% povidone-iodine; allow to dry.
    2. Dust cornstarch lightly over painted zone. Sweat active areas turn dark purple-black within 2 minutes.
    3. Outline hyperhidrotic perimeter with skin marker, then wipe clean.
  * **Intradermal Injection Grid:**
    1. Mark a grid of injection points spaced **\(1.0–1.5\text{ cm}\) apart** across the vault (typically 15 to 25 points per axilla).
    2. Inject **\(2.0–2.5\text{ U}\) (\(0.1\text{ mL}\)) strictly intradermally** at each point at a \(45^\circ\) angle, creating a visible pale surface wheal.
    3. Total dose: **\(50\text{ Units}\) per axilla** (100U total for both axillae).
    4. Anhidrotic effect establishes in 3–7 days; duration lasts 6 to 9 months.
* **Critical Safety Axiom:** Injection must be strictly intradermal; injecting deep into the subcutaneous axillary fat bypasses the eccrine sweat gland coils (located at the dermal-subcutaneous interface), resulting in treatment failure.

---

### Procedure 270: Dermal Filler Vascular Occlusion & Hyaluronidase Protocol (PR-30)
* **Indications:** Acute intravascular injection or external vascular compression by hyaluronic acid (HA) dermal filler, presenting with: acute severe pain, immediate blanching/livedo reticularis, sluggish capillary refill (\(> 3\text{ seconds}\)), or progressive cutaneous necrosis/visual disturbance.
* **Contraindications to Hyaluronidase:** Known allergy to hyaluronidase (test dose waived in emergency impending tissue necrosis or blindness).
* **Equipment:** Hyaluronidase vials (\(1500\ \text{IU}\) per ampoule), bacteriostatic saline or 1% plain lidocaine, 27G or 30G needles, warm compresses, oral sildenafil, aspirin \(300\text{ mg}\).
* **Emergency High-Dose Pulsed Protocol (Australian & Global Consensus):**
  1. **Immediate Cessation:** Stop injection instantly; do not remove needle if still in position—aspirate if possible.
  2. **Reconstitution:** Reconstitute \(1500\ \text{IU}\) hyaluronidase with \(1.0–2.0\text{ mL}\) normal saline or 1% plain lidocaine.
  3. **High-Dose Flood Infiltration:**
     * Inject **\(300–500\ \text{IU}\) of hyaluronidase** into the entire ischemic territory and along the suspected course of the occluded artery (e.g. facial artery, angular artery, supratrochlear/supraorbital).
     * Flood the area thoroughly: hyaluronidase diffuses through intact vascular walls to dissolve intravascular hyaluronic acid thrombi.
  4. Vigorously massage the ischemic area for 5 minutes to facilitate enzymatic contact.
  5. Apply warm compresses to promote vasodilatation. Administer Aspirin \(300\text{ mg}\) orally to prevent secondary platelet thrombosis.
  6. **Hourly Assessment & Re-Dosing:** Re-evaluate capillary refill at 60 minutes. If blanching or livedo pattern persists, repeat another \(300–500\ \text{IU}\) cycle every hour until perfusion is completely restored.
* **Critical Safety Axiom:** Dermal filler vascular occlusion is an extreme medical emergency; if acute visual loss occurs after periorbital/glabellar/nasal injection, immediately flood the retrobulbar/supraorbital region with high-dose hyaluronidase and transfer emergently to tertiary ophthalmology within 60 minutes.

---

### Procedure 271: Superficial Chemical Peels: Glycolic, Salicylic & Jessner's (PR-31)
* **Indications:** Treatment of epidermal hyperpigmentation, melasma, mild photo-ageing, comedonal/inflammatory acne, and rough skin texture.
* **Contraindications:** Active herpes simplex outbreak, open wounds/abrasions, oral isotretinoin therapy within past 6 months, Fitzpatrick skin types IV–VI without pre-peel priming.
* **Peel Formulations & Characteristics:**
  * **Glycolic Acid (AHA, \(30–70\%\), pH \(1.5–2.5\)):** Time-dependent peel; requires active chemical neutralization with 10% sodium bicarbonate.
  * **Salicylic Acid (BHA, \(20–30\%\), lipophilic):** Excellent for acne/comedones; self-neutralising as solvent evaporates, leaving a white "pseudofrost" of salicylic crystals.
  * **Jessner's Solution (Resorcinol 14g, Salicylic acid 14g, Lactic acid 14g in 95% ethanol):** Layer-dependent peel; coats determine depth.
* **Technique (Glycolic Peel):**
  1. Degrease skin thoroughly with acetone or alcohol wipe to remove sebum.
  2. Protect sensitive areas (oral commissures, alar base, inner canthi) with white soft paraffin.
  3. Apply chemical agent rapidly with a fan brush or gauze pad: forehead \(\to\) cheeks \(\to\) chin \(\to\) nose.
  4. Start timer immediately. Observe patient discomfort and clinical erythema.
  5. Maximum contact time: **2 to 4 minutes** for initial session.
  6. **Neutralisation:** Spray neutralising 10% sodium bicarbonate solution generously until fizzing ceases; rinse thoroughly with cold water.
  7. Apply soothing moisturiser and physical broad-spectrum SPF 50+ sunscreen.
* **Critical Safety Axiom:** True epidermal frosting (keratin protein denaturation seen as cloudy white enamel) during a superficial glycolic peel indicates deep dermal penetration and impending chemical burn; neutralise instantly.

---

### Procedure 272: Medical Microneedling (Collagen Induction Therapy) (PR-32)
* **Indications:** Atrophic acne scarring, fine lines and rhytids, post-burn scarring, striae distensae (stretch marks), and facial skin laxity.
* **Contraindications:** Active acne vulgaris with pustules, active facial herpes simplex, keloidal diathesis, cutaneous malignancy.
* **Equipment:** Motorized medical microneedling pen with sterile single-use disposable needle cartridges (12 to 36 sterile surgical-grade stainless steel/titanium needles), topical anaesthetic (EMLA/LMX4), sterile normal saline or hyaluronic acid glide serum.
* **Technique:**
  1. Apply topical lidocaine/prilocaine cream for 45 minutes; remove meticulously and disinfect skin with chlorhexidine/alcohol.
  2. Apply thin layer of sterile uncrosslinked hyaluronic acid or normal saline to skin as a glide lubricant.
  3. **Depth Selection by Anatomical Region:**
     * Forehead and peri-orbital: **\(0.5–1.0\text{ mm}\)**.
     * Cheeks and chin: **\(1.5–2.0\text{ mm}\)**.
     * Thick fibrotic acne scars: **\(2.0–2.5\text{ mm}\)**.
  4. Set pen to appropriate reciprocating oscillation speed (\(100–120\text{ cycles/sec}\)).
  5. Move handpiece smoothly across the skin in uniform circular and criss-cross patterns (horizontal, vertical, and diagonal passes).
  6. **Clinical Endpoint:** The target endpoint is **uniform pinpoint bleeding and diffuse erythema** throughout the treated zone.
  7. Cleanse surface blood with sterile saline; apply cooling post-procedure biocellulose mask.
* **Critical Safety Axiom:** Never reuse microneedling cartridges or drag an improperly angled needle across skin; dragging reciprocating needles creates horizontal dermal micro-tears ("tram-tracking") and permanent post-inflammatory hyperpigmentation.

---

### Procedure 273: Sclerotherapy for Telangiectasias & Reticular Veins (PR-33)
* **Indications:** Cosmetic elimination and symptom relief of lower extremity spider veins (telangiectasias, calibre \(< 1\text{ mm}\)) and blue reticular feeding veins (calibre \(1–3\text{ mm}\)).
* **Contraindications:** Known allergy to sclerosant, acute DVT/pulmonary embolism, immobility, pregnancy, symptomatic patent foramen ovale (for foam sclerotherapy), severe peripheral arterial disease (\(\text{ABPI} < 0.8\)).
* **Equipment:** Sclerosant agent (Sodium Tetradecyl Sulfate [STS] 0.1%–0.5% or Polidocanol 0.5%–1.0%), 30G or 32G needles, 2 mL low-friction syringes, polarisation loupes with polarized transillumination light, class 2 (\(20–30\text{ mmHg}\)) graduated compression stockings.
* **Technique:**
  1. Patient supine or standing initially to identify feeding reticular veins; inject with patient recumbent.
  2. Cleanse skin with alcohol. Stretch skin with non-dominant hand.
  3. Bend 30G needle slightly (\(30^\circ\)) with bevel upward.
  4. Cannulate lumen of feeding reticular vein or spider cluster: enter at a very shallow tangential angle.
  5. Aspirate delicately: microscopic blood flash confirms intravascular lumen position.
  6. Inject liquid or microfoam sclerosant slowly at a rate of **\(0.1–0.2\text{ mL}\) per injection site** under low pressure.
  7. Observe instantaneous clearing of blood from the vascular spider as the sclerosant displaces blood and denatures endothelial cells.
  8. Maximum safe volume per session: \(10\text{ mL}\) of Polidocanol 0.5% (or \(4\text{ mL}\) of STS 1%).
  9. Apply direct cotton-ball pressure; fit **Class 2 compression stockings immediately for continuous wear for 7 to 14 days**.
* **Critical Safety Axiom:** Extravasation of Sodium Tetradecyl Sulfate (STS) into perivascular dermis causes severe full-thickness chemical skin necrosis and ulceration; if local whealing or intense burning occurs, stop injection immediately.

---

### Procedure 274: Removal of Skin Tags (Acrochordons), Seborrhoeic Keratoses & Milia (PR-34)
* **Indications:** Symptomatic (friction, snagging on clothing, irritation) or cosmetically concerning acrochordons, seborrhoeic keratoses, and milia.
* **Contraindications:** Lesions displaying atypical dermoscopic features suspicious for melanoma or squamous cell carcinoma (requires histological excision).
* **Equipment:** Fine iris or gradle curved scissors, toothed micro-forceps, 1% lidocaine with adrenaline, silver nitrate stick / aluminium chloride 35%, sharp No. 11 scalpel or 19G needle, comedone extractor, liquid nitrogen cryospray.
* **Technique:**
  * **Skin Tags (Snip Excision):**
    1. Grasp the tag stalk firmly with fine toothed forceps.
    2. Infiltrate \(0.1\text{ mL}\) local anaesthetic into base (or apply topical anaesthetic cream).
    3. Snip the pedicle flush with the surrounding skin using curved iris scissors.
    4. Touch base with aluminium chloride 35% or silver nitrate for immediate chemical haemostasis.
  * **Seborrhoeic Keratoses (Cryo-Curettage):**
    1. Apply brief liquid nitrogen spray for 5–10 seconds to freeze the verrucous lesion.
    2. As thaw begins, use a sharp 4 mm ring curette to scrape the friable keratosis cleanly off the underlying basement membrane. Base heals without scarring.
  * **Milia (De-Roofing & Enucleation):**
    1. Pierce the thin epidermal roof of the milium with the tip of a sterile No. 11 scalpel blade or bevel of a 19G needle.
    2. Place the cup of a comedone extractor over the lesion; apply firm downward pressure to pop the hard, white round keratin pearl cleanly out of its pore.
* **Critical Safety Axiom:** Always inspect the base of an apparent "seborrhoeic keratosis" after curettage; an underlying indurated, firm, or ulcerated base warrants formal punch or shave excision to exclude an amelanotic melanoma or squamous cell carcinoma.

---

### Procedure 275: Laser & Intense Pulsed Light (IPL) Principles & Fitzpatrick Skin Typing (PR-35)
* **Indications:** Treatment of vascular lesions, solar lentigines, hirsutism/hair removal, and photo-damage based on the principle of selective photothermolysis.
* **Contraindications:** Fitzpatrick Skin Types V–VI using inappropriate wavelengths (high risk of permanent hypopigmentation or hyperpigmentation), active sun tan within 4 weeks, photosensitising medications (doxycycline, isotretinoin).
* **Fitzpatrick Skin Classification:**
  * **Type I:** Always burns, never tans (pale white, red/blonde hair, blue eyes).
  * **Type II:** Burns easily, tans minimally (fair skin).
  * **Type III:** Sometimes burns mildly, tans gradually (medium white).
  * **Type IV:** Burns minimally, tans easily (olive, Mediterranean, Asian).
  * **Type V:** Rarely burns, tans darkly (dark brown, Middle Eastern, South Asian).
  * **Type VI:** Never burns, deeply pigmented (black skin).
* **Technical Parameters & Safety Protocol:**
  1. **Selective Photothermolysis:**
     * Wavelength chosen to match target chromophore absorption peak: **Haemoglobin (\(532\text{ nm}, 585–595\text{ nm}\))**; **Melanin (\(694\text{ nm}, 755\text{ nm}, 810\text{ nm}\))**; **Water (\(10{,}600\text{ nm CO}_2, 2940\text{ nm Er:YAG}\))**.
     * Pulse duration must be shorter than or equal to the target's Thermal Relaxation Time (TRT).
  2. Verify protective wavelength-specific laser goggles are worn by patient and all theatre staff.
  3. Apply cold coupling gel and contact sapphire cooling tip (\(4^\circ\text{C}\)) to protect epidermis during discharge.
  4. Perform test patch in an inconspicuous area; assess reaction at 48 hours in skin types III–VI.
* **Critical Safety Axiom:** Standard eye goggles do not protect against all lasers; laser safety eyewear must be specifically certified for the exact wavelength and optical density (OD) of the laser being discharged.

---

### Procedure 276: Q-Switched & Picosecond Laser Tattoo Removal (PR-36)
* **Indications:** Removal of amateur, professional, cosmetic, or traumatic cutaneous tattoos.
* **Contraindications:** Allergic reaction within the tattoo pigment (photoacoustic fragmentation can induce systemic anaphylaxis), fresh tattoos \(< 8\text{ weeks}\) old.
* **Wavelengths by Pigment Chromophore:**
  * **\(1064\text{ nm}\) (Nd:YAG):** Black, dark blue, and dark brown pigments (safest wavelength for darker skin types IV–VI).
  * **\(532\text{ nm}\) (Frequency-doubled Nd:YAG):** Red, orange, and purple pigments.
  * **\(755\text{ nm}\) (Alexandrite) / \(694\text{ nm}\) (Ruby):** Green and bright blue pigments.
* **Technique:**
  1. Infiltrate local anaesthetic (1% lidocaine with adrenaline) or apply topical anaesthetic cream under occlusion for 60 minutes.
  2. Deliver nanosecond (Q-switched) or picosecond pulses at selected fluence (\(2–6\text{ J/cm}^2\)) and spot size (\(3–5\text{ mm}\)).
  3. **Immediate Clinical Endpoint:** Instantaneous **surface whitening ("frosting")**, caused by the rapid release of intracellular gas bubbles following photoacoustic shockwave disruption of ink particles.
  4. Space pulses with \(10\%\) overlap; avoid stacked pulses on the same site.
  5. Apply cooling packs; dress with paraffin gauze.
  6. Sessions spaced **at least 8 to 12 weeks apart** to allow macrophage phagocytosis and lymphatic clearance of shattered ink granules.
* **Critical Safety Axiom:** Cosmetic tattoos (lip liner, eyebrow microblading containing iron oxide or titanium dioxide) turn permanently black/slate grey upon initial laser impact due to chemical reduction of iron oxide; always perform an isolated single-spot test patch first.

---

### Procedure 277: Aesthetic Complications: Nodules, Granulomas & Tyndall Effect (PR-37)
* **Indications:** Diagnosis and management of adverse non-vascular aesthetic complications following dermal filler or bio-stimulatory injections.
* **Complications & Interventions:**
  * **Tyndall Effect (Bluish Skin Discolouration):**
    * Cause: Superficial placement of hyaluronic acid filler in thin skin (tear troughs/perioral), causing Rayleigh scattering of short blue light wavelengths.
    * Intervention: Inject small aliquots of **hyaluronidase (\(15–30\ \text{IU}\))** directly into the superficial blue deposit using a 30G needle; the blue hue resolves within 24 hours.
  * **Early Inflammatory Nodules (\(< 4\text{ weeks}\)):**
    * Typically bacterial biofilm (*Staphylococcus epidermidis*, *Cutibacterium acnes*).
    * Dual oral antibiotic therapy: **Ciprofloxacin \(500\text{ mg}\) BD + Clarithromycin \(500\text{ mg}\) BD** (or Doxycycline \(100\text{ mg}\) BD) for 14 days. Avoid hyaluronidase or steroids until antibiotic coverage is established.
  * **Late-Onset Non-Inflammatory Foreign Body Granulomas (\(> 6\text{ months}\)):**
    * Immune-mediated delayed granulomatous response.
    * Intralesional injection of **Triamcinolone acetonide (\(20–40\text{ mg/mL}\)) combined with 5-Fluorouracil (\(50\text{ mg/mL}\))** in a 1:9 ratio (reduces steroid-induced cutaneous atrophy while arresting granuloma proliferation).
* **Critical Safety Axiom:** Never inject intralesional corticosteroids into an early acute tender nodule without concurrent broad-spectrum antibiotic coverage; steroids suppress local host immunity and transform a low-grade subclinical biofilm into an acute suppurative abscess.

---

### Procedure 278: Aesthetic Consultation, BDD Screening & TGA Advertising Rules (PR-38)
* **Indications:** Mandatory ethical, clinical, and regulatory framework governing cosmetic and aesthetic medical consultations in Australia.
* **Statutory Clinical & Regulatory Mandates (Medical Board of Australia & TGA Standards):**
  1. **Mandatory Cooling-Off Period:**
     * A minimum **7-day cooling-off period** is required for major cosmetic surgery; informed consent must be taken over at least two separate consultations.
  2. **Body Dysmorphic Disorder (BDD) Screening:**
     * Administer validated screening tool (e.g. BDDQ-AS or COPS questionnaire).
     * Patients screening positive for moderate-to-severe BDD must be referred for formal psychological or psychiatric evaluation and declined cosmetic procedures.
  3. **TGA Advertising Compliance:**
     * **Zero Prescription Drug Names:** Advertisements, websites, and social media must **never** mention prescription-only (Schedule 4) substances by brand or generic name (e.g. no use of "Botox", "Dysport", "dermal filler", or "wrinkle relaxing injections").
     * Generic, non-branded terminology must be used (e.g. "consultation regarding facial lines").
     * Banned: Price discounts, time-limited offers, package deals, or using testimonials.
* **Critical Safety Axiom:** Performing cosmetic procedures on a patient with unmanaged Body Dysmorphic Disorder is clinically contraindicated; physical interventions exacerbate psychiatric distress and trigger severe depressive crises.

---

### Procedure 279: Tetanus Prophylaxis & Wound Risk Stratification (PR-39)
* **Indications:** Assessment of tetanus risk and administration of prophylactic booster vaccines or passive immunoglobulin in all acute traumatic lacerations, punctures, bites, and crush injuries.
* **Contraindications to Vaccine:** Anaphylaxis to prior tetanus toxoid.
* **Wound Categorisation (Australian Immunisation Handbook):**
  * **Clean, Minor Wounds:** Clean lacerations \(< 6\text{ hours}\) old, non-penetrating, zero devitalised tissue.
  * **Tetanus-Prone Wounds:** Puncture wounds, wounds contaminated with soil/faeces/manure/saliva, crush injuries, compound fractures, devitalised tissue, animal/human bites, burns, wounds \(> 6\text{ hours}\) old.
* **Prophylaxis Decision Algorithm:**
  1. **Documented Complete Primary Course (\(\ge 3\text{ doses}\)) + Last Booster \(< 5\text{ years}\) ago:**
     * Clean wound: No vaccine required.
     * Tetanus-prone wound: No vaccine required.
  2. **Complete Primary Course (\(\ge 3\text{ doses}\)) + Last Booster \(5–10\text{ years}\) ago:**
     * Clean wound: No vaccine required.
     * Tetanus-prone wound: **Give 1 dose dTpa (Boostrix/Adacel)**.
  3. **Complete Primary Course + Last Booster \(> 10\text{ years}\) ago:**
     * Clean wound: **Give 1 dose dTpa**.
     * Tetanus-prone wound: **Give 1 dose dTpa**.
  4. **Uncertain / Incomplete Immunisation (\(< 3\text{ doses}\)):**
     * Clean wound: Give 1 dose dTpa; complete 3-dose catch-up course.
     * Tetanus-prone wound: **Give 1 dose dTpa PLUS Tetanus Immunoglobulin (TIG) \(250\ \text{IU}\) IM** (give \(500\ \text{IU}\) if wound \(> 24\text{ hours}\) old or heavily contaminated) in a separate limb with a separate syringe.
* **Critical Safety Axiom:** When both tetanus toxoid vaccine (dTpa) and Tetanus Immunoglobulin (TIG) are required, they must be injected using separate syringes at separate, anatomically distinct limb sites; mixing them in the same syringe or site allows the immunoglobulin to bind and neutralise the vaccine antigen.

---

### Procedure 280: Ankle Fracture-Dislocation Closed Realignment & Quigley Traction (PR-40)
* **Indications:** Grossly displaced trimalleolar or bimalleolar ankle fracture-dislocations with severe deformity, skin tenting, or loss of distal pedal pulses (immediate emergency reduction required to preserve microcirculation and prevent skin necrosis).
* **Contraindications:** Open joint dislocation with extensive bone extrusion (perform gentle realigning traction and apply sterile saline dressings; avoid forceful reduction of grossly contaminated bone ends into the joint).
* **Equipment:** Procedural sedation / IV analgesia, two operators, stockinette, plaster backslab, water basin.
* **Technique (Emergency Reduction & Quigley Traction):**
  1. Establish deep analgesia/sedation.
  2. Inspect pedal pulses (DP and PT) and capillary refill; assess skin blanching over the displaced malleoli.
  3. **Quigley Traction (Hanging Leg Reduction):**
     * Assistant stands at head of bed, flexing patient's knee to \(90^\circ\) to relax the gastrocnemius muscle.
     * Proceduralist loops a length of stockinette around the great toe and midfoot, suspending the foot vertically.
     * Gravity exerts continuous, gentle axial traction across the ankle joint.
  4. **Manual Reduction:**
     * Proceduralist grasps the heel with one hand and the midfoot with the other.
     * Apply firm axial distraction.
     * **Exaggerate deformity slightly to unlock fragments, then forcefully reverse the displacement**: push the displaced talus and foot anteriorly and medially (for common posterolateral dislocations).
     * A distinct reduction "clunk" is felt; normal anatomical alignment of the foot with the tibial tubercle is restored.
  5. Immediately re-palpate dorsalis pedis and posterior tibial pulses.
  6. Apply a well-padded **below-knee posterior plaster backslab and U-stirrup** with the ankle held in neutral \(90^\circ\) dorsiflexion.
  7. Obtain immediate emergency post-reduction orthogonal radiographs.
* **Critical Safety Axiom:** Severe skin tenting over an unreduced ankle fracture-dislocation induces ischemic pressure necrosis of the thin overlying skin within 2 to 3 hours, converting a closed injury into an open fracture; immediate closed reduction must never be delayed for radiographic confirmation.

---

Procedures 241 through 280 are now fully compiled with complete indications, contraindications, equipment, sequential clinical techniques, and safety axioms. All 280 procedures across the atlas catalog and practical curricula are now standardized.