# Marking for generated CCE, OSCE and StAMPS stations

## Goal
Every generated station ends like the example CCE: after Submit the candidate sees a score, a full marking checklist with ticks, critical errors, a performance breakdown, the model answer and a case summary.

## What is there now
Generated stations already go through the same step-by-step player as the original stations. Their checklist is built on the fly from the station's text, so many come out thin: short criteria with no explanation, few or no groups, critical errors as one block of text, and sometimes no model answer or case summary.

## Steps
1. Measure the bank first: count generated stations with fewer than 8 checklist items, no critical errors, no model answer or no case summary. This shows how big the gap is.
2. Build a fuller results rubric for each generated station from what the station already contains (tasks, examiner points, model answer, critical errors). No new clinical text is written:
   - one checklist group per task, 3–6 criteria each, with marks
   - each critical error as its own line that turns the result into a fail when missed
   - a model answer per task, and a short case summary of what was required
3. Show the same results screen as the example CCE: total score and percentage, pass/fail, task-by-task ticks the candidate can change, critical errors, model answer, case summary, Retry.
4. Where a station truly has no model answer or checklist source, show "Marking guide not yet available" instead of an empty score.
5. Leave the original stations and their wording untouched.
6. Check in the browser: finish one generated CCE, one OSCE and one StAMPS and confirm the score and checklist appear after Submit.

## Technical details
- `src/lib/stationScoring.ts`: extend `buildChecklist` to group criteria by task, split `critical_errors` into separate items, and return `modelAnswer` and `caseSummary` from existing fields (`model_answer`, `examiner_essentials`, `marking_*`).
- `src/components/studio/OriginalStation.tsx`: pass the grouped checklist, critical-error list and summary into the fallback station object.
- `StationPlayer` results view: reuse as is; add the case summary block and the "not yet available" message if missing.
- Tests in the existing station test file: grouping by task, critical error forces a fail, missing guide shows no score.
- No changes to the question files or the importer.
