# Aesthetic procedures into Part 4

Turn the 20 recovered chat replies into separate Part 4 procedure pages, listed under **Aesthetic procedures**, numbered and saved.

## What you'll see
- About 30–40 new pages. Some chat replies cover several procedures (for example, the upper-face and lower-face botulinum replies), so each procedure gets its own page. Examples:
  - Botulinum toxin for the upper face; for the lower face and neck
  - Fillers for the midface, lips, chin and jaw
  - Vascular occlusion emergency (hyaluronidase)
  - Chemical peels
  - Biostimulators
  - Subcision and TCA CROSS
  - PRP and microneedling
  - Submental fat-dissolving injections
  - PDO threads
  - Sclerotherapy
  - Lasers and RF shave
  - Hyperhidrosis
  - Tattoo removal
  - Keloids
  - Earlobe repair
  - Blepharoplasty
  - Lateral canthotomy
  - Skin boosters
  - Cellulite and body contouring
  - Hands and neck
  - Labiaplasty
  - Micropigmentation
  - Facial and body surgery
  - Treatment sequencing
- Every page uses the standard procedure layout: Equipment, Indications and contraindications, coloured numbered steps, Pitfalls and Tips boxes, Aftercare and complications, plus three picture spaces (equipment, key step, result).
- Each page is marked "AI-drafted, unreviewed". It uses generic medicine names only and has no references or book names.
- The pages are new numbers that continue after the existing ones (Procedure 142 onward). Existing numbers don't change.
- Pages that overlap an existing aesthetic sheet (exosomes, sclerotherapy) are linked, not duplicated.
- The regulatory, consent and danger-zone material goes into a short "Aesthetic practice essentials" page, not split across procedures.

## Steps
1. Split the 20 replies into one draft per procedure, keeping the chat wording. Only chat prompts and "would you like…" lines are dropped.
2. Convert each draft into the standard sheet layout without adding new clinical claims. Gaps are marked, not invented.
3. Run the usual checks: no brand names (except vaccines), no retired MBS items, required sections present, no duplicates of existing sheets.
4. Add the pages to Part 4 under Aesthetic procedures and publish them to the owner-only sheet store, like other Part 4 pages.
5. Open two pages and the Aesthetic section in the browser, signed in as owner, on desktop and phone.

## Technical details
- Splitter: new scripts/split-aesthetic-drafts.mjs → drafts/procedure-atlas-src/batches/b11 (one JSON per procedure, `section: "aesthetic"`, `num` from 142, exclusive create).
- Build with scripts/build-procedure-atlas.py, then pack and upload with scripts/upload-hidden-sheets.py.
- procedureCategory() already sends these titles to "aesthetic". Add a test that a b11 title lands there.
- Text stays as the chat wrote it. Brand names in the chat (for example Botox, Profhilo, Belkyra) are replaced with generic names, following the owner's rule.
