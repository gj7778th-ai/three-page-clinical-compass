# Grey out undeveloped parts of chapters

## What changes (Book contents page)
- **Unwritten items** (no sheet, no guide): shown greyed (faded, grey background, "Not yet written" tag), not clickable, with a "not available" cursor.
- **Items with only a guide** (full sheet still coming): stay clickable but shown lighter with a "Guide only" tag, so they read as partly done.
- **Chapters with nothing written yet**: the whole chapter header is greyed with a "Coming soon" tag; it can still open to show the list.
- **Each chapter header** gets a small "12 / 40 written" count so progress is visible at a glance.
- **Part 3 Conditions and Part 4 Procedures**: unwritten C# and PR# items greyed the same way; written ones stay normal.
- Written sheets are unchanged.

## Technical details
- `src/routes/book.tsx`: `Placeholder` gets `aria-disabled`, `opacity-50 bg-muted cursor-not-allowed` and a tag; chapter sections compute written count from `builtNumbers` / `builtConditions` and add a muted class plus "Coming soon" when zero.
- No change to numbering, links or data.
