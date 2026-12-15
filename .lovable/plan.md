# Fix exam questions, finish the drafts, keep writing sheets

## What I found
- Every saved college draft (AMC, CCFP, PLAB and the others) is already in Exam Studio, apart from 26 MCQs that failed the checks. The runs stopped early, so only a small share of the topics have questions so far. That's why the coverage list shows 1,012 topics with none.
- About 1,500 existing MCQs have quality problems: 748 scenarios are too long, 573 have a choice over 90 characters, 571 have choices of uneven length, 394 have a correct answer that is clearly the longest, and 12 have scenarios under 3 lines. Several problems can be on the same question.
- 918 of 2,366 clinical sheets have the new layout, so about 1,450 are left.

## Steps
1. **Fix the flagged MCQs.** Rewrite only the flagged parts: shorten long scenarios to 45–95 words, and make the choices short and of similar length so the answer doesn't stand out. Each question keeps its correct answer and its ID. Then load them, check them and save. This uses writing credit.
2. **Rewrite the 26 MCQs that failed the checks** with the same checks, then load them.
3. **Finish the college topics, gaps first.** Write questions and stations for the topics the coverage list shows with nothing, one exam at a time, in runs under an hour that pick up where the last one stopped. AMC and CCFP go first, then PLAB, the Canadian exam, NZREX and the rest. Each run gets loaded, checked (3+ line scenarios, no duplicate scenarios, OSCE and CCE names, original stations unchanged) and saved before the next one starts. The coverage list gets updated as runs finish.
4. **Keep writing sheets.** Restart the sheet writer for the remaining ~1,450 sheets, with patient-group rows where they apply, and merge and save each batch.
5. Everything stops cleanly if credits run out, and whatever is finished stays saved.

## Technical
- The MCQ repair uses a new `--fix-flagged` mode in `generate-exam-items.mjs`. It reads the check list from `check_mcq_batch.py` and writes `mcq-fix-*.json`, which the importer applies by key, using the same correct-answer-unchanged gate.
- Bank runs use the coverage CSV gap list through `--topics`, and `run-bank-topics.sh` gets a progress file outside /tmp so it can resume.
- Sheets: `TPL_OUT=/tmp/tpl/run3 bun scripts/template-rewrite.mjs --all`, then `merge-template-batch.mjs`.
