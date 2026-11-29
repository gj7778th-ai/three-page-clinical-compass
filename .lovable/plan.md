# Turn the Oxford and EMQ books into Exam Studio questions

## Sources found in your uploads
- Oxford Assess and Progress: Clinical Specialties 4e (305 pages; text can be read)
- Oxford Assess and Progress: Clinical Surgery (366 pages; text can be read)
- EMQs in Clinical Medicine (273 pages; text can be read)
- Oxford Handbook of General Practice 4e (1,181 pages): used as a reference for answers, not a question source
- Duplicate copies are skipped.

## What will happen
1. Read each book and pull out every question with its options, answer and explanation. Each question is tagged with its chapter, such as obstetrics, psychiatry or surgery. The first step counts how many MCQs and EMQ sets each book holds.
2. Rewrite every question in new wording, as you asked before:
   - new patient names, ages and settings, with the options in a different order and the answer key adjusted
   - Australian setting: generic medicine names, Australian units and drug doses
   - the diagnosis stays hidden in the title and stem until you answer
   - if the book's answer conflicts with current Australian guidance (Therapeutic Guidelines, AMH, RACGP), the answer is updated to the guidance and the change is noted in the explanation
3. Grade each question Moderate, Difficult or Very difficult so the bank keeps the 40/40/20 mix. Single-best-answer questions become MCQs. Themed sets become EMQs, and sets with fewer than 8 cases get cases added to reach 8–10.
4. Check every item automatically: one correct answer, options of the same kind and similar length, a stem long enough for MCQs, and 8–10 cases per EMQ set. Items that fail are held back, never loaded.
5. Load the questions in batches into the Exam Studio question bank, where they count toward the 7,000 MCQ and 5,000 EMQ case targets. Each one is labelled with the book it was adapted from and a guideline citation, and marked "AI-drafted, unreviewed".
6. Open a sample of the new questions in Exam Studio to confirm they display and score properly.

## Limits
- Rewriting uses your AI credits, during development only; the published app makes no AI calls.
- No book text is copied word for word; only the clinical point of each question is kept.
- How many questions come out depends on what the books contain; step 1 reports the real numbers.

## Technical details
- New script scripts/extract-oxford-items.py: pypdf text → split on question/answer markers per book layout → drafts/book-extracts/<book>/raw.json, outside src/data and never served.
- Rewriting: scripts/generate-exam-items.mjs gains a --from-draft mode that sends each raw item with the style guide and Australian-guideline rules to openai/gpt-6.1-terra. Output goes to drafts/ai-generated/exam with source "Adapted from <book>" plus a citation, using the same ok[] gates and the plausibleMcq check.
- Import through scripts/import-exam-studio.py, which already holds the lock. Existing item IDs are not changed.
- AGENTS.md rule: book questions are reworded via --from-draft before they are loaded; raw extracts stay in drafts.
