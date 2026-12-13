# Work order: newest requests first, then older ones

## 1. Positive findings in the examination step
- Restore the "Positive finding → inference" column on every clinical sheet. Where a sheet has no hand-made link, match by the examination step, with rules that block wrong matches (for example, a muscle-wasting sign cannot go on a sensation row).
- Add the missing inferences on the 10 sheets with blanks (cellulitis, hidradenitis, cannabis, high platelets, clotting family history and five blood/clotting sheets).

## 2. Empty picture spaces visible only to the owner and editors
- Procedures, Signs and picture spaces on sheets: empty boxes and upload buttons show only to you and editors. Readers and subscribers see filled pictures only.

## 3. Sheet layout
- The full top banner appears on page 1 only. Pages 2–4 show a thin line: page number, sheet number, title, Fit/Print.
- Text one size smaller. Headings in a lighter serif style, as in the Base44 sample.
- Buttons are red only for danger.

## 4. Clinical accuracy safeguards
- Stop "syndrome" topics getting genetic counselling and paediatric referral (about 890 wrong rows). Give pronator, AIN and cubital tunnel syndromes proper care and referral steps.
- Remove the made-up "Guideline consensus (TG/AMH)" label.
- Investigation results must match the exact test ordered.
- Special advice (pelvic floor, sleep, eye care) is chosen only from the sheet's own topic.
- Carpal tunnel: show CTS, pronator, AIN and C6/C7 nerve-root causes side by side.

## 5. Confirmed changes to the five sample sheets
- Examination: cluster headache autonomic signs; JVP and abdominal check for chest pain; gait for back pain; neck lymph nodes for sore throat.
- Medicines: FeverPAIN criteria kept separate from score bands; medication-overuse headache day limits; no aspirin when aortic dissection is suspected; anti-inflammatories first for acute back pain; GCA same-day steroids. Doses checked against AMH and eTG.

## 6. Payments
- Allow checkout to return to vitaclined.com. You still need to connect your own live Stripe account and bank details on Stripe.

## 7. Atlas front page
- Move the country pathway cards (including Malaysia & Hong Kong) from the Vita front page to the GP Atlas page.
- Opening line: "A step-by-step guide to attending to your everyday presentations in general / family practice."
- Give the cards a neater look.

## 8. Older items, in reverse order
- Accuracy figures (sensitivity, specificity, likelihood ratios) shown only with a linked study (JAMA, AAFP, Cochrane, Annals), starting with the signs already sourced.
- Master physical and mental state examination document, each step listed, downloadable as PDF. Examination pages use the 7-step layout.
- Per-exam official resource links for each country (free official sites only), including the CFPC priority topics for Canada.
- Three-level differential boxes (common / less common / must not miss) on every sheet type.
- Functional assessment and Centrelink DSP guides, using all uploaded text.
- Answer explanations for exam questions remain on hold until workspace credit is added.

## Technical details
- `diagnosticAccuracy.ts` `examinationFinding`: authored findingIndex first, then a keyword-overlap fallback with motor/sensory/reflex exclusion. Test in `src/test/diagnosticAccuracy.test.ts`.
- Placeholder gating: `procedures.$slug.tsx`, `signs.tsx`, `PictureSpaces.tsx` via owner/editor hooks.
- Layout: `Sheets.tsx` header on page 1 only plus a folio component; `styles.css` type scale.
- `standardTx.ts` FALLBACK without `syndrome`, explicit entrapment entries, `specialActionsFor` uses the title only; `evidence.ts` catch-all removed; `Sheets.tsx` `bestMatch` requires the full test name. Add tests for each rule.
- Sheet data edits go in `src/data/pres/*.json`, then rebuild citation flags.
- Stripe return-URL allowlist; `PATHWAYS` moved from `index.tsx` to `atlas.tsx`.
- Zero runtime AI throughout.
