# Apply the owner's guiding documents to every presentation sheet

You're right: the earlier batches added extra history questions and a fold-out box, but the sheets still don't follow your documents. This plan brings every sheet into line with the four documents: the Adaptive Consultation Template, the Universal Clinical Content Standard, the Universal Differential Diagnosis matrix, and the top-of-sheet wording template.

## 1. New top of every sheet (no writing credit needed, all sheets at once)
Every sheet opens with this block, in this order:
- GP ATLAS | Presentation P###
- The patient's words, written naturally and fitted to the type of visit. The opening line follows your table: "Doctor, I have…", "Doctor, I have pain in…", "Doctor, I need a medical certificate.", "Doctor, I am worried about my child.", "Doctor, something abnormal was found on my scan." and so on. Clumsy wording like "Doctor, i have premature ejaculation…" gets fixed.
- Clinical presentation: the formal medical title, without assuming a diagnosis for symptom visits.
- System and consultation type (A clinical, B non-clinical, C mixed).
- Setting: general practice, urgent care or telehealth.
- Other ways patients say it: 2–4 alternative phrasings.
- First decision: well or unwell? If unwell or unstable, go to ABCDE and escalate. If well, go to focused assessment. This is left out of administrative, ethical and routine mental health sheets.
- Immediate red flags and not-to-miss conditions, taken from the sheet's own red flags.
- Then the discriminating questions and the structured consultation.

The visit type is chosen automatically from the title using fixed rules: symptom, pain, injury, review of a known condition, test results, medicine review, health check, child, mental health, procedure, certificate, work injury, advice, sexual health, exposure, incidental finding or third-party concern. The wording is built from those rules and the existing title. Every sheet's other content stays as it is.

## 2. Step 11 as your matrix, inside the sheet itself
- Step 11 becomes "Differential diagnosis, recognition, investigation and management". It replaces the old four-group list in place on the sheet, not in a fold-out box.
- Five coloured groups: A Common/likely (green), B Uncommon but important (amber), C Rare/very rare (purple), D Not to be missed (red), E Masquerades/atypical (blue).
- Five columns: Condition | Cardinal features and distinguishing clues | Investigations and expected positive findings | Brief management | Disposition and follow-up.
- Where no test is needed, the table says "Clinical diagnosis – no routine investigations required."
- Rows don't split across printed pages. Every column belongs to its own row's condition, with no mixing between topics.
- Not shown on administrative, counselling, certificate or medicolegal sheets. Those get your assessment, decision and action matrix instead.
- Existing sheets: the conditions already listed in Step 11 are kept as the rows. Each row's features, tests with expected results, management and disposition are written per condition. This needs writing credit.

## 3. Writing run that keeps its work
- Writing happens in holding space and is added to the app after every 25 sheets, so nothing is lost. The last batch of about 100 was lost because it wrote directly.
- Order: P484 first, as your worked example, then the chapters on your priority list, then the rest.
- Each sheet passes checks before it's added: all five groups present, expected results for the tests, generic medicine names only, no mismatched rows.
- Credit: 319 credits left at about 0.35 per sheet is roughly 850 sheets. When credit runs out, everything finished is added and you're told how many are left.

## 4. Finish today's smaller items
- Add "Back to chapter" to the pages that still lack it: ECG topics, emergency sheets, procedures, clinical plates, Atlas, Exam Studio pages and similar. It returns to the Book chapter you came from.
- Black eye bars on real patient photos where the eyes show: find them, check by eye, add bars, and swap in the covered copies.

## Order
1 → 2 (layout) → P484 checked in the browser → 3 (run) → 4 alongside the run.

## Technical details
- Top block: a new `sheetHeader.ts` (visit type rules and wording, tested), rendered at the top of page 1 in `Sheets.tsx`. Alternative phrasings and the system come from existing fields, plus title rules where those are missing.
- Step 11: the renderer reads `template.ddxRows` (five tiers) in the Step 11 position, falling back to the old list when a sheet has no rows. The fold-out box no longer repeats the matrix.
- Run: `template-rewrite.mjs` with `TPL_OUT=/tmp/tpl/<n>` and `TPL_LIMIT=25`, then `merge-template-batch.mjs` in the foreground and a commit after each batch. P484 goes first via `--only 484`.
