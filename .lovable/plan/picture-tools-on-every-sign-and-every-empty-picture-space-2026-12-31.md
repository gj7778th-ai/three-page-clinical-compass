# Picture tools on every sign and every empty picture space

## What you asked for

- Every physical examination, radiology and pathology sign gets picture tools: **Add or Create** when it has no picture, **Replace or Create** when it has one.
- Empty picture placeholders in the Atlas, Imaging, Pathology and Physical Examination chapters get the full set of tools (add, edit, save, create with Lovable).
- Add the "Adenoids and Epiglottitis X-ray Guide(1)" picture to the Radiology and ultrasound gallery.

## What I found

- The full tool set (draw/paste/upload editor plus "have Lovable make the picture") exists only on the "+ Add picture" spaces placed under section headings.
- Individual signs are not covered:
  - The three signs chapters list signs as table rows and cards. A sign with no picture has no picture space of its own, so there is nothing to add to.
  - A sign that has a picture gets Replace, Edit, Hide and Delete, but no "create with Lovable" option.
- The Radiology Album has 337 empty tiles showing only grey "no picture" text, with no tools at all.
- Examination sheets list positive findings in a table; findings have no picture space of their own, only one "Add examination pictures" space at the bottom of the sheet.
- Empty slots inside guides and the plate galleries offer Upload and Edit, but not "create with Lovable".

## What will change

1. **Adenoids picture** – take the exact file from your original archive, confirm it is the same file, host it and list it in Radiology and ultrasound. Nothing else in the gallery changes.

2. **One shared set of buttons everywhere a picture can sit** (owner only, tap-friendly on a phone):
   - No picture: **Add picture** (upload, paste, or draw and label), **Create with Lovable**.
   - Has a picture: **Replace**, **Edit / label / draw**, **Create with Lovable**, **Edit caption**, **Hide / Show**, **Delete**.
   - "Create with Lovable" saves your description as a picture request for that exact sign; the picture is made at the next update and placed there. The published app still makes no pictures itself.

3. **Signs chapters (physical, radiology, pathology)** – every sign row and sign card gets its own picture space, keyed to that sign's name, so a picture added to one sign shows on that sign only. Signs added by you through "add a sign" get the same.

4. **Radiology Album** – each of the 337 empty tiles becomes a real picture space with the buttons above.

5. **Physical Examination sheets** – each positive finding in the findings table gets its own small picture space. A picture stays on that one sheet, as you asked earlier.

6. **Atlas, Diagnostic Imaging, Pathology guides and plate galleries** – existing empty slots and existing pictures gain the missing "Create with Lovable" button; all other buttons stay.

7. **Readers** – see only filled pictures. No empty spaces, no buttons. Editors keep their current rights; Hide and Delete stay owner-only.

## What will not change

- No existing picture, caption, sign text, table, number or link is removed or moved.
- Saved pictures, hides and deletions keep working under their current keys.
- Presentation sheets keep the "small pictures only, no posters" rule.
- Parts 4 and 5 are not touched. Nothing is published.

## Checks before I report

- As owner, on desktop and phone: a sign without a picture, a sign with a picture, an empty Radiology Album tile, an examination finding and a plate each show the right buttons and each button opens.
- Add, replace, delete and re-add a test picture on one sign, then remove it again.
- As a signed-out reader: no buttons and no empty spaces on the same pages.
- Counts reported: signs given a picture space per chapter, album tiles, examination findings.

## Technical details

- New `SignPictureSpaces` component mounted in `guide.$slug.tsx` for `SIGN_PAGES`: scans `tr` rows inside `.source-table` / `.sign-card-table` and `.sign-card` blocks, portals a `Space` into each with key `sign:<slug of first-cell name>` (suffix `-2`, `-3` for repeats) on page `/guide/<slug>`; re-places after `PageEditor` redraws, skips while content is being edited (same guard as `SignAdditions`).
- Radiology Album: scan `.ra-tile` holding `.ra-empty`, portal a `Space` keyed `tile:<slug of caption>`; hide the grey placeholder once filled.
- `exam.$slug.tsx`: add a picture cell/space per finding row, key `finding:<slug>` on `/exam/<slug>`.
- Extract the "have Lovable make the picture" form from `Space` into a shared `CreateWithLovable` (inserts into `picture_edit_requests` with `aspects: ["build-by-lovable"]`, target key and page) and add it to `SlotButtons`/`PictureSlotControls` and the hover/tap `PictureTools` menu. No schema change.
- Adenoids: add the SHA to `ORIGINALS` handling in `scripts/restore-radiology-originals.py` (group `01_Radiology_and_Ultrasound`), pointer under `src/assets/clinical-plates/01_Radiology_and_Ultrasound/`, update the count in `src/test/clinicalPlates.test.ts`.
- Tests: key derivation and reader-visibility unit tests in `src/test/`; Playwright checks at 1280 and 390 px.
