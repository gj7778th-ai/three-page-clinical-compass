# Accurate procedure pictures from the owner's book

1. Owner uploads the procedures book (or a few chapters at a time, starting with Implanon, Procedure 141).
2. For each procedure, study the book's step pictures (hand position, angles, landmarks, instruments, skin layers) as reference only.
3. Create new painted, book-style drawings in our own style. Never copy the book's images, and use no geometric vector diagrams.
4. Attach the drawings to the matching Part 4 sheets, replacing "Picture to come", each captioned "Illustration unverified".
5. Owner checks each picture; any rejected ones are redrawn.

## Technical details
- Pictures stored as CDN pointers and mapped through drafts/procedure-atlas-src/posters.json, then the atlas is rebuilt with scripts/build-procedure-atlas.py.
- Book pages stay in /tmp and are never packaged.
