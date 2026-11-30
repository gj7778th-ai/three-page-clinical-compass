# Use the CHECK units and Practical General Practice

You uploaded two sources:
- **CHECK units ZIP**: 18 RACGP check units, including Endocrine and Urology. Each unit holds 3–4 case studies and a set of multiple-choice questions, already split into text files.
- **Practical General Practice, 7th edition** (577 pages): a guideline-style book organised by presentation.

## 1. CHECK units → Exam Studio (MCQs stop at 3,500)
- The unit MCQs become reworded MCQs: new patient names, new wording, shuffled options, Australian guidance used as the answer key, and a source line. Short recall questions (such as "what percentage…") get longer case stems, so they meet the 80-word minimum.
- The case studies become KFP cases and CCE stations. Each one is built as an evolving case, the way check units are.
- Writing stops once the bank reaches 3,500 MCQs. KFPs and CCEs keep their own targets.
- Everything passes the existing quality checks and is marked "AI-drafted, unreviewed".

## 2. Practical General Practice → presentations and guides
- I'll match each chapter to its presentation (P#). Their standout facts (red flags, thresholds, referral criteria) go into the presentation and pathway writers as extra guidance. The writers use their own words and never copy text.
- I'll skim it only for standout facts and never copy it word for word, the same rule as for your other textbooks.
- Presentations and guides stay the top priority. The pathway and guide writers keep running.

## Order
1. Pathways and guides (already running) and presentations.
2. CHECK units: MCQs up to 3,500, then KFPs and CCEs.
3. Nasir Shah (scanned, needs text recognition) and Imran Files, only if MCQs are still under 3,500.

## Technical details
- Stage the ZIP in /tmp. Build drafts/book-extracts/check-units/chunks.json, one chunk per unit MCQ file and per case. Use scripts/extract-book-items.py, or a small variant for pre-split text. Run `generate-exam-items.mjs --from-draft check-units`.
- Add a `--cap 3500` stop to the --from-draft loop. It checks the MCQ count in index.json before each call.
- Add a case mode to --from-draft so check cases produce KFP and CCE shapes.
- pdftotext the book to /tmp. Build drafts/book-extracts/practical-gp/chapters.json, which maps chapters to catalogue numbers. generate-presentations.mjs and generate-guides.mjs then add up to 3,000 characters of matching chapter text, labelled "facts only, do not copy".
- Import with import-exam-studio.py, given a directory that contains uploads-pool.json.
