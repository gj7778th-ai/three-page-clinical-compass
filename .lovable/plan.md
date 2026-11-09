# Finish all missing presentations first

Currently 1,253 of 2,113 presentations are written; 860 are missing (the background writer stopped when the sandbox restarted). Conditions stay paused until every presentation is done.

## What will happen
1. Rebuild the presentation writer (it was lost on restart), using a finished sheet as the pattern so every new sheet has the same 5-page layout.
2. Every new sheet includes: first-look well/unwell, full history with discriminating questions and positive answers, exam with positive findings and accuracy, tests with possible positive results, variant differentials, treatment for every differential, ALL medicines (every class, generic + Australian brands, adult/child/pregnancy/IV doses, side effects, interactions, monitoring), evidence grades, procedures, home care, prevention and safety-netting.
3. Admin, legal and non-clinical topics skip ABCDE and clinical questions, as now.
4. Write chapter by chapter in catalogue order, filling skipped items in early chapters first, then the untouched later chapters.
5. Run in the background with parallel workers; skip and retry any sheet that fails a format check.
6. Spot-check a few new sheets per chapter in the app, and report progress as chapters complete.

## Cost note
This uses AI credits (about 860 sheets). If credits run out, writing stops and resumes from where it stopped once credits are added.

## Technical details
- Writer script in /tmp/w with a cheaper fast model via the AI gateway; output to src/data/pres/NNNN.json.
- Validation: JSON parses, required keys present (triage, history, discriminators, examination, investigations with positive, differentials, conditionMgmt with evidence, drugs).
- roadmap.md updated with progress per chapter.
