# Plan: functional medicine pictures in their own chapter, and correct step numbers on pathways

## 1. Functional medicine pictures
- Move these plates out of Neurology, Ophthalmology and Anatomy into the Functional Medicine and Nutrition group: the gut–brain axis pictures, gut–brain dysbiosis, gut–brain health panels, and the two "brain and mental health branch" pictures. Duplicate lowercase copies are removed, keeping one of each.
- Give the file-name titles proper names (for example "Gut–Brain Axis", "Gut–Brain Dysbiosis", "Brain and Mental Health – Functional Medicine Branch").
- "Metabolic and Systemic Eye Disease" and "Larynx Imaging" stay where they are: they are eye and throat pictures, not functional medicine.
- Check the main Atlas page, the Radiology Album and the pathology atlas for any functional medicine picture and move it to the Functional Medicine chapter the same way.
- Automatic picture links on sheets are rebuilt afterwards so nothing points to the old place.
- Your edit, replace and delete picture tools stay unchanged.

## 2. Step numbers on clinical pathways
- Today the boxes are numbered by position, so "Entry criteria" shows as Step 1, "Patient looks well" as Step 2 and "Patient looks unwell" as Step 3, while their own headings still say Step 1A and Step 1B. That is the mismatch you saw.
- New numbering: Entry criteria = Step 1; Patient looks well = Step 2A and Patient looks unwell = Step 2B, shown side by side as one step; the following boxes continue from Step 3. The old "Step 1A / 1B" wording in the heading is removed so each box shows one number only.
- Emergency sheets: their numbered steps start after the "First 30 seconds" and "First 5 minutes" boxes. I'll recheck their order and make sure numbering runs without gaps or repeats; if any emergency sheet has well/unwell boxes they get 2A/2B too.
- The imaging pathways guide has no step numbers (it is a table), so nothing changes there unless a numbered step turns up when checked.

## Check
- Open three pathways (aortic dissection, asthma, ankle injury) and two emergency sheets in the browser and confirm Step 1, 2A, 2B, 3 and onwards.
- Open the clinical plates page and confirm the moved pictures sit under Functional Medicine with proper titles.

## Technical details
- Plates: extend the group and title maps in scripts/tidy-plate-titles.py, run its standing check, then rerun scripts/match-plates.mjs.
- Pathways: in Cascade (src/routes/pathways.$slug.tsx) compute labels from headings: /looks well/ → 2A, /looks unwell/ → 2B rendered in a two-column row, others numbered sequentially; strip a leading "Step 1A –" from the h2 at render. Pathway HTML files stay unchanged.
- Emergency: verify TITLES-based numbering in src/routes/emergency.$id.tsx; same 2A/2B rule if well/unwell keys exist.
- Presentation sheets keep their current Step 1A/1B labels (their Step 2 is the history); say if you want those changed too.
