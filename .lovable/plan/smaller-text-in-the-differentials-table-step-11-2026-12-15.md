# Smaller text in the differentials table (Step 11)

Make the Step 11 decision table on every presentation sheet more compact, without removing or rewording any content.

## What changes
- Table text about 20% smaller, with tighter line spacing.
- Less space inside each cell, so the five columns fit without sideways scrolling on desktop and in print.
- Group headings (the five coloured bands) slightly smaller to match.
- Colours, columns, wording and order stay exactly the same.

## Check
- Open a clinical sheet with a long Step 11 table on desktop and in print preview and confirm it fits and stays readable.

## Technical details
- Only `src/components/Step11Matrix.tsx`: add `text-[0.8em] leading-[1.18]` to the table, reduce cell padding to about `0.2mm 0.5mm` via a scoped class, header band to `text-[0.85em]`.
- No data, scripts or credits involved.
