# Continue Part 1 Step 11, then the Medication Reference

## Current state checked on 30 December 2026

- The Git working tree is clean at commit `8e8b2901`.
- Step 11 now covers 1,690 Part 1 sheets and 38,729 non-masquerade rows. The last applied batch filled 10,430 empty cells in 3,202 rows on 146 sheets and added 1,065 differentials on 112 sheets.
- Remaining empty diagnostic cells: 18,232 management; 17,306 distinguishing clue; 17,307 expected findings; 13,363 investigations; 10,355 cardinal features; 796 disposition/follow-up.
- Medicine columns are not all genuinely empty: 3,831 rows are complete, 3,134 contain legacy combined treatment text, 48 are partial, 5,194 appear to need referral or non-drug care, 10,067 need a medicine-need decision, and 16,455 have no management text.
- Twenty-three sheets have no empty diagnostic cells. Sheet 36, “My blood pressure fluctuates throughout the day,” is complete in the current structural audit, including its medicine columns.
- The next four sheets have six flagged management cells: sheet 145 sensory neuropathy; sheet 146 Huntington's disease; sheet 124 otitis media or mastoiditis and sarcoidosis; sheet 155 ECU tendinopathy and triangular fibrocartilage complex tear.
- The Medication Reference has 2,791 records: 2,776 index-only and 15 source-linked drafts.
- The AI Gateway balance is 0.00 credits, so another large automated drafting run cannot start now. The first small batch below can be written and source-checked manually; larger automated passes wait for available credits.

## Next Step 11 batch

1. Check each target sheet for a saved owner/editor version before changing the packaged sheet. Preserve all existing wording, row identities, ordering, links, review metadata and owner edits.
2. Confirm that each of the six flagged cells is genuinely empty rather than already covered by a treatment note. Fill only the empty management text; do not duplicate a supplied regimen or alter the medicine cells.
3. Check every new clinical statement against three credible independent sources. Use current Australian guidance and product information first; authoritative British guidance is allowed when explicitly labelled. Record source and access date in the batch audit. Do not invent doses, investigations, referrals or PBS status.
4. After that six-cell batch, take one small Cardiovascular System batch, where sheet 36 appears as P11. Prioritise not-to-be-missed causes, then common and uncommon causes. Add only verified missing differentials; masquerades receive diagnostic detail only, never new treatment.
5. Reconcile Step 13 on the changed sheets so any medicine newly named in Step 11 is not omitted. Preserve existing entries and add dose, class, contraindications, monitoring and PBS information only where verified.

## Medication Reference after the Step 11 batch

- Audit duplicate names, aliases and records already containing source-linked drafts before selecting medicines.
- Start with a small set of generic medicines used by the changed Part 1 sheets. Enrich only index-only records, with formulation, indications, adult and paediatric dosing, contraindications, interactions, monitoring, adverse effects, pregnancy/lactation, renal/hepatic precautions and hypersensitivity where supported.
- Use generic names, with brand names only for the existing vaccine and device-product exceptions. Verify Australian PBS status separately against the current official schedule; never infer it from British guidance.
- Keep unverified fields explicitly marked for review rather than filling them speculatively. No bulk overwrite or schema migration.

## Technical details and checks

- Use the existing append-only Step 11 records (`ddxSupplement`, `conditionMgmt` and, only for verified omissions, `ddxAdded`) with pre-change hashes and reversible write operations. Do not reformat whole sheets.
- Refresh the reader sheet assets, rerun the classified audit, and report exact sheets, rows, fields and source records changed plus the remaining counts.
- Run focused Step 11/Step 13 and Medication Reference tests, then the Parts 1–3 checks. Leave Parts 4 and 5 untouched.
- Check each changed sheet on desktop and phone, including collapsed Rare/Masquerades groups, readable tables and working navigation. Commit the audited changes; do not publish.
