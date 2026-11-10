# Fix the two failed sheets in the OpenAI batch pipeline, then stop

## Goal
Make the next GitHub run produce P#1245 (Hospital to home) and P#1276 (Considering IVF) without errors. No new sheets get written in Lovable, no schedule gets turned on, and existing sheets stay as they are.

## Changes
1. **Required-section checklist in the writing instructions**: list every required section (including GP Domains, discriminators and drugs). Tell OpenAI to check that all of them are present before it replies.
2. **Rule for counselling-type consultations**: when medicines aren't the main treatment, the sheet still lists supportive or preventive medicines. Examples: folic acid 0.5 mg and iodine 150 mcg before conception; for discharge, medication reconciliation, pain relief and clot prevention.
3. **Targeted repair**: if a check fails, the retry tells OpenAI exactly what the missing section needs. For example, GP Domains needs health checks, care plan, immunisations and screening.
4. **Validator tolerance**: a sheet with a short drugs list passes only if its non-drug management is substantial. GP Domains stays mandatory.
5. **Fix the one failing quality test** and add tests for rules 2 and 4.
6. Run the free practice (mock) run to confirm nothing breaks, then **stop**.

## Technical details
- Files: `scripts/atlas/generate.py` (system prompt, repair prompt), `scripts/atlas/validate.py` (drugs rule), `scripts/atlas/test_validate.py`.
- P#1245/P#1276 remain `pending` in the registry, so the next manual GitHub run retries them automatically.
- No workflow schedule change, no Lovable AI calls.

## After this
You start the next real 5-sheet run yourself from GitHub Actions (mock = false).
