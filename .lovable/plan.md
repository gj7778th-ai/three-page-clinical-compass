# Add the ACRRM miniCEX physical exam guide to the examination sheets

## What the upload is
The upload is ACRRM's "Physical Exam Reference for the formative miniCEX" (2015, 17 pages, about 3,400 words). It sets out the order of examination, position, and what to look, feel, percuss and listen for in each system. Its copyright notice forbids reproducing it, so the steps will be rewritten in my own words rather than copied.

## What you'll see
The upload won't appear as its own sheet or box. Only what it adds goes in: any sign, test, position or step that an examination sheet doesn't already have is added in my own words to the matching section of that sheet (Look, Feel, Move, special tests, "to complete the examination"). Where a sheet already covers a point, nothing is added, and nothing on the sheets is removed or reworded.

| Upload section | Sheet it goes on |
| --- | --- |
| Respiratory | Respiratory System |
| Cardiovascular | Cardiovascular System |
| Gastrointestinal | Gastrointestinal & Abdominal |
| Endocrine | General Physical Examination (new endocrine section) |
| Nervous system (upper and lower limbs, cranial nerves) | Central Nervous System & Cranial Nerves, and Peripheral Nervous System |
| Cervical, thoracic and lumbar spine | Spine |
| Shoulder | Shoulder (below the special tests) |
| Knee | Knee |
| Mental state examination | Psychiatric Examination (Mental State) |
| Neonate | Neonatal Examination |
| First antenatal examination | Obstetric Examination |
| Paediatric ENT and chest | Child Examination |

- The sheets aren't flagged for review (your rule for examination sheets), and their S numbers and links don't change.
- Your upload itself stays private and isn't shown on the site.

## Check
Open Respiratory, Shoulder and Neonatal in the browser, check that the added points appear in the right sections and the earlier text is still in place, and compare the steps with the upload so nothing is left out.

## Technical details
- Compare each upload section with the sheet's source, and list only the missing points in drafts/chat-extracts/exam-modules/minicex/<slug>.json as {section heading: [points]}, in my own words.
- scripts/build-exam-modules.py: after the supplements loop, insert each point as a list item at the end of the matching heading's list (a new heading only if the sheet has none), then rebuild public/exam-modules.
- Add a check script that confirms every one of the upload's 15 sections is mapped to a sheet, and that the earlier text on each sheet survives the rebuild.
