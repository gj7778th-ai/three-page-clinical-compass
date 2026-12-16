# Emergencies chapter, then Exam Studio stations to GPExams standard

## Phase 1 — Emergencies in Primary Care (Part 1)
1. Recover today's chat decisions (ABCDE / <C>ABCDEFG primary survey, adult and paediatric ALS, airway, 290-item template, 22 categories) and save them to project memory.
2. Unpack the uploaded GP_Atlas_Emergency_Template.zip; build the list of ~290 emergency presentations in 22 categories.
3. Add an "Emergencies in Primary Care" chapter to Part 1 in the Book, with an opening module set:
   - Primary survey (<C>ABCDEFG), recognising the sick adult and child
   - Adult ALS and paediatric/neonatal life support algorithms
   - Airway procedures and devices
   - Emergency drug doses (adult and child, generic names)
   - Handover (ISBAR), transfer and retrieval
4. Map existing acute sheets and the 35 emergency pathways into the chapter (no renumbering); write missing emergency presentations as new P numbers using the emergency template layout (ABCDE first when unstable, then SOCRATES → discriminating questions → systems review), in batches, flagged "AI-drafted, unreviewed".
5. Check: chapter opens, numbering unchanged, sample sheets render.

## Phase 2 — Exam Studio stations (CCE, OSCE, StAMPS) to GPExams standard
Use the uploaded GPExams cases, CCE-CBD cases and RACGP case PDFs as the benchmark.
Screen flow for every station:
```text
Page 1 Patient details (demographics, health summary, meds, obs, results if given)
  -> Page 2 Case narrative (3-6 lines) + task list
  -> Task pages, one at a time: task N of M, answer box (typed or voice),
     "Prompt" button (cue if an essential was missed, else "you are doing well"),
     review answer, next
  -> Last task: "Anything else you would like to do/tell/ask?"
  -> Submit -> checklist ticks, critical errors, domain scores, pass/fail, debrief
```
- Task counts: CCE/OSCE 4–5, StAMPS 3 (detailed), PLAB/AMC 3–4.
- Model answers stay hidden until Submit.
- Examination findings shown only when the candidate asks; examiner may ask about results.
- Rewrite existing stations to this format with new names and ages, keeping station IDs; 10% ethical/professional/non-clinical; same-topic overlap ≤20%; light on billing codes (global app).
- Check: run one CCE, one OSCE, one StAMPS end to end in the browser.

## Technical details
- Chapter wiring in src/lib/chapters.ts and src/routes/book.tsx; sheets via the presentation importer.
- Station flow in src/components/StationWorkstation.tsx and src/routes/cce-stations.tsx; station data rebuilt through scripts/import-exam-studio.py (with uploads-pool) so IDs are preserved.
- Scoring stays deterministic, no runtime AI.
