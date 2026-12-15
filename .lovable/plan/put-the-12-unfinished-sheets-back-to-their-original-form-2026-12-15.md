# Put the 12 unfinished sheets back to their original form

## Finding
The failed rewrite never changed the content of these 12 sheets. Their saved content was last changed on 11–12 Dec, before this rewrite started. The only thing that differs on screen is the new top block, which the app adds automatically to every sheet:
P237, P239, P972, P1021, P1793, P1817, P1818, P1824, P1826, P1894, P2070, P2211.

## Change
- On these 12 sheets only, stop showing the new top block, both the clinical version and the non-clinical one. Every other part stays exactly as it is.
- Every other sheet keeps the new top.
- The writing runs keep skipping these 12, so nothing tries to rewrite them again.

## Steps
1. Add the 12 to a "keep original" list.
2. Hide the new top block for sheets on that list.
3. Leave them out of future rewrite batches.
4. Open P1793 and P237 on screen to confirm the sheet starts the way it did before, then save.

## Technical details
- `src/lib/keepOriginal.ts`: export a `KEEP_ORIGINAL` set of catalogue IDs (997, 1062, 1216, 1217, 1225, 1227, 1388, 1688, 2657, 2762, 2764, 2960).
- `Sheets.tsx` line 120: render `SheetOpening` only when `!KEEP_ORIGINAL.has(p.number)`. Apply the same check to `AdminOpening` in `AdminSheets.tsx` and `ModifiedPresentation.tsx`.
- `scripts/template-rewrite.mjs --all`: filter out the same IDs.
- No content files change and there are no AI calls.
