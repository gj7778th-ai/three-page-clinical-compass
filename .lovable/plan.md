# Picture spaces that grow as you add pictures

## What changes
- Each empty picture space can now hold several pictures, not just one.
- Choose several pictures at once with Upload pictures, or add more later with "+ Add another picture".
- Pictures sit side by side in a row (2–3 across on a computer, 1–2 on a phone), and the space grows to fit them. Click a picture to see it large.
- Each picture keeps its own Replace, Edit caption and Delete buttons, plus left/right arrows to change the order.
- Deleting the last picture turns the space back into an empty picture space, which only you can see.
- Readers see only the pictures you've added. These buttons appear only for you.
- Pictures already uploaded stay exactly where they are and become the first picture in their space.
- Clinical plates keep their single-picture Replace button.

## Technical details
- src/components/PictureSpaces.tsx: a space with key `space:<id>` loads every picture_overrides row on that page whose key is `space:<id>` or `space:<id>#<n>`. New uploads take the next free n. The existing row counts as #0, so no migration is needed.
- Order is saved in a small `#order` row (caption field holding JSON key list), falling back to n order.
- Multi-file input with per-file size check (existing uploadProblem); upload into guide-pictures one at a time.
- Grid: `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3`, natural height, simple enlarge dialog.
- Browser check as owner: upload 3 pictures into one space on a sheet, reorder, delete one, confirm the reader view.
