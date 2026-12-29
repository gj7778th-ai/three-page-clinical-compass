# Captions and new signs on the signs chapters, then Step 11 completion

## What I found (checked just now)

- A Caption button already exists, but only inside the picture toolbar that appears when you tap "Edit picture". Nothing marks which pictures lack a caption.
- Pictures without a caption today: 966 of 1,291 in Physical signs, 105 of 508 in Radiology signs, 180 of 321 in Pathology signs.
- There is no way to add a new sign or an extra picture to a section from the page itself.
- Step 11 across 1,690 presentation sheets and 37,933 rows still has these empty cells: cardinal features 10,888; distinguishing clue 18,609; investigations 14,383; expected findings 18,610; initial management 18,141. 17,601 rows have no management text at all. Not-to-be-missed rows hold the largest gaps (about 6,500 clue and expected-finding cells).
- The Step 11 writing tool skips masquerade rows entirely, and the earlier drafts were lost with a temporary folder.

## Part A — Signs chapters (owner and editors only; readers see no tools)

1. Add caption
   - Every picture without a caption shows a small "＋ Add caption" link directly under it.
   - Tapping it opens a short box; the saved caption appears under the picture for all readers at once.
   - Pictures that already have a caption keep the existing "Caption" button to change it.
   - A filter at the top of each chapter: "Show only pictures without a caption", with the remaining count.

2. Add more signs and pictures
   - Each section ends with "＋ Add a sign": sign name, what it looks like, what it means, and one or more pictures with captions.
   - Each existing sign gets "＋ Add picture" to attach a further picture to it.
   - Sections marked "Text only — picture needed" get the same upload button.
   - Your additions are saved separately from the chapter text, so rebuilding the chapters never removes them; each one can be edited, hidden or deleted.
   - Works on Physical, Radiology and Pathology signs; existing section numbers do not change.

## Part B — Step 11 on Part 1 presentations

1. Restart the writing run, in this order: not to be missed, then common, uncommon, rare, then masquerades.
2. For every row, fill only the cells that are empty: cardinal features, distinguishing clue, investigations with expected findings, initial management and disposition, and the medicine columns.
3. Masquerades are now included for features, clue, investigations and expected findings, with disposition. Treatment for a masquerade stays as "treat the underlying condition — see its own row or sheet", following your earlier rule against new masquerade treatment.
4. Add differentials that are missing from a sheet's list (common, uncommon, rare, not to be missed, masquerades) as new rows at the end of their group; no existing row is moved, renamed or overwritten.
5. Safety checks before anything is saved: wrong-topic guard, no brand names, child or pregnancy advice only where relevant, doses only from the Medication Reference or a named Australian or labelled British source, otherwise "no medicine indicated" with the reason or a pointer to the reference.
6. Work chapter by chapter, starting with the 30 cardiovascular and respiratory sheets that were reverted, refreshing the gap count after each chapter and keeping a record of every cell added.
7. Step 13 medicine tables refresh automatically from the filled Step 11 rows.

## Checks

- Signs: add a caption, add a sign with a picture, add a picture to an existing sign, then delete each — signed in as you, on desktop and phone; confirm a signed-out reader sees the results but no tools.
- Step 11: automated checks plus five sheets opened by eye per chapter.
- Parts 4 and 5 untouched. Nothing published.

## Possible blocker

- Part B needs AI writing credits for roughly 4,200 batches. If the workspace refuses again I will stop, report how far it got, and Part A will still be finished.

## Technical details

- Captions reuse `picture_overrides.caption` via `setCaption` in `src/components/PictureTools.tsx`; add an inline `[data-add-caption]` control rendered for figures with no `figcaption` text, plus a filter toggle.
- New table `sign_additions` (page slug, section id, optional parent sign key, name, description, meaning, picture path, caption, hidden flag, author, timestamps) with read for everyone and write for owner/editor roles only; pictures in the existing owner picture storage. Rendered client-side into `section[id]` anchors by a small `SignAdditions` component on `/guide/$slug`.
- `scripts/rebuild-signs-chapters.py`: stable `id` on every section and sign block so additions keep their place.
- `scripts/fill-step11.ts`: remove the masquerade skip for diagnostic fields (keep it for treatment), add a `--missing-ddx` pass that appends rows, tier order as above, drafts written to `drafts/ai-generated/step11/` instead of `/tmp`; apply with `--apply … --write`, then `syncSheetAssets()`; audit `docs/audits/step11-fill-20261229.json`.
- Tests: `src/test/step11Fill.test.ts` (masquerade diagnostic fill, no masquerade treatment, appended rows keep order), new `src/test/signAdditions.test.tsx`.
