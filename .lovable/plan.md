# Remove face photos from the Atlas

## What changes
On the Atlas page (chapter 56, S254), take out every picture that shows a person's face:
- The 8 pictures under "1. Abnormal facies".
- The face pictures in the numbered plates: 001 Parkinsonian facies, 002 Lupus facies, 003 Heliotrope rash, 004 Horner syndrome, 005 Peripheral facial palsy, 006 Ramsay Hunt syndrome, 007 Down syndrome, 008 Noonan syndrome, 009 Williams syndrome, 010 Treacher Collins syndrome, 011 Fetal alcohol syndrome, 012 Acromegaly.
- Any other picture found on a visual check of all 241 pictures that shows a whole, recognisable face (for example eye or skin plates cropped wide). Close-ups of an eye, eyelid, scalp or skin patch stay.

Each removed picture goes with its own name and caption, so no empty slots or orphan headings remain. Section headings left with no pictures are removed. Numbering of the remaining plates is not changed.

## Check
Open the Atlas on desktop and phone: no face photos, no empty picture boxes, every other picture still loads.

## Technical details
- New idempotent script `scripts/remove-atlas-faces.py` working on `public/chat-guides/clinical-picture-atlas.html`; backs up the page once to `drafts/chat-extracts/guides-backup/` before editing, removes the listed figure blocks by their h3 name, and drops emptied section headings.
- Removal list kept in the script so the owner's choice survives rebuilds; `scripts/trim-picture-atlas.py` left untouched.
- Extend `scripts/test_owner_chapters.py` (or a small new test) to assert none of the listed names remain and the image count equals the expected total.
