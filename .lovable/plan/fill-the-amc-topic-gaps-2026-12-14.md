# Fill the AMC topic gaps

## What you get
- Every topic from your AMC upload gets at least two MCQs, written as 3–6 line cases with named patients.
- The 62 AMC topics that have no presentation sheet get one, in the usual multi-page layout with adaptive history questions and the five-group Step 11 table.
- The Misc topics page then shows all 460 topics, each opening its sheet.
- The 429 finished longer scenarios are added to the app as well.

## Order
1. Add the 429 longer scenarios and count how many one-line cases are left.
2. Free check: list the AMC topics that have no MCQ, matching on title and topic words.
3. Write the 62 missing sheets. Each gets a new P number and existing numbers stay unchanged. Each passes the usual sheet checks before it loads.
4. Write MCQs for the topics with none: about 2–3 per topic, mixed across diagnosis, management, investigation and treatment, at mixed difficulty.
5. Link the new sheets on the Misc topics page and check a sample in the browser.

## Cost
- The sheets and MCQs share writing credit with the sheet run that is already going. Work stops cleanly if credit runs out, and the report says what's left.

## Technical details
- Missing sheets: add the 62 topics to the catalogue with persisted P numbers, then generate them via `generate-presentations.mjs --only <n>` and import them through `import-presentations.mjs`. Set `n` in `amc-topics.json`.
- MCQs: produce a gap list with `scripts/amc-mcq-gaps.mjs`, run `generate-exam-items.mjs` with a topic list, and import with `import-exam-studio.py` (pool copied to /tmp/pool). Items must pass the plausibleMcq gate with MCQ_ROTATION.
- Merge `/tmp/unitlen/out.json` into `public/exam/lengthened.json`, then rerun the tests.
