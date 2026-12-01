# Original Exam Studio integration

- Original GitHub Exam Studio banks live byte-preserved in public/studio-original with source commit and hashes; fetch on demand, prefer original rows for matching IDs and retain all other existing rows — why: restore the owner’s source without losing content or inflating counts.
- CCE/OSCE/StAMPS use the original StationPlayer working-pad and self-marking rubric; group adjacent stages into 4–6 answer boxes without deleting questions, keep StAMPS choice parts separately accessible — why: preserve original clinical content and format with bounded candidate workload.
- CCE/OSCE/StAMPS (original and generated) play progressively, using real tasks whenever a station has 2+: one task at a time (progressiveSteps in src/lib/stationWorkingPad.ts), an indirect prompt with a follow-up box when a task misses its checklist, then task-by-task results and pre-ticked self-marking — why: owner wants exam-like staged stations, deterministic with zero AI.
