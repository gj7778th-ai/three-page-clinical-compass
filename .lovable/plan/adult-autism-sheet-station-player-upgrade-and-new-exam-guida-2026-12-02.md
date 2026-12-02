# Adult autism sheet, station player upgrade and new exam guidance

## 1. Adult autism sheet (P317 "I think I may be autistic")
- Write the full multi-page sheet: SOCRATES-style opening, discriminating questions, systems review, all differentials (ADHD, social anxiety, OCD, PTSD, depression, personality and language disorders), masking and burnout, assessment and support pathways, safety-netting.
- Add a tap-to-score AQ-10 to GP Aids (cut-off 6 or more), linked from the sheet and the Autism Spectrum section. Marked "AI-drafted, unreviewed".

## 2. CCE, OSCE, StAMPS and CBD station player
- Page 1 dossier in point form: demographics; health summary under headings (past, social, family, occupational, allergies); medications by type; neutral results table and brief imaging report with no interpretation.
- Then scenario and task list: StAMPS 3, CCE/OSCE 4–5 tasks, CBD 4–5 questions.
- One page per task with typed or dictated answer. Prompts toggle; switched on automatically when a task has a single prompt.
- Model answers, checklist, critical errors, score, domains and debrief appear only after final submit.
- Every station ends with "Anything else you would like to do, tell or ask?".

## 3. Use the new uploads (this message)
- Managing uncertainty: add a safety-netting and uncertainty domain to the debrief and checklist items in each station.
- Murtagh PROMPT model (probability, red flags, often missed, masquerades, patient trying to tell me something): add as a debrief reasoning check and a GP Aids card.
- Common problems in Aboriginal and Torres Strait Islander communities: add a cultural-safety checklist item and a topic tag for station selection.
- Paediatrics and medicolegal pages: topic tags and checklist items for consent, confidentiality and documentation.
- KFP exam reports: common candidate errors become KFP feedback notes in the debrief.
- CCE clinical competencies: map to the 12-domain rubric used for scoring.
- Optimising telehealth: telehealth station instructions (camera, introduction, consent, identity check) for remote stations.
- Content is reworded, not copied, and sources are cited.

## Technical details
- Sheet: src/data/pres/0317.json; scores in src/lib/gpAids.ts with tests in src/lib/gpAids.test.ts.
- Station player: existing exam-studio station components; dossier fields added to station JSON, missing fields render nothing.
- Exam Studio was paused by the owner; this step only changes the station player and rubric, no new item generation.
