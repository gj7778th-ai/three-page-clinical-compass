# Table of contents on procedure sheets

1. At the top of each procedure sheet, under the title, add a "Contents" box listing every section heading, with its sub-headings indented beneath it.
2. Clicking an entry jumps to that heading on the sheet; each heading gets a small "Back to contents" link.
3. Sheets with only one or two sections and no sub-headings skip the box.
4. On phones the box starts collapsed and opens with a tap.

## Technical details
- In src/routes/procedures.$slug.tsx, build the list from p.sections headings plus `### ` lines inside each section's text; give each h2/h3 a stable id (slug of the text plus its position) through ReactMarkdown component overrides.
- Use in-page anchor links with smooth scroll and a scroll margin so headings aren't hidden under the top bar.
- No changes to sheet data or the build script.

# Biopsy sheet (Sheet 006): steps for each type, with pictures

5. Rewrite Sheet 006 so that shave, punch, incisional and excisional biopsy each get their own section with: when to use, equipment, numbered steps, closure and aftercare, and pitfalls.
6. Add one painted, book-style picture for each type (four in total) showing the key moment: blade held flat for shave, punch twisting into the skin, wedge taken from the lesion edge, ellipse with margins. Each is captioned "Illustration unverified".
7. Keep the existing selection table and specimen-handling section, and mark the new text "AI-drafted, unreviewed".
8. Also add steps to the other biopsy sheet (Chapter 045, skin biopsy, cryotherapy and electrotherapy) wherever it lacks them.

## Technical details (biopsy)
- Sheet text goes into a b11 batch override for the same slug, so the build script replaces it without renumbering; pictures are uploaded as CDN pointers and mapped in drafts/procedure-atlas-src/posters.json.
