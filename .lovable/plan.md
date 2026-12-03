# Radiology Album → Diagnostic Imaging chapter

## What the upload is
- 352 radiology targets (region × modality × topic, e.g. "Skull fracture – X-ray"), all marked "image not yet verified".
- 344 source candidates from Wikimedia Commons: 12 checked clinical examples, 320 slices of one normal CT study, 12 further candidates. Licence noted per file (CC0 etc.).
- No picture files are included — only names, licences and links.

## What will be built
1. **New "Radiology Album" section inside the Diagnostic Imaging chapter** (same page family, same colours), linked from the chapter heading and Clinical Guides.
2. **Album grid of small pictures, two or more side by side**, grouped by body region, filterable by modality (X-ray, CT, MRI, ultrasound) and searchable by topic.
3. **Real pictures for the 24 checked/candidate clinical images**: download each from its source once during building, keep a copy on our own image store, label it (topic, modality, key finding) and show its licence and attribution line under it. Any picture that cannot be fetched or whose licence is not free keeps a "Picture to come" slot.
4. **Normal CT study** shown as one scrollable "normal anatomy" strip (a few representative slices), not as 320 separate diagnoses.
5. **The remaining ~328 targets** appear as labelled empty slots ("Picture to come") so you and editors can see what is still missing; the picture-instruction editor lets you add notes on each slot.
6. Every picture captioned "Illustration unverified" until you check it.

## Technical details
- Script `scripts/build-radiology-album.py`: reads the zip JSON, fetches allowed CC0/CC-BY files, re-hosts via lovable-assets, writes `public/chat-guides/radiology-album.html` (bundle-free, zero runtime AI); registered in `src/lib/chatGuides.ts`.
- Pointer manifest at `drafts/radiology-album/assets.json`; no images in the repo; no hotlinking.
- Existing S numbers and guide links unchanged; AGENTS.md rule added.
