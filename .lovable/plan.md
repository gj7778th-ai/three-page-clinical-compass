# Recover and load the remaining exam questions from the 21–27 November chats

Confirmed now: about 119 chat replies contain written-out questions with answers (search for "Correct answer"), mostly 23–25 November (EMQ answer keys, MCQ sets with explanations, KFPs with "Select N" answers). Only 26 replies have been saved to the holding folder so far, and 4 of them were split and loaded (13 questions).

## Steps
1. **Collect** — go through chat replies from 21–27 November in batches, newest first, and save every reply that holds written questions into the holding folder. Replies that only describe uploaded files ("2,000 MCQs in batch 48") are skipped: they contain no questions.
2. **Split** — break each reply into single questions using its own headings, covering the layouts those days used:
   - MCQ sets: "Question 1 … Correct Answer: B … Explanation"
   - EMQ sets: option list, numbered cases, "Answer Key and Detailed Clinical Explanations"
   - KFPs: case, questions, lettered options, "Correct Answers (Select N)"
   - CCE / StAMPS stations: brief, candidate tasks, examiner notes
   The reply's wording is copied as written; nothing is added.
3. **Check** each question: options present, the answer points to a real option, KFP picks within the limit, EMQ has 8–10 cases, CCE has tasks and examiner notes. Exact duplicates (the same stem repeated across replies) are kept once.
4. **Load** — under your approval of 28 November, every question that passes the checks goes into the Exam Bank's "Recovered chat questions" unit straight away. Existing units and question IDs stay unchanged. Questions that fail are listed on the review page with the reason ("needs edit").
5. **Report** the totals by type (MCQ, KFP, EMQ, CCE, StAMPS) and what was held back.

## Technical details
- New `scripts/collect-chat-exams.mjs` input: raw replies saved as `drafts/chat-extracts/raw/message-<idx>-<hash>.md` (exclusive create), fetched in agent batches via chat history reads.
- Extend `scripts/split-exam-drafts.mjs` parsers for the new layouts ("Question N / Correct Answer", "Answer Key" EMQs, "Correct Answers (Select N)" KFPs); keep the old headings working; IDs `REC-<msg>-<tag>` stay stable.
- KFPs with lettered lists load; write-in KFPs stay "needs edit" (the Exam Bank scores pick-from-list only).
- Loading through `review-queue.mjs` `loadExams`, append-only to `public/exam/recovered.json`, deduplicated by ID and normalised stem.
- Tests: one per new layout (answer letter maps to the right option), duplicate stem kept once, existing units untouched; `examBank.test.ts` still validates every recovered answer.
