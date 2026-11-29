# Add the uploaded examination pictures to the system examination sheets

## What you will see
The ten pictures appear inside the matching system sheet, in a new box called "Examination Pictures – Normal & Positive Findings". The box sits under the findings table. You can tap any picture to see it full-size. Each picture has a short caption written in our own words.

Right now the app has only three system examination sheets: Heart, Lungs and Abdomen. None of the ten pictures fit those three, so four new system sheets will be added. Each uses the same layout as the current ones: key history questions, systematic examination, findings and what they mean, red flags and linked presentations.

| New sheet | Pictures that go in it |
|---|---|
| Ear, Nose & Throat (incl. mouth and neck) | ENT normal and positive findings (both versions); mouth, throat and neck guide |
| Nervous System (CNS) | CNS clinical reference poster |
| Eye & Vision | Visual function guide; anterior segment eye exam; special senses guide |
| General Inspection: Face & Facies | Facial and ocular signs atlas; facies in disease and syndromes; clinical facial features chart |

The special senses picture goes in Eye & Vision and is also linked from the ENT sheet, so it isn't stored twice. The four new sheets are added to the "System History & Examination Posters" list and linked from the presentations they relate to.

## Technical details
- Upload the pictures with lovable-assets, save the `.asset.json` pointers in `src/assets/exam-plates/`, and keep the images out of the repo.
- Add an optional field `plates?: { src: string; caption: string }[]` to the `Poster` type in `src/data/posters/index.ts`. Add the poster entries `ent`, `neuro`, `eye` and `face`, written in our own words with Australian references.
- In `src/routes/poster.$system.tsx`, add the plates box as a lazy-loaded grid with a full-size dialog. The current three sheets stay unchanged apart from being able to show plates.
- Add the new links to the posters reference list. Check each new sheet in the browser.
