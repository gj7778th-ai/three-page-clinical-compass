# More moderate questions for FRACGP and ACRRM

## What I found

FRACGP and ACRRM lists are held down by one rule: moderate questions may make up only one-fifth of each list. That rule leaves suitable moderate questions out.

| Exam | Format | Shown now | Moderate shown now | Moderate left out | After the change |
|---|---|---|---|---|---|
| FRACGP | MCQ (AKT) | 8,596 | 1,719 | 1,820 | 10,416 |
| FRACGP | EMQ | 571 | 114 | 102 | 673 |
| FRACGP | KFP | 1,596 | 319 | 31 | 1,627 |
| FRACGP | CCE | 701 | 131 | 0 | 701 |
| FRACGP | Total | 11,464 | | 1,953 | 13,417 |
| ACRRM | MCQ | 8,596 | 1,719 | 1,820 | 10,416 |
| ACRRM | StAMPS | 738 | 148 | 7 | 745 |
| ACRRM | Total | 9,334 | | 1,827 | 11,161 |

## What will change

1. FRACGP and ACRRM show every suitable moderate question, as well as every difficult and very difficult one. FRACGP rises by 1,953 questions and ACRRM by 1,827.
2. The lists stay mostly difficult and very difficult: about 66% of the MCQ list, 68% of EMQ, 78% of KFP and 79% of StAMPS.
3. The line under each exam that explains the level mix is reworded for these two exams.
4. Full mock papers for FRACGP and ACRRM draw from the larger lists; the level mix inside a paper is not changed.

## What stays the same

- MRCGP, MRCGP International, FRNZCGP and CCFP keep the one-fifth moderate limit.
- AMC, PLAB, MCCQE and NZREX keep moderate and difficult questions only.
- No question is rewritten, re-levelled or renumbered; saved progress and answer history are untouched.
- Questions that rely on another country's rules stay out of both lists.
- Nothing is published.

## Checks

- Recount both exams in every format and confirm the numbers in the table.
- Update the exam-list tests: FRACGP and ACRRM include all moderate questions; the other postgraduate exams still stop at one-fifth; entry exams still show no very difficult questions.
- Open FRACGP and ACRRM in Exam Studio as a signed-in reader and confirm the new totals and that a moderate question opens and marks.

## Technical details

- `src/lib/examBanks.ts`: replace the single `POSTGRADUATE_MODERATE_SHARE` with a per-exam share (FRACGP and FACRRM uncapped, others 0.2) used by `curate`; the memoised `curated` is unchanged.
- `src/lib/examProfiles.ts`: update `DIFFICULTY_TARGET_NOTE` wording.
- `src/test/examBanks.test.ts`: adjust and extend the level-mix cases.
- Memory rule "Curated exam lists" and `src/lib/AGENTS.md`: record the FRACGP/ACRRM exception.
