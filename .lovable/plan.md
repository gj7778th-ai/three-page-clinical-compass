# Store the examination picture copies with the app

## Scope
Replace the seven remote Wikimedia image files currently listed in `OPEN_EXAM_IMAGES` with app-hosted copies: Lachman test, normal tympanic membrane, acute otitis media, Rinne test, digital clubbing, jugular venous distension and papilloedema. Keep the examination text, routes, plate links, owner picture tools and all other pictures unchanged. Do not publish.

## Changes
1. Download the seven original files to temporary storage, confirm each download is a valid non-empty image and record its intrinsic dimensions. Do not edit, crop, resize or relabel the clinical images.
2. Upload the unchanged copies through Lovable Assets and commit only seven `.asset.json` pointers under `src/assets/exam-open-images/`; leave the downloaded binaries out of the repository.
3. Point each `OPEN_EXAM_IMAGES` entry to its app-hosted asset URL. Preserve its title, explanatory note, author, licence, licence link and Wikimedia “Original source” link, so attribution remains visible even though the image no longer loads from Wikimedia.
4. Add image width and height metadata and apply it to the existing lazy-loaded `<img>` elements to reserve space while the copies load. Keep the current layout, captions, links and clinical cautions.
5. Add a small regression test confirming that all seven entries use app asset URLs, every referenced image ID resolves, and attribution/source metadata remains present.

## Verification
- Run the new regression test, the existing examination-related tests and the platform build/type check; report actual results.
- In the preview, open every examination page carrying one of these pictures at desktop and phone widths. Confirm all seven images render, have nonzero natural dimensions, retain their captions and attribution, and cause no sideways scrolling.
- Repeat the image check with Wikimedia image requests blocked to demonstrate that display no longer depends on Wikimedia. Confirm the “Original source” links still point to the correct Wikimedia file pages.
- Recheck the illustrated step cards, existing plate links and detailed examination articles for regressions. Do not claim renewed clinical verification of the pictures or their interpretation.

## Technical details
- Update `src/lib/examIllustratedSteps.ts` and `src/routes/exam.$slug.tsx`.
- Add `src/test/examIllustratedSteps.test.ts` and the seven asset pointers; use temporary files only for the original downloads.
- Record the app-hosted open-image convention in `AGENTS.md` alongside the existing examination-plate rule.
- No database, storage bucket, runtime AI, content regeneration, deployment or unrelated chapter changes.
