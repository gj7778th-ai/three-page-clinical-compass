# GP Atlas Part 4 — Procedure audit log

**Audit phase:** Phase 1 — clinical text and source reconciliation (images deferred)  
**Date:** 19 December 2026  
**Scope inspected:** the full Part 4 ecosystem in the app/repository, including the main atlas, earlier PR topics, the 700-entry recovered compendium review library, the separate Aussie Procedure Atlas source library, and uploaded Library reference material.  
**Important scope correction (19 December 2026):** the initial 228 figure referred only to `drafts/procedure-atlas-src/base/catalog.json`; it is not the total app/catalogue size. Repository consolidation records identify **369 main atlas records** (353 substantive sheets plus 16 aliases), **700 recovered numbered compendium drafts**, and **61 Aussie Procedure Atlas source chapters**. The 61 Aussie chapters overlap with existing material and are not 61 additional unique procedures. Earlier PR topics are also displayed in the app. These collections must be reconciled by topic and source; do not add their raw counts and claim a unique-procedure total. Existing IDs/slugs and source text must be retained.

## Uploaded references located
- Office Spirometry: A Step-by-Step Guide.png
- Office Spirometry: A Practical Guide.png
- GP Atlas: Excision and Suturing Guide.png
- anaesthesia_and_icu_ventilation_booklet.pdf
- Clinical Anaesthesia and ICU Ventilation Guide.png
- Clinical Guide to Anaesthesia and ICU Ventilation.png
- Anaesthesia and ICU Ventilation Guide.png

These sources are teaching references and must be cross-checked against current professional guidance. The image files are treated as source/illustration references, not as independent evidence for clinical recommendations.

## Text corrections committed
1. **Sheet 003 — Local anaesthesia and infiltration**
   - Removed the implication that aspiration guarantees avoidance of intravascular injection.
   - Replaced the universal 10–15 minute wait with agent/site/preparation-specific onset and reassessment language.
   - Replaced fixed LAST emergency dosing instructions with an instruction to follow the current ANZCA/local LAST checklist and verify current lipid-emulsion guidance.
   - Added a clear competency, monitoring and rescue-readiness classification.
   - Removed reliance on a generic maximum-dose table from the catalogue summary.

2. **Sheet 007 — Excisional biopsy and elliptical excision**
   - Reframed ellipse geometry as planning guidance rather than universal mandatory thresholds.
   - Removed the fixed oncological margin table as a stand-alone instruction.
   - Added risk-, site-, histology- and current-guideline-dependent margin selection, histopathology and referral safeguards.

3. **Procedure 015 — Office spirometry**
   - Updated the catalogue summary to emphasise quality/acceptability, LLN and reference equations.
   - Explicitly states that low FVC alone does not confirm restriction.
   - Notes that ERS/ATS physiological bronchodilator-response criteria and Australian asthma diagnostic criteria are distinct.

4. **FPM 020 — Adult lumbar puncture**
   - Detected a serious source/metadata mismatch: slug and code indicate adult lumbar puncture, while extracted summary text begins with diabetic foot examination.
   - Restored the correct procedure title and flagged the record as not suitable for clinical use until the correct chapter is re-extracted and reconciled.
   - No attempt made to invent replacement lumbar-puncture instructions from the mismatched text.

## Catalogue integrity findings
- Initial inspection covered 228 records in the base source catalogue only; this is one component of a much larger Part 4 ecosystem. Full audit scope is 369 main atlas records (including aliases), 700 recovered compendium drafts, 61 overlapping Aussie source chapters, and earlier PR topics.
- No duplicate slugs detected.
- Five repeated display codes (Sheet 038–042) occur across different topic groups; these need a disambiguated display identifier while preserving current slugs and record identity.
- One entry (Procedure 031 — Nasal trauma and septal haematoma) has no catalogue summary and needs source-content completion.
- Exact duplicate title found for diabetic foot examination after initial source mismatch was investigated; the FPM 020 record has now been restored to lumbar puncture metadata and flagged pending source reconciliation.
- Several topic overlaps exist between FPM and newer Procedure/DET/Sheet records; retain both where they teach distinct levels or contexts, but add cross-links and avoid duplicated contradictory instructions.

## Next text-audit priorities
- Inventory the app's complete visible catalogue, private recovered review library, earlier PR topics and Aussie source chapters; create a crosswalk by stable ID/slug/source number and identify duplicates, aliases, partial overlaps and missing chapters before counting unique procedures.
- Reconcile the complete source text for all FPM records, especially OCR-corrupted titles and summaries.
- Review high-risk procedures first: paediatric/neonatal procedures, lumbar puncture, pleural aspiration/biopsy, airway/intubation, intraosseous access, chest drains, emergency decompression, anaesthesia/sedation, obstetric procedures and major flap/graft surgery.
- Review diagnostic procedures for correct interpretation, limitations, quality criteria, normal/abnormal findings and escalation.
- Review minor skin surgery for lesion selection, melanoma/SCC/BCC pathways, margins, histopathology, anticoagulants, infection prevention, wound care and complications.
- Reconcile repeated topics and display codes without deleting source material.

## Release gate
Do not generate final procedure illustrations until the associated clinical text has been audited and approved. Each procedure will then receive two procedure-specific illustrations with explanatory captions and descriptive text: (1) anatomy/equipment/setup or procedural sequence; (2) interpretation/findings/complications or aftercare, selected according to the procedure. Images must not substitute for written safety-critical steps.


## Phase 1 — full inventory and clinical text batch (19 December 2026)

### Full inventory crosswalk committed
- Added `docs/part4-full-catalogue-crosswalk.md` and its machine-readable JSON companion.
- Confirmed 369 main atlas index records (353 substantive + 16 aliases), 700 recovered compendium drafts, 61 Aussie source chapters (41 linked to main slugs; 20 awaiting a canonical link), and 228 base-source catalogue entries.
- Automated title similarity triage of the 700 compendium records: 89 probable title overlaps, 146 manual-review candidates and 465 with no close title match. These are only search aids, not confirmed duplicates or clinical matches.
- Legacy PR topics are not yet counted separately; the raw medical presentation catalogue was deliberately not misreported as a procedure count.

### Uploaded reference review
- Read pages 1–8 of the uploaded *Anaesthesia & ICU Ventilation* booklet. Its safety framing supports patient-specific dosing, supervised competency, monitoring, rescue plans and use of the current local LAST checklist rather than universal recipes.
- Inspected the uploaded GP Atlas excision/suturing guide image. It contains oversimplified statements that must not be carried into the clinical text, including a universal 1–2 mm excision margin, broad lesion indications, and fixed wound/suture timings. These are not suitable as stand-alone oncological or procedural rules.
- Reviewed the uploaded office spirometry guide image. Its six-second expiration instruction is a coaching aid, not a universal pass/fail criterion; acceptability and end-of-test criteria must follow current spirometry standards.

### Detailed procedure text rewritten
1. **Sheet 007 — Excisional biopsy & elliptical excision**
   - Replaced rigid ellipse geometry and a generic BCC/SCC/melanoma margin table with lesion-, site-, histology- and risk-specific planning.
   - Explicitly distinguishes narrow diagnostic biopsy from definitive oncological excision.
   - Added patient selection, referral triggers, consent/time-out, equipment, specimen handling/orientation, histopathology workflow, results tracking, aftercare, complications, practical tips and pitfalls.
   - Added a competency-dependent scope statement and high-risk site referral safeguards.

2. **Sheet 003 — Local anaesthesia, field blocks & infiltration**
   - Removed generic maximum-dose tables and fixed 10–15 minute adrenaline wait.
   - Added mg/mL conversion and total-dose calculation, additive exposure caution when combining agents, exact-product/local-guideline verification, and no-proceed language when drug/concentration/route/dose is uncertain.
   - Clarified that negative aspiration does not guarantee extravascular placement.
   - Replaced fixed LAST dosing with activation of the current local/national checklist, airway/ventilation priorities and current weight-based lipid-emulsion protocol.
   - Added competency and setting limits for regional/neuraxial techniques.

### Remaining limitation
These two sheets have been edited in the source and hidden review records, but the entire 700-draft corpus and all 369 main-atlas records have not yet undergone individual clinical verification. The private app bundle has not been rebuilt or verified live. Continue Phase 1; images remain deferred.


### Source integrity and release-block batch
3. **FPM 020 — Adult lumbar puncture**
   - Confirmed that the source record title had OCR/concatenation contamination and its body was actually diabetic-foot examination text.
   - Corrected the display title while preserving the existing record identifier/slug.
   - Replaced the mismatched body with a prominent source-reconciliation block; no lumbar-puncture technique was invented or copied from unverified compendium drafts.
   - Flagged the record in the source catalogue as a blocked stub pending recovery of the correct chapter.

4. **Procedure 031 — Nasal trauma and septal haematoma**
   - Confirmed that the recovered body is a recovery/archive note, not a clinical chapter.
   - Replaced the archive instructions in the review sheet with a clear not-for-clinical-use warning and source-recovery requirements.
   - The missing clinical content remains blocked; a separate historical compendium draft is not promoted as a verified substitute.

These are source-integrity corrections, not completed clinical monographs. High-risk procedure instructions remain withheld until the correct source and current standards can be checked.


## Phase 1 — high-risk legacy source triage and pleural aspiration rewrite (19 December 2026)

### Seven high-risk historical records blocked in the app index
The following records now carry a prominent **CLINICAL RELEASE BLOCKED** warning in their individual hidden-sheet record and app index; their source text is retained for traceability, not as current procedural instruction:
- FPM 078 — Intubate a patient and manage the airway: combines airway and front-of-neck airway material, includes legacy sources and outdated tube-size shortcuts.
- FPM 079 — Cricothyroidotomy: contaminated with intercostal/chest-drain preparation and copied steps.
- FPM 081 — Tension pneumothorax: legacy needle site and reliance on late classic signs require replacement with current emergency guidance.
- FPM 083 — Cardiac tamponade: unsafe legacy framing and blind landmark-based approach; modern specialist/echo-guided pathway required.
- FPM 089 — Central venous line: incomplete legacy approach without current ultrasound-guided access, maximal sterile barrier, tip confirmation and post-procedure safeguards.
- FPM 098 — Adult intraosseous access: obsolete improvised needle advice and non-standard sites; requires device-specific current guidance.
- FPM 139 — Procedural sedation: historical sedation-depth statement is oversimplified; needs current Australian sedation/anaesthesia standards and rescue/monitoring framework.

These are release blocks, not completed rewrites. The app index and base source catalogue summaries are also flagged so the status is visible in the catalogue.

### Procedure 017 — Pleural aspiration: detailed text rewrite
- Replaced the short AI draft with a structured procedure sheet: scope, indications, contraindications/cautions, ultrasound anatomy, equipment, consent/time-out, technique principles, specimen handling, aftercare, complications, tips, pitfalls, escalation and checklist.
- Verified against BTS 2023 pleural procedure statement and pleural disease guideline plus the 2025 BTS quality standard.
- Explicitly requires thoracic ultrasound (except exceptional emergency context), scanning in the intended position, controlled slow drainage, no vacuum/wall suction for therapeutic drainage, catheter use for therapeutic drainage beyond small diagnostic sampling, and stopping for symptoms or physiological deterioration.
- Clarifies 1.5 L is a general maximum in one attempt, not a target; stop earlier for chest tightness, pain, persistent cough or worsening breathlessness. Routine post-procedure CXR is not required after every uncomplicated asymptomatic procedure; image when clinically indicated.
- Added specimen/result tracking, cytology limitations and specialist credentialing safeguards.
- Removed the pre-existing unverified single schematic plate. Illustrations remain deferred until the text audit phase is complete.

### Source review status
The current Library search surfaced the uploaded excision/suturing guide, spirometry guides, anaesthesia/ICU guides and teleconsultation references. These are useful but do not constitute a complete indexed set of all procedural textbooks. Further Library discovery and source-by-source review remain necessary.


## High-risk emergency and sedation chapter rewrites — 19 December 2026

The seven previously blocked FPM records have now been replaced in the hidden-sheet source with structured clinical education frameworks. The original IDs and slugs are preserved; the source catalogue and hidden-sheet index have been synchronised. All seven remain marked **rewritten — specialist clinical review required before release**. These are not declarations of clinical credentialling or permission to perform the procedures.

- **FPM 078 — Adult tracheal intubation and airway management:** replaced legacy mixed content with indication and physiological assessment, team/equipment preparation, Plan A–D framework, preoxygenation/physiological optimisation, waveform-capnography confirmation, post-intubation care, failed-airway response and scope safeguards. Current DAS 2025 adult guidance used.
- **FPM 079 — Adult emergency front-of-neck access/cricothyrotomy:** rewritten as a CICO rescue framework; excludes improvised devices and historical needle-catheter shortcuts; requires a standardised local adult technique, hands-on simulation, credentialling and critical-care follow-up.
- **FPM 081 — Tension pneumothorax:** removed the universal historical second-intercostal-space needle approach; rewrote recognition, clinical decision-making, emergency decompression options according to setting/operator/local protocol, definitive drainage and reassessment.
- **FPM 083 — Cardiac tamponade:** replaced blind landmark-based approach with recognition, urgent echocardiography, monitored stabilisation, urgent echo-/fluoro-guided specialist drainage, controlled drainage and surgical escalation criteria.
- **FPM 089 — Central venous catheterisation:** added indication/alternatives, site selection, maximal sterile barrier, antisepsis, real-time ultrasound, guidewire safety, validated tip confirmation, maintenance and daily necessity review.
- **FPM 098 — Adult intraosseous access:** removed improvised needle and non-standard-site instructions; now requires an approved device/site, manufacturer-specific training, confirmation, pressure-assisted infusion where required, extravasation/compartment surveillance and prompt transition to definitive access.
- **FPM 139 — Procedural sedation and analgesia:** complete rewrite replacing historical fixed-dose recipes and unsafe drug-combination examples. Adds sedation continuum, pre-sedation assessment, fasting/urgency decision, role separation, monitoring, rescue capability, recovery/discharge and governance. Aligned with ANZCA PG09(G) 2023 and current ANZCA PG09 FAQs.

