# Move picture plates to their proper chapters

## What changes
1. Physical Examination chapter gets the physical signs plates (clinical examination and signs, plus neurology, eye/ENT and heart/lung signs), shown grouped by body system next to the matching examination sheets.
2. Dermatology plates appear only on matching skin presentations (rash, viral rash, bullous, erythemas, lichenoid rashes, keratoses, facial lumps and bumps), not in general chapters or the atlas.
3. Radiology plates stay only in the Radiology & Imaging chapter and its three radiology guides.
4. Genetics plates stay only in the Genetics chapter and genetics articles.
5. The remaining groups (pathology, children/pregnancy/women's health, anatomy) stay in the Clinical Picture Atlas.
6. No picture is deleted; numbers and links stay unchanged.

## Technical details
- Add a placement map in src/lib/clinicalPlateGroups.ts (group id -> home: exam | presentations | radiology | genetics | atlas) and filter ClinicalPlates by home.
- Book (src/routes/book.tsx): mount exam-home groups under Physical Examination, split by system; remove derm, radiology and genetics groups from the atlas mount.
- Exam module page: show the matching signs plates per system via src/lib/examModules.ts.
- Keep dermatology on sheets via src/lib/presentationPictures.ts only.
- Verify in the browser: Physical Examination, a radiology guide, genetics guide, atlas, and /p/241.
