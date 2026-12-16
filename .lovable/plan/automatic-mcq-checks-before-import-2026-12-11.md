# Automatic MCQ checks before import

## What it does
Before any MCQ batch goes into Exam Studio, a check runs and stops the import if anything fails. It flags:
1. **Short scenarios:** any MCQ scenario under 3 lines (under 45 words). More than 95 words is flagged too.
2. **Uneven answer choices:** not exactly 5 choices; any choice over 90 characters; the longest choice more than about 2.5× the shortest; duplicate choices; or the correct answer standing out as clearly the longest.
3. **Changed correct answers:** for every existing question, the correct answer text must match the current bank. Choices may be shuffled, but the answer cannot become a different choice and no choice may be reworded unless it was meant to be.

## How you see results
- A short report lists each flagged question by ID, what failed, and the line to fix.
- The import stops when anything fails, and the bank stays as it was. A "report only" option shows the problems without stopping.
- Questions in a new batch that fail are held back, not shown as one-liners.

## Steps
1. Add the check as a step before import.
2. Run it against the current bank and the pending lengthened MCQs, and report what it catches.
3. Add tests that make sure it catches a one-line scenario, a lopsided set of choices, and a swapped answer, and lets a clean question through.

## Technical details
- New scripts/check-mcq-batch.py holds shared functions (word count, option evenness, answer-text snapshot keyed by repair_key/id). import-exam-studio.py calls it after apply_lengthened/apply_rewrites and before writing, comparing each item's correct option text (options[correct_index]) with a snapshot of public/exam-studio before the run. Exit code 1 on failure; --report-only flag.
- Comparison uses answer text, not index, because the importer shuffles options.
- Tests: scripts/test_mcq_batch_check.py, run beside test_exam_rules.py.
