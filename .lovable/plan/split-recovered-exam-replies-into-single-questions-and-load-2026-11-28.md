# Split recovered exam replies into single questions and load them into the Exam Bank

The 4 recovered chat replies hold about 13 MCQs, 4 KFPs, 3 EMQ sets of 10 cases, 3 CCE stations and 1 StAMPS station. They are filed together as whole replies. This plan splits them into single questions in the Exam Bank's own format, sends them through the review page, and loads only what you approve.

## Steps
1. Split each reply on its own headings (MCQ-REV-…, KFP-REV-…, EMQ theme and Case 1–10, CCE-…, StAMPS). Copy the reply's wording into the matching parts: stem, options, answer, explanation, KFP tasks and marking key, EMQ options and cases, CCE brief, tasks and examiner notes. Nothing new is written.
2. Check every question: options present, the answer points to a real option, KFP selections within the limit, each EMQ has 8–10 cases, CCEs have tasks and examiner notes. Questions that fail get flagged "needs edit" with the reason and are not loaded. Repeated questions are flagged as duplicates.
3. Save the split questions in the holding folder, one per file. Nothing is overwritten.
4. On the review page, show each question on its own, using the same preview as the Exam Bank, with Approve and Reject buttons.
5. "Load approved batch" adds approved questions to a new Exam Bank unit called "Recovered chat questions". Existing units and their question IDs stay the same, and the unit is listed on the Exam Bank home.
6. StAMPS stations are kept in the CCE format and marked "ACRRM StAMPS" so they show as their own type.

## Technical details
- New `scripts/split-exam-drafts.mjs`: deterministic heading parser that writes `drafts/chat-extracts/converted/exam/<type>/<id>.json` with exclusive create, plus a report of what was flagged.
- `scripts/review-queue.mjs` lists the split items in place of the whole replies, validates them against the `Mcq`/`Kfp`/`Emq`/`Cce` shapes in `src/lib/examBank.ts`, and on load writes or appends approved items to `public/exam/recovered.json` and adds that unit to `public/exam/index.json`. It never changes other units.
- Tests: splitting a sample reply, an answer that points to no option gets flagged, unapproved items are never loaded, existing unit files stay unchanged.
