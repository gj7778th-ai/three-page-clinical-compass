# Add PE and pericarditis ECG strips to Exam Studio questions

## Goal
Questions where an ECG for pulmonary embolism or acute pericarditis is part of the case show the same strip used in the Emergencies ECG guide, so trainees read the tracing and match it to the answer.

## What changes for trainees
- About 77 existing questions mention an ECG with PE or pericarditis (MCQ 43, EMQ 13, KFP 8, StAMPS 7, CCE 3, OSCE 3). Each one that is actually about the ECG gets a labelled strip under the case ("ECG — lead II").
- The strip never names the diagnosis before the answer is checked (titles and labels stay neutral, per Exam Studio rules). After checking, the caption shows the key features (S1Q3T3 / RV strain; PR depression / concave ST elevation).
- In CCE, OSCE and StAMPS the strip is released as exam material by the task's material button, not shown up front; in timed mock exams it appears in the same place.
- Question wording, options, answers and IDs stay unchanged.

## Steps
1. Build a deterministic list matching items to a strip: keep only items whose case or exam material describes the ECG of PE or pericarditis (skip items that just list them as a differential or where the ECG is of something else, e.g. STEMI). Save it as a small static map (item ID → strip key).
2. Show the strip in the MCQ/EMQ/KFP question view and in station material, for practice and timed mock, from that map.
3. Browser-check one MCQ, one EMQ and one station of each condition, in practice and mock, desktop and mobile.

## Technical details
- Map file: src/data/refs/exam-ecg.json `{ "<itemId>": "pe" | "pericarditis" }`, built by scripts/build-exam-ecg-map.mjs (keyword + context rules, dry-run report listing each match and reason) — no AI, no edits to public/exam-studio chunks.
- Reuse the existing strip renderer in src/components/Ecg.tsx (keys `pe`, `pericarditis`) with a `hideLabel` option until reveal.
- Wire into the question renderer in src/routes/exam-studio pages, StationPlayer material panel (src/lib/stationMaterial.ts) and the timed mock renderer (exam-studio_.mock.tsx) — both consumers, per the station gotcha.
- Small test: map keys exist in the bank; label hidden before reveal.
