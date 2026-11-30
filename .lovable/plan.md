# Add high-quality difficult MCQs to Exam Studio

Current bank: 2,230 MCQs (833 Moderate, 892 Difficult, 446 Very difficult). Target: add 1,000 new MCQs, all Difficult or Very difficult, toward the 5,000 goal.

## What the questions will be like
- Long clinical stems (history, examination, results), no diagnosis in the title or stem.
- Compound, plausible options that pair two actions (e.g. medicine + investigation, procedure + advice), all of similar length and clinically sensible — no throwaway options.
- Mix: diagnosis, next investigation, next management, treatment.
- Topics spread across the RACGP, AMC and RCGP curricula; Australian guidance keyed first (TG, AMH, RACGP), with UK/Canadian/international guidance where relevant.
- Each with a worked explanation, why each wrong option is wrong, and a citation. Marked "AI-drafted, unreviewed".

## Steps
1. Writer runs only Difficult (60%) and Very difficult (40%) levels, with a stricter check: stem ≥ 100 words, 5 compound options, no option far shorter or longer than the rest, explanation covers every option.
2. Run batches in the background until 1,000 new MCQs pass.
3. Re-import into Exam Studio (keeping all existing questions) and spot-check 20 in the bank for quality; drop any that read poorly.
4. Add a "Difficult only" filter so you can practise just these.

## Technical details
- `scripts/generate-exam-items.mjs`: `--levels difficult` flag, compound-option prompt rule, tightened `plausibleMcq`, curriculum topic rotation.
- Import with `scripts/import-exam-studio.py` using the uploads-pool directory so the bank never shrinks.
- Level filter in the Exam Studio MCQ view.
