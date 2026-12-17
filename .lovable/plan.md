# Fix Part 1 and Exam Studio, apply audit recommendations, load new questions

Scope: Part 1 Presentations and Part 3 Exam Studio only. Parts 2, 4 and 5 are left as they are. Nothing is published. No paid AI writing is used: every step below works from content already saved in the project.

## What the checks found today

- History routing: the word-boundary correction is saved, but one check still fails. "Noisy, high-pitched breathing" in a child is caught by the child rule before the breathing rule.
- 240 sheets carry their own history questions that are hidden because they are labelled with a pain mnemonic on a non-pain topic.
- 2,087 sheets hold question-to-cause links that the discriminating questions table does not use.
- The presentation audit (792 sheets screened) flags 7 work and certificate sheets (P-catalogue 520, 521, 523, 527, 528, 536, 540) with no differential rows and "links"/"safety" flags, and 452 sheets citing an older Red Book edition.
- Exam Studio: the level balance check fails (40/40/20), and the college bank now holds 3,752 multiple-choice questions while the loader only knows 2,608. Re-running the loader as it stands would drop about 1,144 questions added from GitHub.
- 131 staged college questions are held back (77 clue-matching drafts, 30 uneven choices, 12 needing a picture, 5 KFP option counts, 4 stations without tasks, 2 give-away choices, 1 wrong-country wording).
- One trade-name check fails on a presentation sheet.

## Part 1 — Presentations

1. Finish the routing fix: breathing, stridor, cough and wheeze in a child go to the breathing questions, not the general child set. All routing checks must pass.
2. Rebuild Step 2 questions from each sheet's own content:
   - a sheet's own history questions always show; a pain mnemonic label on a non-pain topic is relabelled "Topic-specific questions" rather than hiding the questions;
   - the sheet's question-to-cause links are merged into the discriminating questions table (question, answer, likely cause, why), without repeats;
   - any not-to-miss cause in the sheet's differentials that has no question gets one built from that sheet's own distinguishing clue;
   - the generic topic questions are used only when a sheet has none of its own.
3. Repeated content: a scan lists questions repeated within a sheet and identical question blocks shared by unrelated sheets; repeats inside a sheet are removed at display, and the shared-block list is reported.
4. Audit flags:
   - the 7 work and certificate sheets are confirmed to open in the administrative format (purpose, authority, consent, facts, obligations, documentation), so empty differential rows are not shown; broken links are repaired; the safety flags are checked against the sheet and reported;
   - Red Book: the 452 citations are listed with the edition they name. The edition label is changed only where the current edition is confirmed from the RACGP page; otherwise it is reported for your review, not guessed.
5. Missing rows and columns: a scan lists every table with empty cells per sheet. Cells are filled only from data already in the same sheet; anything that would need new clinical writing, doses or legal wording is listed for review, not invented.
6. ECG strips: a scan of every strip shown on presentation sheets for cut-off or incomplete tracings; faulty ones are redrawn by the existing strip builder and labelled.
7. Trade name: the one failing sheet is corrected to the generic name.

## Part 3 — Exam Studio

1. Make the college loader add-only, so questions added from GitHub are kept and item numbers never change. A check confirms no question disappears.
2. Pass the 1,144 GitHub-added questions through the same quality gates as the rest (stem length, five matched choices, no give-away, correct exam tag); failures are held and listed, not deleted.
3. Load the held staged questions that can be fixed by rule alone (KFP option counts from the existing padding files, wrong-country item re-tagged to its own exam, picture items once their picture is attached). The 77 clue-matching drafts and 30 uneven-choice items need rewriting and stay held, with their numbers reported.
4. Restore the 40/40/20 level balance check using the saved level rules, keeping hard-flagged items outside the quota as agreed.
5. Recount every exam's curated list (FRACGP, ACRRM, MRCGP and MRCGP EMQ, CCFP, FRNZCGP, AMC CAT, PLAB, MCCQE, NZREX) from the merged pool and report before and after.
6. Scan for duplicate scenarios within a format and hide the later copy, keeping its number and answer history.

## Checks before saving

- Routing, discriminating-question, exam bank and exam studio checks all pass; full suite run, with the Part 2 emergency failures reported separately as out of scope.
- On screen: P88 indigestion, P90 excessive wind, P766 insect bites, P2781 stridor, one of the 240 relabelled sheets, one certificate sheet, plus one question from each exam list.
- Report: sheets changed with numbers, questions loaded and held with reasons, counts before and after, and anything left for your review.
- Saved to GitHub; not published.

## Technical details

- `src/lib/complaintQuestions.ts`: extend the paediatric exclusion in `archetypeFor` with `breath|stridor|cough|wheez|noisy`.
- `src/lib/discriminatingQuestions.ts`: merge `template.questionLinks`, sheet `discriminators` first, differential-derived probes, `keyQuestions` only as last fallback; dedupe by normalised question.
- `src/components/HistoryFull.tsx`: remove the mnemonic guard on `own`; relabel instead.
- New read-only scans under `scripts/` (table gaps, repeated questions, Red Book editions, ECG strips) writing reports to `docs/audits/`.
- `scripts/import-staged-exam-banks.py`: merge with existing `public/exam-studio/college` chunks by id, exclusive add, stable `sid`.
- Tests: extend `complaintQuestions.test.ts`, `discriminatingQuestions.test.ts`, `examBanks.test.ts`, `examStudio.test.ts`.