### Current guidance checked for this batch
- Difficult Airway Society, 2025 guidelines for management of unanticipated difficult tracheal intubation in adults (published in BJA 2026): https://das.uk.com/guidelines/ and https://pubmed.ncbi.nlm.nih.gov/41203471/
- NICE NG39, Major trauma: assessment and initial management — chest decompression recommendations: https://www.nice.org.uk/guidance/ng39/chapter/Recommendations
- 2025 ESC Guidelines for myocarditis and pericarditis — image-guided pericardiocentesis and drainage: https://academic.oup.com/eurheartj/article/46/40/3952/8234483
- CDC, Prevention of Intravascular Catheter-Related Infections — maximal sterile barrier and skin antisepsis: https://www.cdc.gov/infection-control/hcp/intravascular-catheter-related-infections/summary-recommendations.html
- ANZCOR Guideline 11.5 — adult cardiac-arrest vascular access and IO route: https://www.anzcor.org/home/adult-advanced-life-support/guideline-11-5-medications-in-adult-cardiac-arrest
- ANZCA PG09(G), Guideline on Procedural Sedation (2023): https://www.anzca.edu.au/getContentAsset/3faa17f6-a6e0-4719-9992-9d67acef952b/80feb437-d24d-46b8-a858-4a2a28b9b970/PG09%28G%29-Sedation-2023.pdf
- ANZCA PG09 FAQs — competence, staffing, monitoring, office-based settings and deep sedation: https://www.anzca.edu.au/safety-and-advocacy/standards-of-practice/professional-documents/pg09-faqs

**Release caveat:** these are source-level rewrites. They still require review by the relevant specialty lead, local protocol mapping, and clinical governance approval. No new illustrations were generated; illustration work remains deferred until the text audit is complete.


## Recovered and rewritten source-mismatch records — 19 December 2026

Two previously blocked records have now been rewritten after recovering matching compendium source entries. Existing identifiers and slugs are preserved; both the hidden-sheet source and revision source are updated, and the index/catalogue summaries are synchronised. Both remain pending specialty review before clinical release.

- **FPM 020 — Perform a lumbar puncture in an adult:** recovered matching source leads from compendium entries 14 and 218 and reconciled them with the existing adult lumbar puncture study record (Procedure 012). Replaced the diabetic-foot examination contamination with an adult diagnostic LP framework covering indications, contraindications and escalation, anticoagulation/bleeding assessment, time-critical meningitis treatment, consent, asepsis, positioning, supervised technique, opening-pressure conditions, CSF specimens, aftercare and complications. Removed fixed coagulation thresholds and simplistic opening-pressure cut-offs. The original Family Practice Manual chapter body itself remains unverified; provenance is explicitly stated rather than falsely attributed.
- **Procedure 031 — Nasal trauma and septal haematoma:** recovered compendium-201 entry 208. Rewrote it as a nasal trauma assessment and urgent septal haematoma pathway. Added anterior rhinoscopy, associated facial/skull-base injury screen, CSF leak escalation, imaging principles, initial care, ENT drainage pathway, packing/antibiotic caveats and fracture follow-up. Removed the source draft's fixed incision size, routine bilateral packing and empiric antibiotic recipe; drainage remains an ENT/credentialled procedure, not routine GP work.

### Guidance checked
- Adult LP: Royal Cornwall Hospitals NHS Trust adult LP guideline; Merck Manual Professional adult LP guidance; WHO 2025 meningitis guideline.
- Nasal injury: WA Health nasal trauma ED and pre-referral guidance; Royal Children's Hospital Melbourne nasal fracture guideline; RACGP traumatic nasal injuries in general practice; ENT UK septal haematoma guidance; Defence Medical Command nasal injuries guideline (reviewed 2026).

**Status:** The seven earlier high-risk rewrites plus these two recovered records now have rewritten text. Specialist review is still required; no illustrations have been generated during this text-audit phase.

## Skin-procedure text audit batch — 19 December 2026

Three foundational skin-procedure sheets were rewritten and synchronised across the hidden-sheet review records, app index summaries and upstream source catalogue summaries. All three have empty illustration arrays; the image phase remains deferred.

### Sheet 006 — Shave, punch and incisional biopsies
- Replaced the unsafe absolute statement that all suspected melanoma lesions must never be sampled by punch or shave with a more precise diagnostic-intent framework: complete full-thickness narrow-margin excisional sampling is preferred when feasible; partial sampling is reserved for selected difficult/large lesions and experienced clinicians.
- Clarified that a full-thickness punch or deep saucerisation is only a possible complete diagnostic technique when the entire small lesion is removed appropriately; a partial punch or superficial shave is not an acceptable shortcut for suspected invasive melanoma.
- Added distinct sampling considerations for inflammatory dermatoses, blistering disease/direct immunofluorescence, infection/microbiology and panniculitis.
- Removed generic local-anaesthetic maximum-dose tables, fixed punch sizes and universal suture-removal timings.
- Added medication/bleeding/healing assessment, consent/time-out, laboratory-specific specimen media, complete-versus-partial intent, orientation, specimen tracking, clinicopathological reconciliation, tips, pitfalls and referral/scope criteria.
- References: RCPA melanoma clinical and structured-reporting guidance, RACGP skin-biopsy guidance, Cancer Council Australia melanoma guidance, and user-uploaded excision/suturing reference (used critically).

### Sheet 009 — Antibiotic prophylaxis in cutaneous surgery
- Removed the legacy fixed antibiotic regimens, automatic lower-limb/diabetes/flap/graft triggers and outdated prosthetic-joint timing rules.
- Reframed the sheet around antimicrobial stewardship: routine prophylaxis is not indicated for clean uncomplicated minor cutaneous surgery; distinguish prophylaxis from treatment of established infection.
- Clarified that infective-endocarditis prophylaxis applies only to selected high-risk cardiac patients and relevant procedures involving infected skin/skin structures or musculoskeletal tissue, according to current Australian guidance.
- Clarified that a prosthetic joint alone is not an automatic indication.
- Added risk assessment, local Therapeutic Guidelines/protocol verification, agent selection principles, shortest effective duration, avoidance of routine postoperative/topical antibiotics, infection prevention and postoperative infection/source-control pathway.
- References: Australian Prescriber surgical antimicrobial prophylaxis; ACSQHC Antimicrobial Stewardship Clinical Care Standard; SA Health adult prophylaxis guideline; Australian infection-prevention guidance.

### Sheet 010 — Wound healing, dressings and postoperative complications
- Removed the unsupported fixed “40% faster” healing claim, universal 7–10-day immobilisation instruction and automatic “re-suture within 48 hours” rule.
- Added individualised dressing selection, primary/secondary/delayed-intention distinctions, aseptic dressing changes, early cleansing/showering principles, and product-/procedure-specific instructions.
- Replaced automatic haematoma aspiration/drainage with severity-, expansion- and perfusion-based assessment and escalation.
- Added a structured complication pathway for bleeding/haematoma, seroma, infection, dehiscence, flap/graft compromise, contact dermatitis and abnormal scarring.
- Added patient aftercare, safety-netting, review/suture-removal planning, documentation and escalation criteria.
- References: Australian Guidelines for Prevention and Control of Infection in Healthcare; RACGP postoperative wound management; NICE NG125; WA Health plastic-surgery wound-care guidance.

### Batch verification and limitations
- Updated hidden sheets: Sheet 006 (13 sections, 10 checks), Sheet 009 (12 sections, 10 checks), Sheet 010 (12 sections, 10 checks).
- Updated the hidden-sheet index summaries and upstream source catalogue summaries/keywords; stale flashcards were removed from Sheet 010's source catalogue record.
- Existing IDs/slugs retained. No illustrations generated or retained in these rewritten records.
- These are educational rewrites pending specialist clinical review and local governance; they do not establish procedural credentialling or release approval.
- The wider 700-draft corpus, 369 main-atlas records, Aussie source chapters and earlier PR topics remain under audit. No claim is made that the full Part 4 text audit is complete.
## Skin-surgery fundamentals text audit batch — 19 December 2026

Three additional foundational sheets were rewritten and synchronised across hidden-sheet records, app index summaries and the upstream source catalogue. All rewritten records have no plates; illustrations remain deferred.

### Sheet 001 — Surgical instruments, theatre preparation and asepsis
- Replaced the oversimplified setup/cleaning advice with a complete workflow covering room readiness, instrument selection, skin antisepsis, alcohol fire risk, vulnerable sites, hand hygiene, sterile-field integrity, sharps safety and procedural close-out.
- Added validated reusable-device reprocessing principles aligned with AS 5369:2023, device manufacturer instructions, staff competency, dirty-to-clean workflow, traceability and the rule that instruments must not be reused when cleaning/reprocessing status is uncertain.
- Clarified that temporary containment of used instruments is not cleaning or sterilisation.
- References: ACSQHC reusable-device reprocessing advisory, RACGP reprocessing guidance, Australian College of Dermatologists infection-control guide (2024), Queensland Health skin-antisepsis guideline (2025).

### Sheet 002 — Relaxed skin tension lines and cosmetic units
- Distinguished cadaver-derived Langer lines from living-patient RSTLs, wrinkle lines and biodynamic excisional skin-tension lines.
- Replaced rigid face/back/breast/limb design rules with a patient-specific assessment: functional position, movement, dynamic creases, multidirectional pinch test, local laxity, free margins and cosmetic units.
- Added guidance not to force primary closure or sacrifice function simply to follow a presumed tension line; consider alternative closure or referral when tension is excessive.
- References: DermNet skin-tension-line review; 2025 dermatologic-surgery review; BSDS workshop manual.

### Sheet 004 — Suture materials, needles and closure choice
- Replaced fixed suture-size and removal-time tables with a tissue-, tension-, product- and patient-specific selection framework.
- Added material categories and trade-offs, needle selection, layered closure principles, avoiding strangulation/cheese-wiring, product-pack checks and documented removal/recall planning.
- Removed overgeneralised claims about one material being universally stronger and clarified that published removal ranges are guides rather than mandatory deadlines.
- References: DermNet suturing techniques; AAFP laceration repair guidance; uploaded GP Atlas excision/suturing reference reviewed critically.

### Batch verification and limitations
- Updated hidden sheets: Sheet 001 (13 sections, 10 checks), Sheet 002 (10 sections, 8 checks), Sheet 004 (11 sections, 10 checks).
- Updated index summaries and upstream catalogue summaries/keywords; stale flashcards removed from these source catalogue records.
- Original IDs and slugs preserved; no new illustrations generated.
- All six sheets in the two skin-procedure batches (Sheets 001, 002, 004, 006, 009 and 010) remain educational rewrites pending specialist review and local governance. The wider Part 4 audit remains incomplete.
## Closure and haemostasis text audit batch — 19 December 2026

Two further foundational sheets were rewritten and synchronised across hidden-sheet records, app index summaries and upstream source catalogue summaries. Illustrations remain deferred.

### Sheet 005 — Suturing techniques, knots and wound-edge eversion
- Replaced rigid 90-degree needle entry, fixed bite dimensions and simplistic claims about running closure strength with technique-specific principles based on wound geometry, tissue, tension and operator competence.
- Added interrupted, mattress, buried dermal, running and subcuticular technique selection; knot security and material dependence; avoiding strangulation, ischaemia and cheese-wiring; completion reassessment and scope limits.
- Added pre-closure assessment of contamination, tissue viability, neurovascular/tendon function and whether primary closure is appropriate.
- References: DermNet suturing techniques; AAFP practical wound-closure guidance; user-uploaded excision/suturing reference reviewed critically.

### Sheet 008 — Undermining, haemostasis and postoperative bleeding
- Removed fixed adrenaline wait, fixed mandatory pressure duration and automatic haematoma drainage instructions.
- Reframed undermining as anatomy-led, limited dissection in a site-appropriate plane with repeated perfusion checks; explicitly rejects blind sweeping/clamping/cautery.
- Added direct-vision haemostasis, electrosurgery device/fire precautions, patient-specific anticoagulant assessment, postoperative bleeding first aid, haematoma triage and escalation.
- References: Australian College of Dermatologists infection-control guide; Queensland Health skin-antisepsis guideline; RACGP postoperative wound-management guidance; uploaded excision/suturing guide reviewed critically.

### Batch verification and limitations
- Updated hidden sheets: Sheet 005 (13 sections, 10 checks), Sheet 008 (13 sections, 10 checks).
- Updated app index summaries and upstream source catalogue summaries/keywords; stale source-catalogue flashcards removed.
- Original IDs/slugs retained; plates remain empty. These chapters are educational rewrites pending specialist review and local governance, not procedural credentialling.

## Neonatal procedures text audit batch — 19 December 2026

Three neonatal procedure records were rewritten and synchronised across hidden sheets, app index and upstream source catalogue. No illustrations retained or generated.

