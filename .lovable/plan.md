# Show the shoulder examination in the Physical Examination chapter

## What's wrong now
The shoulder examination sheet already exists, with Look, Feel, Move and the special tests in order (painful arc, Neer, Hawkins–Kennedy, empty can and the rest). In the Book's Physical Examination chapter, the single "Musculoskeletal: GALS, spine, shoulder, hip, knee, ankle, hand" entry only opens the Spine sheet, so there's no way to reach Shoulder from there.

## Change
- Under that Musculoskeletal entry, list each joint sheet as its own link: Spine, Shoulder (with special tests), Hip, Knee, Ankle, and Foot & Ankle.
- The entry's S number stays the same, and the joint links don't get numbers of their own.
- The Shoulder sheet's wording isn't changed.

## Check
Open Book, then Physical Examination, then Shoulder in the browser, and confirm that the special tests section is visible.

## Technical details
- src/routes/book.tsx: in the Physical Examination branch, when EXAM_TOPIC maps to the MSK entry, render the main link plus a sub-list of EXAM_MODULES with group MSK (Link to /exam/$slug), following the clinical-plates sub-list pattern.
