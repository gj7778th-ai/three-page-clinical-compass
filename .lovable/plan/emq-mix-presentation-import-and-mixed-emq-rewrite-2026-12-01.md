# EMQ mix, presentation import and mixed EMQ rewrite

## 1. EMQ question types: mostly, not only
- New EMQ sets: about 85% ask for a diagnosis, investigation or management (kept roughly 35/25/25). The other 15% cover other areas: treatment or medicine choice, prescribing safety, a likely organism or cause, the specialist to refer to, legal or ethical steps, or preventive and screening actions.
- Every set still asks one thing, stated in its lead-in, and all its choices are of that kind.
- Record the new mix in the style guide and in the project notes.

## 2. Load the waiting presentation drafts
- 68 written presentation drafts are not in the atlas yet. Each one goes through the existing quality checks, and the ones that pass load with "AI-drafted, unreviewed". Existing P numbers stay as they are.
- Once loaded, their links on Contents, Symptoms, GP domains and Book become live instead of greyed out. Anything still unwritten stays greyed out, so no link shows a 404.
- Report how many loaded and which were held back, with the reason.

## 3. Rewrite the 197 mixed EMQ sets
- For each flagged set, keep its theme and cases. Pick the question type most cases already fit, then rewrite the option list so every choice is of that kind (12–15 short choices) and re-key each case to the right choice.
- Rewrite a case only when its answer can't fit that question type. Each rewritten set passes the EMQ checks: one type, short choices, cases of 3–5 lines and valid answers.
- Rewritten sets replace the originals in place, so the EMQ count does not change. They stay marked "AI-drafted, unreviewed".
- Report how many were fixed and how many are still flagged.

## Technical details
- scripts/generate-exam-items.mjs: EMQ_ROTATION becomes 7 diagnosis / 5 investigation / 5 management / 3 "other" drawn from a list (treatment, prescribing safety, organism/cause, referral, legal/ethical, prevention). EMQ_TYPES widened, and the lead-in sentence comes from the type.
- New --emq-fix mode: reads packaged sets with mixed_options, asks openai/gpt-6.1-terra for {question_type, lead_in, options, vignettes with answer_index} and gates it with ok.emq plus "vignette count unchanged". Writes emq-fix-*.json with replaces_key. The importer swaps by the theme+first-stem key (later files win) and clears mixed_options. Runs in a background batch loop, then re-imports with /tmp/pool.
- Presentations: node scripts/import-presentations.mjs on drafts/ai-generated/pres for the 68 missing numbers (dry-run, then --write), then rebuild the manifest through the normal build. The builtNumbers greying already handles links.
- AGENTS.md: update the EMQ rule line.
