# CCE and OSCE: 4 or 5 tasks, never a 6th

## What changes
- Every CCE and OSCE station shows exactly 4 or 5 tasks: half the stations get 4 and half get 5. Each station always gets the same number, so a retry looks the same.
- The separate "Final task: Anything else?" page goes. Its question ("Is there anything else you would like to do, tell or ask…", with health assessment, vaccines, screening, lifestyle, follow-up and safety-netting) is added to the end of the last task, so it no longer counts as an extra task.
- Stations with more written tasks than their number have neighbouring tasks combined, as now; no question or finding is deleted.
- Stations with fewer than 4 written tasks are topped up from the standard consultation steps (history and concerns, examination and investigations, reasoning, management and safety-netting) until they reach their number.
- StAMPS stays at 3 tasks. Timing, hidden answers, prompts and marking are unchanged.

## Technical details
- src/lib/stationWorkingPad.ts: `workingTasks` takes a target count (4 or 5) from a stable hash of the station id for CCE/OSCE; groups or pads to that count. `progressiveSteps` follows it.
- src/components/studio/StationPlayer.tsx: remove the WRAP step for CCE/OSCE; append the "Anything else?" question to the last task text and its "task i of N" label.
- Add a small test: across the bank, every CCE/OSCE station has 4 or 5 tasks, roughly 50/50, and none has 6.
- Update the rule in the root AGENTS.md ("max 5 tasks plus final Anything else? step") and src/components/studio/AGENTS.md.
- Check one 4-task and one 5-task station in the preview.
