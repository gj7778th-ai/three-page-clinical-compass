# Check the 92 new sheets against the reference layout

## Steps
1. List the 92 sheets saved from the latest run.
2. Open each one in the app with an automatic browser check and compare it with the approved sample sheet:
   - Page order: Step 1 then Step 2, history page with adaptive questions, the remaining steps.
   - History: open question first, "When did it start?" or "How long have you had it?", tailored questions (SOCRATES only for pain), discriminating questions, systems review; every list has rows.
   - Step 11: five coloured groups (common, uncommon, rare, not to be missed, masquerades) by five columns, rows matching the sheet's topic, cards stacked on phones.
   - No ABCDE or Step 11 on non-clinical or admin sheets.
   - Text fits its columns, no clipped or overflowing cells, pointwise text, no "unverified" or draft labels, generic medicine names only.
   - Page does not crash and has no console errors.
3. Save a short report of what failed on each sheet.
4. Fix the problems free of charge: layout and display fixes in the app (they apply to all sheets), and data fixes such as empty lists, misplaced rows or mixed-up columns in each sheet's file.
5. Re-check the sheets that failed, on desktop and on phone width, and save.

## Technical details
- Sheet list: file names in /tmp/tpl/run2; route /p/<number>.
- Playwright script in /tmp/browser/sheetcheck, one pass at 1280 width and one at 390 width.
- Data checks are a script over src/data/pres/<id>.json (non-empty history rows, all five ddx groups, row-to-topic match).
- Fixes that only need a different look go into the shared sheet components so every sheet benefits; no new AI writing.
