# Build plan: protection, Next buttons, dermatology scheme, CVS preview, subscription, full AKT/ACRRM exams, full-width pictures

## 1. Content protection and Next navigation
- Disable right-click, and block Ctrl/Cmd+P and Ctrl/Cmd+S across the whole app.
- Remove the Print / Save PDF buttons from presentation sheets, condition sheets, physical signs, GP domains and reference pages.
- Put a "‹ Previous" and "Next ›" pair where those buttons were, following the book order (P#, C#, S#).

## 2. Dermatology consultation scheme
- Add a new reference page, "Systematic approach to skin disease", built from the uploaded scheme and written in our own words: triage, primary lesions, SCAR-EFUL secondary changes, pattern and distribution, focused skin history, the PMs PETAL / pustular / blister / purpura pathways, emergency red flags, biopsy choice (including the two-biopsy rule), and dermoscopy "chaos and clues".
- Place it in the Skin chapter and link to it from the rash, itch, blister and pigmented-lesion presentations.

## 3. CVS examination preview on the home page
- Add a feature card on the home page: inspection, palpation, auscultation and manoeuvres, with one plate picture, and buttons that open the full CVS examination sheet and poster.

## 4. Subscription tab
- New Subscribe page linked from the top menu: Introductory $200/year (now, during development) and Standard $500/year (after the project is complete), with a feature list and an "I'm interested" form. No payment is taken yet.
- Fix project memory, which currently records both tiers as $200.

## 5. Full AKT and ACRRM mixed exams
- RACGP AKT: 150 items (120 MCQ + 30 EMQ cases), 3.5 hours, pass mark 66.5%.
- ACRRM: 125 items (100 MCQ + 25 EMQ cases, with rural and emergency weighting), 3 hours, pass mark 65%.
- Drawn from the bank 40/40/20 by difficulty, with a timer, flag and review, then pass/borderline/fail, and a breakdown by RACGP domain, body system, format and difficulty. Review can be filtered to all, wrong only, or flagged, and shows explanations and citations. Results are saved on this device.

## 6. Full-width pictures
- Pictures in the physical examination sheets, physical signs and posters fill the full page width, without cropping, with captions underneath.

## Technical details
- Protection: global listeners in src/routes/__root.tsx; delete the print buttons in p.$num.tsx, c.$num.tsx, signs.tsx, gp-domains.tsx and ref.$slug.tsx; prev/next come from chapters.ts ordering.
- Dermatology: static HTML reference registered in chapters.ts (Skin, via GUIDE_HOME) so S numbers don't change.
- Subscribe: src/routes/subscribe.tsx, static (no backend).
- Exams: extend src/lib/examPractice.ts with AKT/ACRRM blueprints, mixed drawing and scoring; UI in exam-studio_.mock.tsx; add unit tests for item counts, pass marks and scoring.
- Images: swap h-48 object-cover for w-full h-auto object-contain, using a single-column layout in exam/$slug, signs and poster.$system.
- Zero runtime AI: everything stays static and in the browser.
