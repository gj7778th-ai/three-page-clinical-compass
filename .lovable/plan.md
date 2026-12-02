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
