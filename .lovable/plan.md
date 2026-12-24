# Add the new therapeutic diet articles and their 16 pictures

## What arrived
- Four new diet documents (each uploaded two or three times; the copies are identical):
  - Comprehensive Therapeutic Diets Booklet (15 pages)
  - Therapeutic Diets Clinical Guide (13 pages, 22 diets)
  - Expanded Therapeutic Diets Article (11 pages)
  - Illustrated Article: Therapeutic Diets (6 pages)
- 16 named food pictures, the same set in every archive (each also stored under a second name): Mediterranean, DASH, low sodium, balanced diabetes plate, renal meal example, low glycaemic index, high fibre, portion controlled, balanced wholefood, dairy example, ketogenic, high protein, purine aware, pureed texture, soft bite-sized texture, clear fluids. Each is about 318 x 289 pixels and sharp at that size.
- GP Atlas Nutrition Rehabilitation (PDF and archive): identical to the copy already added as the nutrition and rehabilitation handbook. Nothing new to add.

## What will be built
1. Four new chapter pages under Lifestyle & Rehabilitation, one per document, with every word kept, headings, lists and tables rebuilt, and a contents list at the top. The four overlap in topic but are kept as separate complete chapters, not merged or shortened.
2. The 16 pictures stored once each (duplicates dropped) and shown small, at their own size, never stretched:
   - in each new chapter beside the diet section it belongs to;
   - in the existing Therapeutic Diets, Physical Fitness, Mindfulness & Rehabilitation chapter beside the matching diet heading, added alongside the original illustrations, which stay;
   - in the three diet handbooks and the nutrition handbook at the matching diet heading.
   Placement uses the picture's own name matched to a whole heading (for example "DASH", "Ketogenic", "Texture-modified"); a picture with no matching heading on a page is left off that page and listed in the report.
3. Each picture carries a short caption with the diet name and "Illustrative example, not a diet prescription", as the archive's own note requires.
4. The diet chapter's handbook panel gains links to the four new chapters.
5. No posters or large pictures are added to presentation sheets. The food plate, Aesthetic Medicine, and Parts 4 and 5 stay untouched.

## Checks before reporting
- Word count of each new page against its source document, so nothing is dropped.
- Each of the 16 pictures appears, and none sits under a diet it does not match.
- New pages and the changed chapter viewed on desktop and phone: pictures small and sharp, no sideways scrolling, tables readable.
- Existing handbook tests still pass.
- The report will list where each picture was placed and anything left out. Nothing is published.

## Not verified by me
The documents' clinical wording (energy thresholds, food lists, cautions) is copied as supplied and not independently checked against Australian sources in this step; the report will say so.

## Technical details
- Sources copied to `drafts/chapter-sources/diet-handbooks/` (booklet.pdf, clinical-guide.pdf, expanded-article.pdf, illustrated-article.pdf); `scripts/build-diet-handbooks.py` BOOKS extended with four slugs writing `public/chat-guides/<slug>.html`; four entries added to `src/lib/chatGuides.ts`.
- Pictures uploaded with `lovable-assets` to `src/assets/diet-plates/*.asset.json` (16 pointers, de-duplicated by SHA256).
- New deterministic, idempotent post-pass `scripts/add-diet-pictures.py` with a hand-written picture → heading-phrase map, inserting `<figure class="diet-pic">` (natural size, max-width 100%) into the built pages and `lifestyle-diet-exercise.html`; run after the build script.
- `scripts/add-diet-handbook-links.py` extended for the four new links.
- `scripts/test_diet_handbooks.py` extended: word-count parity for the four new pages, 16 pictures present, marker idempotency.
