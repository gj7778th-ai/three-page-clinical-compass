# Roadmap
- [ ] Generate the remaining missing presentations (running in background: `bun scripts/run-presentation-batches.mjs --batch 10 --max 50`; resume with the same command if it stops)
- [ ] Part 3 procedure sheets from the uploaded procedure archives (rewritten into the standard procedure template, PR numbers kept)
- [ ] Exam Studio: load uploaded question sources as static data with names, wording and order changed
- [x] Two-tier GP domains (Essential / Preferable) on presentation sheets
- [x] Everyday Non-Clinical Scenarios chapter
- [x] Three new presentations added to the catalogue (penile rash, unwanted pregnancy, implant with heavy bleeding) — sheets written by the generator run
- [x] Specialty guides shown in their specialty chapters
- [x] Part 3 renamed and placed before Skills (now Part 4)
- [x] Examination pictures added to system sheets (13 sheets)
- [x] Physical exam sheets (29) built from chat modules, checked, no review flag

- [done] Procedure sheets: lipoma removal (PR33), ingrown toenail wedge resection (PR35)
- [done] Move History Taking, Physical Examination, GP Tools to start of Part 1; Care plans & assessments to end
- [done] Merge Part 4 chapters 3+ into end of Part 1 (single part)
- [done] Exam Studio as Part 2: import uploads (dedupe, rewrite, levels), studio page, global note
- [running] Exam bank targets: MCQ 5000, EMQ 4000, KFP 1500, StAMPS 1000, CCE 600, OSCE 600; levels 40/40/20 (gap via dev-time AI)
- [done] Parts 3 Conditions and 4 Procedures marked "Coming soon"
- Presentation writer: finish remaining ~369 sheets (running)
- Care plan sheets (after presentations)
- Harder MCQs: long clinical stems, plausible homogeneous options, next/best investigation and management questions (rewrite generator; regenerate weak items)
- Harder KFP, StAMPS, CCE and OSCE: nuanced evolving cases, plausible distractors, competing priorities
- Write MCQs and EMQs in parallel until targets (MCQ 5000, EMQ ~4000 cases)

- Part 2 mock exams and study tools: built
- Exam bank writers running in parallel toward targets (MCQ 5000, EMQ 4000 cases, KFP 1500, StAMPS 1000, CCE/OSCE 600)
- Exam writing style guide: done (scripts/exam-style-guide.md)
- Merge Exam Bank into Exam Studio: done
