# Add clinical sign pictures to sheets and posters

## Where things stand
The app has only 20 sign pictures (clubbing, splinter haemorrhages, xanthelasma, malar rash, etc.). They are not yet shown on the presentation sheets, and the posters show few pictures.

## What will be built
1. **"Signs to look for" picture strip** on every presentation and condition sheet, in the physical exam section. Pictures are matched automatically to the sheet's exam findings (e.g. "clubbing" in a finding shows the clubbing photo), each with a caption: sign name, what it means, and Sn/Sp/LR where known.
2. **Posters**: each exam step on the CVS, respiratory and abdomen posters shows the matching sign pictures beside the findings.
3. **About 60 new sign pictures**, realistic clinical-illustration style, covering the highest-yield signs by system:
   - CVS: raised JVP, pitting oedema, central/peripheral cyanosis, corneal arcus, tendon xanthomata, capillary refill
   - Resp: tracheal deviation, accessory muscle use, barrel chest, nicotine staining, asterixis
   - Abdomen/liver: caput medusae, gynaecomastia, Dupuytren's, Cullen/Grey Turner signs, ascites
   - Neuro: ptosis, facial palsy (UMN vs LMN), Horner's, wasting of hand muscles, papilloedema
   - Skin/rheum/endo: psoriatic nails, tophi, swan-neck/boutonniere, goitre, exophthalmos, vitiligo, cellulitis, shingles, melanoma ABCDE
   - Paeds/eye/ENT: Koplik spots, strawberry tongue, red eye types, otitis media drum, tonsillitis
4. A searchable **Signs gallery** page in Part 3 listing all pictures.

## Cost note
Pictures shown on sheets cost nothing to display. Each new picture costs credits to create once (about 60 pictures). The strip and gallery work immediately with the existing 20; new ones are added in batches of 10 so you can stop anytime.

## Technical details
- Extend `src/lib/signs.ts` into a registry: id, image, label, keywords, meaning, optional Sn/Sp/LR.
- `SignStrip` component matches keywords against exam findings text; used in `Sheets.tsx`, condition sheets and `poster.$system.tsx`.
- New images saved under `src/assets/signs/` via image generation (fast tier).
- New route `/ref/signs` gallery; add entry in `chapters.ts` Part 3.
