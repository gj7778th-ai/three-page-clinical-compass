# Complete Step 11 and Step 13 on every Part 1 clinical sheet

The new layout is in place. What is left is content: most rows still have no pathophysiology line, many Step 11 rows have no medicine details, and some Step 13 entries are incomplete. Parts 4 and 5, administrative, mixed and mental health sheets are not touched. No existing wording, dose or row is rewritten or removed; only empty cells are filled.

## What is empty today (counted from the sheets)

| Area | Filled | Empty |
|---|---|---|
| Step 11 pathophysiology | 4,925 rows | 56,806 rows (33,065 different condition names); 807 sheets show no column at all |
| Step 11 treatment entries | 15,179 with a medicine line | 17,002 without medicine, side effects or contraindications; 18,198 without monitoring |
| Step 13 drug reference | 14,732 medicines | 78 without contraindications, 68 without interactions, 35 without indication, 30 without monitoring; 89 sheets have no drug list |
| Step 13 "named in Step 11" rows | — | show a pointer only, no dose or safety details (count measured in step 1) |

Some of the 17,002 are conditions where no medicine is the right answer; those get a short stated reason instead of a blank.

## Work, in order

1. **Measure exactly** per sheet what each rendered Step 11 row and Step 13 entry lacks (including the "named only" medicines), and save the list as the worklist and starting audit.
2. **Pathophysiology, written once per condition name.** One mechanism line (1–2 sentences, abbreviations in full, no doses or treatment) for each of the 33,065 names, kept in the shared mechanism file so the same condition reads the same on every sheet. Most-used names first (diabetes mellitus, hypothyroidism, anxiety, depression, anaemia …). Non-disease rows such as "drug side effects" or "alcohol" get a line about the mechanism by which they cause that presentation, or are left without one when none applies.
3. **Step 11 treatment gaps.** Run the existing Step 11 filling tool on the remaining rows: medicine (generic name), adult dose, side effects, contraindications and monitoring, each tied to its own row. Where the dose cannot be verified the existing wording "Dose not verified here…" is used rather than an invented dose. Masquerade rows still receive no new treatment.
4. **Step 13 gaps.** Fill the missing contraindications, interactions, indication and monitoring cells; replace each "named in Step 11" pointer row with a full entry (class, indication, dose as in Step 11, contraindications, side effects, serious effects, interactions, monitoring); build a drug list for the 89 sheets that have medicines in Step 11 but no list.
5. **Checks on every batch before it loads:** whole-name matching only, no cross-topic text, no brand names (devices and vaccines excepted), no genetic or paediatric fallbacks on unrelated conditions, no cross-references such as "as above", doses present or explicitly marked unverified, high-risk interaction wording kept in the warning colour.
6. **Load chapter by chapter** (Cardiovascular first, then in Book order), with a reversible audit file per batch and the existing tests extended: every earlier phrase still shown, every filled cell belongs to its own row, and the "source files unchanged" test chain updated to include the new appends (this also repairs the existing failure on sheet 505).
7. **Verify in the app** on desktop and phone for a sample of sheets from each chapter, signed out; report exact counts filled, held and still empty. Nothing is published automatically.

## What you should know before approving

- The writing is done at development time by AI (the model already used for Step 11 filling), not while readers use the app. It needs AI credits; the earlier run stopped when credits ran out. If credits run out again the work stops cleanly at a chapter boundary and resumes later.
- The written text is structurally checked, not clinically verified. Per your standing rule it loads without a visible draft label and stays recorded as unreviewed in the audit files for your review.
- Size: roughly 33,000 mechanism lines, up to 17,000 treatment entries and a few hundred drug-reference cells. This will take several long runs, not one.

## Technical details

- Pathophysiology: new `scripts/write-step11-pathophysiology.mjs` (worklist from `build-step11-pathophysiology.py`, batches of ~40 names per call through the Lovable AI Gateway, drafts under `/tmp` then `drafts/ai-generated/step11-pathophysiology/`), gate script, merged into `public/data/step11-pathophysiology.json` under `names`; hand-written and condition-monograph lines keep precedence. Split the file by first letter if it exceeds ~2 MB so each sheet fetches a small part.
- Step 11 treatment: `scripts/fill-step11.ts --draft/--apply --write` on remaining needs (appends `conditionMgmt` / `ddxSupplement`, recorded in audit), sharded, resumable.
- Step 13: new `scripts/fill-step13.ts` writing a per-sheet `drugSupplement` (empty-cell fill and named-only entries) read by `MasterSheet` the same way `ddxSupplement` is; sheet `drugs[]` entries are never edited.
- Tests: extend `mergedManagement.test.tsx`, `step11Fill.test.ts`, `masterRollout.test.tsx` hash chain; new `step13Fill.test.ts`.
- Audits in `docs/audits/step11-13-completion-<date>.json`; roadmap updated per chapter.

## Optional ideas
- Owner page listing the newly filled cells per chapter for quick review and sign-off.
