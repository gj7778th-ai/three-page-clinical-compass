# Smaller text where space is tight, and colour only key names

## What changes
1. **Smaller text in crowded places** on presentation sheets, using the same compact style as the Step 11 table (about 20% smaller, tighter lines, less space inside boxes):
   - every table on the sheets (history questions, discriminating questions, variant rows, medicines, investigations, GP domains)
   - side-by-side columns and boxes that wrap or overflow (red flags, triage, risk tools, pathway steps)
   - Headings, the patient's opening words and normal paragraphs stay their current size.
2. **Colour only the important words**, not whole cells or sentences:
   - condition names (first column) keep their colour
   - investigation names (ECG, FBC, CT and so on) in blue
   - medicine names in green
   - danger words (red flags, 000, urgent) in red
   - all other text goes back to plain dark text
   - Whole-cell colouring is removed in Step 11 (investigations and management columns), the history "If yes →" column, the red-flag lists, disposition lines and the risk-tool actions; only the labels and key words inside them keep a colour.

## Check
- Open one clinical sheet and one advisory sheet on desktop and in print preview: tables fit, text is readable, and only names and key words are coloured.

## Technical details
- `src/styles.css`: compact `.grid-t` defaults (font-size 0.8em, line-height 1.18, cell padding 0.2mm 0.5mm) so every sheet table shrinks in one place; a `.tight` helper for crowded boxes.
- Remove whole-element `text-sec-blue/green/red` from cells in `Step11Matrix.tsx`, `HistoryFull.tsx`, `Sheets.tsx` and `SheetOpening.tsx`; keep colour on `lbl` cells and bold labels.
- Key-word colouring comes from the shared highlighter in `src/lib/highlight.ts` (TEST_TERMS, warning words) plus the existing `GreenDrugs` medicine highlighter, applied to those cells.
- No content changes, no credits.