### FPM 015 — Newborn resuscitation
- Replaced historical South African algorithm and unsafe legacy instructions with an ANZCOR-aligned ventilation-first framework.
- Removed Apgar-triggered resuscitation, routine meconium suction/intubation, universal 100% oxygen, fixed tidal-volume/rate recipes, routine naloxone, historical drug-dose instructions and outdated stopping rules.
- Added preparation/team roles, initial assessment, effective ventilation, preductal saturation-guided oxygen, criteria for compressions after effective ventilation, advanced escalation and post-resuscitation care.
- Sources: ANZCOR Guidelines 13.3, 13.4 and 13.6; current local neonatal algorithm required.

### FPM 016 — Umbilical venous catheter insertion
- Removed fixed insertion-depth recipes, improvised feeding-tube substitution and unconfirmed central-line use.
- Distinguished temporary emergency low UVC access from a central UVC for ongoing therapy; added neonatal-specific equipment, gestational-age-appropriate antisepsis, closed air-free system, stop rules, imaging/ultrasound tip confirmation, line-care bundle and complications.
- Explicitly states blood return is not proof of safe central tip location; routine central infusions require documented acceptable tip position.
- Sources: Safer Care Victoria neonatal UVC guidance; WA CAHS Neonatology UVC guideline; East of England Neonatal ODN UVC guideline (2025).

### Procedure 011 — Neonatal phototherapy
- Removed generic threshold assumptions, fixed device distance, automatic fluid increases and non-individualised feeding interruptions.
- Added serum bilirubin threshold selection by postnatal age in hours, gestation and risk; early jaundice and cholestasis red flags; device-specific irradiance/distance; thermal/feeding/hydration monitoring; repeat bilirubin; risk-based stopping and rebound testing.
- Removed existing unverified illustration/poster plates pending the later illustration phase.
- Source: Royal Children's Hospital Melbourne neonatal phototherapy guideline and Safer Care Victoria neonatal jaundice guidance.

### Batch verification and limitations
- Updated FPM 015 (13 sections, 10 checks), FPM 016 (13 sections, 10 checks) and Procedure 011 (12 sections, 10 checks).
- Updated hidden-sheet index and upstream source catalogue summaries/keywords; stale catalogue cards cleared for these records.
- Existing IDs/slugs preserved. All three records have empty plates arrays.
- Educational rewrites pending neonatal specialist review and local governance; not permission for GP office performance or independent neonatal procedural practice.


## FPM 018 phototherapy care-management rewrite — 19 December 2026

**FPM 018 — Manage phototherapy** has been rewritten and retained under its original code and slug. The extracted source contained a mixture of historical South African neonatal jaundice recommendations and unrelated adult neurological examination text. The unrelated contamination and unsafe historical operational instructions have been removed.

- Preserved FPM 018 as a distinct companion chapter rather than deleting it or duplicating Procedure 011. Procedure 011 remains the device/procedure chapter; FPM 018 now covers clinical plan coordination, bedside monitoring, feeding/hydration, response review, handover, stopping/rebound follow-up and escalation.
- Removed historical 2006 thresholds, fixed lamp distances, routine fixed turning intervals, automatic fluid increases, universal feeding interruptions and visual-only bilirubin assessment.
- Added use of current gestation-/age-/risk-specific local treatment graphs, serum bilirubin trend review, risk assessment, cause investigation, device-specific care, parent communication, individualized fluid/feeding support, urgent bilirubin encephalopathy recognition and neonatal escalation.
- Cross-linked the chapter conceptually to Procedure 011; preserved identifiers. Checklist expanded to 12 items; illustration plates remain empty.
- Guidance checked: NSW Health GL2026_002 (January 2026), Queensland Health neonatal jaundice/phototherapy flowchart (2025), RCH Melbourne phototherapy and early-infancy jaundice guidance, and Safer Care Victoria neonatal jaundice guidance.

**Status:** rewritten educational content pending neonatal specialist review and local governance. This does not authorize independent GP or home phototherapy outside a formal neonatal-led program. The wider 700+ recovered-draft text audit remains incomplete; illustration work remains deferred until the text audit is complete.


## FPM 019 neurological examination text rewrite — 19 December 2026

**FPM 019 — Perform a brief, appropriate neurological examination** has been rewritten under its original code and slug. The OCR-extracted body was contaminated by adult lumbar-puncture instructions and diabetic-foot examination content from adjacent chapters. Those unrelated sections were removed and the record rebuilt as a focused adult neurological examination framework.

- Added history-led examination selection, preparation/general assessment, cranial nerves, motor system, reflexes, sensory mapping, coordination/gait, targeted meningeal/spinal examination, clinical localisation, documentation and scope.
- Corrected unsafe or oversimplified examination conventions: MRC power documented by muscle group; root/reflex associations presented as approximate; gag testing not recommended as a routine swallowing screen; forehead sparing not treated as an infallible facial-palsy discriminator; Romberg test interpreted as a sensory/postural test rather than a stand-alone cerebellar test.
- Added emergency red flags for acute focal deficit/stroke, thunderclap headache, reduced consciousness, seizure, meningitis, acute visual loss, rapidly progressive/bulbar/respiratory weakness and cord/cauda equina compression.
- Original source provenance remains subject to re-extraction from the source PDF; this is a reconstructed educational framework, not a claim that the contaminated extraction was faithfully recovered. Checklist: 10 items; plates empty.
- Guidance checked: NICE NG128 and NG127, RACGP clinical resources and Merck Manual Professional neurological examination.

**Status:** educational rewrite pending clinician review. The wider Part 4 audit remains incomplete; images remain deferred.


## Procedure 019 nebulisation text rewrite — 19 December 2026

**Procedure 019 — Nebulisation** has been rewritten and synchronised under its original code and slug.

- Reframed nebulisation as a medicine-delivery method, not the default for wheeze or breathlessness; pMDI plus spacer is preferred/equally effective for many acute asthma presentations.
- Added pre-treatment severity assessment, indication/device selection, medicine and formulation checks, device-specific assembly, patient positioning, observation and response review.
- Clarified the critical distinction between the gas driving the nebuliser and supplemental oxygen prescribed to the patient. Added controlled oxygen principles for patients at risk of hypercapnic respiratory failure and the adult Australian Asthma Handbook target ranges.
- Added infection prevention/PPE considerations, compatibility checks before mixing medicines, adverse effects, documentation, cleaning, patient education and emergency escalation.
- Removed the implication that nebulisation is routinely indicated and the unqualified instruction to choose oxygen as the driving gas. No universal flow, dilution or duration recipe is supplied; use device/product instructions and local protocol.
- Checklist: 12 items; plates empty. Guidance checked against National Asthma Council Australia's Australian Asthma Handbook and TSANZ acute oxygen guidance.

**Status:** educational rewrite pending clinician review and local governance. Paediatric dosing is intentionally not included in this adult-oriented chapter. Illustration work remains deferred pending completion of the full text audit.


## Procedure 020 venepuncture rewrite — 19 December 2026

**Procedure 020 — Venepuncture** has been expanded from a short draft into a 14-section adult peripheral venous collection chapter with a 15-item checklist. Original slug and code retained; existing schematic removed from the active plates pending the later illustration phase because it was explicitly unverified and not a substitute for reviewed procedural illustrations.

- Added patient identification and consent, test-specific preparation, site selection/anatomy, equipment, antisepsis, stepwise collection, order of draw/tube fill/mixing, bedside labelling, transport, aftercare, complications, quality safeguards and governance.
- Corrected overly generic advice about limb restrictions: functioning fistula/graft, active IV infusion/transfusion, recent access and unsuitable local tissue are avoided; previous mastectomy/lymphoedema risk is referred to local policy and individual assessment rather than an unqualified universal rule.
- No universal tube-colour order is hard-coded. The receiving laboratory's current order-of-draw and tube guide governs because additives/colours and special handling vary. Added citrate fill-volume caution, winged-set dead-space note, bedside labelling and strict transfusion-sample identification.
- Added safety device activation, immediate sharps disposal without recapping, minimising tourniquet stasis, avoiding vigorous fist pumping, patient positioning for syncope risk, prolonged pressure where bleeding risk exists, and stop/escalation for nerve pain, arterial puncture or neurovascular compromise.
- Sources: RCPA point-of-collection labelling guideline (latest approval December 2023), RCPA blood collection guidance, RCPA consent guidance updated April 2026, Australian HLTPAT002 competency standard, ACSQHC PoCT collection/traceability requirements and WHO phlebotomy guidance.

**Status:** educational rewrite pending clinical review and local laboratory validation. Adult routine peripheral collection only; paediatric/neonatal, arterial, central-line and specialist collections excluded. Plates remain empty until the text audit is complete.


## Procedure 021 injection techniques rewrite — 19 December 2026

**Procedure 021 — Injection techniques** has been rewritten as a 15-section adult IM/SC/ID injection chapter with a 14-item checklist. Original identifier and slug retained. Both legacy unverified image plates were removed from the active record pending the later illustration phase.

- Added medication rights, explicit route confirmation, consent, contraindication/allergy/bleeding risk checks, product preparation, aseptic technique, sharps safety, site anatomy, route-specific technique, aftercare, documentation, complications and scope.
- Separated vaccine administration from non-vaccine injections. The Australian Immunisation Handbook (page updated 22 June 2026) governs vaccine site, needle, angle, preparation, aspiration and observation. Vaccine recommendations are not presented as universal rules for all medicines.
- Corrected the oversimplified approach that IM/SC/ID can be selected from generic needle-angle rules. Needle length, gauge, site, volume, tissue depth, rate, aspiration, skin pinch, massage and Z-track are product-/patient-/route-specific.
- Added intradermal administration as a specifically trained technique; wrong route/dose/product response; anaphylaxis and vasovagal management; repeated SC site rotation and lipohypertrophy precautions; no unqualified dorsogluteal recommendation.
- Sources: Australian Immunisation Handbook administration guidance (updated 22 June 2026), vaccine needle-size/length/angle table, ACSQHC medication-safety resources and TGA product information.

**Status:** educational rewrite pending clinical review and local governance. Adult IM/SC/ID scope only; paediatric/neonatal and specialist routes excluded. Plates remain empty until the full text audit is complete.


## Procedure 022 eye examination rewrite — 19 December 2026

**Procedure 022 — Eye examination** has been expanded into a 16-section primary-care examination framework with a 12-item checklist. Original slug/code retained; the legacy unverified anatomy plate was removed from the active record pending the illustration phase.

- Added focused history, equipment, early monocular visual acuity with correction/pinhole, external/anterior segment, pupils/RAPD, ocular alignment/motility, fields/colour vision, fluorescein/corneal assessment, red reflex/fundus, appropriate limits on tonometry/dilation, documentation and handover.
- Strengthened immediate exceptions: chemical injury requires irrigation before routine examination; suspected open globe requires no pressure, tonometry, drops or manipulation and a rigid shield/urgent transfer.
- Added urgent red flags for acute angle closure, endophthalmitis, microbial keratitis/contact-lens red eye, retinal detachment, orbital disease, acute visual loss, RAPD/anisocoria and neurological ocular signs.
- Corrected the implication that a normal direct ophthalmoscopy excludes retinal detachment and clarified that a limited examination cannot exclude all sight-threatening disease. Steroid eye drops are not for undiagnosed red eye without ophthalmology direction.
- Sources: RACGP eye-presentation curriculum and 2026 glaucoma framework, NSW Health ECAT adult ocular assessment, and RCH Melbourne eye examination/acute eye injury guidance.

**Status:** educational rewrite pending clinical review and local governance. Plates remain empty pending completion of the full text audit.


### Procedure 023 — Ophthalmological treatments (19 December 2026)
- Replaced the brief AI-drafted six-section outline with a 15-section clinically structured chapter and 10-point checklist.
- Added immediate chemical irrigation without delay, pH-guided reassessment, open-globe precautions, urgent red flags, limits on corneal foreign-body removal, safe topical drop/ointment technique, storage/expiry and patient teach-back.
- Removed the unverified generic eye-drop schematic; image phase remains deferred.
- Checked against RCH Melbourne acute eye injury guidance, NHS eye injury/red-eye guidance, AAO EyeWiki and College of Optometrists chemical trauma guidance. Requires local ophthalmology review before release.


### Procedure 024 — Nasal foreign body removal (19 December 2026)
- Rebuilt the short AI outline into a 16-section chapter with a 10-point checklist.
- Added the Queensland 2025 emergency pathway: battery/magnet urgency, first-attempt success principle, single-attempt limit, method selection by object type, direct-vision requirements, cooperation/positioning, stopping rules, post-removal inspection and caregiver safety-netting.
- Removed the unverified generic illustration. Images remain deferred until text audit is complete.
- Checked against Children's Health Queensland QPEC 2025, Queensland Primary Clinical Care Manual 12th ed (2025), RACGP AJGP 2024 and Perth Children's Hospital guidance.


### Procedure 003 — Suprapubic bladder aspiration in infants (19 December 2026)
- Replaced a single malformed section and mismatched image with a 15-section chapter and 10-point checklist.
- Added current RCH guidance on indication/alternatives, contraindications, real-time ultrasound bladder assessment, analgesia, asepsis, limited attempts, specimen labelling and no-delay sepsis treatment.
- Removed the unvalidated schematic plate. Image phase remains deferred.
- Source: RCH Melbourne Suprapubic aspirate guideline, NICE NG224 and Safer Care Victoria neonatal urine sampling guidance.


