# Complete Part 1 Step 11 independently, then the Medication Reference

## Current state checked

- The classified audit dated 30 December 2026 covers 1,690 Part 1 sheets and 38,729 non-masquerade rows. It records empty cells in 16,816 management, 17,304 distinguishing-clue, 13,361 investigations, 17,305 expected-findings, 10,355 cardinal-features and 796 disposition/follow-up fields.
- The existing Step 11 writer requests one entry per exact row name and only the cells listed as missing. Treatment matching is separate; unmatched treatment entries remain scenario rows.
- The Medication Reference previously contained 2,791 records: 2,776 index-only and 15 source-linked drafts. It remains a later stage, after the small Step 11 batch.

## Independent Step 11 completion

1. Refresh the gap audit and resume with a small source-checked batch, prioritising not-to-be-missed causes, then common and uncommon causes. Check for saved owner/editor versions before changing any packaged sheet.
2. Treat every rendered row as a standalone diagnosis. Duplicate names, aliases and clinically similar conditions must each receive their own complete content; a filled same-name or similar-name row never substitutes for another row.
3. Fill each empty column independently for that exact diagnosis: cardinal features, distinguishing clue, investigations, expected findings, initial management, disposition/follow-up, and the applicable medication fields. Text in management or a treatment note must not be counted as filling features, investigations, expected findings, disposition or medication columns.
4. Prohibit cross-references between rows and columns. No cell may say “as above”, “same as”, “ditto”, “see management”, “see investigations”, “see [another condition]”, “refer to the row above”, or use an arrow instead of content. Every cell must be understandable when read alone.
5. Keep the clinical relationship within a row without using cross-reference wording: expected findings must state the actual results of that row’s investigations; management must state that condition’s own immediate actions, non-drug care and disposition; medicine fields must state their own drug, dose, adverse-effect, contraindication/interactions and monitoring content where applicable.
6. Do not copy generic or another condition’s text merely to make a cell nonempty. Where no medicine is indicated, state “No medicine indicated” with the condition-specific reason; mark drug-only fields explicitly not applicable rather than leaving them blank or inventing treatment. Keep referral and supportive care distinct from prescribing. Masquerades receive diagnostic detail only, not new treatment.
7. Fill only genuinely empty cells. Preserve every existing row, identity, order, wording, link, review record and owner/editor edit. Use append-only Step 11 records with pre-change hashes and reversible operations; no bulk overwrite or reformatting.
8. Verify new clinical statements against current Australian sources first; explicitly labelled authoritative British guidance is allowed. Record sources and access dates in the batch audit. Do not invent doses, investigations, referrals or PBS status; mark unresolved entries for clinician review.
9. Reconcile Step 13 only for medicines newly named in the changed Step 11 rows. Preserve existing medicine entries and add dose, class, contraindications, monitoring and PBS information only where verified.
10. Apply and report the small batch before any large-scale run. Larger automated drafting waits for available AI Gateway credits; manual source-checked batches can proceed without them.

## Validation and audit

- Add focused checks proving that populated management text does not satisfy any other column, duplicate-name rows are assessed separately, and cross-reference phrases are rejected rather than accepted as content.
- Rerun the classified audit and report exact sheets, rows and individual fields changed, remaining counts by column and presentation, sources used, rejected entries and unresolved clinical-review items.
- Run focused Step 11/Step 13 tests and the Parts 1–3 checks. Check changed sheets on desktop and phone, including independent cell content, collapsed Rare/Masquerades groups, readable tables and navigation.
- Commit the audited changes. Leave Parts 4 and 5 untouched and do not publish.

## Medication Reference after the Step 11 batch

- Audit duplicate names, aliases and existing source-linked drafts before selecting medicines.
- Start with a small deduplicated set of generic medicines used by the changed Part 1 sheets. Enrich only index-only records with verified formulation, indications, adult and paediatric dosing, contraindications, interactions, monitoring, adverse effects, pregnancy/lactation and renal/hepatic precautions.
- Use generic names, with brand names only for the existing vaccine and device-product exceptions. Verify Australian PBS status separately against the current official schedule; never infer it from British guidance.
- Keep unverified fields explicitly marked for review rather than filling them speculatively. No bulk overwrite or schema migration.
