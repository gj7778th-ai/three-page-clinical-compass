# Rash sheet walk-through, Step 2 placement, summary order, Radiology pictures, Medical Statistics chapter

## 1. One-page summary: key questions before differentials (fix reported again)
- The order change is in the preview, but it has not been published, so the live site still shows the old order.
- Check the summary on every sheet type: clinical with a differential table, clinical without one, mental health, and non-clinical. On each, "Key questions to ask" must come directly after the patient's wording and before the differential table.
- When a sheet has no discriminating questions, fill the key questions from its opening questions, so the section is never empty and the table never comes first.

## 2. Step 2 sits where "Differentials by Variant" is now (page 1, every presentation)
- Page 1 order: Objectives, Step 1A/1B, then **Step 2 history** (SOCRATES, then discriminating questions, then systems review), with nothing in between.
- Move "What It Can Mean – Differentials by Variant" (and the Pattern → Cause → Action box) off page 1. They go to the start of the differential diagnosis page, just above the main common/less common/rare table, where they belong logically.
- The rash "Describe the Rash" mnemonic box stays directly after Step 2.

## 3. New rash sheet walk-through (P241)
- Walk it end to end in the browser: SOCRATES for skin, then PMSPETAL plus the other mnemonics, then the red scaly vs red non-scaly split, then the one-page summary.
- Add the **CUL DVA EVIE** mnemonic for red non-scaly rashes to the mnemonic box. I'll expand it as Cellulitis, Urticaria, Lupus · Drug eruption, Viral exanthem, Allergic/contact · Erythema multiforme, Vasculitis, Insect bites, Erythema nodosum. It's flagged so you can confirm the letters.
- Add a matching red-scaly mnemonic row: psoriasis, eczema, tinea, pityriasis rosea, lichen planus, secondary syphilis, lupus, Bowen disease, mycosis fungoides.
- Make the summary's differential table show the scaly and non-scaly groups for this sheet.
- Fix anything the walk-through finds out of order or empty.

## 4. Radiology Album pictures (normal anatomy strip first)
- The picture site now answers again; earlier it blocked downloads after 16 pictures.
- Re-run the album builder slowly, with pauses and retries. Fill the 8 normal-anatomy strip tiles first, then the clinical findings by region.
- Each picture is hosted with the app, never linked to the outside site, and keeps its source and licence caption plus "Illustration unverified".
- Tiles that still fail stay as "Picture to come", and I'll report the count.

## 5. Medical Statistics & Evidence-Based Medicine chapter
- Source: the 80-page Evidence-Based Medicine notes PDF. It is not in the project files right now, so I'll ask you to re-upload it if I can't find it.
- Chapter sections: data types and descriptive statistics, distributions, hypothesis testing and p-values, confidence intervals, choosing a statistical test (decision diagram), diagnostic accuracy, risk measures, study designs and the evidence hierarchy, bias and confounding, critical appraisal of trials, screening, graphical methods (forest, funnel, Kaplan–Meier, ROC).
- Formula cards cover sensitivity, specificity, PPV, NPV, likelihood ratios, pre/post-test odds, ARR, RRR, RR, OR, NNT/NNH, incidence, prevalence, standard error and CI, kappa, and Fagan nomogram use. Each card has a worked GP example.
- Diagrams are drawn as clean in-page figures: 2×2 table, evidence pyramid, test-choice flowchart, ROC, forest plot, funnel plot and Kaplan–Meier.
- Written in my own words, not copied. It's added as a Skills & Guides chapter linked from the Book, keeps all existing S numbers, and is marked "AI-drafted, unreviewed".

## Technical details
- Summary: src/components/QuickLookCard.tsx with a fallback in src/lib/quickLook.ts; check with Playwright on P241, P1, one mental-health sheet and one admin sheet.
- Step 2 move: in src/components/Sheets.tsx, move the variantDdx and familyPattern blocks from SheetOne to the top of the differentials sheet.
- Rash: extend lesionMnemonics in src/data/pres/0241.json.
- Radiology: scripts/build-radiology-album.py with rate-limit sleep and retry; the assets.json cache prevents re-uploads; output goes to public/chat-guides/radiology-album.html.
- Statistics: a new deterministic static page public/chat-guides/medical-statistics.html built by scripts/build-medical-statistics.py (inline SVG diagrams), registered in src/lib/chatGuides.ts and appended after the existing skills.
