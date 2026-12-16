# Renumber Book parts and hide Conditions until it's finished

## New book order
- Part 1 – Patient Presentations (with admin/non-clinical chores, guides, skills, pathways)
- Part 2 – Exam Studio
- Part 3 – Office Procedures & Skin Surgery (was Part 4, still "coming soon")
- Part 4 – Conditions (was Part 3)

## Who sees Conditions
- **Published site (everyone else):** Conditions disappears entirely — no home-page tile, no Part 4 section in the Book, no counts in the Book summary, and opening any condition page link shows "not found".
- **Your Lovable preview (you, while developing):** Conditions stays visible as Part 4, marked "In development – hidden on the published site", so you can keep building and checking it.
- When it's finished, one switch turns it on for everyone.

## Home page
- Second tile changes from "Part 2 – Specialities & Conditions" to "Part 2 – Exam Studio".
- Remove the duplicated Exam Studio link in the row below.

## Technical details
- New `src/lib/devPreview.ts`: `isDevPreview()` classifies `window.location.hostname` / request host per the preview-host-checks rules (id-preview--, preview--, live--, lovableproject.com, localhost) plus a `CONDITIONS_PUBLIC = false` flag; `showConditions() = CONDITIONS_PUBLIC || isDevPreview()`. Client-evaluated after mount to avoid hydration mismatch.
- `src/routes/book.tsx`: reorder sections (procedures before conditions), relabel Part 3/Part 4, gate the conditions section and summary text on `showConditions()`.
- `src/routes/index.tsx`: swap tile; gate nothing else.
- `src/routes/c.$num.tsx`: render not-found when `!showConditions()`.
- Search/dashboard: hide condition results and counts on the published site where they appear.
- Update the AGENTS.md "Book parts" rule; verify in browser (localhost acts as preview) and with the flag forced off.
- Note: this hides Conditions from view, not a security lock — the files are still reachable by someone who knows the exact address.
