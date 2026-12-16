# Exam Studio fixes, as discussed in earlier chats

Step 0 of the build re-counts each problem below against the current bank, because earlier audit numbers may have changed since.

## 1. KFP bank
- Move the practice KFPs into the main KFP bank, so there is one KFP bank with real cases.
- Every KFP has up to 10 choices and asks for 2–6 answers, depending on case length.
- Fix the KFPs that the earlier audit found with only 2 choices (101) by adding matched, plausible choices on the same topic.
- Single-answer items stay in MCQs, as already decided.

## 2. EMQ sets
- 8–15 choices per set; 8–10 patient cases per set.
- Short sets (the audit found 205 with 4–6 cases) are joined with sets of the same theme; long sets are split. Case order is randomised.
- Each set keeps its lead-in (diagnosis, investigation or management).

## 3. Missing explanations
- Every MCQ, EMQ case and KFP shows its explanation after checking. Where none exists, it says "No explanation available for this item yet".
- Earlier audit: 4 MCQs, 100 KFPs, 109 EMQ cases without one.

## 4. Stations that open with nothing after the story
- CCE, OSCE (and the clinical cases called ISCE/VCE) that show only the opening story get their tasks back: task lists stored as plain text are turned into numbered tasks, so every station plays task by task with answer boxes, Prompt and Exam Material tabs.
- Stations with no tasks at all get 3–5 tasks written in the usual format, without changing the original story.

## 5. Candidate / Examiner mode, missed items and progress
- **Candidate / Examiner switch** beside the timer in CCE, OSCE, StAMPS, CBD and PESCI. Examiner mode shows the marking checklist with tick boxes and gives a score at the end.
- **Final score** after submit or time-up: percentage, pass/fail, domain breakdown, missed steps and model answers.
- **Review missed items**: a filter in practice that brings back questions answered wrong and stations scored under 100%.
- **My Progress by domain**: results grouped into the RACGP/ACRRM domains.

## 6. Statistics questions
- The 72 questions from your statistics chapter go into the MCQ and EMQ banks under "Medical Statistics & EBM".

## 7. Check
Play an MCQ, an EMQ set, a KFP and one CCE, OSCE, StAMPS, CBD and PESCI station on desktop and phone; check the counts on the Exam Studio badges match the bank.

## Technical details
- Bank changes through scripts/import-exam-studio.py only; existing item IDs unchanged; generated text marked AI-drafted.
- KFP/EMQ option top-ups via drafts/ai-generated/exam/*.json files merged by the importer.
- String task lists normalised in src/components/studio/OriginalStation.tsx and the timed mock renderer (both paths).
- Examiner mode and missed items read existing scoring (src/lib/stationScoring.ts) and localStorage progress gp-atlas-exam-progress-v1; no new database tables.
- Tests added for the KFP 2–6 answer rule, EMQ 8–15 choices and the missing-explanation fallback.
