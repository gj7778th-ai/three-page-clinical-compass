# Presentation master template (owner, 18 Dec 2026)

**Rollout update, 19 Dec 2026:** Batch 001 selects 200 additional structurally screened Type A source records. `eligibleForMasterTemplate(p)` requires the batch allowlist and clinical-format safeguards. P1 keeps its hand-written block; other selected sheets use the P1 chrome and the existing clinical field renderers without copying chest-pain-specific clinical content. See [batch register](./p1-layout-batch-001-2026-12-19.md).
Chest pain (catalogue 26, P1) is the model. Source instructions: owner's "MASTER INSTRUCTION: REDESIGN ALL GP ATLAS PRESENTATION SHEETS".

## How a clinical sheet moves onto the template
1. Retrieve the existing JSON and match its stable catalogue number and P number. Screen for Type A clinical format, protected originals and mental-health exceptions.
2. Add a structurally screened record to the rollout allowlist `MASTER_TEMPLATE_SHEETS` in `src/lib/masterTemplate.ts`; do not add copied P1 content or rewrite existing JSON.
3. The shared reader renders source-backed content in the P1 chrome. Missing source fields are not invented. Clinical accuracy, medication reconciliation, PBS, history fit and evidence still require separate Australian-guideline review.
4. A bespoke redesign requires a separate clinician-reviewed authoring change. Batch 001 uses P1's bespoke block only for P1.
5. Run the rollout regression and full build; check owner overrides, desktop/mobile and non-clinical exceptions before publishing.

## Fixed layout (renderer: `src/components/MasterSheet.tsx`, styles: "Master presentation template" block in `src/styles.css`)
- Top banner (`SheetBanner`, also used by non-clinical sheets) → sticky section bar → Key objectives (bullets).
- Step 1A well / unwell / emergency with icons; long arrow 1A → 2A; Step 1B keeps emergency actions and the 000 list visible, with full ABCDE details in a compact, initially closed dropdown.
- Step 2A: two opening questions, patient reply under question 1, then numbered questions grouped by the presentation-specific framework (SOCRATES for pain); focused clarification only where supplied. Batch sheets reuse HistoryFull's existing source-question and discriminator tables.
- Step 2B: risk-factor bullets, other histories with icons, prompts small in slate blue.
- Steps 3–4: existing examination cards unchanged.
- Step 5: Immediate & Bedside Office Tests; existing indicated ECG exhibits inside this card.
- Step 6: Clinical Risk Stratification & Scoring Tools; original tools/actions plus setting limitations. When no score exists, source-backed red/amber/green action prompts are displayed; never treated as a validated score. Tools requiring hospital results are not GP discharge rules.
- Step 7: Further Investigations & Outpatient Workup; includes urgent hospital/specialist tests, not only outpatient work. Original investigation picture slots remain here.
- Step 8: Pathology – Positive Results & Diagnostic Cutoffs.
- Step 9: Imaging – Positive Signs & Radiological Findings.
- Step 10: original decision pathway unchanged.
- This sequence is shared with `SheetExam` and explicitly activated investigation modules on mixed/advisory sheets. It needs no mass JSON rewrite or `redesign` block on those sheets; other master-template features are activated for the selected batches.
- Empty applicable sections retain their number with a source-content notice, not invented tests/scores. Unrecognised/combined test names are retained and flagged for placement review.
- Compact tables and existing pictures/controls preserved. New office picture slots use `space:office-tests`; existing `space:investigations` stays with Step 7.
- Step 11: five-group matrix plus related-sheet links (no separate "similar conditions" card).
- Step 12: Condition · Medication · Adult dose · Common side effects · Contraindications and cautions; other causes; key medication tables; special groups.
- Step 13: Procedures | Home care, monitoring, self-care; verified PBS notes in indigo.
- Step 14: Drug · Indication · Side effects · Interactions · Monitoring.
- Steps 15–19 separate cards; Domains of General Practice without a number.
- Colours: `src/lib/clinicalHighlight.ts` (terms from the sheet's own conditions and medicines); icons: `src/lib/clinicalIcons.ts`.

## Chest pain audit notes
- Original fields are byte-preserved (hash test). Brand names in the original medicine text are no longer shown.
- Legacy auto-generated treatment rows (aspirin under reflux, glyceryl trinitrate under pulmonary embolism, non-zoster regimens under shingles) are no longer rendered; those conditions show their authored Step 11 management instead.
- PBS checked 18 Dec 2026 on pbs.gov.au: ticagrelor 90 mg (item 1418P, streamlined 5746), glyceryl trinitrate spray (13549D, restricted benefit), colchicine 500 microgram (3410L, unrestricted). Aspirin, clopidogrel, metoprolol not re-checked.
- Not independently verified (needs owner review): medicines marked †, the twelve added drug-reference rows, per-medicine side-effect wording in Step 12, breastfeeding advice (none on the original).
- Pictures: no hand-placed, automatic or owner-uploaded pictures are attached to this sheet; only the ECG strips, which now sit inside Step 5.
