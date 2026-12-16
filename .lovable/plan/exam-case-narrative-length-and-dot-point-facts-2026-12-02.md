# Exam case narrative length and dot-point facts

## Goal
- EMQ case stems: shorten overlong ones, keep every clinical fact, the correct answer, options and any attached report/table unchanged.
- MCQ and EMQ: every narrative 3–5 lines (about 35–60 words), averaging 4 lines (~45 words). Short ones are lengthened with relevant, non-giveaway detail; long ones shortened.
- KFP: may be longer (3–7 lines of story).
- In all three formats, vitals, BMI, other measurements, investigation results and current medicines move out of the paragraph into dot points under the story (e.g. "• BP 150/92, HR 88, BMI 31" / "• Medicines: metformin 1 g twice daily").

## Steps
1. Measure current story length (excluding dot points and attached reports/tables) for MCQ, EMQ and KFP; report counts too short / within / too long.
2. Extend the existing development-only rewrite modes so they both shorten and lengthen: EMQ, MCQ and KFP rewrites return `stem` (story paragraph) plus `facts` (dot-point list of vitals, BMI, results, medicines).
3. Gates on each rewrite: story 35–60 words (KFP 45–130), the stated answer still the single best answer, no diagnosis give-away, no new numbers that conflict with the original, attached reports/tables kept byte-for-byte; failures keep the original text.
4. Display: Exam Studio and mock papers show the story, then the dot points, then any attached report — before and after answering.
5. Rebuild Exam Studio from the upload pool plus rewrites (importer merges `emq-trim`, `mcq-trim`, `case-trim` files); item IDs, answers and options unchanged; items stay "AI-drafted, unreviewed".
6. Re-measure and spot-check items of each format in the browser.

## Technical details
- `scripts/generate-exam-items.mjs`: `--emq-trim`, `--mcq-trim`, `--case-trim` widened to select <35 and >60-word stories; prompt asks for one paragraph plus `facts[]`; existing done-lists honoured, retry via env flag.
- `scripts/import-exam-studio.py`: merge `facts` alongside stem; deterministic.
- Item viewer components render `facts` as a bulleted list; fallback to old items without `facts`.
- Rewrites run as background batches at development time only; zero runtime AI.
- Update the narrative-length rule in AGENTS.md (MCQ/EMQ 3–5 lines, avg 4; facts in dot points).