### Additional rebuilt procedure chapters (19 December 2026)
- **Procedure 009 — Umbilical venous catheterisation:** replaced a one-section source note with a 15-section neonatal specialist framework; separated temporary low emergency access from confirmed central UVC; prohibited fixed-depth assumptions, improvised feeding tubes and unconfirmed central infusions.
- **Procedure 012 — Adult lumbar puncture:** replaced a one-section note with a 15-section safety framework; added meningitis treatment priority, contraindication assessment, anticoagulant review against local policy, imaging limitations, specimen handling and aftercare.
- **Procedure 013 — Diabetic foot examination:** replaced a one-section note with a 14-section GP examination; added validated monofilament method, vascular limitations, risk classification, acute Charcot/infection/ischaemia escalation and prevention.
- Removed unverified plates from these three records pending the separate illustration phase. All three require local specialist review before clinical release.


### ENT procedure safety rewrite batch (19 December 2026)
- **Procedure 028 — Tonsillectomy and adenoidectomy:** rebuilt as a specialist operation/referral chapter, clarified episode thresholds as decision aids rather than automatic indications, added OSA assessment and urgent post-tonsillectomy haemorrhage response.
- **Procedure 029 — Drainage of peritonsillar abscess:** rebuilt around airway-first triage and hospital/ENT procedural scope; removed any implication of routine GP drainage and added deep-neck infection/vascular injury safeguards.
- **Procedure 030 — Management of epistaxis:** rebuilt first-aid and escalation pathway; added timed compression, posterior bleed red flags, selective cautery, bilateral septal cautery avoidance, packing governance and antithrombotic review.
- Removed existing unverified plates pending the separate two-image phase. Sources checked include ASOHNS 2024 tonsillectomy guidance, Victorian Eye and Ear quinsy guideline, Queensland ENT prioritisation and Australian epistaxis guidance.


### Paediatric and neonatal procedure repair batch (19 December 2026)
- **Procedure 001 — Childhood immunisation:** rebuilt 12 sections; current AIR/schedule, cold chain, vaccine-specific contraindications/routes, anaphylaxis readiness and documentation.
- **Procedure 002 — Paediatric IM injection:** rebuilt 12 sections; separated vaccine and non-vaccine rules, weight-based dose checks, anatomy/site/needle selection, comfort and complications.
- **Procedure 004 — Peripheral IV cannulation:** rebuilt 12 sections against RCH November 2025 guidance; added difficult-access assessment, two-attempt escalation, asepsis, extravasation monitoring and removal.
- **Procedure 005 — Intraosseous access:** rebuilt 12 sections against RCH guidance; added device-specific site selection, contraindications, confirmation, analgesia, compartment-syndrome monitoring and conversion.
- **Procedure 006 — Paediatric lumbar puncture:** rebuilt 13 sections against RCH guidance; added senior review, raised-ICP/instability safeguards, antibiotic priority, imaging limitations, analgesia and attempt limits.
- **Procedure 007 — Mantoux test:** rebuilt 12 sections; clarified product-specific intradermal administration, 48–72-hour trained reading, induration measurement and risk-based TB service interpretation.
- **Procedure 008 — Neonatal resuscitation:** rebuilt 11 sections against ANZCOR 13.3/13.4; emphasised ventilation effectiveness, heart-rate response, titrated oxygen, preterm differences and post-resuscitation care.
- **Procedure 010 — Kangaroo mother care:** rebuilt 12 sections against WHO 2025; added immediate/prolonged KMC criteria, caregiver assessment, airway-safe positioning, monitoring, lines/support and safe-sleep distinction.
- Removed legacy unverified plates from the eight records pending the separate illustration phase. Specialist review remains required before clinical release.


### Procedure 032 — Drainage of peritonsillar abscess (19 December 2026)
- Rebuilt the AI-drafted 11-section outline into a 14-section hospital/ENT pathway with 10-point checklist.
- Reconciled overlap with Procedure 029 without deleting either record: Procedure 029 covers recognition/triage/scope; Procedure 032 now focuses on specialist drainage safety, specimen/antimicrobial management and post-procedure care.
- Removed fixed depth/coordinate procedural recipes and strengthened airway, carotid injury, deep-neck infection and discharge safeguards.
- Removed unverified plates pending the image phase. Checked against the Victorian Eye and Ear quinsy guideline and Queensland ENT prioritisation.


### Dermatology and ENT procedure repair batch (19 December 2026)
- **Procedure 033 — Tonsillectomy and post-tonsillectomy haemorrhage:** rebuilt as an emergency recognition/transfer chapter; any fresh bleeding or blood-stained saliva triggers ED transfer, nil by mouth and urgent ENT/anaesthesia assessment.
- **Procedure 034 — Skin prick allergy testing:** rebuilt against ASCIA 2025 standards and December 2026 update; added medical practitioner presence, controls, 2 cm spacing, antihistamine/medication screening, wheal measurement, risk-based observation and anaphylaxis readiness.
- **Procedure 035 — Skin biopsy:** rebuilt with melanoma-safe sampling, technique selection, specimen media/orientation, pathology request and closed-loop results tracking.
- **Procedure 036 — Cryotherapy:** removed unrelated total-body skin examination text from active cryotherapy instructions; preserved the recovered text in an archival field for separate catalogue recovery. Rebuilt cryotherapy indications, contraindications, individualised freeze parameters, aftercare and follow-up.
- Removed unverified plates pending the separate two-image phase. Sources checked include PCH/QAS post-tonsillectomy bleeding, ASCIA, RACGP AJGP, RCPA, and DermNet.


### Skin surgery and wound-care procedure repair batch (19 December 2026)
- **Procedure 037 — Curettage/electrosurgery/RF:** rebuilt selection and safety controls; added high-risk lesion exclusions, implanted-device precautions, smoke evacuation, energy/device-specific use and follow-up.
- **Procedure 038 — Epidermoid/pilar cyst excision:** rebuilt clinical selection, differential diagnosis, inflamed versus infected distinction, delayed definitive excision, complete capsule principles and antibiotic stewardship.
- **Procedure 039 — Compression bandaging for venous ulcers:** rebuilt arterial assessment and compression safety, including ABI limitations in diabetes/CKD, mixed disease referral, trained application, immediate neurovascular checks and stop criteria.
- **Procedure 040 — Wound debridement:** rebuilt tissue identification, perfusion/infection assessment, stable heel eschar and pyoderma gangrenosum precautions, conservative versus surgical scope and urgent infection escalation.
- Removed unverified plates pending the image phase. Sources checked include RACGP, PCDS, IDSA, Australian Prescriber, ANZSVS and Australian diabetic-foot wound guidance.


### Minor surgery and hand/wound procedure repair batch (19 December 2026)
- **Procedure 041 — Incision and drainage of cutaneous abscesses:** rebuilt superficial abscess pathway; separated site-specific conditions, sepsis/necrotising red flags, operator scope, culture/packing and antibiotic stewardship.
- **Procedure 042 — Excision of lipomas and benign lumps:** rebuilt sarcoma-safe assessment; explicit referral before biopsy/excision for deep, enlarging, ≥5 cm, recurrent or otherwise suspicious masses; no reliance on ultrasound alone.
- **Procedure 043 — Ingrown toenail surgery:** rebuilt selection, conservative options, diabetes/PAD/neuropathy precautions, partial avulsion and product-specific matrixectomy safeguards.
- **Procedure 044 — Nail and fingertip surgery:** rebuilt differential and procedural scope; added herpetic whitlow no-incision rule, felon distinction, Seymour fracture/hand surgery referral and germinal matrix protection.
- Removed unverified plates pending the illustration phase. Sources checked include IDSA, Cancer Australia/Peter Mac, AAFP, RCH and NSW Health ACI.


### ENT and colorectal procedure repair batch (19 December 2026)
- **Procedure 045 — Auricular/earlobe surgery:** rebuilt acute haematoma and cartilage injury guidance; corrected aspiration-alone recurrence risk, added compression/bolster follow-up and specialist reconstruction boundaries.
- **Procedure 046 — Haemorrhoid surgery:** rebuilt diagnostic and procedural selection; added rectal bleeding red flags, internal/external distinction, dentate-line safety, antithrombotic review and surgical indications.
- **Procedure 047 — Anal fissure, perianal abscess and fistula:** separated the three pathways; added prompt abscess drainage, sphincter-preserving fistula principles, fissure medical treatment and urgent sepsis referral.
- **Procedure 048 — Pilonidal disease:** rebuilt asymptomatic/acute/chronic pathways; added drainage for abscess, off-midline closure preference and specialist management of recurrent disease.
- Removed unverified plates pending image phase. Sources checked include MSD Manual, ASCRS 2022/2024, ESCP 2024 and Western Health colorectal referral guidance.


### Dermatology and obstetric procedure repair batch (19 December 2026)
- **Procedure 049 — Warts and molluscum:** rebuilt 13 sections; distinguished HPV warts from poxvirus molluscum, added observation, genital STI pathway, biopsy red flags and pregnancy/product safeguards.
- **Procedure 050 — Pregnancy ultrasound:** rebuilt 12 sections against Australian Commission 2026 guidance; corrected routine scan timing (7–11 weeks dating, 12–13+6 weeks early development, 18–22 weeks morphology) and result follow-up.
- **Procedure 051 — Normal vaginal delivery:** rebuilt 14 sections as a credentialled maternity framework; added maternal/fetal monitoring, neonatal transition, third-stage management, PPH and escalation.
- **Procedure 052 — Assisted vaginal delivery:** rebuilt 12 sections; added prerequisites, contraindications, specialist operator requirements, stop rules, failed-attempt plan and maternal/neonatal risk.
- **Procedure 049A — Deep tissue suturing and embedded foreign-body removal:** created a separate record from 18.6 kB of misfiled source text previously stored under Procedure 050. The original source text is retained in an archival field; Procedure 050 now contains the correct pregnancy ultrasound chapter.
- Added Procedure 025–052 and 049A to the base catalogue so the repaired chapters are discoverable; this is a catalogue integration, not a claim that the Lovable deployment is updated.
- Removed unverified plates pending the two-image phase. Sources checked include Australian Commission 2026, RANZCOG, Queensland Health, RCOG/FIGO, STI Guidelines Australia and Melbourne Sexual Health Centre.


### Obstetric surgery and perineal trauma repair batch (19 December 2026)
- **Procedure 053 — Caesarean section:** rebuilt 14 sections as a major obstetric operation framework; added urgency categories, consent, antibiotic prophylaxis before incision, placenta accreta risk, PPH and postoperative safety.
- **Procedure 054 — Episiotomy and first-/second-degree tears:** rebuilt 13 sections; removed unrelated facial danger-zone lecture material from active instructions and retained it in archival source text. Added selective episiotomy, mediolateral 60-degree principle, tear classification, rectal examination and repair scope.
- **Procedure 055 — Third-/fourth-degree perineal tears:** rebuilt 14 sections against RCOG/RANZCOG and Australian Commission standards; added OASIS classification, trained theatre repair, sphincter-layer principles, rectal check, antibiotics, bowel care and follow-up.
- **Procedure 056 — Manual removal of placenta:** rebuilt 12 sections against NICE/RANZCOG guidance; clarified no manual removal without anaesthesia, retained placenta assessment, accreta-spectrum precautions and PPH escalation.
- Removed unverified plates pending image phase. All are specialist maternity procedures; chapter text is educational and requires local credentialling review.


### Women's health and reproductive procedure repair batch (19 December 2026)
- **Procedure 057 — Cervical cancer screening/sample collection:** rebuilt 14 sections against NCSP 2026; distinguished screening from diagnostic evaluation, expanded self-collection choice/eligibility and result follow-up, and added symptomatic co-test pathway.
- **Procedure 058 — IUD insertion/removal:** rebuilt 14 sections; removed brand-agnostic duration assumptions, added pregnancy/infection exclusion, informed choice, device-specific instructions, missing-string/perforation/ectopic pathways and forceful-removal stop rules.
- **Procedure 059 — Female sterilisation by mini-laparotomy:** rebuilt 12 sections; added voluntary consent, permanence, alternatives, failure/ectopic risk, surgical scope and complications.
- **Procedure 060 — Laparoscopic tubal sterilisation:** rebuilt 12 sections; added safe anatomy/access principles, occlusion versus salpingectomy, consent, device-specific approach and conversion-to-open capability.
- Removed unverified plates pending image phase. Sources checked include Australian NCSP 2026, RANZCOG, WHO family planning guidance and ACOG salpingectomy guidance.


### Medical termination and aesthetic medicine procedure repair batch (19 December 2026)
- **Procedure 061 — Medical termination of pregnancy:** rebuilt 14 sections and 10-point checklist against RANZCOG v1.4 (2026), Queensland PCCM and TGA's 21 October 2026 MS-2 Step indication update. Explicitly documented the discrepancy between the new TGA 70-day approval and the RANZCOG PDF's older 63-day note; directs prescribers to verify current product information and local implementation.
- **Procedure 141 — Etonogestrel implant insertion/removal:** rebuilt 13 sections; corrected old 3-year duration, strengthened product-specific insertion site, palpation confirmation, non-palpable/deep implant imaging/referral and drug interaction safeguards.
- **Procedure 142 — Upper-face botulinum toxin:** expanded to 11 sections/8 checks; clarified brand-specific non-interchangeable units, facial function assessment, contraindications and toxin-effect red flags.
- **Procedure 143 — Dermal fillers:** expanded to 12 sections/8 checks; strengthened product distinctions, vascular anatomy, consent, limitations of aspiration/cannula and emergency vision/neurology transfer.
- **Procedure 144 — Hyaluronidase for HA vascular occlusion:** rebuilt 13 sections/8 checks; removed unreviewed fixed aspirin/prednisolone and repeat-hourly recipe; added CMAC high-dose pulsed principles, perfusion reassessment, no routine nitroglycerin/steroids and immediate ED transfer for ocular/neurological signs.
- Removed unverified plates pending the separate image phase. All aesthetic injection procedures require independent clinical review, credentialling and emergency readiness before release.


