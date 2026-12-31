# Carry out the requests made since 29 December, 7:30 pm

## What I checked just now
- Nothing is waiting unsaved; the last saved change is "Made all cells independent".
- The Step 11 check file (`src/test/step11Fill.test.ts`) still reads fields that the shared row function does not declare, which is the cause of the reported build errors.
- Your Master Platform Enhancement document is in your uploads but is not yet saved in the project's `docs` folder.
- Parts 4 and 5 stay untouched. Nothing will be published.

## Steps, in order

1. **Fix the build errors**
   - Declare the row identity on the result of the shared Step 11 row function and type the test rows properly.
   - Run the Step 11 checks and confirm the build entry is clean.

2. **Finish "every row and column filled independently"**
   - Legacy entries without a row identity currently fill every row that shares a name. Change this so they fill only the first matching row; later same-name rows stay empty until they are written separately.
   - Re-run the Step 11 audit and list any cell that still points to another cell ("as above", "see investigations", arrows). Rewrite only those that can be sourced; list the rest.
   - Record before/after counts in a dated audit file.

3. **Small sourced Step 11 batch — hypertrophic cardiomyopathy sheet (#3053)**
   - First confirm which cells of the cardiac amyloidosis row are truly empty and that no owner-saved version exists.
   - Fill only empty cells, each standing alone, from three checked sources (Australian first; British allowed and labelled). No invented doses; uncertain items marked for review.
   - Append-only with a reversible record, as in the Fabry/Pompe batch.

4. **Save the Master Platform Enhancement document**
   - Copy it word for word to `docs/master-platform-enhancement-instructions.md`.
   - Add a pointer so future work consults it.
   - Add a short note of three points where it differs from your current rules, without changing either: gold colour vs no yellow; Parts 4–5 expansion vs on hold; AI examiner vs no runtime AI. Your existing rules stay in force until you say otherwise.

5. **Check and save**
   - Run focused tests, open #3053 on desktop and phone, confirm Step 11 displays correctly.
   - Commit with an exact list of records and fields changed.

## Still open from earlier on 29 December (done after the above, if you want)
- AMC physical exam cards: numbered steps and dot points instead of run-on lines.
- Signs chapters: caption saving did not work in my test; fix and remove the two "TEST sign 29 Dec" entries.

## Blocker to expect
- Large-scale Step 11 writing (about 18,000 rows) and the Medication Reference (2,776 index-only records) need AI credits, which were at zero at the last check. Steps 1–5 above do not need them.

## Technical details
- Files: `src/lib/mergedManagement.ts` (`applySupplement` return type `(T & { rowKey: string })[]`; first-occurrence-only fallback for name-only `ddxSupplement` and `conditionMgmt`), `src/test/step11Fill.test.ts`, `scripts/audit-step11-classified.ts`, a new `scripts/step11-source-batch-20261231.ts` modelled on the 30 Dec batch, `src/data/pres/3053.json` (append-only), `docs/audits/*-20261231.json`, `docs/master-platform-enhancement-instructions.md`, `AGENTS.md` pointer, `roadmap.md`.
- Risk: the first-occurrence change can reveal cells that were previously shown filled by sharing; the audit will count these so nothing disappears silently.
