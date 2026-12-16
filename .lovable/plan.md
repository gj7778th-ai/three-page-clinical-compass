# Exam Studio: fill every exam, curate by level, then add pictures

## What I found

- Choosing MCCQE, CCFP, FRNZCGP (GPEP), MRCGP International or NZREX shows no multiple-choice questions. Live questions carrying those exam labels: 0 MCQs each. Their stations are thin too (CCFP 28, FRNZCGP 30, MRCGP International 30, NZREX 30).
- Cause: an exam outside Australia shows only questions labelled for that exam, and none of the 10,700 live MCQs carry those labels. 6,833 MCQs carry no exam label at all and are offered only to FRACGP and FACRRM.
- Waiting in the project, not yet in the app: 2,730 MCQs, 34 EMQ sets (321 cases), 5 KFPs, 3 CCE cases and 1 OSCE across FRACGP, ACRRM, AMC, MRCGP, PLAB, MCCQE, CCFP and NZREX. None has a difficulty level. 2,057 of the MCQs have stems under 45 words.
- Pictures: 224 of the waiting questions are picture questions. Only 2 picture files exist (two rash photographs). The rest are links to source pages with licences not yet checked.
- Practice questions in Exam Studio are already open to everyone. Only the full timed mock papers need a subscription.

## Step 1 – Load the waiting exam questions

1. Convert the 2,773 waiting items to the Exam Studio format, keeping their identifiers and labelling each for its exam. Existing questions, identifiers, progress and answer history stay untouched.
2. Checks before anything loads: valid answer key, five distinct options, no answer given away by the title, no duplicate of a live question or of another waiting question, and no Australian-only rule inside a UK, Canadian or New Zealand question. Anything failing is held and listed, not loaded.
3. Short stems load (as you allowed earlier) and go on the list for lengthening.
4. New Zealand MCQs are labelled for GPEP written, and shown under NZREX as "knowledge practice", clearly marked as not part of the official NZREX Clinical exam, which is stations only.
5. Picture questions load only where the case can be answered from the wording alone; the other picture questions wait for Step 3.

## Step 2 – A curated list for each exam

Everything stays available to every user under "All exams". Choosing an exam gives a curated list built from:

- questions labelled for that exam, plus
- general questions that do not depend on another country's rules, so MRCGP International, CCFP, FRNZCGP, MCCQE and the others no longer open empty. Australian-specific questions stay out of UK, Canadian and New Zealand lists, as you decided on 15 December.

Difficulty for each exam:

| Exam group | Exams | Moderate | Difficult | Very difficult |
|---|---|---|---|---|
| Entry / licensing | AMC, PLAB, MCCQE, NZREX, NAC | about half | about half | not shown |
| Postgraduate | FRACGP, FACRRM, MRCGP, MRCGP International, FRNZCGP, CCFP | about 20% | about 40% | about 40% |

- The same rule applies to every format: MCQ, EMQ, KFP, CCE, OSCE and StAMPS.
- The Moderate share for postgraduate exams is a fixed selection, so the list does not reshuffle between visits.
- The difficulty picker still works inside the curated list, and "All exams" still shows all three levels.
- New questions receive a level by the same bank-label method the app already uses. It stays described on screen as a practice label, not an official exam standard.
- Each exam's page shows how many questions are in its list, and which are exam-labelled versus general.
- Full mock papers for an exam draw from the same curated list.

## Step 3 – Pictures

1. Attach the 2 rash photographs already saved, with their credits.
2. Match picture questions to pictures already in the Atlas (your own uploaded plates) where the finding is the same.
3. For the roughly 90 questions that have a specific source page, check each licence and credit individually, and add only those that allow reuse, with attribution shown after the answer.
4. Picture questions still without a verified picture remain held and are listed for you, rather than shown with a wrong or unlicensed image.

## What you will get at the end

- Counts per exam and format, before and after.
- Numbers loaded, held (with reasons) and duplicates removed.
- Pictures attached, and pictures still missing.
- Checks run on screen for each exam. Nothing is published, and nothing is called clinician-reviewed.

## Technical details

- `src/lib/examBanks.ts`: replace `bankMembership` with exam-labelled, shared (general, jurisdiction-neutral) or excluded; add a `curated(bank, fmt, items)` selector applying the level mix with a stable hash on the item id; extend the jurisdiction test so UK-only, Canada-only and NZ-only wording is kept out of other regions.
- `src/lib/examProfiles.ts`: update `DIFFICULTY_TARGET` (licensing 50/50/0, postgraduate 20/40/40) and its note; add a supplemental NZREX knowledge-practice MCQ part.
- `src/routes/exam-studio.tsx`, `src/routes/exam-studio_.mock.tsx`, `src/lib/examPractice.ts`: use the curated selector for lists, counts, topic and task filters, and paper pools.
- New deterministic `scripts/import-staged-exam-banks.py` (dry run by default, exclusive create, whole-batch validation) writes into the existing importer input; then `import-exam-studio.py` runs with the uploads pool, with a before/after check that no existing id or count drops. Index totals are regenerated.
- Pictures become CDN asset pointers with source, licence and credit stored on the item (`illustration`), shown only after the answer where marked answer-review-only.
- Tests: membership and level mix per exam group, no Australian-only item in a non-Australian list, importer validation, id preservation.
- Rules recorded in AGENTS.md and project memory once built.
