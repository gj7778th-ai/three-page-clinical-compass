# Colourful pathways and guides, hide Part 3, finish presentations and GP Aids

## 1. Coloured tabs and numbering for Pathways and Clinical Guidelines
- Give the 200 Clinical Decision Pathways and the Clinical Guidelines chapters coloured tabs, one colour per specialty/system group (e.g. cardiology red, respiratory sky blue, mental health violet, paediatrics green, women's health pink).
- Number the chapters: pathways as PW1–PW200 grouped under numbered group tabs; guides as G1, G2, ... in list order. Numbers come from list order, so existing links keep working.
- Show the tabs on the pathways list, on each pathway page header, and in Book.

## 2. More colourful pathway pages
- Coloured step boxes (assess → investigate → treat → refer) with arrows, red-flag boxes in red, and a coloured "when to refer" band.
- New highlight colours across pathways, guides and sheets: keywords one colour, figures/doses/thresholds another, and tests/imaging (ECG, FBC, CT, MRI, ultrasound, X-ray, spirometry, etc.) a distinct third colour.

## 3. Domains in General Practice chapter
- Remove the "30 Domains of a GP Consultation" entry from the domains section in Book so the Domains chapter shows only the Australian GP domains and the exam domains. The guide page itself stays reachable by its old link so nothing breaks.

## 4. Hide Part 3 from visitors
- Part 3 Practical Procedures & Skin Surgery becomes visible only in preview, the same way Part 4 Conditions is now, with one switch to make it public later. Hidden on home, Book and procedure pages on the published site.

## 5. Build remaining presentations
- Resume the presentation writer: 206 still missing, plus 158 recovered drafts. Chapters with the most missing sheets go first. Each sheet passes the quality checks and is labelled "AI-drafted, unreviewed". Book counts and greyed-out items update after each import.

## 6. Build the GP Aids chapter
- Write the 18 GP Aids topics (CVD risk, AUSDRISK, CHA2DS2-VA/HAS-BLED, Wells/PERC, HEART, CURB-65, eGFR/Cockcroft-Gault, BMI/growth, K10/PHQ-9/GAD-7, EPDS, AUDIT-C, MMSE/GPCOG/RUDAS, Ottawa rules, Canadian C-spine/CT head, FRAX, Centor/McIsaac, ACT/CAT, paediatric dosing) as static pages, each with: what it is, items/scoring, thresholds and actions, pitfalls, references.
- Simple calculators that run in the browser where the score is pure arithmetic (CHA2DS2-VA, HAS-BLED, Wells, CURB-65, Centor, Cockcroft-Gault, BMI, PHQ-9, GAD-7, K10, AUDIT-C, EPDS). They make no AI calls and need no accounts.

## Technical details
- Colour tokens in src/styles.css: --hl-keyword, --hl-figure, --hl-test, plus --tab-1…--tab-12 for groups. Tests/imaging highlighting is added as a term list in the existing highlighter.
- Group mapping and numbering in src/lib/pathways.ts / src/lib/chatGuides.ts (computed, not stored).
- Add PROCEDURES_PUBLIC = false and useShowProcedures to src/lib/devPreview.ts and apply them in book.tsx, index.tsx and the procedure routes.
- Remove the consult-domains chapter entry from chapters.ts display (or filter it in book.tsx); S numbers keep using the full skills list.
- Run the presentation writer via scripts/run-presentation-batches.mjs in the background with priority.json set to the chapters with the most gaps; import through import-presentations.mjs.
- GP Aids: src/lib/gpAids.ts holds the list and scoring rules, the route is /gp-aids/$slug, and there is a small unit test per calculator rule.
