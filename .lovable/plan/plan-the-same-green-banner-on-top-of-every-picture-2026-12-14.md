# Plan: the same green banner on top of every picture

Today only the clinical plate cards have a strip, and it shows "GP ATLAS" and the scan type but not the picture's title. Every other picture in the book has no banner at all. This plan gives every picture the same look.

## The banner (one design everywhere)
- A dark-green bar across the top of the picture, the full width of the picture.
- The picture's title in white on the left (taken from its caption or name), shortened with "…" on phones if too long.
- A white "GP ATLAS" badge on the right.
- The scan or slide type (X-ray, CT, MRI, ultrasound, blood film, tissue slide) as a small tag, where known.
- Same height, font and corners on every page and every screen size; no yellow.

## Where it appears
- Clinical plates (all 13 chapters): the current strip is replaced by the full banner with the title.
- Atlas, imaging and pathology guide pages, the Radiology Album and picture atlases: a banner on every figure.
- Signs page, examination sheets, posters, the picture library and the Atlas viewer.
- Pictures on presentation sheets (Physical Examination, "Imaging – What It Looks Like"), care plans and condition sheets.
- Exam Studio station pictures: banner shows "GP ATLAS" and "Exhibit" only, never the title, so the diagnosis is not given away.
- Enlarged view: the banner stays on top of the enlarged picture.

## Burned into the picture files
- The banner is also drawn into the picture files themselves (your 376 clinical plates and the other uploaded pictures), so a downloaded or shared picture carries it too.
- Each original is replaced, not copied, so no extra storage; a picture that already has the banner is skipped, so it never gets two.
- In the app the web banner shows above files that are already bannered, without doubling up: bannered files are drawn with their own built-in bar hidden by the web banner.

## Kept unchanged
- Your edit, replace and delete picture tools; pictures you replace later get the banner automatically on screen.
- Captions, numbering, order and chapter placement.

## Check
- In the browser, at computer and phone width: a radiology plate, a pathology guide, the Signs page, a presentation sheet with pictures and one Exam Studio station.

## Technical details
- New src/components/PictureBanner.tsx (title, tag, hideTitle) used by ClinicalPlates PlateCard, ZoomImage, AtlasViewer, PictureSpaces, GuidePictureSlots, signs.tsx, poster.$system.tsx, picture-library.tsx, exam.$slug.tsx, Sheets picture blocks, StationPlayer/StampsPlayer (hideTitle).
- Static guide HTML (public/chat-guides, public/exam-modules, care plans): a figure enhancer in the guide viewer wraps each img with the same banner markup, using figcaption or alt as the title; CSS shared via a .gp-banner class in src/styles.css.
- Burn-in: deterministic script scripts/burn-picture-banners.py (Pillow) re-uploads each plate as a new CDN asset, swaps the url in public/data/uploaded-clinical-plates.json and src/assets pointers, records done hashes in a manifest so reruns skip them; web banner then overlays the file's top bar (object-position + matching height ratio) so only one banner shows.
