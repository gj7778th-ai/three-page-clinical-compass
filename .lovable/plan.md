# Plan: Mental health ABCDE rule, colour scheme, EMQ/KFP option counts

## 1. Hide ABCDE on routine mental health sheets
- Routine Psychiatry & Mental Health presentations (depression, anxiety, panic, phobias, OCD, insomnia, grief, stress, chronic mental illness) open straight into history and Mental State Examination; the "Patient Looks Unwell / Unstable → Start ABCDE" step is not shown.
- Keep ABCDE and crisis escalation for suicidal thoughts, suicide attempts, self-harm and overdose (e.g. P0322, P0323, P0941) and for acute medical-psychiatric emergencies (delirium, acute behavioural disturbance, catatonia, serotonin/neuroleptic malignant syndrome).
- Non-clinical/administrative sheets keep their current behaviour (ABCDE already hidden).

## 2. Uniform colour scheme
- Navy base for headers and navigation; crimson for emergencies and red flags; orange for precautions and masquerades; rust and forest green for Exam Studio (no yellow); light green and mint for management, recommended choices and safe checks; teal for guides.
- Apply through the shared colour settings so every page picks it up; check Contents, a presentation sheet, a guide, Exam Studio and an emergency page on desktop and mobile.

## 3. Exam Studio option counts
- EMQ sets: 8–15 answer choices each; existing 16-option sets keep all 16 options (owner decision) with 11–12 matching cases. Short sets are expanded with plausible, same-type options; answers and explanations stay matched.
- KFP cases: up to 10 answer choices, each case states how many to pick (2–6), with partial credit per correct pick and zero for over-selection.
- Item IDs never change.

## Technical details
- Add a mental-health check in src/lib/nonClinical.ts (chapter "Psychiatry & Mental Health" or MH title terms) with a crisis exclusion regex (suicid|self-harm|overdos|delirium|catatoni|aggress|neuroleptic|serotonin); sheet uses `!nc && !routineMH` for Step 1B. Unit tests for depression (hidden), P0323 (shown), chest pain (shown).
- Palette tokens in src/styles.css (oklch), mapped in existing section colour helpers (src/lib/tabColors.ts).
- EMQ/KFP changes via generate-exam-items.mjs fix passes into new merge files, rebuilt with import-exam-studio.py (pool copied to /tmp/pool); KFP marking update in examPractice.ts with tests.
- Record rules in memory (non-clinical rule update, exam option counts) and AGENTS.md.
