# Presentation master template (owner, 18 Dec 2026)

Chest pain (catalogue 26, P1) is the model. Source instructions: owner's "MASTER INSTRUCTION: REDESIGN ALL GP ATLAS PRESENTATION SHEETS".

## How a clinical sheet moves onto the template
1. Add a `redesign` block to its `src/data/pres/<id>.json` (copy the shape from `src/data/pres/0026.json`; types in `src/lib/masterTemplate.ts`). Never rewrite existing fields.
2. Audit the clinical content for that sheet (history fit, differentials, every dose and interaction, PBS) against Australian sources; mark unverified additions with † and list them in `redesign.review`.
3. Add the catalogue number to `MASTER_TEMPLATE_SHEETS` in `src/lib/masterTemplate.ts`.
4. Extend the tests in `src/lib/chestPainFormatting.test.ts` pattern (all history areas asked, Step 12 medicines present in Step 14, no brand names).

## Fixed layout (renderer: `src/components/MasterSheet.tsx`, styles: "Master presentation template" block in `src/styles.css`)
- Top banner (`SheetBanner`, also used by non-clinical sheets) → sticky section bar → Key objectives (bullets).
- Step 1A well / unwell / emergency with icons; long arrow 1A → 2A; Step 1B keeps emergency actions and the 000 list visible, with full ABCDE details in a compact, initially closed dropdown.
- Step 2A: two opening questions, patient reply under question 1, then numbered questions grouped by the framework in `redesign.framework` (SOCRATES for pain); focused clarification only where it has content.
- Step 2B: risk-factor bullets, other histories with icons, prompts small in slate blue.
- Steps 3–4: existing examination cards unchanged.
- Step 5: Immediate & Bedside Office Tests; existing indicated ECG exhibits inside this card.
- Step 6: Clinical Risk Stratification & Scoring Tools; original tools/actions plus setting limitations. Tools requiring hospital results are not GP discharge rules.
- Step 7: Further Investigations & Outpatient Workup; includes urgent hospital/specialist tests, not only outpatient work. Original investigation picture slots remain here.
- Step 8: Pathology – Positive Results & Diagnostic Cutoffs.
- Step 9: Imaging – Positive Signs & Radiological Findings.
- Step 10: original decision pathway unchanged.
- This sequence is shared with `SheetExam` and explicitly activated investigation modules on mixed/advisory sheets. It needs no mass JSON rewrite or `redesign` block on those sheets; other master-template features still require sheet-by-sheet rollout.
- Empty applicable sections retain their number with a source-content notice, not invented tests/scores. Unrecognised/combined test names are retained and flagged for placement review.
- Compact tables and existing pictures/controls preserved. New office picture slots use `space:office-tests`; existing `space:investigations` stays with Step 7.
- Step 11 (owner 27 Dec 2026): merged differential and treatment matrix: Condition · Cardinal features/clues · Investigations/expected findings · Initial management · Medication · Adult dose · Common side effects · Contraindications/cautions · Disposition/follow-up. Exact full-name or explicit authored `covers` matches only; unmatched treatment entries remain visible. Key medication tables and special-group notes stay here.
- Step 12 (formerly 13): Procedures | Home care, monitoring, self-care; verified PBS notes in indigo.
- Step 13 (formerly 14): Drug · Indication · Side effects · Interactions · Monitoring.
- Steps 14–18 (formerly 15–19) remain separate cards; Domains of General Practice without a number.
- Section picture storage identities retain old step numbers through `data-picture-step`; the merged Step 11 also retains its old Step 12 picture space. Visible step numbers and navigation use the new sequence.
- Colours: `src/lib/clinicalHighlight.ts` (terms from the sheet's own conditions and medicines); icons: `src/lib/clinicalIcons.ts`.

## Chest pain audit notes
- Original fields are byte-preserved (hash test). Brand names in the original medicine text are no longer shown.
- Legacy auto-generated treatment rows (aspirin under reflux, glyceryl trinitrate under pulmonary embolism, non-zoster regimens under shingles) are no longer rendered; those conditions show their authored Step 11 management instead.
- PBS checked 18 Dec 2026 on pbs.gov.au: ticagrelor 90 mg (item 1418P, streamlined 5746), glyceryl trinitrate spray (13549D, restricted benefit), colchicine 500 microgram (3410L, unrestricted). Aspirin, clopidogrel, metoprolol not re-checked.
- Not independently verified (needs owner review): medicines marked †, the twelve added drug-reference rows, per-medicine side-effect wording in Step 12, breastfeeding advice (none on the original).
- Pictures: no hand-placed, automatic or owner-uploaded pictures are attached to this sheet; only the ECG strips, which now sit inside Step 5.
