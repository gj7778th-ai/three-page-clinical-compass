# Tidy the picture plates and move misplaced lump topics

## What I found
- "I have a lump in my testicle" (P909) sits in the Skin chapter because it belongs to the catalogue's "Lumps, bumps, cysts and soft-tissue masses" group. Its proper home is Men's Health, next to "I have testicular pain, swelling or a lump".
- The same lump group also puts breast, abdominal and neck lumps under Skin. Lumps in the groin, armpit, back and palm are soft-tissue lumps, so they stay in Skin.
- In the picture plates (401 in total), every plate has a title, but about 90 titles are file names rather than what the picture shows, for example "Poster_01", "P01_haematology_microbiology" or titles ending in "(1)". Several plates appear twice, such as the gut-brain axis posters in upper and lower case.

## What I will do
1. Move these sheets to their proper chapters. Their P numbers and links don't change.
   - Testicular lump (P909) → Men's Health
   - Breast lump (P908) → Women's Health
   - Abdominal lump (P910) → Digestive System
   - Neck lumps (P905, P2924) → Ears, Nose, Neck & Face
2. Look at every plate whose title is a file name and give it a proper title from what the picture actually shows. Fix the GP ATLAS banner title text to match where it was printed from a file name.
3. Check every plate sits in the right picture group, such as skin pictures under Dermatology and X-rays under Radiology, and move any that don't.
4. Remove duplicate plates, keeping one copy of each picture.
5. Check the Atlas and picture pages so that no plate shows without a title or caption, and no empty picture box shows to readers.
6. Open the Book (Skin and Men's Health chapters) and the clinical plates page in the browser to confirm.

## Technical details
- Edit `s` in src/data/catalogue.json for 905, 908, 909, 910 and 2924 to "@Men's Health", "@Women's Health", "@Digestive System" and "@Ears, Nose, Neck & Face". P numbers stay in presentation-numbers.json, and Prev/Next follow the new chapter. Add a test asserting chapterFor(909) is Men's Health.
- Plates: public/data/uploaded-clinical-plates.json. Titles are corrected after viewing each image; duplicates are found by perceptual hash plus title, keeping the first entry. Where the banner text is a file name, re-stamp the image with Pillow, create a new asset pointer and replace the url. No backup copies.
- Add a script check that fails on file-name-like titles (underscores, "(1)", "Poster_NN") and on duplicate sha256 values.
