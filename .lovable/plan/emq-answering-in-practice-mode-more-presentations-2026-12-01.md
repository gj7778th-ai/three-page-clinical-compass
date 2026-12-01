# EMQ answering in practice mode + more presentations

## 1. Make EMQs answerable in Exam Studio practice
Right now an EMQ in the practice bank shows only the option list, the cases and a "Show answers" button, so you can't pick an answer. (Mock exams already have a picker, but practice doesn't.)

New EMQ card:
- Under each case, a dropdown ("Choose A–…") shows the full option list with letters and text, and each option can be used more than once, as in the real exam.
- A **Check answers** button (enabled once at least one case is answered) marks each case ✓ or ✗, shows the correct option and its short explanation, and gives a score such as "6/8 correct".
- Your score counts towards Progress, as MCQs already do. **Try again** clears your picks.
- The option list stays visible at the top while you scroll the cases on a phone.

## 2. Build more presentation sheets
- The worklist shows 61 presentations still missing and 13 recovered drafts.
- Import the 13 recovered drafts first (those that pass checks), then run the presentation writer in background batches of 10 until the 61 are done. Your priority chapters go first.
- New sheets keep their P numbers and show "AI-drafted, unreviewed", as before.

## Technical details
- `src/routes/exam-studio.tsx` `Card` EMQ branch: per-vignette `<select>` state `(number|undefined)[]`, scored with the existing `scoreEmq` helper (from the mock route's lib) and `recordAttempt(it, "emq", score)`; mirror the mock's select markup.
- Make the options `<ol>` sticky (`sticky top-0 bg-card z-10`) on small screens.
- Presentations: `scripts/review-queue.mjs --write`, then `scripts/run-presentation-batches.mjs` in background; check counts with `scripts/presentation-worklist.mjs`; browser-check an EMQ set end to end and two new sheets.
