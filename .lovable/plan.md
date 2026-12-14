# Point-by-point station information and checklists

## What changes
Station screens will show long run-on lines as tidy bullet points. The words and their order stay the same.

- **Critical safety errors (red box):** each error on its own line with a red ✗. They currently run on as one paragraph separated by semicolons.
- **Candidate information:** patient details, tasks, examination findings and lab results each shown as separate points.
- **Examiner information:** examiner expectations, prompts and the model answer split into points under their headings, e.g. "Initial assessment" → • Recognises acutely unwell patient • ABCDE • Complete vital signs …
- **Marking checklist:** one row per point, with the ✓/✗ in its own column so the text lines up. Rows are grouped under their stage headings, with marks on the right.
- Applies to CCE, OSCE and StAMPS stations, CBD/PESCI cases and the station workstation, in both practice and Mock Exams.

## Technical details
- New `toPoints(text)` in src/lib/stationPoints.ts: splits on newlines, then on "; " or bullets when there are ≥2 items. It never splits inside brackets or doses (e.g. "1–2 mg; max 4 mg" stays together when it is a single clause with numbers), and returns the original text when only one item results. Includes a small test.
- New `<Points text>` component that renders a `<ul>` from the helper; used in StationPlayer.tsx (brief, task, disclosure, criticalErrors, model answer, prompts), StationWorkstation.tsx (findings, model answer, checklist) and CbdPlayer.tsx (material, marking points).
- Checklist rows use the grid `grid-cols-[1.25rem_minmax(0,1fr)_auto]` (icon | criterion | marks).
- Display only: stored station data, IDs and marking stay unchanged.
