# CCE / OSCE: stop repeated tasks

## What I found
Stations must show exactly 4 or 5 tasks. When a station has fewer of its own, extra tasks are added from a standard list: "History & Patient Concerns (ICE)", "Examination & Investigations", "Clinical Reasoning & Differentials", "Management & Safety-Netting". The app only checks whether an extra task's *title* is already used, not whether an existing task already asks the same thing. So a station whose Task 1 is "Take a focused history … (ICE)" gets a Task 4 or 5 "History & Patient Concerns (ICE)": the same task twice. A scan found 46 original CCE stations with a repeated task (e.g. CCE-001, CCE-003). OSCE originals and the newer stations had none in the scan; I'll re-check them in the player after the fix.

## Fix
1. Before adding a standard task, check whether any existing task already covers it (history/ICE, examination/investigations, differentials/reasoning, management/safety-netting) and skip it if so. Use the next uncovered one instead.
2. When all four are already covered and the station still needs a 4th/5th task, split the station's longest real task into two steps (words unchanged) rather than adding a duplicate. "Anything else?" stays on the last task.
3. Station words, IDs, marking and the 4-or-5 rule stay unchanged.

## Checks
- A test: a station with "Take a focused history … (ICE)" never gets a second history task, and no station shows two tasks that are mostly the same words.
- Re-run the scan over all CCE and OSCE stations: 0 repeats.
- Open CCE-001 in the player and step through every task.

## Technical details
- `workingTasks()` in src/lib/stationWorkingPad.ts: replace the label-only check with a keyword/coverage check per DEFAULTS entry; add a split fallback; test in src/test/stationTaskCount.test.ts.
- The case-narrative rewrite for original CCE/OSCE is a separate task already on the roadmap (needs writing credit). The KFP and sheet runs continue in the background.
