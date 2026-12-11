# Add the ACRRM miniCEX physical exam guide to the examination sheets

## What the upload is
The upload is ACRRM's "Physical Exam Reference for the formative miniCEX" (2015, 17 pages, about 3,400 words). It sets out the order of examination, position, and what to look, feel, percuss and listen for in each system. Its copyright notice forbids reproducing it, so the steps will be rewritten in my own words rather than copied.

## What you'll see
At the end of each matching examination sheet there's a new box: **"miniCEX examination sequence (ACRRM-style)"**. It's a numbered, tick-style checklist in the order an examiner expects: introduction and consent, position and exposure, general inspection, then system by system, closing with "to complete the examination". Anything the upload covers that the sheet is missing (a sign or test, a position, a step in the order) goes into the checklist. Nothing already on the sheet is removed or changed.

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
Open Respiratory, Shoulder and Neonatal in the browser, check that the new box is there and the earlier text is still in place, and compare the steps with the upload so nothing is left out.

## Technical details
- Write the checklists in my own words in drafts/chat-extracts/exam-modules/minicex/<slug>.md, using the slugs listed above (endocrine goes under general).
- scripts/build-exam-modules.py: after the supplements loop, append each minicex/<slug>.md as `<hr/>` plus the rendered HTML, after shoulder.md has been written, so the shoulder box comes after the special tests. Then rebuild public/exam-modules.
- Add a check script that confirms every one of the upload's 15 sections maps to a box, and that the earlier text on each sheet survives the rebuild.
