# Finish the three earlier fixes

## 1. Remote telehealth examination
- In Book Chapter 2 (Physical Examination), the topic "Remote (telehealth) examination" currently shows as an unlinked "Coming soon" item.
- Link it to the existing teleconsultation guide's "Remote examination: LOOK–MOVE–MEASURE–TEST–VERIFY" chapter, which covers the patient-assisted exam.
- Add a "See also" link to the presentation "Remote physical exam techniques on video".
- No wording changes. The topic number stays the same.

## 2. Coloured key words on every index entry
- Book chapters, the Presentations Index and the Symptoms Panel: also colour the key words in secondary lines ("also: …", related items and unbuilt or upcoming items), not only in the main titles.
- Keep the current rule: sign, symptom, medical term or complaint first, and filler words skipped. Colour is bold text only, with no highlight background.
- Widen the symptom word list for compound complaints (for example "painful tongue", "blood in urine", "lump in neck").

## 3. Medical Exam Masterclass (Exam Studio)
- Bring back the lost subheadings (e.g. 6.1 EMQ technique, 10.4 CCE encounters, 11.7 Emergency OSCE stations, the 01–08 assessment domains) as coloured subheadings in the app palette, with no yellow.
- Show trigger keywords, distinguishing clues and lead-ins in coloured bold.
- Keep the owner's text in full. The existing completeness test must still pass.

## Checks
- Open each page on desktop and phone: the telehealth topic opens the guide, index lines show coloured words, and the masterclass shows coloured subheadings.
- Run the keyword and chapter tests.

## Technical details
- Telehealth: add an S29 mapping in EXAM_TOPIC (src/lib/examModules.ts) pointing to /guide/teleconsultation#remote-examination, plus a cross-link to /p/2619.
- Index: wrap secondary items in KW/KeywordTitle in book.tsx, contents and symptoms. Extend the SYMPTOM regex in src/lib/highlight.ts and add tests.
- Masterclass: in scripts/build-exam-masterclass.py, detect numbered subheading lines (`^\d+\.\d+ `, `^0\d `) and turn them into h3/h4 with phase classes. Add a keyword pass for "Trigger", "Clue", "Lead-in" and similar terms, then regenerate and run scripts/test_owner_chapters.py.
