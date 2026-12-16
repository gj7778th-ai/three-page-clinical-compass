# Add questions from the two uploaded books

## What the uploads contain
- **MCPS MCQ book (Nasir Shah, parts 1–3)**: 137 scanned pages with no readable text, so the questions must be read with text recognition first. Pakistani college style; drug names, units and guidelines differ from Australian practice.
- **check booklets (zip)**: 12 different units (Mothers and babies, Sleep, Preventive health, Ophthalmology, Endocrine, First Peoples health, Cardiovascular, Blood disorders, Liver, Nervous system, Aged care, plus one more), several duplicated. Each has about 4–7 long cases and a short MCQ section with answers.

## What will be done
1. Read both sources: recognise the scanned MCQ pages, and drop duplicate check booklets so each question is used once.
2. Rewrite every item in our own words (no copied wording, no source shown), keeping only the clinical point being tested:
   - Australian guidelines, generic medicine names, Australian units and screening rules (e.g. cervical screening every 5 years).
   - New patient names, 3–6 line scenarios (45–90 words), exactly 5 choices with one answer, an explanation.
   - Items whose answer is wrong for Australia are corrected to the Australian answer, or left out if they cannot be.
3. check cases with several answers become KFP cases on your choice scale (2 answers → 8 choices … 6 → 16); cases with one answer become MCQs.
4. New items go into Exam Studio marked as reworded from uploads, levels spread Moderate / Difficult / Very difficult; existing questions and their numbers stay unchanged. Duplicates of questions already in the bank are skipped.
5. Run the exam standard check and open a few new items in the browser.

## Technical details
- OCR: pytesseract on `pdftoppm` pages → `drafts/exam-src/mcps-ocr/*.txt`; check text from the zip → `drafts/exam-src/check/` (deduplicated by unit).
- Rewriting via a new `--adapt <file>` mode in `scripts/generate-exam-items.mjs` (dev time only, zero runtime AI), output `drafts/ai-generated/exam/adapt-*.json`, through the existing quality gates and patient-name rules, merged by `scripts/import-exam-studio.py`.
- Near-duplicate check against the current bank by stem similarity.
- Expected yield: a few hundred MCQs from the MCPS book (depends on scan quality), about 100–150 MCQs and 50–80 KFPs from the check booklets.