### Aesthetic peel and biostimulator procedure repair batch (19 December 2026)
- **Procedure 145 — Glycolic acid 70% peel:** rebuilt 12 sections/8 checks; removed universal 2–3 minute rule, added product-specific timing/neutralisation, skin-barrier and phototype selection, overexposure response and complication care.
- **Procedure 146 — TCA 30–35% with Jessner:** rebuilt 12 sections/8 checks; clarified specialist-only medium-depth scope, TCA is not chemically neutralised, frosting is an imperfect depth marker and scarring/pigment risk requires conservative selection.
- **Procedure 147 — Calcium hydroxylapatite:** rebuilt 11 sections/8 checks; replaced universal dilution/needle/cannula/bolus recipes with product-specific IFU, excluded sites, off-label consent, vascular risk and irreversibility safeguards.
- **Procedure 148 — Poly-L-lactic acid:** rebuilt 12 sections/8 checks against Australian Sculptra IFU v4.6; corrected generic reconstitution/time assumptions, qualified 5-5-5 as product-specific and added nodule/vascular complication pathways.
- Removed unverified plates pending image phase. All medium-depth peels and injectable biostimulators require independent specialist review, product-specific training and emergency readiness.


### Aesthetic medicine and regulatory procedure repair batch (19 December 2026)
- **Procedure 149 — Polynucleotide injections:** rebuilt 12 sections/8 checks; distinguished PN/PDRN, added ARTG verification and lawful supply (some injectable salmon-DNA products are unapproved/unlawfully imported), removed unsupported generic mechanism claims and fixed injection maps.
- **Procedure 150 — Subcision:** rebuilt 12 sections/8 checks; removed fixed 18G/20G/entry-distance/depth/endpoint recipe, added scar selection, contraindications, facial nerve/vessel risk and complications.
- **Procedure 151 — TCA CROSS:** rebuilt 12 sections/8 checks; clarified focal specialist use, scar morphology, skin/retinoid risk, eye/mucosal protection, variable concentration and non-neutralisation of TCA.
- **Procedure 152 — Aesthetic practice essentials:** rebuilt 14 sections/10 checks against Medical Board/Ahpra requirements effective September 2025; added individual video/in-person prescribing consultation, no asynchronous/batch prescribing, under-18 rules, correct cooling-off distinctions, ARTG/lawful supply, consent, facility and emergency responsibilities.
- Removed unverified plates pending the separate illustration phase. All aesthetic procedures require independent clinical review and appropriate credentialling before clinical release.


### Thread, vascular and light-based cosmetic procedure repair batch (19 December 2026)
- **Procedure 153 — PDO monothread mesh:** rebuilt 12 sections/8 checks; removed universal 5–10 mm grid and 20–50 thread count; added product/ARTG verification, limited evidence and facial anatomy safeguards.
- **Procedure 154 — Barbed/cog thread suspension:** rebuilt 12 sections/8 checks; removed fixed entry points, vectors, volumes and rotation instructions; added device-specific IFU, facial nerve/vessel/parotid risk and complications.
- **Procedure 155 — Sclerotherapy:** rebuilt 13 sections/8 checks; added DVT/PFO risk, duplex assessment where indicated, product-specific sclerosant concentrations/foam preparation, no universal compression duration and stop rules for suspected arterial injection/extravasation.
- **Procedure 156 — Intense pulsed light:** rebuilt 12 sections/8 checks against ARPANSA; added phototype/tan/medicine assessment, test patch observation, device-specific parameters, eye protection and burn/ocular injury escalation.
- Removed unverified plates pending the illustration phase. These procedures are within the Australian non-surgical cosmetic regulatory framework where performed for cosmetic purposes.


### Respiratory and light-based procedure repair batch (19 December 2026)
- **Procedure 014 — Inhalers and spacers:** rebuilt 13 sections/8 checks against the Australian Asthma Handbook; separated pMDI, DPI, soft-mist and breath-actuated devices; corrected single-actuation spacer method, acute tidal breathing, spacer cleaning and ICS mouth care.
- **Procedure 016 — Peak expiratory flow:** rebuilt 11 sections/8 checks; clarified highest of three efforts, personal best, serial variability, diagnostic limitations and no-delay emergency assessment.
- **Procedure 018 — Pleural biopsy:** rebuilt 12 sections/8 checks against BTS 2023; prohibited blind biopsy, clarified image-guided vs thoracoscopic pathways, specimen allocation, anticoagulation review and post-procedure monitoring.
- **Procedure 157 — Pulsed-dye laser:** rebuilt 11 sections/8 checks; added vascular lesion diagnosis, skin phototype/tanning risk, device-specific parameters, wavelength-specific eye protection and burn/ocular escalation.
- Removed unverified plates pending illustration phase. Sources checked include Australian Asthma Handbook, BTS 2023 and ARPANSA.


### Laser and RF procedure repair batch (19 December 2026)
- **Procedure 158 — Long-pulsed Nd:YAG:** rebuilt 11 sections/8 checks; distinguished long-pulsed vascular/hair indications from Q-switched pigment mode, added skin phototype, test spot, device-specific settings and eye safety.
- **Procedure 159 — Q-switched/picosecond Nd:YAG:** rebuilt 12 sections/8 checks; corrected oversimplified pigment/wavelength and universal frosting claims, added cosmetic ink paradoxical darkening, melasma caution and no laser destruction of suspicious naevi.
- **Procedure 160 — Fractional non-ablative laser:** rebuilt 12 sections/8 checks; added scar morphology selection, active acne control, phototype/retinoid assessment, device-specific settings, staged treatment and complication monitoring.
- **Procedure 161 — RF shave excision:** rebuilt 12 sections/8 checks; removed universal grounding-pad assumptions, strengthened suspicious pigmented lesion exclusion, thermal artefact control and closed-loop histology tracking.
- Removed unverified plates pending image phase. Sources checked include ARPANSA, DermNet and RACGP.


### Dermatology prescribing and filler complication repair batch (19 December 2026)
- **Procedure 162 — Topical retinoid prescribing:** rebuilt 12 sections/8 checks; removed oversimplified potency hierarchy and fixed titration; corrected pregnancy/planning and breastfeeding nuance; added gradual initiation and irritation management.
- **Procedure 163 — Depigmenting agents:** rebuilt 11 sections/8 checks; corrected triple-combination formulation, removed unsupported dexamethasone substitution and mandatory hydroquinone holiday, and strengthened oral tranexamic acid off-label thrombosis screening.
- **Procedure 164 — Sunscreen selection:** rebuilt 11 sections/8 checks; corrected mineral/organic filter claims, added TGA/AS-NZS regulation, broad-spectrum/SPF50+, amount, timing, reapplication, storage and visible-light tinted protection.
- **Procedure 165 — Delayed-onset filler complications:** rebuilt 13 sections/8 checks; removed automatic ciprofloxacin/macrolide dual therapy and fixed 48–72-hour hyaluronidase/steroid recipes; added diagnostic differentiation, ultrasound/sampling when useful, product-specific treatment and specialist escalation.
- Removed unverified plates pending image phase. Sources checked include Australian Prescriber 2026, Victorian Health 2026, Cancer Council/TGA, PCDS, CARE consensus and ASDS.


### Hyperhidrosis, hair-loss and scalp micropigmentation repair batch (19 December 2026)
- **Procedure 166 — Axillary hyperhidrosis:** rebuilt 11 sections/8 checks; added secondary-cause assessment, topical aluminium chloride first-line, systemic anticholinergic heat risks, botulinum/device options and sympathectomy limitations.
- **Procedure 167 — Palmar/plantar hyperhidrosis:** rebuilt 11 sections/8 checks; added iontophoresis device-specific safety, botulinum pain/weakness, anticholinergic heat precautions and sympathectomy last-line.
- **Procedure 168 — Androgenetic alopecia:** rebuilt 12 sections/8 checks against Australian Prescriber 2025; added diagnosis/referral, topical/oral minoxidil risks, finasteride/dutasteride counselling, female antiandrogen contraception and monitoring.
- **Procedure 169 — Scalp micropigmentation:** rebuilt 12 sections/8 checks; clarified cosmetic tattoo rather than hair-growth treatment, scalp disease selection, pigment traceability, local skin-penetration rules, asepsis and long-term hairline planning.
- Removed unverified plates pending image phase. Sources checked include International Hyperhidrosis Society, Australian Prescriber, Monash Health and AHPRA.


### Nasal filler, tattoo laser and scar treatment repair batch (19 December 2026)
- **Procedure 170 — Aesthetic practice/nasal filler safety:** rebuilt 12 sections/8 checks; archived unrelated androgenetic alopecia material to preserve it, removed fixed nasal injection map/needle/bolus/aspiration recipe, added high-risk anatomy, Ahpra prescribing/consent and immediate vision-loss transfer.
- **Procedure 171 — Laser tattoo removal:** rebuilt 12 sections/8 checks; added wavelength/pigment distinctions, paradoxical darkening of cosmetic pigments, test spots, device-specific settings, no universal frosting endpoint and eye safety.
- **Procedure 172 — Intralesional triamcinolone:** rebuilt 12 sections/8 checks; clarified hypertrophic scar vs keloid, site-specific concentration, dermal plane, atrophy/pigment risk, reassessment and combination therapy.
- **Procedure 173 — Silicone sheets and pressure garments:** rebuilt 11 sections/8 checks; added Cochrane evidence limitations, healed-skin silicone use, custom garment fitting, no universal 23-hour/20–30 mmHg recipe and skin/perfusion monitoring.
- Removed unverified plates pending image phase. Sources checked include Ahpra/Medical Board, ARPANSA, DermNet, KECORT and Cochrane.


### Scar surgery, cosmetic governance and eyelid/earlobe repair batch (19 December 2026)
- **Procedure 174 — Surgical excision of scars:** rebuilt 12 sections/8 checks; added scar classification/maturity, functional contracture timing, keloid recurrence and planned adjuvant treatment, tension-reducing options, histology and long-term follow-up.
- **Procedure 175 — Aesthetic practice regulation/consent/treatment sequencing:** rebuilt 13 sections/8 checks; corrected universal cooling-off claim, separated Medical Board/Ahpra rules, added individual injectable consultation, under-18 restrictions, advertising/photography consent, lawful product supply and clinically driven sequencing.
- **Procedure 176 — Split earlobe repair:** rebuilt 12 sections/8 checks; added cleft classification, tissue/perfusion preservation, inferior margin alignment, aftercare, delayed re-piercing and referral boundaries.
- **Procedure 177 — Upper blepharoplasty:** rebuilt 12 sections/8 checks; removed fixed sex/ethnicity incision distances and pinch recipes; added ocular surface, brow/ptosis, Bell phenomenon, eyelid closure, conservative tissue preservation and orbital emergency recognition.
- Removed unverified plates pending image phase. Sources checked include S2k scar guideline, AAO, Ahpra/Medical Board and Cleveland Clinic.


### Orbital emergency, facial reconstruction and botulinum toxin repair batch (19 December 2026)
- **Procedure 178 — Retrobulbar haematoma/lateral canthotomy and cantholysis:** rebuilt 13 sections/8 checks; removed unsupported fixed 60–90 minute irreversibility claim and detailed unreviewed incision recipe; added clinical OCS recognition, no imaging delay, canthotomy plus cantholysis, open-globe caution and immediate reassessment.
- **Procedure 179 — Facial reconstruction principles:** rebuilt 12 sections/8 checks; corrected universal random-flap length:width ratios, added reconstructive ladder, aesthetic subunits, critical free-margin protection, vascular supply and flap monitoring.
- **Procedure 180 — Glabellar botulinum toxin:** rebuilt 11 sections/8 checks; removed cross-brand dose conversion and fixed injection map; added brand-specific PI, individualized muscle/brow assessment, ptosis precautions and corrected aftercare.
- **Procedure 181 — Frontalis botulinum toxin:** rebuilt 11 sections/8 checks; removed fixed dose/grid and Spock-brow correction recipe; added frontalis-as-brow-elevator assessment, product-specific dosing and ptosis/dry-eye safeguards.
- Removed unverified plates pending image phase. Sources checked include ACI Eye Emergency Manual, AAO/MSD Manual, AccessSurgery and product-specific botulinum toxin information.


### Periorbital botulinum, botulinum preparation, deoxycholic acid and facial danger-zone batch (19 December 2026)
- **Procedure 182 — Lateral canthal botulinum toxin:** rebuilt 11 sections/8 checks; removed fixed 3-point arc and cross-brand dose, added eyelid closure/dry-eye/lower-lid risk and corrected unsupported aftercare.
- **Procedure 183 — Botulinum toxin preparation/safety:** rebuilt 13 sections/8 checks; removed universal 2.5 mL reconstitution, 4U/0.1 mL conversion, preservative-saline assumption and cross-brand dose ratios; added exact PI verification and individual consultation.
- **Procedure 184 — Deoxycholic acid submental lipolysis:** rebuilt 12 sections/8 checks; critical correction: TGA lists BELKYRA AUST R 233201 as deleted from market on 31 December 2025 with supply reduction until exhausted. Historical PI dosing is explicitly not transferable to other products; verify lawful current supply and product-specific PI before any treatment.
- **Procedure 185 — Facial/submental danger zones:** rebuilt 12 sections/8 checks; removed fixed landmark distances and generic safe planes, added variable anatomy, prior-procedure modifiers, product-specific boundaries and immediate visual/neurological emergency transfer.
- Removed unverified plates pending image phase. Sources checked include TGA, AHPRA, CMAC and current product information.


