# Finish the MCQ fixes and load all rewritten questions

## Where MCQs stand now
- 295 MCQs had one-line scenarios (under 45 words).
- The lengthening run finished: 283 now have 3–6 line scenarios (45–95 words). 12 failed the quality check three times.
- None of this is in Exam Studio yet: it loads together with the StAMPS, KFP, CCE and OSCE rewrites that are still running.
- 455 older drafted MCQs (202 short stems, 253 uneven option lengths) are still held back and not shown.

## Steps
1. When the StAMPS/KFP/CCE/OSCE rewrites finish, load everything into Exam Studio in one go (MCQ scenarios included). Answers, options and option order stay the same.
2. Retry the 12 failed MCQs with a stricter prompt; any that still fail are listed for you rather than shown as one-liners.
3. Repair the 455 held-back MCQ drafts: expand the stems to 3–6 lines and even out the option lengths, then pass them through the same quality gate (5 plausible options, no giveaways) before adding them.
4. Run the question checks and recount: no MCQ, KFP, StAMPS, CCE or OSCE scenario under 3 lines.
5. Spot-check in the browser: one MCQ, one KFP, one StAMPS station (rural GP opening, 3 questions, history first).

## Technical details
- Import from a folder holding uploads-pool.json so the bank never shrinks.
- MCQ expansions: drafts/ai-generated/exam/mcq-lengthen-*.json, applied by apply_lengthened; rewrites by apply_rewrites.
- Held-back drafts: repaired through generate-exam-items.mjs, then import-exam-studio.py gates (plausibleMcq).
