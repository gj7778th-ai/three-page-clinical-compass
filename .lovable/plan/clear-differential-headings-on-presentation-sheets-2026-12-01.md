# Clear differential headings on presentation sheets

## What changes
- The "Common causes", "Less common causes" and "Rare / must not miss" headings become clear coloured headings that look different from the causes listed under them:
  - Common: solid green heading band, white bold text
  - Less common: solid orange heading band, white bold text
  - Rare / must not miss: solid red heading band, white bold text, with a warning mark
  - Other causes: grey heading band
- Headings get no bullet point and sit on their own line with a small gap above, so they no longer read as part of the list.
- The causes under each heading stay as bullet points, written in plain dark text (not bold and not coloured), with only the bullet coloured to match its heading. Headings and causes then look clearly different.
- The same style is used everywhere differentials appear: the page 1 variant differentials and the page 3 three-column differential table.

## Technical details
- src/components/Sheets.tsx: in DdxGroups, render each label as a `div` with `bg-sec-green|orange|red` background and white bold text, rounded, `mt-[1mm]`; list items lose `<b>` and the coloured `font-semibold` span on page 3 (line ~266), keeping `ddx-dots dot-*` markers.
- src/styles.css: `.ddx-dots li` normal weight, foreground colour; heading never inherits `list-style`.
- Check in the browser on /p/1: headings show a background colour, causes don't.
