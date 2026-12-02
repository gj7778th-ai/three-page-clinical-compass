# Timed MCQ exam mode — upgrade the existing mock exams

Exam Studio already has timed MCQ papers at "⏱ Timed mock exams": a full AKT paper (150 MCQs, 3.5 hours) and a practice paper (30 MCQs, 42 minutes). They have a countdown clock that turns red in the last 5 minutes, submit automatically when time runs out, give no answers until submission, and then show a score report by topic and difficulty. This plan adds what real exam conditions still lack.

## What changes
1. **Custom paper**: choose the number of questions (10, 20, 30, 50, 75, 100, 150) and time is set automatically at 1.4 minutes per question, as in the real exam; optional subject-area filter (e.g. Cardiology) or "all areas".
2. **Flag for review**: a flag button on every question; flagged questions are marked in the navigator.
3. **Question navigator**: a grid of question numbers showing answered, unanswered and flagged; tap to jump.
4. **Exam-like screen**: one question per screen, Previous/Next, story then dot points then choices; titles and subject hidden; no going to answers before submit.
5. **Before submit**: a summary page — "12 unanswered, 4 flagged" — with links back, then confirm.
6. **Time warnings**: notices at 30, 10 and 5 minutes left; pause is not allowed (as in the real exam).
7. **Review after submit**: go through every question with your answer, the correct answer, explanation and why each choice is right or wrong; filter to wrong or flagged only.
8. **Resume protection**: if the page is reloaded mid-paper, the paper, answers, flags and remaining time come back.

## Technical details
- src/lib/examPractice.ts: `customPaper(count, area?)` (minutes = round(count × 1.4)); draw keeps 40/40/20 levels and topic round-robin, filtered by area.
- src/routes/exam-studio_.mock.tsx: flags state, navigator grid, pre-submit summary, warning toasts, review view; in-progress paper saved to localStorage key `gp-atlas-mock-inprogress-v1` (item sids, answers, flags, start time) and restored on load.
- Tests for customPaper time calculation and area filtering beside existing examPractice tests.
- Zero runtime AI; all in the browser.
