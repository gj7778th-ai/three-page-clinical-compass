# GP Atlas Part 4 — Procedure audit log

**Audit phase:** Phase 1 — clinical text and source reconciliation (images deferred)  
**Date:** 19 December 2026  
**Scope inspected:** `drafts/procedure-atlas-src/base/catalog.json` and uploaded Library reference material.  
**Catalogue size:** 228 records. Existing slugs retained; no catalogue entries deleted.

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
- 228 records inspected at catalogue level.
- No duplicate slugs detected.
- Five repeated display codes (Sheet 038–042) occur across different topic groups; these need a disambiguated display identifier while preserving current slugs and record identity.
- One entry (Procedure 031 — Nasal trauma and septal haematoma) has no catalogue summary and needs source-content completion.
- Exact duplicate title found for diabetic foot examination after initial source mismatch was investigated; the FPM 020 record has now been restored to lumbar puncture metadata and flagged pending source reconciliation.
- Several topic overlaps exist between FPM and newer Procedure/DET/Sheet records; retain both where they teach distinct levels or contexts, but add cross-links and avoid duplicated contradictory instructions.

## Next text-audit priorities
- Reconcile the complete source text for all FPM records, especially OCR-corrupted titles and summaries.
- Review high-risk procedures first: paediatric/neonatal procedures, lumbar puncture, pleural aspiration/biopsy, airway/intubation, intraosseous access, chest drains, emergency decompression, anaesthesia/sedation, obstetric procedures and major flap/graft surgery.
- Review diagnostic procedures for correct interpretation, limitations, quality criteria, normal/abnormal findings and escalation.
- Review minor skin surgery for lesion selection, melanoma/SCC/BCC pathways, margins, histopathology, anticoagulants, infection prevention, wound care and complications.
- Reconcile repeated topics and display codes without deleting source material.

## Release gate
Do not generate final procedure illustrations until the associated clinical text has been audited and approved. Each procedure will then receive two procedure-specific illustrations with explanatory captions and descriptive text: (1) anatomy/equipment/setup or procedural sequence; (2) interpretation/findings/complications or aftercare, selected according to the procedure. Images must not substitute for written safety-critical steps.
