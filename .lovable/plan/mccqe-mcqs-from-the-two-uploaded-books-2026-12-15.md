# MCCQE MCQs from the two uploaded books

## What the books hold
- MCCEE / MCCQE sample question bank (82 pages): readable text, numbered questions with options and a starred answer.
- MCCQE Part 1 exam preparation (108 pages): mostly scanned pages, so they need reading by text recognition first; it also contains Part 2 clinical decision-making (CDM) material.

## What I will do
1. Read both books into a private topic list (section heading plus a short note of each question's teaching point), never the full question, options or answer. Scanned pages are read by text recognition first.
2. Match each note to the Canadian MCCQE topic list already in the app, and tag it MCCQE (also AMC or PLAB where it matches).
3. Leave out notes on topics Exam Studio already covers well.
4. Write a new MCQ for each remaining note, following the existing book rules: new patient name, age and setting, a fresh 3–6 line scenario (unless the stem is a sign, test result or condition), five short plausible options of similar length, shuffled order, our own explanation, no book name shown. CDM-style notes from the Part 1 book become key-feature (KFP) cases.
5. Run in the background with per-topic save points, so a cut-off run resumes without paying twice; stop cleanly when credits run out.
6. Load only questions that pass the quality checks into Exam Studio, check for duplicate scenarios, and save after each run.

## Cost
Reading and matching are free. Writing each question uses AI credit; roughly one in five drafts fails the checks and is retried at most three times.

## Technical details
- Extend `scripts/extract-book-topics.py` with two books: `mccqe-bank` (pypdf text) and `mccqe-part1` (pytesseract OCR on rendered pages) → `drafts/book-topics/mccqe-*.json`, matched against the `nac` bank topics.
- Write with `generate-exam-items.mjs --book mccqe-bank --format mcq` (and `--book mccqe-part1 --format kfp` for CDM notes), checkpoint key `book:<name>`; queued after the running jobs in `run-book-items.sh`.
- Load via `import-exam-studio.py /tmp/pool --drop-blocked`; books stay in uploads, no copies in the project.
