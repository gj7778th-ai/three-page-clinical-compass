# Exam Bank from uploaded check units

Turn the ~130 uploaded RACGP check units into a permanent, original (re-worded, renamed) question bank inside the app, instead of chat-only drafts.

## What you will get
- A new **Exam Bank** page (S# reference chapter) with three tabs: **KFP**, **MCQ (AKT style)**, **CCE/VCE cases**.
- Filter by check unit topic (cardiology, women's health, paediatrics, mental health, etc.) and link each item to the matching presentation (P#).
- KFP in your requested style: long, twisted histories and examination findings; 10–15 options, "select up to 5–6"; next-step questions after history and examination; over-selection penalty; answer rationale.
- MCQ: single best answer with explanation.
- CCE/VCE: candidate brief, examiner notes, marking domains, ICE and safety-netting points.
- Self-marking with score shown; nothing needs login.

## Extraction approach
- Work through every uploaded check unit (dedupe repeats; skip the corrupt respiratory PDF).
- Target per unit: 4–5 KFP, 10 MCQ, 3 CCE cases — new names, new numbers, own words, Australian guidelines (TG, AMH, RACGP).
- Done in batches of ~10 units; each batch saved and tested before the next.
- Fold in the earlier chat-only drafts (delirium/fall, systemic sclerosis, septic arthritis+gout, myopericarditis, eclampsia/HELLP, SCFE, renal colic, etc.).

## Technical details
- Items stored as JSON under `src/data/refs/exam/<unit>.json`, loaded over HTTP like sheets (kept out of the server bundle).
- New route `src/routes/exam.tsx` plus `src/lib/examBank.ts` (loader, scoring incl. over-selection penalty).
- Unit test for scoring rules (select-limit, penalty).
- Register as an S# chapter in `chapters.ts` without changing existing numbers.
