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
