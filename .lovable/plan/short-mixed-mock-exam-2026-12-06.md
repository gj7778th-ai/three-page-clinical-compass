# Short mixed mock exam

## What changes
- The Mock Exams page offers one paper only, "Mock exam – short mixed paper". It replaces all the current AKT, EMQ, KFP, CCE, StAMPS and OSCE papers and the custom MCQ paper.
- Each attempt draws a new paper, in this order:
  1. 10 MCQs
  2. 5 KFP cases (up to 10 choices, 2–6 answers, partial marks)
  3. 7 single EMQ cases, taken from one or two EMQ sets with each set's full option list
  4. 2 clinical cases, drawn at random from CCE, OSCE and StAMPS with no repeated format and no repeated topic. You mark these yourself after you submit, as now.
- The paper uses the existing level mix (40% moderate, 40% difficult, 20% very difficult) and spreads topics.
- Suggested time is 60 minutes, shown as a timer: MCQs 14 minutes, KFP 20, EMQ 10 and clinical cases 16.
- Results show one total plus a score for each section, and the total saves to My progress. Rating the two clinical cases updates that same saved result.
- The question bank and individual practice modes stay as they are.

## Technical details
- `src/lib/examPractice.ts`: replace `PAPERS` with a single mixed blueprint `{ mcq: 10, kfp: 5, emqCases: 7, clinical: 2 }`. Add `drawMixedPaper(banks, seed)`, which reuses `drawPaper` for each section. EMQ cases are taken as one or two sets, with the vignettes cut to 7 and their keys kept aligned. Remove `CUSTOM_COUNTS`/`customPaper` and their UI.
- `src/routes/exam-studio_.mock.tsx`: load the mcq, kfp, emq and cce/osce/stamps chunks, render each item with its format's existing renderer, and add section headers. Scoring goes per item format (`scoreMcq`, `scoreKfpPick`, `scoreEmq`, self-rating). `recordMock` is written once and updated in place on self-rating, which fixes the known saved-total gap.
- Tests in `src/lib/examPractice.test.ts` cover the section counts, 7 EMQ cases from at most 2 sets, 2 clinical cases from different formats, and keys staying aligned after the EMQ trim.
- AGENTS.md: replace the mock-papers rule with the single mixed blueprint.
- Check the start, answering, submit, results and My progress flow in the browser on desktop and mobile.
