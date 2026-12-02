# Custom-length timed MCQ paper

Add a "Custom MCQ paper" card to Timed mock exams, alongside the existing AKT full and practice papers.

## What it does
- Choose the number of questions: 10, 20, 30, 50, 75, 100 or 150.
- Choose a subject area (e.g. Cardiology, Paediatrics) or "All areas".
- Time is set automatically at 1.4 minutes per question (e.g. 50 questions = 70 minutes), shown before you start.
- The paper then runs exactly like the existing timed papers: countdown, red last 5 minutes, auto-submit at zero, answers hidden until submit, score report by topic and difficulty.
- If an area has fewer questions than chosen, the paper uses all it has and says so.

## Technical details
- src/lib/examPractice.ts: `customPaper(count, area?)` returns a Paper with minutes = round(count × 1.4); `drawPaper` gains an optional area filter (via topicOf/domainOf), keeping 40/40/20 levels and topic round-robin.
- src/routes/exam-studio_.mock.tsx: custom card with two selects and the computed time; area list built from loaded MCQ topics.
- Tests: time calculation and area filter, beside the existing examPractice tests.
