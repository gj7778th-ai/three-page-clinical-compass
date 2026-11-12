# Rewrite P1286 and P1287

Note: in the app, P1286 is "I have experienced repeated implantation failure" and P1287 is "I am considering using donor eggs" (not IVF / embryo transfer). Both are rewritten under their existing titles and numbers.

## Steps
1. Regenerate both sheets with the low-cost ChatGPT mini writer, keeping the existing format, number and chapter.
2. Make sure each has full discriminating history questions with possible positive answers (fertility, gynae, medical, family, social, mental health, ICE).
3. Full medicines list: every relevant class, generic names, doses, side effects, interactions/monitoring, pregnancy notes (e.g. progesterone, oestradiol, low-dose aspirin, enoxaparin, levothyroxine, metformin, folic acid, donor-cycle hormone prep). Unverified items flagged for clinical review.
4. Run validate.py on both; fix and rerun until they pass; update registry and last_run.md.
5. Check both sheets display in the preview.

## Technical
- Use generate.py with only these numbers (add a small --only option if needed), then validate.py.
