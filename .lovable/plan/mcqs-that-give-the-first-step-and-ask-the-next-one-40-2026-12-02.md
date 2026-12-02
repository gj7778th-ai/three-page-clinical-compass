# MCQs that give the first step and ask the next one (40%)

## What your examples show
The RACGP and ACRRM samples often tell the candidate what has already been done and ask what comes next, for example a PSA result is back and the question asks "the MOST appropriate next step in management", or a urine ACR is raised and the question asks the next step for the renal findings.

## What changes
- 40% of newly written MCQs follow this "step already taken → next step" style. The story states a first step already taken, and the question asks for the next one. Three patterns rotate:
  1. a medicine already started or changed → next investigation or monitoring;
  2. a test or imaging result already back → next management or referral;
  3. initial management already given (and how the patient responded) → further management.
- The step already taken must be reasonable and must not give the diagnosis away. The options are all plausible next steps of the same kind, consistent with the rules you already have (35–50 word stems, facts as dot points, no absurd or revealing options).
- The other 60% keep the current mix of diagnosis, management, investigation and treatment questions.
- This applies to MCQs written from now on, including the run toward 5,000. Existing MCQs are not rewritten.

## Story length (your latest instruction)
- MCQ and EMQ stories: 3 to 5 lines (about 35–60 words). They may run longer only when material is added as dot points or a form/report (vitals, results, medicines, a chart).
- KFP stories: at least 5–6 lines (about 70 words or more), longer when extra information is appended.
- The writer and its quality check use these limits for new questions; existing questions outside them are listed for a later rewrite rather than changed now.

## Technical details
- Length gates in scripts/generate-exam-items.mjs: MCQ/EMQ story 35–60 words (dot-point facts and attached material not counted); KFP minimum raised from 45 to 70 words, upper limit relaxed when facts/material are attached; matching filter in import-exam-studio.py only for new AI items.
- scripts/generate-exam-items.mjs: a STEP_ON pattern list; 2 of every 5 MCQ calls add a prompt clause for the chosen pattern and tag items `step_on: "<pattern>"` (internal only, never shown to candidates). Question types follow the pattern (investigation, management, management).
- Add the rule to scripts/exam-style-guide.md and a one-line rule to root AGENTS.md.
- Check with a one-call sample that the items state a prior step and ask the next one.

## Optional ideas
- Rewrite about 40% of existing MCQs into this style with a development-time rewrite pass.
