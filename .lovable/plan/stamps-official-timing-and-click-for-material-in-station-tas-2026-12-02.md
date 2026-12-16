# StAMPS official timing and "click for material" in station tasks

## What your document says
The ACRRM candidate instructions give each StAMPS scenario: reading time 7 min, assessment (viva) time 10 min, marking time 3 min. Resources such as candidate notes sit in a side panel, can be released progressively by the examiner during the station, and are opened by clicking them.

## What changes
1. StAMPS timing card and countdown become: Reading 7 min, Viva 10 min, Marking 3 min (20 min in total). The clock shows "Reading time", "Viva time", then "Marking time"; answers lock and the station submits when viva time ends, and the marking time runs on the results page. CCE and OSCE times stay as they are now.
2. When a task has exam material attached, the task tab shows a line "Material available for this task — click to view" with one button per item, labelled by what it is: Health summary, Medication list, Results, Imaging report, ECG, Chart / graph, BP diary, BGL diary, Observations, Examination findings, Letter / note.
3. Clicking a button opens that item inside the task (click again to close). Opening it is recorded, so the debrief can say which material was viewed.
4. Only material is released this way. Role-player instructions, examiner prompts, model answers and marking stay hidden until Submit, as now.
5. Applies to CCE, OSCE and StAMPS, in Exam Studio and mock exams (same station player).

## Technical details
- src/lib/stationMaterial.ts (new, tested): split a stage's `disclosure` into items and classify each by keyword (summary/history, medications, FBC/U&E/HbA1c/results tables, X-ray/CT/US report, ECG, chart/graph/table, BP or BGL readings/diary, vitals, exam findings, letter). Text matching role-player/actor/examiner instructions is excluded.
- src/components/studio/StationPlayer.tsx: TIMES for StAMPS {reading 7, consult 10, marking 3}; phase label includes Marking; render material buttons per step from `st.disclosure` via stationMaterial; draft key `<step>-mat-<i>` records opens; debrief lists "Material viewed".
- Update the timing and hidden-until-submit rules in src/components/studio/AGENTS.md.
- Test: classifier labels sample BP diary, medication list and results text correctly and never releases role-player text; browser check one station with material.
