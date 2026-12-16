# Finish the past two days' remaining orders (newest first)

## 1. Brand names on the chest pain sheet
Replace the brand names with generic names. Then scan every presentation sheet for other brand names (vaccines are allowed to keep theirs) and fix them the same way.

## 2. Three-level differential boxes on every sheet type
Group the differentials into three colour bands:
- Common / likely (green)
- Less common (amber)
- Rare / must not miss (crimson)

Apply this on presentation, condition and emergency sheets, physical exam pages and the quick-look card.

## 3. Official exam resource links per country
Each exam page gets a collapsible "Official college resources" panel. It lists free official links only, with no commercial course sites:
- Australia: RACGP, ACRRM, AMC
- Canada: CFPC 105 Priority Topics, SOO/SAMP, MCC
- UK: RCGP, GMC/PLAB
- New Zealand: RNZCGP, MCNZ
- International: MRCGP[INT], WONCA

## 4. Master examination document
- Every physical exam page gets the 7-step layout: Preparation, General inspection, Peripheries, Look/Feel/Move/Listen, Special tests, To complete, Red flags.
- One downloadable Master Clinical Examination Compendium covers every system plus the mental state examination. It comes with Print / Save as PDF.

## 5. Functional assessment and Centrelink DSP guides
Your two uploads become two full guides, with all their text and impairment tables kept. They link from the WorkCover and Centrelink chapters.

## 6. Accuracy figures with linked studies
Add the sourced sensitivity, specificity and likelihood ratio figures already gathered (conjunctival pallor, Murphy's, psoas, McBurney, calf difference, straight leg raise and crossed straight leg raise, Lachman) to the sheets that examine them. Unsourced figures stay hidden.

## 7. Side-by-side carpal tunnel table
Add a table on the carpal tunnel sheet comparing the four places the median nerve can be trapped: wrist (carpal tunnel), pronator teres, anterior interosseous nerve and ligament of Struthers.

## Waiting on you
- Exam answer explanations: need workspace credit.
- Live payments: need your own live Stripe account.
- Course card links: need the public web addresses of the Functional & Integrative Medicine and ECG Primer apps.

## Technical details
- Differential tiers are a shared component that reads the existing likelihood fields, with no content rewrites.
- Exam resources come from one static file read by the exam pages.
- The compendium is static HTML built by a script from public/exam-modules.
- The guides are static pages built by a deterministic script, listed in chatGuides.ts.
- Accuracy figures use DiagnosticAccuracy with explicit findingIndex values.
- Everything runs at build time, with zero runtime AI.
