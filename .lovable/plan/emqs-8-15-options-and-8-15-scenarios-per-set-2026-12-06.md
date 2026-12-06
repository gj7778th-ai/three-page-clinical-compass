# EMQs: 8–15 options and 8–15 scenarios per set

## Current state (checked)
658 EMQ sets in Exam Studio:
- Options: 12 sets have fewer than 8 (6–7); 15 sets have 16 (above the limit); the rest are 8–15.
- Scenarios: 205 sets have only 4–6 scenarios; 453 have 8–10; none have more than 10.

## What changes
1. **Options (8–15 per set):** top up the 12 short sets to at least 8 with plausible, same-type answers (all diagnoses, or all tests, or all treatments). Trim the 15 sets with 16 options to 15, keeping every option that is a correct answer.
2. **Scenarios (8–15 per set):** add new scenarios to the 205 short sets until each has at least 8. Larger sets can carry up to 15 scenarios, still using the same option list, with each scenario 35–50 words, no giveaway clues and no repeated correct answer more than twice.
3. **Keep existing items:** current scenarios, answers and IDs stay; only additions and trims of extra options. New text is flagged "AI-drafted, unreviewed".
4. **Quality checks** on every changed set: 8–15 options, 8–15 scenarios, every answer present in the option list, options of one kind, no brand names. Sets that fail are left unchanged.
5. **Display:** larger font for EMQ scenarios and options so longer sets stay readable on phones; scenario order shuffled in practice.
6. Update the EMQ rule in project memory from "8–10 scenarios" to "8–15 scenarios and 8–15 options".

## Technical details
- New `--emq-expand` mode in `scripts/generate-exam-items.mjs` (development-time only, openai/gpt-6.1-terra) writing `emq-expand-*.json`; merged by `scripts/import-exam-studio.py` by set ID.
- Gate added to the EMQ validator; test for the 8–15 limits.
- Badge totals recomputed after import.
