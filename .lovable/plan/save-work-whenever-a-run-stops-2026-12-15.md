# Save work whenever a run stops

All five writing runs are still going: remaining clinical sheets, flagged MCQ repairs, empty college topics, Crash Course/Oxford book questions, and MCCQE questions. Their progress is already kept topic by topic, so a stopped run loses nothing and resumes without paying twice.

## What happens when any run stops (finished, cut off, or out of credit)
1. Save all its draft files straight away.
2. Clinical sheets: merge the finished sheets into the book, then save.
3. Exam runs: load only questions that pass the quality checks into Exam Studio (failed ones left out, no duplicate scenarios, OSCE/CCE names, originals unchanged), then save.
4. Update the topic coverage list in Files once the exam runs are done.
5. A cut-off run resumes from its save point only if credit remains.

## Technical details
- On each end notice: `git add -A && git commit`.
- Sheets: `bun scripts/merge-template-batch.mjs /tmp/tpl/run3`, sheet-asset sync, commit.
- Exam: copy the pool to /tmp/pool, run `python3 scripts/import-exam-studio.py /tmp/pool --drop-blocked`, commit; then `node scripts/exam-topic-coverage.mjs`.
