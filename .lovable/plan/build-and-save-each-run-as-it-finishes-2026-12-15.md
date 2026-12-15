# Build and save each run as it finishes

Each background writing run is loaded into the app and saved as soon as it ends, instead of waiting for all runs to finish.

## Steps, per run
1. Clinical sheet run (remaining sheets with adaptive history and the five-group Step 11 table): merge the finished sheets, rebuild the sheet files, check one clinical and one advisory sheet in the browser, save.
2. AMC MCQ run (222 topics with fewer than two MCQs): load the questions that pass the quality checks into Exam Studio, check the totals, save.
3. College topic run (AMC, CCFP, PLAB, NAC, NZREX, MRCGP, FRACGP, FACRRM, FRNZCGP, MRCGP International): load each bank as soon as its part of the run is done, so finished banks appear in Exam Studio even if credit runs out later; save after each bank.
4. After each load: no duplicate scenarios, scenarios 3 or more lines, OSCE and CCE names only, original CCE/OSCE stations unchanged.
5. When all runs end: build the free topic coverage list (each AMC, CCFP and college topic against MCQ, EMQ, KFP, OSCE, CCE) and save it in Files.

## Technical details
- Sheets: `bun scripts/merge-template-batch.mjs /tmp/tpl/run2`, sheet-asset sync, commit.
- Exam items: copy uploads-pool.json to /tmp/pool, run `import-exam-studio.py` on the new drafts, rebuild `public/exam-studio` chunks and index, run the exam tests, commit.
- Banks are loaded one at a time from `drafts/ai-generated/exam` by bank prefix; `/tmp/banks.log` shows which bank finished.
- Coverage list: new `scripts/exam-topic-coverage.mjs`, output to /mnt/documents.
