# Fill the exam banks, then finish Part 2 (mock exams and study tools)

## 1. Keep writing until the targets are met
| Format | Now | Target |
|---|---|---|
| MCQ | 1,073 | 5,000 |
| EMQ | 1,036 cases (207 sets) | 4,000 cases (about 450 sets of 8–10) |
| KFP | 649 | 1,500 |
| StAMPS | 500 | 1,000 |
| CCE | 500 | 600 |
| OSCE | 500 | 600 |

- Run one writer per format at the same time instead of one after another. Each stops when its target is reached.
- Every item passes the tricky-question rules (long stems, plausible options of the same type, the MCQ mix of diagnosis, management, investigation and treatment) and is marked "AI-drafted, unreviewed".
- Difficulty stays 40% Moderate, 40% Difficult and 20% Very difficult.
- The EMQ target counts cases, not sets.
- New work is saved as it builds up. The presentation writer, followed by the care plan writer, keeps running alongside.

## 2. Mock exams
- Papers modelled on the real exams:
  - AKT: 150 MCQs in 3.5 hours
  - KFP: 26 cases in 3 hours
  - CCE: a run of stations with reading time
  - StAMPS: a set of rural scenarios
  - OSCE: a station circuit
- A short practice version of each paper.
- A countdown timer; answers are hidden until you submit.
- A score report with overall percentage, results by topic, by difficulty and by RACGP domain, and the time used.
- Review mode afterwards, with the answer explanations and why each option is right or wrong.
- Papers are drawn fresh each time from the bank, keeping the 40/40/20 difficulty mix and a spread of topics.

## 3. Study tools
- Filters by format, topic, question type (diagnosis, management, investigation, treatment) and difficulty.
- Progress tracking: questions attempted, % correct per topic, and your weakest topics shown first.
- Retry the questions you got wrong, and bookmark questions for later.
- Mock exam history listing past scores.
- Progress is saved on your own device. There are no accounts and nothing is stored online, which keeps the app free to run.

## Technical details
- Change scripts/run-exam-batches.sh so it starts all six formats in parallel and each stops at its target. EMQ stops on cases instead of sets, by changing its TARGET check to use index cases.
- To stop two writers rebuilding public/exam-studio at the same moment, import-exam-studio.py takes a lock file.
- The mock exam and study tools run entirely in the browser from the static chunks already in public/exam-studio, with no server or AI calls. The paper drawer uses a seeded random choice, stratified by level and topic.
- Progress, bookmarks and history are saved in the browser's localStorage under one versioned key, read only on the client.
- New pages: /exam-studio/mock (choose a paper, then take it, then see results) and /exam-studio/progress. Exam Studio and the Part 2 entry in the book link to both.
- Add tests for the scoring rules: MCQ single key, KFP partial marks with an over-selection penalty, EMQ marks per case, and the 40/40/20 paper draw.
