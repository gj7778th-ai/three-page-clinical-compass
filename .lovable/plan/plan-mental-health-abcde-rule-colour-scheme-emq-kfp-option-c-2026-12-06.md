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

## 4. Other unfinished requests from earlier chats (done in this order after 1–3)
1. App Change Orders (PDF): Back to Chapter at top and bottom, Previous/Next within the chapter, breadcrumbs, remove the BP Premier autofill claim; tables and cards that fit on phones.
2. Chapter moves from the change orders: pain presentations, pathology/imaging (54–55), clinical guides (58), 61–62, image atlas (65), internal modules (66).
3. Search: one search box across titles, symptoms, other names and numbers, with suggestions such as cough, asthma, tiredness, fever.
4. Exam Studio order MCQ → EMQ → KFP → MSQ → SAQ → CCE → OSCE → CBD → PESCI → StAMPS; KFP quiz moved inside KFP; larger question text; EMQ cases shown in random order.
5. ECG strips for pulmonary embolism and pericarditis added to matching Exam Studio questions.
6. Lifestyle chapter food plate restored; overlapping and misaligned pictures fixed; Rural and Remote Medicine chapter given the full chat text.
7. Genetics: link the 50 drafted patient consultation guides, finish S76–S93, add the genetic testing article.
8. Uploaded work, legal and report files added in full as guides with downloadable letter, report and assessment templates.
9. Aesthetic Medicine guide from the 37-section document, plus its individual sheets.
10. Owner tools: add and delete topics (with restore), and the yearly reference update trigger.
11. Procedures (only once you say Part 4 may be built): Delete/Restore on unwritten topics and merged headings such as Eye Procedures and Minor Surgery.
12. Remaining unwritten Part 1 presentations, then clinical guides, in batches.

Each item gets checked in the running app on desktop and phone before moving to the next; anything needing your files or answers stays listed as open.
