# Trim long EMQ scenarios

## What I found
- 581 EMQ sets, 4,402 scenarios. Most are fine (median 42 words), but 465 scenarios are over 70 words and 225 are over 90 words, spread across 68 sets. EMQ 0005 (Paediatric emergencies) is one of them: some scenarios are laid out like full exam write-ups with bullet lists of vitals.
- Sets typically have 12 answer options and 8 scenarios.

## What I will do
1. Shorten only the 465 over-long scenarios to 3–4 lines (35–60 words), one paragraph, no bullet lists of findings. Keep the same correct answer, same options and same explanation. Nothing else in the bank changes.
2. Cheapest route first: a no-AI tidy-up that joins bullet layouts into one line and drops repeated filler. Only scenarios still over 60 words after that are rewritten by the writer, in one small batch (about 225 items), not a long running job.
3. Each rewrite is checked: still points to the same answer, under 60 words, no diagnosis named in the text. Any that fail keep their original wording.
4. Tighten the writer and importer rule for all new EMQs: scenarios 35–60 words, single paragraph; longer ones are rejected.
5. Open EMQ 0005 and two other trimmed sets in Exam Studio to confirm they read well.

## Technical details
- New flag `--emq-trim` in scripts/generate-exam-items.mjs writes emq-trim-*.json (set id, case index, new stem); scripts/import-exam-studio.py merges them like the lead-in files and enforces the 60-word cap. Run with the uploads pool directory so the bank does not shrink.
- Memory: update EMQ rule — scenarios short (35–60 words). Number of scenarios per set stays as is unless you tell me otherwise.
