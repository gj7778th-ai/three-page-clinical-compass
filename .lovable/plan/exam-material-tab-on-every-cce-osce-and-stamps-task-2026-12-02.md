# Exam material tab on every CCE, OSCE and StAMPS task

## What changes
- Every task in every CCE, OSCE and StAMPS station gets an **Exam material** tab, shown the same way as the examiner prompt: a line "Exam material for this task" with a **Show exam material / Hide exam material** toggle. When the task has material, the toggle is **on automatically** and the material is shown; the candidate can switch it off. With no material it starts off.
- A short note sits under each task while switched on, for example: "Examiner prompt and exam material available for this task" (or just one of them), so the candidate knows what can be asked for.
- When opened, it lists the material as click-to-view items (Health summary, Medication list, Results, Imaging report, ECG, Chart / graph, BP diary, BGL diary, Observations, Examination findings, Letter / note). Each opens inside the task.
- Material comes from two places:
  1. the task's own stage material (as now);
  2. material in the station's case text (health summary, medicines, results, observations, BP/BGL readings), offered on task 1 so stations without stage material, such as many StAMPS stations, still have it.
- When a task has no material, the tab says "No exam material for this task — ask the examiner or patient if you need more information."
- Role-player and examiner text, model answers and marking stay hidden until Submit. The debrief keeps the "Material viewed" list.

## Technical details
- src/lib/stationMaterial.ts: add `caseMaterial(briefText)` reusing the same classifier on the station brief/scenario lines; dedupe against stage material.
- src/components/studio/StationPlayer.tsx: replace the always-open material box with a per-task toggle (`<key>-matShown` draft key, `aria-pressed`, defaulting on when the task has material), present on every task; a short availability note naming prompt and/or material; task 1 merges caseMaterial; empty-state text.
- Update the rule in src/components/studio/AGENTS.md; extend the stationMaterial test for caseMaterial.
- Browser check: CCE, OSCE and StAMPS each show the Exam material tab hidden by default and opening on click.