### Aesthetic psychological screening and chemical peel repair batch (19 December 2026)
- **Procedure 186 — Australian regulation and psychological screening:** rebuilt 13 sections/8 checks; removed rigid BDD-YBOCS/BDDQ score cut-offs as automatic exclusion, added screening-not-diagnosis, defer/referral, suicidality, correct cooling-off distinction and individual injectable consultation.
- **Procedure 187 — Salicylic acid peel:** rebuilt 12 sections/8 checks; added salicylate allergy/aspirin-sensitive asthma, systemic absorption risk, pseudofrost distinction, formulation-specific removal and salicylism warning signs.
- **Procedure 188 — Mandelic acid peel:** rebuilt 13 sections/8 checks; added evidence limitations, product-specific pH/concentration/contact time, phototype/barrier risk, no generic neutralisation/layering recipe and aftercare.
- **Procedure 189 — Resorcinol/salicylic/lactic (Jessner-type) peel:** rebuilt 13 sections/8 checks; clarified formulation variability, resorcinol/salicylate systemic exposure, increased depth with TCA layering, non-universal frosting and removal/neutralisation.
- Removed unverified plates pending the separate image phase. Sources checked include Ahpra/Medical Board, DermNet, AAD and product-specific peel instructions.


### Chemical peel and laser repair batch (19 December 2026)
- **Procedure 190 — TCA peel:** rebuilt 12 sections/8 checks; separated broad-area TCA peel from TCA CROSS, removed universal coat count, clarified frosting as imperfect depth marker and TCA non-neutralisation.
- **Procedure 191 — Phenol-croton oil peel:** rebuilt 12 sections/8 checks; specialist-only, highlighted phenol systemic absorption/cardiotoxicity and requirement for monitored facility/anaesthesia support; removed generic formula and fixed coat recipe.
- **Procedure 192 — KTP 532 nm laser:** rebuilt 12 sections/8 checks; added wavelength distinction, epidermal melanin absorption and darker phototype risk, test spot, device-specific settings and eye safety.
- **Procedure 193 — Alexandrite 755 nm laser:** rebuilt 12 sections/8 checks; separated long-pulsed hair removal from Q-switched/picosecond pigment mode; added phototype, hair/ink response, paradoxical cosmetic pigment darkening and device-specific safety.
- Removed unverified plates pending image phase. Sources checked include DermNet, ARPANSA, AAD and specialist chemical peel/laser guidance.


### Energy devices, autologous blood products and HA skin boosters repair batch (19 December 2026)
- **Procedure 194 — Microfocused ultrasound:** rebuilt 12 sections/8 checks; removed generic transducer-depth/line recipes, added device-specific IFU/ARTG, fat-compartment and nerve-risk assessment, and realistic outcome counselling.
- **Procedure 195 — Autologous PRP:** rebuilt 13 sections/8 checks; added conditional TGA exemption criteria, registered medical practitioner supervision, cosmetic-claim regulatory caveats, kit regulation, RCF/rotor/tube documentation and removed generic 3–7× platelet concentration and injection maps.
- **Procedure 196 — PRF/i-PRF:** rebuilt 13 sections/8 checks; added TGA regulation and protocol heterogeneity, removed universal RPM/time recipes, clarified tube/RCF/time-to-spin documentation and evidence limitations.
- **Procedure 197 — PN/PDRN:** rebuilt 13 sections/8 checks; distinguished PN from PDRN, added product-specific ARTG/lawful supply and evidence limits, removed generic papule map/session schedule; cross-linked Procedure 149.
- **Procedure 198 — HA bioremodelling:** rebuilt 13 sections/8 checks; removed universal 5-point BAP map/0.2 mL and fixed course, added exact brand/ARTG/IFU verification and vascular emergency response.
- **Procedure 199 — Non-crosslinked HA with amino acids:** rebuilt 13 sections/8 checks; removed fixed needle/bleb/cannula maps and session schedule, added product-specific evidence/regulatory verification and vascular safety.
- **Procedure 200 — Acne scar assessment/treatment sequencing:** rebuilt 12 sections/8 checks; added active acne control, scar morphology, psychological suitability, phototype and evidence-based sequencing; removed rigid size cut-offs and incomplete sections.
- **Procedure 201 — Fractional ablative laser:** rebuilt 13 sections/8 checks; added scar morphology, active acne/herpes preparation, phototype/PIH risk, device-specific settings, plume/eye protection and structured wound care.
- Removed unverified plates pending image phase. TGA sources checked include PRP/PRF regulation guidance (updated 30 September 2024), autologous HCT exemptions and medical device rules.


### Recovered compendium crosswalk and finger/toe dislocation repair (19 December 2026)
- **Procedure 304 — PIP/DIP dislocation and buddy taping:** audited against the recovered historical draft and existing DET 009 chapter. Rewrote DET 009 to distinguish joint-specific injury patterns, require pre/post neurovascular and tendon assessment, avoid a universal reduction manoeuvre, define stop/referral criteria, and separate Common pitfalls from Practical tips. Post-reduction imaging, injury-specific splinting and follow-up are explicit. Clinical review by hand/orthopaedics remains required.
- Corrected the procedure 304 crosswalk from the misleading hip-dislocation candidate to `det-009-finger-toe-dislocations` (manual review retained).
- Historical compendium content remains unverified; no fixed reduction or injection parameters were accepted solely because they appeared in the recovered draft. Illustrations remain deferred until the text audit is complete.


### Procedures 305–314 — obstetric, emergency, vascular, neuraxial and ophthalmic review (19 December 2026)
- Recovered and audited the original drafts for procedures 305–314. All ten contained specialist-level emergency or invasive interventions; several included rigid medication doses, device volumes, numeric thresholds or operative sequences that were not safe to carry forward as universal instructions.
- Created ten separate hidden review chapters: shoulder dystocia; PPH balloon tamponade; umbilical cord prolapse; eclampsia/magnesium safety; radial ABG sampling; central venous catheter removal/air embolism; epidural blood patch; preseptal/orbital cellulitis; anterior chamber paracentesis; acute epiglottitis.
- Each chapter is explicitly quarantined, omits unverified procedural recipes and includes scope, recognition, escalation, common pitfalls, practical tips and specialist release requirements. The chapters are not clinically approved for point-of-care use.
- Updated the 305–314 crosswalk to the new review chapters with status `manual-review-quarantined`. Public Part 4 access remains unchanged; no illustrations added before text review.


## Procedure text-audit batch 315–324 — 19 December 2026

Ten recovered compendium entries were reconciled with existing chapters or rewritten into hidden review sheets. The original unsafe procedural recipes were not carried forward as approved instructions. All new/updated sheets have empty illustration arrays; illustrations remain deferred until text review and clinical approval.

- **315 — Emergency tracheostomy tube displacement:** created a hidden emergency response framework. Removed blind stoma reinsertion, fixed stoma-maturity cut-offs and device-specific insertion sequence. Emphasises airway anatomy (including laryngectomy), immediate expert response, oxygenation and objective ventilation confirmation. **Clinical release blocked pending specialist airway review.**
- **316 — Paraphimosis:** rewrote existing FPM 124 rather than creating a duplicate. Added urgent perfusion assessment, prompt reduction/escalation, competency boundaries for dorsal slit and recurrence prevention. Removed the old automatic circumcision advice and unverified surgical steps. Pending urology review.
- **317 — Ischaemic priapism:** created a hidden specialist framework. Removed the recovered phenylephrine concentration, dilution, dose and repeat schedule; emphasises time-critical urology management and monitored, protocol-checked treatment. **Clinical release blocked pending urology review.**
- **318 — Plastibell circumcision:** created a paediatric selection/safety framework. Removed fixed ring-sizing, ligature force and incision instructions; added anomaly screening, analgesia, device-specific training and caregiver safety-netting. **Clinical release blocked pending paediatric surgical review.**
- **319 — Gomco/Mogen circumcision:** created a separate paediatric clamp framework. Removed the fixed crush-time/force claim and operative sequence; added device-specific training, anatomy screening, analgesia and complication recognition. **Clinical release blocked pending paediatric surgical review.**
- **320 — Neonatal heel-prick and capillary blood gas:** created a draft differentiating newborn bloodspot screening from capillary gas sampling, with safe-site, sample-quality, laboratory handling and result-tracking principles. State/territory screening instructions and neonatal/laboratory review are still required before release.
- **321 — Knee arthrocentesis, medial retropatellar approach:** reconciled with existing DET 036; no duplicate created. Added explicit caution against treating the recovered fixed offsets/angles as universal and reinforced ultrasound/approach selection, septic arthritis exclusion and no repeated blind passes. Pending musculoskeletal review.
- **322 — Posterior subacromial injection:** reconciled with existing FPM 101; no duplicate created. Replaced legacy shoulder injection recipes/landmarks with distinct target selection (subacromial, glenohumeral, AC), diagnosis, contraindications, asepsis, guidance and follow-up. Pending musculoskeletal review.
- **323 — Long-head biceps tendon sheath injection:** created a separate hidden framework because the target is distinct from general shoulder injection. Emphasises ultrasound guidance, avoidance of intratendinous steroid, tendon integrity and cumulative exposure. Pending review.
- **324 — Olecranon bursa aspiration:** created a hidden diagnostic decision/safety framework. Removed the fixed entry route, automatic steroid injection and fixed compression schedule; added septic bursitis assessment, selective aspiration, specimen follow-up and avoidance of routine aspiration of uncomplicated aseptic bursitis. Pending review.

### Release and image status
New emergency/paediatric chapters 315, 317, 318 and 319 are explicitly quarantined from clinical release. All ten topics remain pending relevant clinical review; this work is a source-level rewrite, not credentialling or clinical approval. No illustrations were added.

## Procedure text-audit batch 325–334 — 19 December 2026

Ten musculoskeletal injection/aspiration topics were audited and added as separate hidden review chapters. Existing generic injection and knee/shoulder chapters were not treated as interchangeable with these distinct anatomical targets. The historical compendium's fixed doses, drug mixtures, needle paths, angles, depths, volumes and "zero resistance" rules were not promoted as universal technique. All ten chapters have distinct **Common pitfalls** and **Practical tips**, checklists and empty illustration arrays; pictures remain deferred until the text audit phase is complete.

- **325 — Retrocalcaneal bursa injection:** new chapter differentiates retrocalcaneal and superficial retro-Achilles bursae from insertional Achilles disease; highlights tendon integrity and steroid-associated rupture risk. Blind approach quarantined pending specialist foot/ankle review.
- **326 — Plantar fascia injection:** new chapter prioritises conservative treatment and explains short-term/variable benefit alongside plantar fascia rupture and heel fat-pad atrophy risks. No fixed medial trajectory or dose retained.
- **327 — Morton's neuroma injection:** new chapter adds diagnostic differential (including intermetatarsal bursitis and plantar-plate injury), footwear/offloading first-line care, variable benefit and repeated-injection tissue risks.
- **328 — First MTP aspiration/injection:** new chapter makes septic arthritis exclusion central; covers synovial fluid testing and explicitly states crystals or a small/clear aspirate do not exclude concurrent infection.
- **329 — Trigger thumb injection:** new chapter covers diagnosis/severity, fixed contracture referral, A1 pulley/FPL and digital neurovascular anatomy. Removed the historical needle-hub movement test as an unreliable position check.
- **330 — FCR tenosynovitis injection:** new chapter emphasises radial artery pseudoaneurysm differential, vessel mapping and ultrasound guidance. Blind trajectory quarantined pending specialist hand/wrist review.
- **331 — STT joint injection:** new chapter differentiates STT from thumb CMC/scaphoid pain and highlights the small joint, radial artery and FCR tendon. Image-guided specialist review required; quarantined.
- **332 — Thumb CMC injection:** new chapter covers symptomatic diagnosis, STT differential, splinting/hand therapy, small-joint capacity and adjacent neurovascular structures.
- **333 — Radiocarpal aspiration/injection:** new chapter adds urgent septic wrist pathway, synovial fluid handling and compartment distinction; steroid withheld until infection adequately excluded.
- **334 — DRUJ injection:** new chapter differentiates DRUJ disease from TFCC injury, ECU pathology and ulnocarpal disorders; image-guided specialist review required; quarantined.

### Release and image status
All ten are hidden pending clinical review. Procedures 325, 330, 331 and 334 are explicitly quarantined pending specialist foot/ankle or hand/wrist review because the recovered source's blind procedural routes are not suitable for release. The remaining six are also not clinically approved; they require relevant specialty review and local protocol mapping. No public access flags changed and no illustrations were added.


## Procedure text-audit batch 335–344 — 19 December 2026

Ten musculoskeletal procedure entries were rewritten into distinct hidden review chapters. Historical fixed needle paths, angles, depths, doses, volumes and injectate recipes were not carried forward as universal instructions. All chapters include scope/status, diagnosis, treatment selection, anatomy safeguards, risk review, asepsis/stop rules, aftercare, separate **Common pitfalls** and **Practical tips**, a checklist and empty illustration arrays. Illustrations remain deferred until text audit is complete.

