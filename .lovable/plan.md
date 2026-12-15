# Let short-scenario MCQs into the bank

## What changes
- New MCQs that fail **only** because their scenario is too short (one-liners or just under 3 lines) are loaded into the MCQ bank instead of being left out.
- MCQs failing for any other reason (choices too long or uneven, correct answer clearly the longest, giveaways, duplicate scenarios) are still left out.
- Each short one gets an internal "needs lengthening" mark so a later lengthening pass can find and improve them; nothing is shown to readers.
- Reload Exam Studio, save, and report how many short ones were added.

## Technical details
- `scripts/import-exam-studio.py`: split the MCQ gate into stem-length and option checks; with `--drop-blocked`, keep items failing only the stem check and tag `short_stem: true`; count them in the report.
- Do the same split in the `plausibleMcq` check in `scripts/generate-exam-items.mjs` so writers save short-stem drafts rather than discard them.
- `--lengthen` targets `short_stem` items first.
- Rerun `import-exam-studio.py /tmp/pool --drop-blocked`, run the exam tests, commit. Background runs keep going.
- Record the rule in AGENTS.md.
