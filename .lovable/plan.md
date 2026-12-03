# Add the Clinical Procedures Backup 3 to Part 4 Procedures

## What is in the upload
- 13 coloured illustrated procedure posters (paediatrics): 002 intramuscular injection, 003 suprapubic bladder aspiration, 004/004A IV cannulation incl. scalp veins, 005 intraosseous access (2 versions), 007 Mantoux test (2 versions), 010 kangaroo care, 011 neonatal phototherapy (2 versions), 021F ventrogluteal long-acting injection, lumbar puncture.
- 2 scanned textbook pages (adult LP figure, umbilical-catheter figure) — these are copied book pages.
- 4 draft PDFs: Procedure 003 revised (own draft) and "Australian Family Practice Illustrated" chapters 16–28 (neonatal care, neurological exam, inhalers/spacers etc.), which the backup itself says are notes taken from a South African textbook with its original figures.
- A recovery zip duplicating the PDFs plus an index and a large "source companion".

## Plan
1. Match each poster to its Part 4 sheet (existing atlas sheet by topic; add a new sheet only where none exists, without renumbering).
2. Host the posters as images and show each one full width at the top of its sheet, captioned "Illustration unverified — check before clinical use". Where there are two versions, show the clearer as main and the other below.
3. Leave out the 2 scanned textbook pages and the textbook figures in the PDFs (copyright; book pictures must not be copied).
4. Procedure 003 (suprapubic aspiration): fill the sheet from the owner's revised draft, flagged "Teaching draft, unreviewed".
5. Chapters 16–28 PDFs: use only as a topic list — write sheets in our own words for any topic not already present (neonatal care steps, inhaler/spacer technique etc.), flagged unreviewed; never copy text verbatim.
6. Check the sheets in the browser and confirm the Procedures index count.

## Technical details
- Images via lovable-assets into src/assets/procedure-atlas pointers; mapping added in scripts/build-procedure-atlas.py source (drafts/procedure-atlas-src) so the build stays deterministic; output public/procedure-atlas.
- Raw upload kept in /tmp only; nothing from the zip packaged except the 13 posters.
