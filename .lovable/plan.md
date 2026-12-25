# Finish the four new diet articles and their 16 pictures

## Where things stand (checked now)
- The four new documents are saved as sources: Comprehensive Booklet (15 pages), Clinical Guide (13), Expanded Article (11) and Illustrated Article (6).
- The 16 food pictures are uploaded and named by what they show (Mediterranean, DASH-style, low sodium, low glycaemic index, diabetes plate, renal, ketogenic, high protein, high fibre, purine-aware, portion-controlled, balanced wholefood, dairy example, clear fluids, pureed texture, soft and bite-sized texture).
- None of the four documents is a chapter page yet, and none of the 16 pictures appears anywhere in the app.
- The earlier four handbooks (Volumes 1, 2, 2A and the Nutrition and Rehabilitation handbook) are already chapter pages.

## What I will build
1. Four new chapter pages in the Lifestyle and Rehabilitation group, one per document, with every heading, paragraph, list, table, menu and caution kept in full and in the original order. Nothing shortened or merged.
2. Pictures inside those four chapters, each placed at the point where the document itself shows it, with the document's own caption.
3. The same 16 pictures placed, small and sharp, in the matching diet sections of:
   - the main Therapeutic Diets, Physical Fitness, Mindfulness and Rehabilitation chapter;
   - Handbook Volumes 1, 2 and 2A and the Nutrition and Rehabilitation handbook.
   A picture goes only under a heading that names the same diet. Where no heading matches, the picture is left out and listed in my report.
4. Links to the four new chapters in the handbook panel of the main diet chapter, and in the Book chapter list.
5. Duplicate text check: where a new document repeats a passage already in another chapter word for word, both stay (your rule: no abridgement), and I report the overlap.
6. Volume 2A re-upload: compare with the copy already in the app; add only if the text differs, and tell you which.

## Rules kept
- No posters or large pictures on presentation sheets; these pictures go in chapters only.
- Small pictures shown at their own size, never stretched.
- Parts 4 and 5 untouched. Cough and febrile seizure samples not published.
- Owner picture tools (edit, replace, hide, delete, add) stay on every new picture.
- Nothing is published.

## Checks before I report
- Word count of each new chapter against its source document, so no text is lost.
- Every picture loads, sits under the right diet heading, and has a caption.
- Desktop and phone: no sideways scrolling, tables readable, Previous/Next works.
- Existing diet tests still pass.

## Not covered by this plan
- The clinical wording in the four documents is copied as supplied and not checked against Australian sources. I will list any statement that looks unsafe or contradicts another chapter rather than change it.
- Next in line after this: History Taking chapter changes, remaining Exam Studio items, genetics and EBM reorganisation.

## Technical details
- Extend `scripts/build-diet-handbooks.py` BOOKS with four slugs (`therapeutic-diets-booklet`, `-clinical-guide`, `-expanded-article`, `-illustrated-article`) writing `public/chat-guides/<slug>.html`; add image handling: for each page image, match by SHA256 of the extracted image bytes (or perceptual size/position fallback) to the pointer in `src/assets/diet-plates`, emit `<figure>` at its vertical position with the following caption line.
- New `scripts/add-diet-plates.py` (idempotent post-pass, marker comments) inserting figures into `lifestyle-diet-exercise.html` and the four earlier handbook pages via an explicit hand-written heading-to-picture map; unmatched pictures printed.
- Register the four slugs in `src/lib/chatGuides.ts` (group "Lifestyle & Rehabilitation", owner: true); extend `scripts/add-diet-handbook-links.py`.
- Extend `scripts/test_diet_handbooks.py`: source/outputs word parity, figure count, every `img src` resolves to a diet-plates pointer URL, map headings exist.
- Playwright check at 1280 and 390 px on the four new pages and the main chapter.
- Commit after the build entry is clean.
