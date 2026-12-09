# Finish the remaining Exam Studio work

## 1. Fill the last gaps
- The 5 KFPs still at 2 choices get 8 matched choices; the 9 short EMQ sets get cases up to 8–10 (rerun of the same writer).
- The 25 CCE stations with only a short brief get 4–5 tasks written from their brief, without changing the brief.

## 2. Candidate / Examiner switch
- A switch beside the timer in CCE, OSCE, StAMPS, CBD and PESCI.
- Examiner mode shows the marking checklist with tick boxes while the station runs; the score is worked out from the ticks at the end.

## 3. Final score and missed stations
- After submit or time-up: percentage, pass/fail, score per domain, missed steps and model answer.
- "Got wrong – retry" also brings back stations scored under 100%.

## 4. My Progress by domain
- Results grouped into the RACGP/ACRRM domains, with weakest domains shown first.

## 5. Statistics questions
- The 72 questions from your statistics chapter go into the MCQ and EMQ banks under "Medical Statistics & EBM".

## 6. Check
Play one station of each type in both modes on desktop and phone; check My Progress after two attempts.

## Technical details
- Gap fills via scripts/fix-exam-gaps.mjs (add a CCE task pass) and import-exam-studio.py; IDs unchanged.
- Examiner mode and domain scores reuse stationScoring.ts and localStorage gp-atlas-exam-progress-v1; no new tables.
- Statistics questions converted from scripts/ebm into drafts/ai-generated/exam/ebm-*.json.
