# Surgical examination sheets in the Physical Examination chapter

## What you will see
A new "Surgical examinations" group at the end of the Physical Examination chapter in the Book, each a full examination sheet in the same style as the others (Introduction and consent → Inspection → Palpation → Special tests → Completing the examination → Findings and what they mean → Red flags and referral → OSCE/CCE tips):

1. Wound examination (surgical and traumatic wounds, infection, dehiscence, healing stage)
2. Ulcer examination (site, size, edge, base, depth, discharge; venous, arterial, neuropathic, pressure, malignant)
3. Lump examination (the full lump scheme: site, size, shape, surface, edge, consistency, fluctuation, transillumination, pulsatility, fixity, regional nodes)
4. Lymph node examination (head and neck, axillary, epitrochlear, inguinal; generalised vs local)
5. Thyroid examination (inspection with swallow and tongue, palpation from behind, Pemberton, thyroid status)
6. Salivary gland examination (parotid, submandibular, bimanual palpation, duct openings, facial nerve)
7. Abdominal mass examination (liver, spleen, kidney, bladder, aortic and other masses; telling them apart)
8. Inguinal and femoral hernia examination (standing and lying, cough impulse, reducibility, deep ring occlusion, direct vs indirect vs femoral)
9. Scrotal examination (testis, epididymis, cord, transillumination, hydrocele, varicocele, cyst, torsion signs)
10. Venous examination (varicose veins, Trendelenburg and tourniquet tests, Doppler, chronic venous insufficiency, DVT signs)
11. Peripheral arterial examination (pulses, Buerger's test, capillary refill, ABPI, acute limb ischaemia)
12. Foot examination: ulcers and deformities (diabetic foot screen, monofilament, vibration, hallux valgus, claw and hammer toes, pes cavus/planus, Charcot foot)

The existing Breast examination sheet is short; it gets a fuller supplement (positioning, quadrant technique, axillary and supraclavicular nodes, nipple discharge, male breast) added to the end, with nothing removed.

Content is written in my own words from standard Australian and international surgical teaching, with no book or author names. No review warning, as with the other examination sheets. Existing numbers stay the same.

## Technical details
- Sources as Markdown in `drafts/chat-extracts/exam-modules/surgical/<slug>.md`; `scripts/build-exam-modules.py` renders each into `public/exam-modules/<slug>.html` and adds it to `index.json`; the breast supplement goes in `supplements/breast.md` (existing append path).
- Register 12 modules in `EXAM_MODULES` (src/lib/examModules.ts) with group "Surgical"; plates attached where existing posters match (breast, foot, cvs vascular).
- `src/routes/book.tsx`: after the chapter's numbered items, an unnumbered "Surgical examinations" list linking each `/exam/<slug>`.
- A small test checking every new module file exists, has the standard section headings and is listed in the index.
- Browser check of the Book list and two sheets once the site is reachable.
