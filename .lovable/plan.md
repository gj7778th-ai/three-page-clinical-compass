# Pathway links and one picture editor everywhere

## What I found

- The 200 clinical pathways link only to each other and to ECG chapters. Presentation sheets and emergency sheets do not link to them, and pathways do not link back.
- Picture tools already exist (Upload, Draw, Label, Arrow, Box, Circle, Eraser, Undo, Hide, Original, "Build by Lovable" request). They work on pictures that are already there.
- Empty picture spaces only offer Upload. They have no drawing, no paste and no "Build by Lovable".
- Copy-paste of a picture is not supported anywhere.
- You (owner) see a large dashed "Empty picture space" box at the end of every section. Readers never see it.
- Imaging, pathology and physical examination plates can be replaced or hidden, but new plates cannot be added from inside the app.

## 1. Link pathways to presentations and emergency sheets

- Build one hand-checked link list: each pathway matched to its presentation sheets (P numbers) and emergency sheets (EMG numbers).
- Matching uses whole condition names only, then I review every pair by hand. No loose word matching, so no unrelated sheet gets a pathway.
- On each presentation sheet: a "Clinical pathways" panel beside the Decision Pathway step.
- On each emergency sheet: a "Related clinical pathways" panel.
- On each pathway page: "Related presentations" and "Related emergency sheets" panels linking back.
- Pathways with no true match show no panel. I will report how many of the 200 are linked and list the unlinked ones.
- No sheet text, numbers or links change.

## 2. One picture editor, used everywhere

A single built-in picture editor opens from any picture and any picture space. It offers:

- Upload from the device, or drag in.
- Paste a copied picture (Ctrl+V or a "Paste picture" button) from another app or a screenshot.
- Draw: pen, line, arrow, box, circle.
- Label: typed text placed on the picture, movable before saving, with colour and size.
- Erase: remove your own marks, or paint over part of the picture.
- Crop and rotate.
- Undo, redo, clear.
- Caption edit.
- Save, replace, hide/show, delete, go back to the original.
- "Build by Lovable": describe the picture you want; it is saved against that exact space and I create it and fill the space at the next update.

Two honest limits:

- I cannot embed ChatGPT's own picture editor inside the app. This editor is built here and does the same jobs.
- The app does not create AI pictures by itself while you use it. That is your standing rule (no AI running costs in the published app). Lovable-made pictures are created by me in chat and placed into the space you chose.

Existing owner and editor permissions stay as they are. Readers get no editing tools.

## 3. Remove empty placeholders on every sheet

- The large dashed "Empty picture space" boxes go from presentation sheets, emergency sheets, guides, pathways and chapters.
- In their place you see one small "+ Add picture" button per section, which opens the editor. Nothing shows for readers.
- I also scan the packaged guide, pathway, care-plan and examination pages for leftover empty picture frames in the text and remove them, reporting the count.
- Exam questions that need a picture keep their owner-only space, as you asked earlier, but in the same compact form.

## 4. Keep adding pictures in imaging, pathology and physical examination

- Each plate collection (Radiology and ultrasound, Pathology and laboratory medicine, physical examination chapters and the Clinical Picture Atlas groups) gets an "+ Add pictures" button for you.
- You can add any number, several at once, each with a caption, then reorder, edit, hide or delete them.
- Added pictures appear with the existing plates, in the same banner style, searchable by caption.
- Each physical examination chapter gets the same button in its "Examination Pictures" section.

## 5. Diet, exercise and rehabilitation pictures pushed from ChatGPT

What I found when I searched:

- The code store holds 142 diet, exercise and rehabilitation pictures (pushed 21 Dec). All 142 are already shown in the Therapeutic Diets, Physical Fitness, Mindfulness and Rehabilitation chapter.
- No newer picture push is visible here: the latest saved code has no added picture files, and the uploaded nutrition archive and handbook files contain text only, no pictures.
- The four handbook chapters (Nutrition and Rehabilitation, Therapeutic Diets Volumes 1, 2 and 2A) currently show no pictures.

What I will do:

- Re-check the code store for a new push as the first step, and bring in every new diet, exercise or rehabilitation picture found, removing exact duplicates.
- Place each picture in the matching section of the chapter and of the four handbooks (diet pattern, exercise type, body region), with a caption and the GP Atlas banner, shown sharp at natural size.
- Reuse fitting pictures from the existing 142 in the four handbooks where they match a section.
- If no new push has arrived, I will tell you exactly that, so the pictures can be pushed again or uploaded here.

## 6. Parts 4 and 5

Left as they are for now: no changes to Procedures or Conditions, and they stay "Coming soon" for the public.

## 7. Checks before I report

- Tests: link list points only to sheets that exist; no pathway links to an unrelated specialty; readers see no empty spaces or tools.
- On screen, desktop and phone: open a linked presentation, emergency sheet and pathway; paste, draw, label, erase and save a picture in an empty space; add a plate in imaging, pathology and one examination chapter.
- Report exact counts and anything left unlinked.

## Technical details

- Links: `src/data/refs/pathway-links.json` generated by `scripts/build-pathway-links.mjs` (exact-term match plus a hand override list), read through `src/lib/pathwayLinks.ts`; panels in `MasterSheet`/`Sheets`, `emergency.$id.tsx`, `pathways.$slug.tsx`.
- Editor: extend `DrawCanvas.tsx` (paste via clipboard events and `navigator.clipboard.read`, movable text, crop/rotate, object-level erase); a shared `PictureEditorDialog` used by `PictureTools`, `PictureSpaces.Space`, `GuidePictureSlots`, `ExamPictureSpace` and `ClinicalPlates`.
- Empty spaces: `Space` renders a compact button instead of the dashed figure; Build requests store the page and space key in `picture_edit_requests` so the result can be placed in that space.
- Extra plates: existing `picture_overrides` rows with page `/clinical-plates` and keys `added:<group>#n` (and `/exam/<slug>` with `added:exam#n`); no new table, existing access rules unchanged.
- Storage stays in the existing `guide-pictures` bucket; no runtime AI calls.
