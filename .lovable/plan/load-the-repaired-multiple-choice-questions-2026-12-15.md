# Load the repaired multiple-choice questions

The weak-question repair run has finished: 1,639 of the flagged questions now have rewritten scenarios and choices, and none are left to do.

## Steps
1. Load the repaired questions into Exam Studio. Each one keeps its correct answer and its question number.
2. Run the checks after loading: scenarios 3+ lines, choices short and similar in length, correct answer not clearly the longest, no duplicate scenarios, OSCE and CCE names only, original stations unchanged.
3. Drop any repair that fails the checks and keep the original question.
4. Save, then refresh the topic coverage list in Files.
5. The other four runs (clinical sheets, college gap topics, Crash Course/Oxford books, MCCQE bank) keep going and each is loaded and saved when it ends.

## Technical
- Copy `drafts/exam-studio-src/uploads-pool.json` to /tmp/pool, run `python3 scripts/import-exam-studio.py /tmp/pool --drop-blocked` (applies `mcq-fix-*.json` by key, correct-index unchanged gate; EXAM_UPGRADES off).
- Run `src/test/examStudio*` and `lengthened` tests, then `scripts/exam-topic-coverage.mjs`, commit.
