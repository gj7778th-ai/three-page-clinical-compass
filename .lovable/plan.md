# Clinical Guides: chapter order and pathways move

## What changes
On the Clinical Guides page, the chapters will run in this order, numbered from 1:

1. Examination & Investigations: Cardiovascular Examination – Step by Step, Fellowship Practice Cases, Combined Pathology Test Selection Guide
2. Lifestyle & Rehabilitation
3. Prescribing
4. Mental health

Pathways move out of Clinical Guides:
- The "Clinical Decision Pathways" tab at the top of the Clinical Guides page is removed.
- The "Clinical Decision Pathways" guide moves from the old "Pathways & examination" chapter to the top of the 200 Pathways page, as an introduction link.
- Pathways stay in the Book as their own chapter, after Clinical Guidelines.
- The "← Clinical guides" back link on the Pathways page becomes "← Book contents".

G numbers follow the new chapter order, so Chapter 1 starts at G1.

## Technical details
- src/lib/chatGuides.ts: rename the group "Pathways & examination" to "Examination & Investigations", move those entries to the top of the list, and tag clinical-pathways so the guide index leaves it out.
- src/routes/guide.index.tsx: drop the pathways Link, filter out clinical-pathways, and compute G# from the filtered order.
- src/routes/pathways.index.tsx: add a link to /guide/clinical-pathways, and point the back link to /book.
- No slugs or URLs change.