- **335 — Sternoclavicular joint injection — safety framework:** Small, high-consequence joint adjacent to mediastinal and major neurovascular structures; specialist image-guided procedure. Quarantined pending specialist review. **Clinical release blocked pending specialist review.**
- **336 — Sacroiliac joint injection — image-guided framework:** Image-guided spinal/pain procedure. Quarantined pending credentialled pain or musculoskeletal specialist review. **Clinical release blocked pending specialist review.**
- **337 — Piriformis-region injection — safety framework:** Deep gluteal injection near the sciatic nerve and major vessels. Quarantined pending specialist image-guided review. **Clinical release blocked pending specialist review.**
- **338 — Iliopsoas (iliopectineal) bursa injection — safety framework:** Deep anterior hip target adjacent to femoral neurovascular structures and prosthetic hip. Quarantined pending specialist image-guided review. **Clinical release blocked pending specialist review.**
- **339 — Greater trochanteric pain syndrome — injection framework:** Soft-tissue injection; text review required before clinical release. Pending relevant clinical review and local protocol mapping.
- **340 — Pes anserine region injection — assessment and safety framework:** Periarticular injection near medial knee structures; text review required before clinical release. Pending relevant clinical review and local protocol mapping.
- **341 — Prepatellar bursitis aspiration — diagnostic framework:** Aspiration may introduce infection and create a chronic wound; text review required before clinical release. Pending relevant clinical review and local protocol mapping.
- **342 — Baker’s cyst — diagnostic and image-guided aspiration framework:** Popliteal fossa intervention adjacent to major vessels, nerves and deep veins. Quarantined pending specialist image-guided review. **Clinical release blocked pending specialist review.**
- **343 — Iliotibial band region pain — injection framework:** Injection near lateral knee soft tissues; text review required before clinical release. Pending relevant clinical review and local protocol mapping.
- **344 — Posterior tibial nerve block and tarsal tunnel — safety framework:** Regional nerve block adjacent to posterior tibial vessels and nerve branches. Quarantined pending anaesthesia/podiatry specialist review. **Clinical release blocked pending specialist review.**

### Release and image status
All ten remain hidden and are not approved for point-of-care use. Procedures 335, 336, 337, 338, 342 and 344 are quarantined for specialist image-guided review because of adjacent mediastinal, neurovascular, deep pelvic, popliteal or nerve-block anatomy. Procedures 339–341 and 343 remain pending relevant musculoskeletal review. No public access flags changed and no illustrations were added.


## Procedure text-audit batch 345–354 — 19 December 2026

Ten recovered entries were audited. Existing chapters were expanded where the procedure was already covered; distinct procedures received new hidden chapters. Fixed freeze times, high-strength topical acid schedules, cytotoxic injection recipes, intralesional antigen volumes, cantharidin wash-off times and repeated wart-needling counts were not carried forward as universal instructions.

- **345 — Peroneal tendon sheath injection:** new hidden safety framework; distinguishes tenosynovitis from split tear/subluxation and highlights tendon, sural nerve and vessel safeguards. Quarantined pending specialist review.
- **346 — Achilles paratenon high-volume injection:** new evidence/safety review; explains uncertain efficacy and avoids the historical steroid-containing high-volume recipe. Quarantined pending sports medicine/orthopaedic review.
- **347 — Plantar wart needling:** new specialist review chapter; removed fixed deep puncture count and unproven viral-inoculation explanation. Quarantined.
- **348 — Plantar wart cryotherapy:** integrated into existing Sheet 039 rather than duplicated. Removed universal freeze duration, halo and automatic double-cycle claims; added perfusion/sensation and site-specific safety.
- **349 — Salicylic acid for plantar warts:** new safe-use framework; does not endorse a compounded 70% paste or fixed prolonged occlusion schedule. Product-specific Australian labelling required.
- **350 — Intralesional bleomycin:** new cytotoxic safety framework; removed concentration, volume and injection recipe. Quarantined pending dermatology/pharmacy governance.
- **351 — Candida antigen immunotherapy:** new off-label/product-governance framework; removed fixed volume and repeat schedule. Quarantined pending dermatology/pharmacy review.
- **352 — Cantharidin for molluscum:** integrated into existing Procedure 049. Added jurisdiction/product-specific availability and wash-off safeguards; did not assume a US formulation or transfer its timing to Australia.
- **353 — Paediatric molluscum curettage:** integrated into existing Procedure 049. Added observation-first decision-making, child assent/consent and product-specific analgesia; removed fixed topical anaesthetic timing.
- **354 — Pyogenic granuloma shave/excision:** new diagnostic safety framework; highlights amelanotic melanoma mimics, specimen handling and result tracking; does not prescribe a universal deep shave or base-cautery method.

### Release and image status
All ten entries remain hidden pending clinical review. Entries 345–347 and 350–351 are explicitly quarantined for specialist review. Entries 348, 349, 352–354 remain pending relevant dermatology/podiatry/skin-surgery review and local product/protocol mapping. No public access flags changed and no illustrations were added.

## Structural correction to batch 335–344 — 19 December 2026

A post-commit audit identified a section-alignment error in the ten new JSON chapters: urgent-exclusion content had been placed under the procedural safeguards heading, and the final practical-tips text had not been included. All ten chapters were corrected in source: urgent escalation/exclusion was given its own heading, asepsis/guidance/stop rules, aftercare, common pitfalls and practical tips were restored to their proper separate sections. The hidden index and crosswalk mappings remain unchanged. The corrected chapters remain pending specialist/clinical review and are not approved for point-of-care use.


## Catalogue-wide duplicate and non-go audit — 19 December 2026

A rolling audit register has been added at `docs/part4-duplicate-and-non-go-audit.md`. It distinguishes exact duplicates, partial overlaps, alias records and procedures that should not be taught as routine GP office procedures. The 700-item automated title triage (89 probable overlaps; 146 manual-review candidates; 465 no-close-title-match) is not a clinical deduplication result.

### Batch 355–364 decisions
- **355 Dermatofibroma biopsy/excision:** integrated diagnostic selection safeguards into Sheet 006. Routine excision of a typical stable dermatofibroma is not a default; suspected DFSP requires specialist planning, not generic wide-margin excision.
- **356 Neurofibroma excision:** non-go for routine GP procedural instruction; retain recognition and referral only.
- **357 Lower-lip mucocele excision:** non-go for routine GP procedural instruction; oral medicine/oral surgery referral.
- **358 Ranula marsupialisation:** non-go; oral-maxillofacial/ENT specialist procedure.
- **359 Oral leukoplakia biopsy:** non-go as a generic GP skin-punch procedure; prompt oral medicine/dental/oral-maxillofacial/ENT assessment and site-appropriate biopsy pathway.
- **360 Vermilion border marking:** integrated as a pre-anaesthetic substep in Sheet 033; not a standalone procedure. Removed unvalidated needle-tattoo/ink instruction.
- **361 Chalazion incision and curettage:** ophthalmology-only procedural content; GP recognition, conservative management and referral only.
- **362 Pterygium excision/autograft:** ophthalmic surgery; no GP procedural how-to.
- **363 Punctal plug insertion:** ophthalmology-only and confirmed duplicate of later compendium item 567; retain 363 as canonical and merge/reconcile 567.
- **364 Nasolacrimal probing/syringing:** ophthalmology lacrimal procedure; GP assessment and referral only.

### Text integrations
- Sheet 006 now contains dermatofibroma-specific biopsy/excision selection, avoids the unsupported “greater than 2 cm means wide excision” rule, and directs suspected DFSP to specialist planning.
- Sheet 033 now treats vermilion marking as a preparatory step before local anaesthetic, not a standalone tattooing procedure.
- Original compendium source records remain preserved. Specialist-only entries are quarantined from GP how-to release; no public release flags were changed.


## Catalogue reduction and dental trauma addition — 19 December 2026
- Created `drafts/hidden-sheets/gp-procedure-catalogue-index.json`, a reduced working index derived from the 700 recovered drafts.
- Current dispositions: **514 retained/held entries** (353 pending content audit, 160 held for content-level overlap review, and the explicitly retained lower-lip mucocele); **120 specialist-procedure exclusions**; **58 probable overlaps merged into existing chapters**; and **8 duplicate source entries removed from the active index**. These categories total 700.
- The 514 figure is a working-index count, not 514 clinically approved or proven-unique procedures. The 160 manual-review items still require full source-body comparison. Original source drafts remain archived.
- **Lower-lip mucocele (item 357) remains** at the user's explicit request. Its source draft was revised to remove the unsupported mandatory gland-excision / guaranteed-recurrence claims and to add diagnostic, scope, consent, histopathology, pitfalls and referral safeguards.
- Added **Procedure 365 — Dental Trauma Management** to the hidden index. The chapter covers GP triage and first aid, permanent versus primary avulsion, safe handling/storage, associated injury/aspiration checks and urgent dental referral. It does not teach dentist-level splinting or operative dental treatment.
- The 58 probable overlaps are no longer separate active-index entries; distinct details are to be merged into their mapped canonical chapter. Eight duplicate source records are likewise removed from the active index with provenance preserved.
- Images remain deferred until text audit and clinical review are complete. No public release flags changed.


## Selected-topic reconciliation — Batch 1 (19 December 2026)
- Audited the first 11 selected source topics in consolidated build-list order: #1, #2, #8, #9, #10, #15, #21, #22, #23, #24 and #25.
- Compared recovered source-body records with actual candidate chapter JSON. Source drafts were not counted as completed atlas chapters.
- Results: **0 fully covered**, **4 partial overlaps requiring merge/expansion**, **7 not adequately covered by an existing chapter**; none clinically approved or release-ready.
- Rejected clinically unrelated automated mappings: shoulder dislocation → shoulder injection; pulled elbow → elbow dislocation; ring removal → tick removal; suprapubic cystostomy → IUD insertion; venous cutdown → umbilical venous catheterisation; chest tube removal → peripheral IV cannulation.
- Batch detail: `docs/part4-selected-topic-reconciliation-batch-01.md`.
- Next batch: #28, #34, #35, #38, #47, #50, #51, #54, #62 and #72.


