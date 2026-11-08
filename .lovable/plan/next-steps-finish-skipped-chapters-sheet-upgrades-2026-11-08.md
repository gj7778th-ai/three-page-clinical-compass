# Next steps: finish skipped chapters + sheet upgrades

## 1. Sheet upgrades (no AI credits)
- **ABCDE always visible**: the Airway–Exposure table and the 000 / transfer triggers always show on page 1. The unwell/well tabs only switch the next-step text below them.
- **Positive findings beside each investigation** (page 3): each test row gets a third column, "Possible positive → meaning". It is filled from the sheet's own pathology and imaging findings, matched to the test.
- **Evidence base on treatments** (page 4): the treatment table gets an "Evidence" column with the grade and source, for example "TG first-line · Level I (Cochrane)", "Heart Foundation strong", or "consensus". A static library covers common treatments. Where no grade is known, the column shows "Guideline consensus (TG/AMH)" instead.

## 2. Skipped presentations, chapter by chapter (uses AI credits)
- Respiratory (7), then Digestive (19), then the rest of chapters 1–35 in book order. After that, the unbuilt chapters 36–61.
- New sheets ask for an evidence grade on each treatment and positive results for each test, so they fill the new columns directly.
- I'll check a few sheets in the browser after each chapter and update the to-do list.

## Technical details
- `Sheets.tsx`: remove the `hidden` class from the ABCDE/call000 block. Add a `bestMatch` of `investigations[].test` against `positiveFindings.bloods/imaging` to fill the new column. Add an evidence cell from an optional `conditionMgmt[].evidence` field, with a fallback to a static `src/lib/evidence.ts` keyword map.
- The writer reuses the earlier script (gemini-2.5-flash, 10 parallel), with the template extended with `evidence` and `investigations[].positive`.
