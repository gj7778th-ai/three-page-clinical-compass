# Track presentation sheets opened each week

## Goal
Count every time someone opens a presentation sheet, so you can see "presentation sheets opened each week", your app's main goal.

## Steps
1. Each time a presentation sheet finishes loading and is shown, record one "sheet opened" event. It records which sheet (P number) and whether it is AI-drafted or reviewed. No personal details are kept.
2. Opening the same sheet again later counts again. Moving to another sheet with Next or Prev counts once for the new sheet.
3. Withdrawn ("Coming soon") pages are not counted.
4. You can then ask me for a weekly count, most-opened sheets, and reviewed vs AI-drafted opens.

## Technical details
- In the `Page` component of `src/routes/p.$num.tsx`, a `useEffect` keyed on the presentation number calls `window.__lovableEvents?.track?.("project.presentation_opened", { number, review: "ai-drafted" | "reviewed" })`, skipping withdrawn sheets.
- Register the event in `.lovable/events.json` (catalog_upsert) and run a schema check.
- Events appear only from the preview or published app, not local checks. Results start from the day this goes live.
