# History and discriminating questions that fit each topic

## What goes wrong now
Every sheet gets its own written discriminating questions plus a generic system block. The generic block is picked by a single word in the title, so "lump" pulls in skin questions and "head" pulls in neurology. That is how off-topic questions appear on a sheet.

## Changes
1. **The sheet's own questions come first.** When a sheet has its own written discriminating questions (3 or more), the generic system block is no longer added.
2. **The generic block is a fallback only.** It is used only for sheets with fewer than 3 of their own. It is matched on the whole topic (title and chapter together), and a sheet in a body system's chapter gets that system's questions. For example, a testicular lump gets genital and urinary questions, a groin rash gets skin questions and a neck lump gets ENT questions.
3. **Opening questions follow the topic.** The type of question set is chosen from the chapter as well as the title. Where a sheet's own history questions exist, they replace the general set instead of sitting beside it, so a topic never shows two different openings.
4. **Request, paperwork and legal visits** keep only request-specific questions, with no generic clinical block (unchanged from before).
5. **Mismatch check across all sheets.** A report lists every presentation where the chosen question type does not fit its chapter, such as skin questions on a testicular topic or pain questions on a certificate. Each one is fixed with a topic rule, never by rewriting your sheet text.

## Checks
- Open about 8 sheets from different chapters in the app and confirm the questions suit each topic: testicular lump, groin rash, neck lump, headache, red eye, child with fever, depression and Centrelink form.
- Tests: a testicular topic never gets skin questions; a sheet with its own discriminating questions shows no generic block; a request sheet shows no SOCRATES.

## Technical details
- `src/lib/discriminatingQuestions.ts`: include `keyQuestions()` only when there are fewer than 3 `p.discriminators`.
- `src/lib/gpAtlas.ts`: `keyQuestions` uses the chapter (via `chapterFor`) before title keywords.
- `src/lib/complaintQuestions.ts`: `archetypeFor(title, chapter)` takes the chapter into account. In `HistoryFull.tsx`, the sheet's `history.items` replace the generic clarifier set when present.
- New `scripts/audit-history-fit.ts` writes `drafts/presentation-review/history-fit.json`.
