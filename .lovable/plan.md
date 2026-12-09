# Add the AKT MCQ file to the question rewording

## What the upload contains
- **RACGP AKT MCQ file**: 71 pages of readable text (no scanning needed). Each question comes with its answer, "Tips and Hints" and key features, e.g. pancreatic pseudocyst after acute pancreatitis.

## What will be done
1. Split the text into page groups, keeping each question together with its answer and hints.
2. Put it through the same rewording as the other two books, which are running now:
   - your own words, no copied sentences, no source shown
   - Australian guidelines, generic medicine names, new patient names
   - 3–6 line scenarios, exactly 5 choices with one answer, and an explanation built from the hints
3. Skip questions that repeat ones already in the bank; existing questions and numbers stay unchanged.
4. Add them to Exam Studio when the run ends, run the exam standard check, and open a few in the browser.

## Technical details
- Text via pypdf → `drafts/book-extracts/akt-mcq-3/chunks.json` (about 4 pages per chunk, split on question boundaries), then `bun scripts/generate-exam-items.mjs --from-draft akt-mcq-3` as a background run; merged by `scripts/import-exam-studio.py drafts/exam-studio-src`.
- Runs after or alongside the check-booklet and MCPS jobs (at most 5 background jobs).
