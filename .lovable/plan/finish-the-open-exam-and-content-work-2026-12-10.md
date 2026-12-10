# Finish the open exam and content work

## What is left (checked just now)
- Family Medicine book (Dr Faridah Amin): 33 of 39 parts reworded; 6 left.
- RACGP check booklets: 93 of 229 parts done; 136 left.
- Nasir Shah book: finished and in the bank.
- Extra answer choices (26 draft files) written but not yet added to the bank.
- About 1,380 scenarios still shorter than 3 lines.
- Exam Studio lock screen has no Sign in link, so the owner and editors get stuck when signed out.

## Steps, in order
1. Add a "Sign in" link to the Exam Studio lock screen; owner and editors go straight in after signing in.
2. Finish the last 6 parts of the Family Medicine book, then add its questions to the bank.
3. Add the extra answer choices to the bank (keyed answers unchanged), so MCQs have 5 choices, EMQs 12–16 and KFPs follow the 2→8 … 6→16 scale.
4. Find why the scenario rewriter says "nothing left" while 1,380 short scenarios remain, fix it, and rewrite them to 3–6 lines.
5. Resume the check booklets in back-to-back runs until all 229 parts are done, adding to the bank after each run.
6. Run the exam standard check and open Exam Studio as owner to confirm counts and access.
7. Then continue the roadmap: patient leaflets to 400+, genetics deck pictures with credit line.

## Technical details
- `src/components/ExamLock.tsx`: link to the existing sign-in page with a return path; `useExamAccess` waits for role loading.
- Rewording: `bun scripts/generate-exam-items.mjs --from-draft faridah-fm` / `check-units` (background, resumes from done.json).
- Merge: copy `drafts/exam-studio-src/uploads-pool.json` to `/tmp/pool`, run `python3 scripts/import-exam-studio.py /tmp/pool`, then `scripts/test_exam_rules.py`.
- Lengthen gap: compare the writer's short-item selector with the 45-word test threshold and the giveaway gate; retry rejects.
- Credits: runs stop cleanly at zero credits and resume from saved progress.
