# Radiology and ultrasound plates – sign pictures imported, six posters shown (31 Dec 2026)

Owner instruction: "Ok go restore all and zip." Continues `radiology-originals-restore-20261231.md`; nothing from that step was undone.

## Result
- Gallery (`/clinical-plates?group=01_Radiology_and_Ultrasound`): 81 → **302 pictures** (296 filed in the group + 6 cross-listed). All 81 earlier entries retained in the same order.
- Added: **221 distinct pictures** – 214 from `GP_Atlas_1000_Images_Part_03_Radiology.zip` (185 source pictures cut from the owner's Radiological Signs document, 29 teaching drawings) and 7 sign-named radiology pictures from `GP_Atlas_Additional_Images_Part_01_Sign_Names.zip`. Each carries a provenance line; the 29 drawings read "Teaching illustration – not a patient scan". List: `scripts/radiology-sign-pictures.json`.
- Six cross-listed imaging posters (e83b8b22, 7691f6d6, 671b5a79, 6abbc207, 82c39048, 15f35b6c): saved Hide flag cleared on owner approval; no caption or replacement existed on them, none changed. They also show again in Clinical examination and signs, their home group.
- "Adenoids and Epiglottitis X-ray Guide(1)" (1a1a9f62): compared with the first copy – a different poster (different layout and labels), kept.

## Not imported, with reason
- Held from Part 03 (6): GPA-IMG-0712/0714/0715 repeat the pictures of 0532/0537/0533 under a second title; 0609 and 0610 are screenshots of text, not images of the sign; 0724 ("rings-and-arcs calcification") shows microscopy, not the radiology sign.
- `Radiology_Signs_Images.zip` (6): byte-identical to the six "Radiology Signs – Poster 1–6" already shown.
- 100 and 50 Individual Sign Illustrations: their 30 radiology drawings are the same files as GPA-IMG-0721–0750 (source hash equal); the 11 identical archive copies of Part 03 add nothing.
- Additional 500 register, radiology rows with no confirmed name: 99 text-recognition caption guesses and 203 topic-only pictures – held so that nothing is mislabelled.
- 17 loose `ChatGPT_Image_…` files: none is a radiology plate (genetics pedigrees, semen analysis, vision tests, erythemas, cannabis, logo, non-medical).
- `clinical_atlas_8_posters.zip`: mixed pathology/physical-sign posters, not radiology-only.

## Notes for the owner
- The 185 source pictures are real scans taken from the owner's document; several carry third-party marks (teaching sites, journals). Image rights were not verified.
- These files are the small cut-outs as uploaded (up to 560 px wide).
- The first Adenoids and Epiglottitis poster labels the narrowed airway in epiglottitis as "steeple sign"; that term belongs to croup (epiglottitis shows the thumb sign). Not changed – flagged for owner review.

## Other
- The Radiology Album links on `/signs` and on the Atlas and Diagnostic imaging guides now open the illustrated guide `/guide/radiology-album` (41 pictures plus this gallery) instead of the picture-less index page, which is kept at its address.
- Inaccessible originals: none; all 302 addresses return an image.
- Backup: 6 ZIP parts (each under 20 MB) with manifest, in the owner's Files, not in the app.
- Checks: `src/test/clinicalPlates.test.ts` (11 cases); reader check at 1280 and 390 px.
