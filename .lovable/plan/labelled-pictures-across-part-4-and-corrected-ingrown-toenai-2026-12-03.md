# Labelled pictures across Part 4, and corrected ingrown toenail pictures

## 1. Ingrown toenail pictures (done first)
- Redraw the granuloma picture so the red, overgrown tissue sits along the side nail fold, beside and over the edge of the nail plate, not at the tip or on the nail.
- Add a new picture of the nail unit: nail plate, side nail folds, cuticle, lunula, nail bed, and the germinal matrix under the proximal fold, including its lateral horn where regrowth starts.
- Add a new picture of matrix destruction with a hyfrecator: after the side strip of nail is removed, a fine tip is placed under the proximal fold onto the exposed lateral matrix and touched in short bursts until the tissue blanches.
- Add matching steps under the hyfrecator picture (setting, number of passes, curetting the char, aftercare), next to the existing phenol method.
- Applies to the illustrated wedge-resection page and to the ingrown toenail atlas sheets (Chapter 048, Procedure 043, Sheet 037, the ingrowing toenail removal sheet).

## 2. Labels on every picture
- Every picture in Part 4 (about 116) gets letter markers A, B, C… on its key parts, with a caption underneath saying what each letter shows, as on the biopsy sheet.
- Batches go section by section; each picture is checked before it goes live, and markers are placed by eye.
- Pictures that are too simple to label, or that already carry their own labels, get a caption only.
- All pictures keep "Illustration unverified"; new text stays "AI-drafted, unreviewed".

## Technical details
- New and labelled images uploaded as fresh CDN pointers in src/assets/procedure-atlas (or src/assets/procedures for the illustrated pages); old pointers deleted only after references are swapped.
- Label positions and captions kept in one file, drafts/procedure-atlas-src/labels.json (picture → letters, coordinates, caption), applied by a deterministic script, so the build reproduces them.
- Sheet text changes go into b11 batch overrides; no renumbering.
