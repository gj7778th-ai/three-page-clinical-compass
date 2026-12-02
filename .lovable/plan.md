# Hide patient information during the task pages

Today, once a candidate starts Task 1, the "Patient Scenario" box (case text, simulated patient opening and any station picture) stays above every task page. It should stay hidden until the final Submit is pressed.

## Change
- Page 1 (patient information) and Page 2 (case and task list) stay as they are.
- From Task 1 to the last task, only the current task, its answer box, dictation, prompt switch and any prompt are shown. No patient scenario box, no patient opening line, no picture.
- Earlier finished tasks also stop showing their "Findings" text while tasks are in progress.
- After Submit, the patient scenario, picture, all tasks, answers, model answers, checklist, scores and debrief show as now.
- Same rule in the StAMPS player.

## Technical details
- src/components/studio/StationPlayer.tsx: render the "Patient Scenario" block and the illustration only when `submitted`; collapsed earlier-task `<details>` show findings only when `submitted`.
- src/components/studio/StampsPlayer.tsx: apply the same `submitted` condition to its case/scenario block during task pages.
- Record the rule in src/components/studio/AGENTS.md.
- Check in the browser: open a station, go to Task 1, confirm the scenario is absent; submit, confirm it appears.

# Fix case and scenario narrative length

Length limits (story text only): MCQ and EMQ 35–50 words (3–5 lines); KFP 3–7 lines (45–130 words); CCE, OSCE and StAMPS opening scenarios 3–6 lines. Any attached investigation report, imaging report, results table, chart or graph does not count towards the limit and is never cut.

## Steps
1. Measure every item and station in Exam Studio: story words only, with reports and tables set apart. List those over or under the limit by format.
2. Items over the limit without an attached report: shorten with the existing trim tools (MCQ, EMQ) and a matching trim for KFP and station scenarios, keeping all clinical facts and the answer unchanged. Items with an attached report keep the report and only trim the story part.
3. Too-short items (under 3 lines) are listed for later, not padded.
4. Rebuild Exam Studio with the upload pool, recheck counts and lengths, and spot-check items in the browser.
5. Original stations from your uploads keep their wording; only their display is checked.

## Technical details
- Length gate shared in scripts/generate-exam-items.mjs (plausibleMcq and case-length checks); report/table text detected by labelled blocks (results, imaging, table) and excluded from the count.
- Station scenarios: new --station-trim mode writing replacement files the importer merges, same "AI-drafted, unreviewed" flag; original rows untouched.
- Development-time only; the published app makes no AI calls.
