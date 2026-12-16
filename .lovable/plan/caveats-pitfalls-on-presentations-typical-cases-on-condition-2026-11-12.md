# Caveats & pitfalls on presentations, typical cases on conditions

## What you will see
- **Presentation sheets**: a new "Caveats & Pitfalls" box (orange) on the management page with four groups — Diagnostic traps, Can't-miss conditions, Prescribing pitfalls, Medico-legal / communication pitfalls. Administrative and ethical sheets get only the medico-legal and communication groups (no ABCDE).
- **Condition sheets**: a "Typical Case" box near the top of Short Notes (one short Australian GP vignette: age, story, key findings, likely diagnosis, first step), repeated in Detailed Notes so Detailed still contains everything in Short.
- Sheets not yet given this content show nothing extra — no placeholder text.

## How the content is filled
1. Update the sheet writer so every new presentation and condition sheet includes these sections from now on (generic medicine names only, Australian sources).
2. Backfill the 1,441 existing presentation sheets and 457 condition sheets in a background pass that only adds the new section — every other part of each sheet, its number and catalogue position stay unchanged.
3. Added sections are marked "not yet checked" until reviewed, like other newly written content.

## Checks
- Tests that the new sections are accepted when present, rejected when malformed, and that the backfill never changes any existing field or sheet number.
- Open a few sheets (e.g. a chest pain presentation, a dilemma sheet, a condition) to confirm the boxes show and fit the page.

## Still pending (earlier request, kept separate)
The safe import pathway for outside drafts (duplicate rejection, keep catalogue numbers, flag unverified, import report) is not part of this change unless you want it bundled — say so and I'll add it.

## Technical details
- Presentation JSON: optional `pitfalls: { diagnostic[], cantMiss[], prescribing[], medicolegal[] }` rendered in `src/components/Sheets.tsx` and `AdminSheets`.
- Condition JSON: optional `typicalCase: { vignette, findings[], diagnosis, firstStep }`, rendered in `src/routes/c.$num.tsx` (Short + Detailed tabs).
- `scripts/atlas/generate.py` prompt + `validate.py` schema; new `scripts/atlas/backfill_extras.py` that merges only the new key (atomic write, skips files that already have it); extend `test_validate.py` and add a vitest for rendering-safe shape.
- Uses the existing cheaper ChatGPT mini model; roughly a few US dollars for the backfill.

## Added: updated Medicare item numbers (care plans, mental health plans, health assessments, FPS)
1. Check the current item numbers and rules on MBS Online and the RACGP / Services Australia pages before changing anything (e.g. the July 2025 replacement of GP Management Plans and Team Care Arrangements with the GP Chronic Condition Management Plan, and any mental health plan and face-to-face / video / phone changes).
2. Update every place the app shows these numbers — the health assessment and care plan guides, the mental health plan guide, the FPS guide, worked examples, letter templates and presentation sheets that quote them — and show the date checked with a link to the source.
3. Old numbers stay only as "replaced by…" notes, never as current advice. Anything that can't be confirmed from an official source is flagged instead of guessed.
4. Add a test that no sheet or guide still lists a retired item number as current.
5. Record this task in the roadmap.

## Added: coloured key words in every section
- On presentation and condition sheets, key words in each section are highlighted automatically: **green** for medicine names and doses, **blue** for medicine classes and key clinical terms (diagnoses, red-flag signs, key tests). Existing common/uncommon/rare colours stay as they are.
- Done on screen from a fixed word list — no sheet files are rewritten and no credits are used. Works for sheets already written and new ones.
- Test that a known medicine shows green, a known class shows blue, and ordinary words are untouched.
