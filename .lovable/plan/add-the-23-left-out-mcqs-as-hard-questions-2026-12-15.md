# Add the 23 left-out MCQs as hard questions

## What changes
- The 23 new MCQs left out last load (choices too long or uneven, or correct answer clearly the longest) are added to the MCQ bank.
- Each is shown as a hard question (Very difficult level), counted outside the usual 40/40/20 level split, like the earlier hard block.
- Each also gets a private "needs choice fixing" mark so a later repair pass can even out the answer choices; readers don't see it.
- Reload Exam Studio, run the exam tests, save, and report the new total.

## Technical details
- `scripts/import-exam-studio.py`, `--drop-blocked` branch: instead of popping new items whose blocking reasons are option-related, keep them with `hard: true`, `level: "Very difficult"`, `needs_option_fix: true`; print a count. Existing-item problems still stop the import.
- Rerun `import-exam-studio.py /tmp/pool --drop-blocked`, `bunx vitest run src/test/examStudio* src/test/examCheckpoints.test.ts`, commit.
- Record in scripts/AGENTS.md and memory: owner (15 Dec 2026) loads option-gate failures as hard items, flagged for repair.
