# Fill every Step 11 column and complete the medication tables (Part 1)

## Where things stand (checked today)

- Saved audit of 27 Dec: 1,690 clinical sheets, 37,933 Step 11 rows, 24,346 distinct condition names (20,959 appear on one sheet only).
- Empty cells: Cardinal features 11,155; Distinguishing clue 19,075; Investigations 14,753; Expected findings 19,076; Initial management 18,478.
- Medicine columns: 18,305 rows with no management at all; 11,649 with management but no separate medicine details; 6,038 that look like referral or non-drug care; 1,905 with medicine shown only inside combined text; 27 partial; 9 complete.
- Done so far by hand with sources: 8 diarrhoea entries, 2 shingles-sheet rows, 8 Medication Reference medicines. Medication Reference still has 2,783 name-only records.
- The last large writing run stopped because workspace credits ran out.

Hand-checking cannot reach 37,933 rows, so this plan fills the tables condition by condition and reuses each finished condition on every sheet that lists it.

## Step 1 — One record per condition

- Group the 24,346 names into true conditions (same condition, different wording), keeping every row, name and order on the sheets exactly as they are. Rows stay separately filled, as you chose; nothing is merged or linked away.
- Keep separate records for adults, children and pregnancy where the sheet is about that group.
- Save the grouping list so it can be reviewed and corrected.

## Step 2 — Write the missing columns for each condition

For each condition record, in this order: not-to-be-missed, common, uncommon, rare.

- Cardinal features, Distinguishing clue, Investigations, Expected findings, Initial management.
- Medication, Adult dose, Common side effects, Contraindications and cautions.
- Where no medicine is indicated, the cell says so and gives the reason (for example "No medicine indicated — urgent surgical referral"), instead of staying blank.
- Generic names only (brands for vaccines and devices), all medicine classes listed, abbreviations written in full.
- Doses: taken from the finished Medication Reference record when one exists; otherwise written at development time and held to the checks below. A dose that fails a check is left as "Dose: see current Australian Medicines Handbook" rather than guessed.

## Step 3 — Checks before anything is saved to a sheet

- Wrong-topic guard: the entry must match the row's condition by whole name, the sheet's patient group and the body system; mismatches are rejected.
- No genetic counselling or paediatric referral on acquired or adult conditions; no invented guideline citations.
- Dose sanity: unit, route, frequency present; adult maximum not exceeded where the Medication Reference holds one; no child dose on adult-only records.
- Only empty cells are filled. Existing wording, your edits and saved bodies are never overwritten.
- Each batch is recorded: sheet number, row, cells filled, source label, and rejected entries with the reason.

## Step 4 — Apply to the sheets in batches

- Chapter by chapter, starting with Cardiovascular, Respiratory, Emergency-type presentations and Paediatrics.
- After each chapter: rerun the audit, refresh the reader copies, open three sheets on desktop and phone, and report filled and remaining counts.

## Step 5 — Medication step tables on the sheets

- Complete the medicines step on each sheet from the same condition records, so Step 11 and the medicines step agree: medicine, class, indication, route, starting dose, frequency, duration, maximum, contraindications, common and serious side effects, interactions, monitoring, pregnancy, breastfeeding, kidney and liver adjustments.
- Dangerous interactions and serious side effects in warning panels; doses bold.

## Step 6 — Medication Reference

- Finish the medicines that Part 1 sheets actually use first (most-used first), then the remaining name-only records.
- Each record keeps its five colours and gets a dated source line. PBS status is shown only when checked against the PBS on that date; otherwise "PBS status not checked".

## What I need you to know

- Credits: writing roughly 24,000 condition records and 2,783 medicine records needs the development-time writer, which stopped last time when credits ran out. If that happens again I will stop and report the exact point reached; finished conditions stay saved.
- Checking: the checks above catch wrong-topic and malformed entries, not every clinical error. Filled cells are complete for reading, not clinician-approved; the internal record keeps which cells were machine-written so you can review them. No visible draft labels are added, as you asked.
- Assumption: "medications step tables" means the medicines table on each presentation sheet plus the Medication Reference. Tell me if you meant only one.
- Nothing is published, no sign-in or permission changes, no runtime AI, Parts 4 and 5 untouched.

## Technical details

- Condition library: `drafts/ai-generated/management-library/<identity>.json`, keyed by `clinicalIdentity` + patient group; alias map in `docs/audits/step11-condition-groups.json`.
- Writer: extend `scripts/generate-management.mjs` (`openai/gpt-6.1-terra`, development time only) with a `--library` mode that drafts per condition, not per sheet; output written under `/tmp` while running, copied in when finished.
- Gates: extend `checkEntry` with body-system and patient-group checks, dose sanity against `public/tools/prescribing/catalogue.json`, and the banned-fallback rules from `rules/clinical-accuracy-and-alignment.md`.
- Apply: append-only into `ddxRows` empty fields and `conditionMgmt` via `appendManagementText`; `managementSource` carries provenance; saved bodies in `content_overrides` checked first so a packaged fill is not masked.
- Audit: `scripts/audit-step11-classified.ts` rerun per chapter into `docs/audits/step11-progress-<date>.json`; `syncSheetAssets()` after each batch.
- Medication Reference: `scripts/sync-prescribing-catalogue.py` and the existing parity test; one audit file per batch as now.
- Tests: gate unit tests (wrong-topic rejection, no-medicine wording, dose sanity, never overwrite), plus existing Step 11 and prescribing tests.
