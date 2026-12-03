# Presentation sheets: small pictures, logical order, compact tables

## 1. Pictures small, enlarge on double-click
- On every presentation sheet, show pictures (positive exam signs, plates and other sheet images) as small thumbnails, 2–4 side by side, never full width or full page.
- Each keeps a short caption underneath.
- Double-click (or tap twice on phones) opens the picture large in an overlay; click outside, the close button or Esc closes it.
- A small hint "Double-click to enlarge" appears under the picture group.

## 2. Logical order on page 1
Current order: Objectives → Step 1A / 1B → Differentials by Variant → Pattern box → Step 2 History.
New order:
```text
Key Objectives
Step 1A Well  |  Step 1B Unwell → ABCDE
Step 2 History (SOCRATES → discriminating questions → systems review)
Differentials by Variant (compact)
Pattern → Likely Cause → Action
```
Non-clinical sheets keep their workbook, with history after it unchanged.

## 3. Compact differential table, less empty space
- Narrower "variant" column, smaller text and tighter rows; the clue column sits beside the causes instead of wrapping.
- Long tables flow into two columns where there is room.
- Fill gaps beside the small Step 1A box and under short sections so the page has minimal blank space.

## Technical details
- src/components/Sheets.tsx: move `<HistoryFull>` directly after the `sheet-triage` grid; compact the variantDdx table (`grid-t` modifier class, column widths, smaller font).
- New shared `ZoomImage` component (thumbnail + dialog on `onDoubleClick`) used for sign pictures in SheetExam and any other images in the presentation sheets; thumbnails grid `grid-cols-3/4`, max height ~35mm.
- CSS tweaks in src/styles.css for compact tables and reduced section gaps.
- Check in the browser on P1 and one non-clinical sheet: order, thumbnail size, double-click enlarge.
