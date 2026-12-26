# Educational uploads, clinical signs chapter and picture masking

## Goal
Add the owner's genetics, diet, exercise and rehabilitation uploads in full, add a clinical signs chapter with educational pictures, include the blue dot sign, and give owners/editors a permanent black-mask tool for real photographs.

## Scope
1. Genetics uploads
   - Add every unique genetics document already uploaded: Genetic Medicine Guide, Genetic Medicine Clinical Booklet, Cardiac Genetic Disease Decision Aid and Pharmacogenomics article.
   - Keep all text, tables and headings. Remove exact duplicate passages only.
   - Keep existing genetics pages, links and numbering.
   - Place pictures only beside matching text and keep them small.

2. Diet, exercise and rehabilitation uploads
   - Finish the four diet article pages already started.
   - Add the uploaded diet, exercise and rehabilitation handbooks and their pictures where content is missing.
   - Compare against current chapters and add only missing material.
   - Keep pictures at natural size when small; no posters on presentation sheets.

3. Clinical signs chapter
   - Create one structured chapter from the uploaded signs catalogues and text atlases, grouped by body system.
   - For each sign include: name and synonyms, how to look for it, positive appearance, what it suggests, limitations and differentials.
   - Add matching uploaded pictures beside the correct sign.
   - Keep restricted or unverified third-party pictures as source links only.
   - Show no empty public picture boxes; owners/editors retain add, replace, edit and delete tools.

4. Pictures supplied in this request
   - Blue dot sign: add under the scrotal/testicular signs section.
   - Testicular ultrasound: add as an imaging example beside the matching scrotal condition only if its arrows and caption can be matched to uploaded source text.
   - Barlow and Ortolani diagram: add to the paediatric hip examination section.
   - Captions describe the educational finding only.

5. Black masking for real photographs
   - Add filled black rectangle and filled black circle tools to the existing picture editor.
   - Masks are flattened permanently into the saved picture.
   - Owners/editors can mask faces, eyes, tattoos, names, dates, record numbers, labels and other identifying details.
   - Masks must not cover the sign or abnormality being taught.
   - Public readers do not see the editing tools.

## Rules
- Clinician education/reference only; no patient answer fields or patient-specific storage.
- Masking reduces identification but does not replace consent or reuse permission.
- A real photograph is shown publicly only when its source permits reuse or the owner confirms permission.
- Pictures with an unclear clinical match are held from public view and listed for owner review.
- Parts 4 and 5 remain untouched.
- Nothing is published automatically.

## Checks
- Compare every new page with its source for missing sections, tables and pictures.
- Confirm the blue dot sign and Barlow/Ortolani pictures appear in the correct sections.
- Save a masked test picture and confirm the black shape remains after reopening.
- Check owner and public views on desktop and phone.
- Confirm picture edit, replace and delete tools still work for owners.

## Technical details
- Extend `src/components/DrawCanvas.tsx` with filled mask shapes.
- Store new pictures as Lovable CDN asset pointers, not raw repository images.
- Build chapters through existing deterministic import scripts and guide manifests.
- Add focused tests for mask rendering and page completeness.
