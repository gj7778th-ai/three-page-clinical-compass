# Build MCQs, EMQs and remaining presentations

## Where things stand (checked now)
- MCQs: 1,517 of 7,000 target (5,483 to write)
- EMQs: 3,034 cases in 421 sets of 5,000 target (about 1,966 cases, roughly 220 sets)
- Presentations: 329 still unbuilt, 279 of them have recovered chat drafts to complete

## What will happen
1. Restart the MCQ and EMQ writers side by side, running continuously in batches until both targets are reached.
   - Difficulty 40% moderate, 40% difficult, 20% very difficult.
   - MCQ mix: 30% diagnosis, 30% management, 25% investigation, 15% treatment.
   - Long, detailed stems (80+ words) with real values; five similar, plausible options that fit the case's site and nature; no diagnosis named in the stem or title until the answer is checked.
   - EMQs: themed sets of 8–10 cases with homogeneous option lists.
   - Each new question carries a source citation (eTG, AMH, RACGP/AJGP, Red Book, BMJ Best Practice, NICE, AAFP) and is marked "AI-drafted, unreviewed".
   - Weak items failing the quality checks are dropped automatically.
2. Run the presentation writer in batches of 20 until all 329 sheets are built, recovered drafts first, keeping every P number and the standard multi-page layout (SOCRATES → discriminating questions → systems review, all differentials, all generic medicines, GP domains, safety-netting). Sheets are marked "AI-drafted, unreviewed".
3. Restore the richer CCE, OSCE and StAMPS practice format:
   - Timed station (choose 10 or 15 minutes) with the candidate brief and patient or examiner prompts.
   - A space to type your answer, then Submit to see the marking checklist, critical errors and a score by RACGP or ACRRM domain.
   - If you miss a vital step, a staged prompt appears to move the case on, as in the real exam.
   - StAMPS runs as a rural viva with stages that unfold (retrieval, telehealth, limited resources).
   - Rewrite weak stations and fill gaps, aiming for 1,000 StAMPS and 600 each of CCE and OSCE, with OSCE stations built like Susan Wearne's stations.
4. Import finished batches into Exam Studio and the atlas as they complete, saving progress after each batch, and report counts as they grow.

## Limits
- Writing uses your AI credits during development only; the published app still makes no AI calls.
- If credits run out, writing pauses and resumes from where it stopped.

## Technical details
- Stations: new interactive workstation component in the Exam Studio page using existing station data (brief, prompts, rubric, critical errors); scoring is done in the browser with no AI; writers for stamps/cce/osce restarted after MCQ/EMQ.
- MCQ/EMQ: scripts/run-exam-batches.sh limited to mcq and emq formats; scripts/generate-exam-items.mjs with exam-style-guide.md injected; import via scripts/import-exam-studio.py (lock-protected).
- Add a `source` field (publisher, title, section, URL) to new AI items in the generator and render it in the answer reveal.
- Presentations: bun scripts/run-presentation-batches.mjs --batch 20; validated by checkSheet and the import-presentations validator.
