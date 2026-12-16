# Move Clinical Plates inside the Atlas

## What changes for readers
- The separate "Clinical plate chapters" card on the GP Atlas home screen is removed.
- The plates become a chapter inside the Book: they appear within the existing Clinical Picture Atlas chapter (the physical signs chapter), listed as its thirteen picture groups (Dermatology, Radiology, Neurology, Eye & ENT and so on).
- Opening a group shows its plates with click-to-enlarge, as now, with a "← Back to Clinical Picture Atlas" link instead of a home-screen link.
- Procedure diagrams stay excluded. No pictures, numbers (S#/P#) or existing links change.

## Technical details
- src/routes/atlas.tsx: delete the /clinical-plates card from the home grid (grid keeps Part 1 and Part 2 cards).
- src/routes/book.tsx: in the chapter whose ref slug is "physical-signs", add one entry per CLINICAL_PLATE_GROUPS group linking to /clinical-plates?group=<key>, after the existing "Atlas" item; no new S numbers are allocated (unnumbered sub-items), so numbering is unchanged.
- src/routes/clinical-plates.tsx: keep the route so old links work; change the back link and heading to present it as a chapter of the Clinical Picture Atlas, with a breadcrumb Book → Clinical Picture Atlas → group.
- guide.$slug.tsx "Browse plates by clinical chapter" link stays, pointing to the same chapter page.
- Check in the browser: home screen has no plates card; Book chapter lists the groups; a group opens and enlarges a plate.
