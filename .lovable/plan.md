# Load the new mental health questions into Exam Studio

## What you will get
The MCQs, EMQ sets and KFP cases written from the 15 new mental health presentations (and conduct disorder and returned-traveller fever) become available in Exam Studio practice and in the Mock Exams draw. Existing questions, answers and numbering stay unchanged.

## Steps
1. Count what the finished writing job produced (about 40 MCQs, 5 EMQ sets, 13 KFP cases) and confirm each passes the existing quality checks: MCQ 5 options with 45–90-word scenarios, EMQ 8–11 cases with 12–16 options, KFP 3–6 lines with the standard option ladder, no titles that give away the diagnosis.
2. Run the normal Exam Studio import from the folder holding the uploads pool, with the automatic MCQ checks (no changed correct answers, no new short or lopsided items). If any item fails, it is left out and listed; the rest load.
3. Recount the bank and confirm the new items appear in each format.
4. Practice check in the browser: open Exam Studio, answer one new MCQ, one EMQ case and one KFP, and confirm the answer, explanation and "AI-drafted, unreviewed" marking show after checking. If the site's maintenance mode still blocks the preview, check the packaged question files directly instead and say so.
5. Save the work.

## Technical details
- Sources: drafts/ai-generated/exam (files from the `--topics 2959-2974` run); importer scripts/import-exam-studio.py run with /tmp/pool holding uploads-pool.json; gate scripts/check_mcq_batch.py.
- Paraphilias (2960) has no sheet, so it has no questions.
