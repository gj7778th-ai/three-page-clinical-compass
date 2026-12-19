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
