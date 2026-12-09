# Apply the uploaded exam standard

## What changes for readers
- MCQs: every question shows exactly 5 choices (A–E), one correct; scenarios 3–6 lines (45–90 words).
- EMQs: every set has 8–11 cases and 12–16 shared choices; scenarios 45–90 words.
- KFPs: choices scale with the number of answers (2→8, 3→10, 4→12, 5→14, 6→16); scenario 70–130 words with vitals/results.
- Mock exams: the short free practice paper stays open to everyone. Subscribers, owner and editors also get six full papers: FRACGP AKT (150 MCQ, 4 h), FRACGP KFP (70 cases, 4 h), FACRRM MCQ (125, 3 h), MRCGP AKT (160 SBA+EMQ, 2 h 40), AMC MCQ (150, 3 h 30), PLAB 1 (180, 3 h). Each has a timer, auto-save, unanswered list and domain scores.

## Steps
1. Measure the bank against the standard (MCQ choice counts, EMQ cases/choices, KFP choice ladder, scenario lengths) and report numbers.
2. Remove any choice cap in the importer so KFPs keep the full ladder; rebuild the bank.
3. Dev-time writer passes (no runtime AI): pad EMQ sets below 12 choices or 8 cases, top up KFP distractors to the ladder, fix MCQs not at 5 choices, finish lengthening short scenarios; outputs pass the existing quality gates, flagged "AI-drafted, unreviewed".
4. Add the six full papers to the mock exam page behind the subscriber lock; free short mock unchanged.
5. Tests: extend scripts/test_exam_rules.py with the MCQ, EMQ and KFP rules; check paper sizes. Browser-check free mock signed out and a locked full paper.
6. Update memory (scenario-length, emq-kfp-options) and AGENTS.md with the new standard.

## Technical details
- Files: scripts/import-exam-studio.py, scripts/generate-exam-items.mjs (new --pad-emq, --pad-kfp, --fix-mcq modes), src/lib/examPractice.ts (PAPERS list), src/routes/exam-studio_.mock.tsx, src/lib/examAccess.ts reuse.
- Keep IDs and original items' wording; padding only adds options/cases.