## Selected-topic reconciliation — Batch 2 (19 December 2026)
- Audited the next 10 selected topics: #28, #34, #35, #38, #47, #50, #51, #54, #62 and #72.
- Results: **1 fully covered at content-structure level** (#62), **7 partial overlaps requiring merge/expansion**, and **2 not adequately covered** (#34 and #54). None is clinically signed off/release-ready.
- Rejected unrelated automated matches: shoulder dystocia → painful shoulder injection; basic obstetric ultrasound → microfocused cosmetic ultrasound.
- The RSI chapter is explicitly quarantined and is not counted as a completed procedural checklist.
- Batch detail: `docs/part4-selected-topic-reconciliation-batch-02.md`.
- Cumulative audit: **21/329 selected topics reviewed**; 1 fully covered, 11 partial, 9 not adequately covered; 0 clinically approved/release-ready.
- Next batch: #73, #75, #76, #77, #78, #79, #87, #94, #97 and #98.


## Selected-topic reconciliation — Batch 3 (19 December 2026)
- Audited #73, #75, #76, #77, #78, #79, #87, #94, #97 and #98 against source bodies and candidate chapter JSON.
- Results: **0 fully covered**, **2 partial overlaps** (#73 and #75), and **8 not adequately covered**. None clinically signed off/release-ready.
- Rejected unrelated automated mappings: diagnostic peritoneal lavage → pleural aspiration; paraphimosis → lumbar puncture; priapism aspiration → pleural aspiration; sexual-assault forensic care → eye examination; epicondylitis injection → polynucleotide injection; olecranon bursitis aspiration → pleural aspiration.
- Specialist/hospital-only topics remain scope-limited; source drafts are not endorsed as GP how-to instructions.
- Batch detail: `docs/part4-selected-topic-reconciliation-batch-03.md`.
- Cumulative audit: **31/329 selected topics reviewed**; 1 fully covered, 13 partial, 17 not adequately covered; 0 clinically approved/release-ready.
- Next batch: #99, #101, #102, #113, #114, #118, #120, #124, #125 and #126.


## Diagnostic recording procedures — additional scope check (19 December 2026)
The user correctly noted that recording/diagnostic procedures include spirometry and audiometry. These must not be lost in the selected-topic reconciliation:
- **#228 Office Spirometry: Calibration, Performance & ATS/ERS Quality Criteria** is in the 329 selected build queue. Its recovered body is in `drafts/hidden-sheets/compendium-201.json`; the separate Aussie source index also lists **Aussie-source #2 Diagnostic Spirometry & Reversibility Testing**, linked to `procedure-015-office-spirometry`, with status `draft_pending_review`. Count as existing draft content, not clinically approved or fully audited.
- **Aussie-source #33 Pure Tone Audiometry & Impedance Tympanometry** exists in `drafts/hidden-sheets/aussie-source-index.json`, volume 2, Diagnostics & Monitoring, but has no canonical chapter mapping and is not currently present in the 329 selected consolidated build list. It must be retained as an additional diagnostic-recording chapter candidate and reconciled separately; do not silently count it as one of the 329.
- These are recording/test-performance procedures, not simply disease assessment or result-interpretation chapters. Their chapter format should cover equipment/setup, calibration/quality control, patient preparation/instructions, test performance, artefact/quality criteria, recording/documentation, interpretation limits, infection control, contraindications/precautions and referral/escalation.


## Additional user-requested procedure scope — frenulum, circumcision, ear and minor skin procedures (19 December 2026)

The following must be explicitly represented as distinct procedure topics in the Part 4 reconciliation/build queue. Do not assume that a related title or a broad surgery chapter provides adequate coverage. Existing source mappings below are leads only; the full chapter body must be inspected before assigning a completion status.

### Frenulum procedures
- **Lingual frenotomy / tongue-tie release** — already present in the selected 329 queue as **#246 Neonatal & Infant Frenotomy (PR-06)**. Keep as a dedicated paediatric procedure chapter, with age-appropriate assessment, functional indication, consent, feeding/lactation assessment, alternatives, bleeding/airway/infection risks, aftercare and follow-up. Avoid implying that an anatomical appearance alone establishes an indication.
- **Penile frenulum breve / frenuloplasty or frenulotomy** — add as a separate scope candidate; do not conflate with circumcision, paraphimosis reduction or general genital examination. Requires urology-led assessment/referral boundaries and specialist review of any operative technique.
- Terminology must be checked carefully: *frenotomy* (division/release) and *frenuloplasty* (reconstructive procedure) are not interchangeable in every context.

### Circumcision
- **Adult/child male circumcision** — Aussie source index **#21**, mapped to `det-006-circumcision-adult-child`; reconcile the full source body and age-specific content.
- **Neonatal circumcision** — selected queue **#101 Neonatal Circumcision: Plastibell & Gomco Clamp (safpm-117b)**. Keep separate from adult/older-child circumcision because indications, consent/guardianship, anatomy, analgesia, devices, safeguarding and complication pathways differ.
- Both require a clear scope/credentialing and jurisdictional governance gate; do not publish device-specific operative instructions as routine GP guidance without specialist clinical review.

### Ear and piercing procedures
- **Split/cleft earlobe repair (lobuloplasty)** — Aussie source **#14**, mapped to `procedure-176-split-earlobe-repair-lobuloplasty`; retain as a dedicated repair chapter and audit actual body.
- **Embedded earlobe stud / butterfly-back removal** — Aussie source **#13**, currently no canonical mapping; create/reconcile a distinct minor-procedure chapter. Include embedded/overgrown jewellery, infection, tissue injury, allergy and escalation considerations.
- **Ear piercing / ear-stud insertion** — add as a separate procedure candidate; do not treat removal of an embedded stud as coverage of insertion. Include consent, age/guardian requirements, infection prevention, material allergy, site selection, aftercare and complications; verify applicable Australian state/territory requirements and local infection-control standards.
- **Auricular haematoma evacuation and bolster care** — Aussie source **#12**, mapped to `procedure-045-auricular-and-earlobe-surgery`; assess separately from earlobe repair and piercing.

### Minor skin and ring-related procedures
- **Skin-tag (acrochordon) removal** — selected queue **#25** and **#274** contain related topics; compare full bodies and consolidate only after confirming scope, lesion-selection safeguards, histopathology triggers and technique coverage.
- **Digital ring removal from a swollen/strangulated finger** — selected queue **#10** and **#247**; reconcile overlap, preserving urgent neurovascular assessment and escalation for threatened digit. This is not the same as skin-tag removal.
- The phrase “skin rings” is not a standard procedure title; interpret provisionally as skin tags only where context supports that meaning, and do not create an invented procedure from the phrase.

### Reconciliation rule
These additions do not silently change the **329 explicitly selected source-topic count**. #101 and #246 are already in that queue; the Aussie source topics #12–14 and #21 are additional crosswalk leads, while penile frenuloplasty/frenulotomy and ear-stud insertion are new scope candidates pending catalogue/source verification. Do not count them as built until a complete, clinically relevant chapter body is audited. Maintain separate content-completion and clinical-sign-off statuses. Images remain deferred until text audit and approval.


### Expanded piercing procedures — insertion and removal (user clarification, 19 December 2026)

Treat piercing as a small family of distinct procedure chapters/pathways, not a single ear-stud topic:

- **Ear piercing insertion** — earlobe and, where within the stated service scope, cartilage/upper-ear piercing. Distinguish low-risk earlobe piercing from cartilage piercing, which has materially different infection and perichondritis risks.
- **Ear jewellery removal** — routine removal/replacement where uncomplicated; removal of tight, embedded, overgrown, infected or partially buried studs and backs as a separate complication pathway, with escalation when removal risks tissue damage or the jewellery is not safely accessible.
- **Other cutaneous/body piercing insertion** — consider common non-ear sites (e.g. nose, eyebrow, lip/oral, navel and other surface piercings) as separate site-specific scope entries or a structured chapter with distinct site modules. Do not imply all sites are suitable for routine primary-care performance; oral, genital, nipple, deep-cartilage and other higher-risk sites require explicit scope, consent, safeguarding and referral boundaries.
- **Other cutaneous/body piercing removal** — routine jewellery removal and complication management (embedded/retained jewellery, infection, swelling, tissue overgrowth, trauma, suspected migration/rejection and allergic/contact reactions) must be distinguished. Site-specific anatomy and risks determine whether removal is appropriate in primary care or requires urgent/specialist care.
- **Piercing tract closure / repair** — not assumed to be part of routine jewellery removal; record separately if the catalogue/source contains a procedure for repair of an enlarged, torn or persistently patent piercing tract.

Each relevant chapter must cover patient selection and consent (including age/guardian and capacity requirements), site-specific anatomy and contraindications, sterile technique and infection prevention, jewellery/material allergy (including nickel sensitivity), aftercare, expected healing, complications, red flags, documentation and Australian state/territory regulatory requirements. Verify current local rules and professional standards before publication. Do not provide a universal technique for all body sites.

This clarification expands the audit scope; it does not alter the 329 selected-topic tally and does not establish that these topics are already present or complete in the app. Inspect the catalogue and source library for existing site-specific material before creating new canonical entries; preserve source records and avoid duplicate chapters by body comparison.


## Selected-topic reconciliation — batch 4 (19 December 2026)
- Audited selected topics #99, #101, #102, #113, #114, #118, #120, #124, #125 and #126 against recovered source bodies and actual repository chapter/framework content. See docs/part4-selected-topic-reconciliation-batch-04.md for topic-level findings and rejected crosswalks.
- Batch 4: **0 built, 9 partially built, 1 totally unbuilt**. None clinically approved/release-ready.
- Cumulative after 41/329 selected topics: **1 built, 22 partially built, 18 totally unbuilt; 288 awaiting reconciliation; 0 clinically approved/release-ready**.
- Rechecked the Aussie source index and src/lib/chapters.ts. Explicit Diagnostics & Monitoring entries: ECG, spirometry, peak flow, ABI/ABPI, ABPM/orthostatic BP, Holter fitting/trace analysis and pure-tone audiometry/tympanometry. Current Part 4 category lists ECG, spirometry, peak flow and ABI, but ABPM, Holter and audiometry/tympanometry still need dedicated catalogue entries/chapters. Topic-specific requirements are recorded in batch 4 report.
- Continue auditing the wider source index for diagnostic test-performance workflows outside the explicit Diagnostics & Monitoring classification; do not treat the eight entries as an exhaustive list of every diagnostic procedure.


## Diagnostic recording catalogue additions (19 December 2026)
- Updated src/lib/chapters.ts to add **24-hour ABPM and orthostatic BP recording** and **Holter monitor fitting/event diary/trace-quality checks** under Cardiorespiratory Tests.
- Added a separate **Diagnostic Monitoring & Audiology** category with **pure-tone audiometry** and **impedance audiometry/tympanometry** topics. These are distinct from paediatric hearing/vision screening.
- This is a catalogue/navigation addition only. It does **not** mean the dedicated chapters have been authored, clinically checked, or released. Keep all four topics as pending chapter builds; ABI/ABPI also remains without a dedicated canonical chapter despite appearing in the catalogue.
- Catalogue change commit: e0a6df95d50766cbb7d5aefd9019efaabb95367e.


## Selected-topic reconciliation — batch 5 (19 December 2026)
- Audited selected topics #127, #129, #131, #132, #136, #137, #138, #140, #143 and #144 against source bodies and actual procedure sheets. Detailed findings and safety holds: docs/part4-selected-topic-reconciliation-batch-05.md.
- Batch 5: **1 built (duplicate topic already covered), 6 partially built, 3 totally unbuilt**. None clinically approved/release-ready.
- Cumulative after 51/329 selected topics: **2 built (one is a duplicate topic already covered), 28 partially built, 21 totally unbuilt; 278 awaiting reconciliation; 0 clinically approved/release-ready**.
- Main findings: paraphimosis #127 overlaps rewritten #77; wound debridement #129 partially covered by procedure-040; hydrocele/spermatocele #131 has no safe GP chapter; oxygen delivery #132 needs its own current device/target chapter; neuromuscular blockade #136 and spinal anaesthesia #138 remain specialist-only and unbuilt; Bier block #137 has only unsafe historical material; reprocessing #140 is partly covered by sheet-001 and requires AS 5369:2023-aligned workflow; IUD insertion #143 duplicates already reviewed #62; IUD removal/lost strings #144 needs a dedicated missing-string pathway.
- Historical source dosing/technical recipes for neuromuscular blockade, Bier block, spinal anaesthesia, hydrocele surgery, oxygen delivery and steriliser cycles are quarantined from clinical reuse.


## Selected-topic reconciliation — Batch 6 (19 December 2026)

Reviewed selected source topics #145, #146, #148, #149, #151, #152, #153, #155, #156 and #165 against actual chapter bodies and recovered source drafts. Detailed report: `docs/part4-selected-topic-reconciliation-batch-06.md`.

- **Built:** 3 — #152 suture materials/needle selection (with knot mechanics cross-link), #153 subcuticular/buried closure (Sheet 005 plus companion closure chapter), #156 undermining/haemostasis (Sheet 008).
- **Partially built:** 5 — #145 Pipelle endometrial sampling, #146 Bartholin Word catheter, #149 surgical hand scrub/gowning/closed gloving, #151 local anaesthetic infiltration/buffering/maximum-dose reference, #155 elliptical excision/M-plasty.
- **Totally unbuilt:** 2 — #148 vaginal ring/Gellhorn pessary fitting, #165 O-to-Z flap.
- Rejected false crosswalks: #148 mapped to penile ring block; #165 mapped to O–S flap. These are not equivalent topics.
- Historical AI source drafts for #145, #146 and #165 remain unverified and are not to be treated as clinical instructions. Fixed procedural recipes and geometry require specialty verification.
- Images remain deferred. All three built items remain subject to specialty review; none is clinically signed off or release-ready.

**Cumulative selected-topic tally after 61/329:** built 5 (including one duplicate already covered by #62), partially built 33, totally unbuilt 23, awaiting audit 268, clinically approved/release-ready 0. These are working audit statuses, not clinical sign-off.


## Selected-topic reconciliation — Batch 7 (19 December 2026)

Reviewed selected topics #185, #191, #197, #198, #202, #210, #224, #226, #227 and #228 against actual chapter bodies and recovered source records. Detailed report: `docs/part4-selected-topic-reconciliation-batch-07.md`.

- **Built:** 3 — #224 neonatal phototherapy (hospital-level, neonatal specialist review required), #226 12-lead ECG acquisition (interpretation separate), #228 office spirometry (respiratory clinician sign-off required).
- **Partially built:** 4 — #185 ED&C (Sheet 039 safety framework but no dedicated verified ED&C pathway), #191 Z-plasty (brief theory only), #198 hip dislocation (recognition/transfer framework, no reduction instructions; native/prosthetic distinctions need expansion), #210 thrombosed external haemorrhoid (assessment/conservative/excision selection, no operative technique).
- **Totally unbuilt:** 3 — #197 anterior shoulder dislocation reduction (hip crosswalk rejected), #202 slit-lamp/fluorescein (only an unverified recovered source draft; no canonical chapter), #227 exercise stress ECG (quarantined placeholder only).
- Crosswalk errors rejected: #197 shoulder reduction is not hip reduction; #202 source draft is not a canonical clinical chapter.
- Images remain deferred. None of the batch topics is clinically signed off or release-ready.

**Cumulative selected-topic tally after 71/329:** built 8 (including one duplicate already covered by #62), partially built 37, totally unbuilt 26, awaiting audit 258, clinically approved/release-ready 0. These are working audit statuses, not clinical sign-off.


## Selected-topic reconciliation — Batch 8 (20 December 2026)

Reviewed selected topics #230, #231, #232, #236, #237, #238, #239, #240, #242 and #243 against actual chapter bodies and emergency-framework content. Detailed report: `docs/part4-selected-topic-reconciliation-batch-08.md`.

- **Built:** 3 — #230 inhaler technique; #231 nebulisation (croup/paediatric module still required); #236 exosome safety/regulatory caution sheet (intentionally no injection technique).
- **Partially built:** 5 — #232 difficult adult venepuncture; #237 hair apposition; #238 tissue adhesive/strips; #239 skin stapling; #240 acute patellar dislocation.
- **Totally unbuilt:** 2 — #242 IV iron infusion and #243 IM hydroxocobalamin; historical AI dosing drafts quarantined.
- Rejected unrelated mappings: #232 → cervical sample collection; #238 → paediatric TB skin test; #239 → tick removal; #240 → hip dislocation; #242 → paediatric IV access; #243 → paediatric IM injection.
- The existing venepuncture chapter is substantial but lacks a dedicated difficult-access escalation pathway. The shared wound-closure chapter covers HAT, tissue adhesive/strips and staples but needs technique-specific selection, pitfalls, complications and aftercare expansion. The EMG-205 tibiofemoral knee-dislocation pathway is not a patellar reduction chapter.
- Images remain deferred. None of the batch topics is clinically signed off or release-ready.

**Cumulative selected-topic tally after 81/329:** built 11, partially built 42, totally unbuilt 28, awaiting audit 248, clinically approved/release-ready 0. These are content-audit statuses, not clinical sign-off.

- Next batch: #244, #246, #247, #248, #249, #250, #251, #252, #253 and #254.
