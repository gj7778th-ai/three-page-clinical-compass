# Make "Looks unwell / Looks well" real clickable tabs

## Where it is now
Step 1 sits at the top-left of page 1 of each presentation sheet, as two coloured labels (red "Looks unwell / unstable", grey "Looks well / stable"). They are not clickable, and on a small phone screen the page shrinks so they are easy to miss.

## What will change
1. Step 1 becomes two large tabs at the very top of page 1:
   - **Looks unwell / unstable** (red) opens Step 2: ABCDE checklist, call 000 / get help, first actions for this presentation, transfer criteria. It lists the presentation's own red flags.
   - **Looks well / stable** (green, open by default) shows Step 3: discriminating questions, then focused history, exam and selective tests (the current sheet content).
2. When printing, both are shown so the paper sheet stays complete.
3. Admin, ethical and work/insurance sheets still hide Step 1.

## Technical details
- `SheetOne` in `src/components/Sheets.tsx`: replace the pills with a small tab control (local state); Step 2 panel built from `p.redFlags`/emergency fields plus a fixed ABCDE list.
- `print:` styles show both panels.
