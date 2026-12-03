# Finish exam growth and remaining security items

## 1. Add the new exam items to Exam Studio
- Let the four writers finish at their targets (StAMPS 1,000, CCE 670, OSCE 670, +1,000 single-best-answer MCQs).
- Rebuild Exam Studio so the new items appear, keeping every existing item, ID and original wording.
- Check the new items pass the quality rules (MCQ stems 3–5 lines, plausible similar options; CCE/OSCE 4–5 tasks; StAMPS 3 tasks; ≤20% overlap between same-topic stations).
- Open a new StAMPS, CCE, OSCE and MCQ in the browser and confirm each plays and marks correctly.
- Report the new totals for every format.

## 2. Remaining security items
- Withdrawn pages: when you withdraw a page, its file is also removed from public view (moved to locked storage), so it can't be read by direct address.
- Condition titles: load the Part 5 title list from locked storage for you and editors only, so the public Book holds no hidden titles.
- Warnings: limit role checks to a user's own account, and stop signed-in users writing practice scores for others.
- Re-run the security scan and confirm the critical list is clear.

## Technical details
- Rebuild: copy drafts/exam-studio-src/uploads-pool.json to /tmp/pool, run scripts/import-exam-studio.py, then update the Exam Studio count test.
- Withdraw: OwnerToolbar delete calls a server function that moves the static file's content into the hidden-sheets bucket; route loaders check the deleted override before fetching.
- Condition list: conditions.json titles split out of src/lib/chapters.ts into the hidden bundle; Book Part 5 list loaded via getHiddenSheet.
- Migration: has_role/is_editor return false for other users unless the caller is admin; emq_attempts insert policy checks user_id = auth.uid().
