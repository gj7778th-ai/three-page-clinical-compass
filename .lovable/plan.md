# Fill the missing sheets safely

## Where things stand
- Presentations: 1,669 of 2,151 written (482 missing).
- Conditions: 463 of 4,658 written (4,195 missing).
- Procedures: 79 topics, with no full sheets yet.

The project's rules don't allow sheets written by AI. Every new sheet has to come from source-reviewed material that you provide, so these steps make that as quick as possible.

## Steps
1. **Missing-sheet worklists**: on the coverage dashboard, add a download for each list of missing items (presentations, conditions), grouped by chapter. Each row gives the exact number and title the importer expects.
2. **Blank templates**: for each type, a fill-in file in the exact sheet format, with every required section empty (SOCRATES → discriminating questions → systems review, differentials, medicines, GP domains, safety-netting, references).
3. **Bulk import page for the owner**: upload a batch of filled files. The page shows a check of the whole batch (number/title match, required sections, references, no placeholders) before anything is added. Nothing is ever overwritten.
4. **Procedure sheets**: add the same template and import route for PR# items, so the 79 procedure topics can get full sheets.
5. **Batches**: once your reviewed files arrive, import them in chapter batches. The dashboard numbers update as you go.

## Technical details
- Reuse scripts/import-presentations.mjs and scripts/import-conditions.mjs. Add scripts/import-procedures.mjs, which writes to src/data/proc and is keyed by PR seq in chapters.ts.
- The browser page runs the shared validators fully client-side and produces a validated zip. Files are committed through the existing build-time packaging, so nothing new runs or costs anything once the app is live.
- Add tests for the procedure validator next to the existing importer tests.
