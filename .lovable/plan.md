# Longer MCQ and EMQ scenarios

Right now about 1,000 EMQ cases and about 90 MCQs still have one-line scenarios, mostly in the EMQ bank.

## Change
- Rewrite every MCQ and EMQ scenario shorter than 45 words as a 3–6 line case of 45–90 words. Each case gets a named patient, age, setting, history, examination findings and relevant results, and the diagnosis is not given away.
- Leave items alone when the stem is not a patient scenario, for example a single sign, symptom, condition name or investigation result, which EMQ themes such as "match the sign" use. These stay short.
- Keep the answer, options, theme, lead-in, explanation and question numbers the same.
- Each lengthened item must pass the existing quality checks: 45–95 words, no giveaway words, and options that still fit the case. Items that fail keep their current wording.
- Work in batches until the writing credit runs out, and add finished batches as each one completes.

## Technical details
- Use the existing `generate-exam-items.mjs --lengthen emq|mcq` path with the owner-approved model, and add a skip rule. A stem counts as not a scenario if it has fewer than 12 words and no age/sex/patient marker, or if it matches a sign/result-only pattern. These items go into a skip list rather than the worklist.
- Merge the results through `import-exam-studio.py`, using the uploads-pool directory so the bank doesn't shrink, then check that totals and IDs stay unchanged.
- Check one EMQ set and one MCQ in Exam Studio in the browser.
