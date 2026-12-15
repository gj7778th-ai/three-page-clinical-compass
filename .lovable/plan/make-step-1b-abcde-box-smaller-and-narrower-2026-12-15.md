# Make Step 1B (ABCDE box) smaller and narrower

- Shrink Step 1B text: heading 9.5pt → 8pt, body 9pt → 7.5pt, tighter line spacing (1.3 → 1.15), smaller A/B/C/D/E letter badges and less inner spacing.
- Show the ABCDE rows in two columns so the box is shorter instead of one long, wide list.
- Give Step 1A a little more room so Step 1B is less broad (column split 1 : 2.6 → 1 : 1.8).
- Wording, colours and the 000 box content stay unchanged; applies to every clinical presentation sheet.

## Technical details
- src/styles.css lines 387–389 (.abcde-panel rules): new font sizes, padding, letter size.
- src/components/Sheets.tsx: `.sheet-triage` grid `grid-cols-[1fr_2.6fr]` → `grid-cols-[1fr_1.8fr]`; ABCDE `<ul>` gets `grid-cols-2 gap-x-[2mm]`.
- Check one sheet in the browser at 1280px.
