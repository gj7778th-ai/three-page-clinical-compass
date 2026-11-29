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
3. Import finished batches into Exam Studio and the atlas as they complete, saving progress after each batch, and report counts as they grow.

## Limits
- Writing uses your AI credits during development only; the published app still makes no AI calls.
- If credits run out, writing pauses and resumes from where it stopped.

## Technical details
- MCQ/EMQ: scripts/run-exam-batches.sh limited to mcq and emq formats; scripts/generate-exam-items.mjs with exam-style-guide.md injected; import via scripts/import-exam-studio.py (lock-protected).
- Add a `source` field (publisher, title, section, URL) to new AI items in the generator and render it in the answer reveal.
- Presentations: bun scripts/run-presentation-batches.mjs --batch 20; validated by checkSheet and the import-presentations validator.
