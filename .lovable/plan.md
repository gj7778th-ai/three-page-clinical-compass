# Table of contents on procedure sheets

1. At the top of each procedure sheet, under the title, add a "Contents" box listing every section heading, with its sub-headings indented beneath it.
2. Clicking an entry jumps to that heading on the sheet; each heading gets a small "Back to contents" link.
3. Sheets with only one or two sections and no sub-headings skip the box.
4. On phones the box starts collapsed and opens with a tap.

## Technical details
- In src/routes/procedures.$slug.tsx, build the list from p.sections headings plus `### ` lines inside each section's text; give each h2/h3 a stable id (slug of the text plus its position) through ReactMarkdown component overrides.
- Use in-page anchor links with smooth scroll and a scroll margin so headings aren't hidden under the top bar.
- No changes to sheet data or the build script.
