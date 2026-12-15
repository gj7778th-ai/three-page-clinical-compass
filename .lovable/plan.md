# Carry on with the open work

1. Add the finished clinical sheets: about 199 sheets written since the last save get merged, checked and saved. The sheet writer keeps going for the rest.
2. Put the finished exam questions into Exam Studio: load the saved AMC gap questions and college topic drafts that pass the quality checks (3+ line scenarios, no duplicate scenarios, OSCE and CCE names, original stations unchanged). Then restart the stopped AMC and college runs from where they stopped, and load each part as it finishes.
3. Load the remaining 429 longer scenarios so all 940 are in.
4. Make the free topic coverage list (AMC, CCFP and other colleges by exam format) and save it in Files.
5. Free fixes: black eye bars on patient photos, the error on the clinical picture atlas guide page, Step 11 stacked cards on phones, Atlas home tiles, double banners on recaptioned plates.

## Technical
- `bun scripts/merge-template-batch.mjs /tmp/tpl/run2`, then sheet-asset sync and commit.
- Exam import via `import-exam-studio.py` with the pool copied to /tmp/pool, EXAM_UPGRADES off; restart `run-bank-topics.sh` and the AMC gap run split into runs under one hour using `--offset`.
- Coverage list from a new `scripts/exam-topic-coverage.mjs` to /mnt/documents.
