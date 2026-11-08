# System posters: History & Examination Findings

Build one poster page per body system, laid out like the cardiovascular example you uploaded, and link each one from Part 3 and from the matching presentation sheets.

## Layout of each poster
Top row has three columns:
1. **History – key questions**: presenting symptoms, associated symptoms, past history, risk factors, drugs and social history, functional impact. Each block has an icon.
2. **Examination – systematic approach**: general, hands, face and eyes, neck, the system itself (inspect, palpate, percuss, auscultate), then peripheral exam. Each row has a picture of the sign or step.
3. **Common examination findings and interpretation**: a table of finding, icon or picture, and likely significance, with Sn/Sp/LR where known.

Bottom row has four boxes: Common presentations (each linked to its P sheet), Differential diagnoses (linked to C sheets), Key initial investigations, and Red flags with urgent referral.

## Systems (first batch)
Cardiovascular, Respiratory, Abdominal/GI, Neurological (central), Peripheral nerve, Musculoskeletal and spine (shoulder, back, knee, hip), Endocrine/thyroid, Eyes, ENT, Skin, Urogenital/men's, Women's/breast/pelvic, Paediatric, Older person, Mental state.

## Pictures
- Use the photos and illustrations already in the app wherever they fit (the signs atlas, imaging and pathology pictures).
- Draw ECG strips, murmur waveforms and the pulse shapes in the app itself, which costs no credits.
- Each system needs about 8 new pictures of signs (for example clubbing, splinter haemorrhages, raised JVP, xanthelasma, ankle oedema). Generating them uses image credits: about 120 pictures for the first batch. **These pictures are the only part of this plan that uses credits.** If you want zero cost, I'll use simple drawn icons instead.

## On presentation sheets
On page 1, the history and examination area gets a "System poster" link. Each sheet also shows a small strip of 3–4 relevant sign pictures from its system.

## Technical details
- `src/data/posters/<system>.json` holds the history, exam, findings, presentations, ddx, investigations and red flags. I write it by hand from the CARPA, Murtagh and RACGP material already in the book, with no text-AI calls.
- New route `src/routes/poster.$system.tsx`, plus an A4-landscape `Poster` component that reuses FitSheet and the existing tokens.
- Sign images go in `src/assets/signs/`, added to `src/lib/signs.ts` so the sheets can pick them up.
- A new Part 3 chapter, "System History & Examination Posters", in `chapters.ts`.
