# Add the uploaded examination pictures to the system examination sheets

## What you will see
All 20 pictures appear inside the matching system sheet, in a new box called "Examination Pictures – Normal & Positive Findings". The box sits under the findings table. You can tap any picture to see it full-size. Each picture has a short caption written in our own words.

Right now the app has only three system examination sheets: Heart, Lungs and Abdomen. None of the pictures fit those three, so eight new system sheets will be added. Each uses the same layout as the current ones: key history questions, systematic examination, findings and what they mean, red flags and linked presentations.

| New sheet | Pictures that go in it |
|---|---|
| Ear, Nose & Throat (incl. mouth and neck) | ENT normal and positive findings (both versions); mouth, throat and neck guide |
| Nervous System (CNS) | CNS clinical reference poster (both versions) |
| Eye & Vision | Visual function guide; anterior segment eye exam; eye positive findings; fundoscopy and eye pressure; special senses guide (both versions) |
| General Appearance, Head & Face | General appearance findings; head, scalp and face findings; facial and ocular signs atlas; facies in disease and syndromes; clinical facial features chart |
| Breast | Breast examination approach |
| Children (Paediatric Examination) | Paediatric examination guide |
| Mental State Examination | Psychiatric and mental state examination guide. This sheet uses the mental state, risk and capacity format, with no physical-exam layout. |
| Foot (incl. diabetic foot) | Comprehensive foot examination guide |

Pictures sent twice appear only once. The special senses picture is also linked from the ENT sheet. The eight new sheets are added to the "System History & Examination Posters" list and linked from the presentations they relate to.

## Technical details
- Upload the pictures with lovable-assets, and remove exact duplicates first by comparing file hashes. Save the `.asset.json` pointers in `src/assets/exam-plates/` and keep the images out of the repo.
- Add an optional field `plates?: { src: string; caption: string }[]` to the `Poster` type in `src/data/posters/index.ts`. Add the poster entries `ent`, `neuro`, `eye`, `face`, `breast`, `paeds`, `mse` and `foot`, written in our own words with Australian references. The `mse` entry uses mental state, risk and capacity headings.
- In `src/routes/poster.$system.tsx`, add the plates box as a lazy-loaded grid with a full-size dialog. The current three sheets stay unchanged apart from being able to show plates.
- Add the new links to the posters reference list and the task list. Check each new sheet in the browser.
