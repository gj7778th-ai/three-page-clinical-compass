# Plan: use the uploaded files as information, and add short summaries

## What changes from the plan approved earlier today

- Nothing from the uploaded books, tables or articles is copied into the app as it stands. No uploaded PDF or table is loaded as a sheet or attached as a file.
- Their information is used to complete the app's own presentations, examination chapters and articles, in the app's own layout, with each statement checked before it goes in.
- New: a short summary (two to three pages) is added to every presentation, every physical examination chapter and every AMC physical examination sheet, built from the three-page editions you uploaded.
- Already done and kept: the 44 medicine and dose cells loaded today (they came from wording already on the same rows).

## 1. Short summaries (the new part)

Source checked: the three-page editions (volumes Q0–Q6) give each of the 2,388 presentations and 66 examination modules exactly three pages; the AMC archive gives 31 one-topic cards.

- **Presentations:** each sheet gets a "Summary" panel at the top, closed by default, with the three pages shown as three parts:
  1. Clinical assessment (triage, history, examination)
  2. Investigations and diagnosis (bedside tests, risk, further tests, differential)
  3. Management and follow-up (management, medicines checks, referral, safety-net)
- **Physical examination chapters:** the same panel with its three parts (preparation and sequence, findings and special tests, interpretation and completion).
- **AMC physical examination sheets:** each card gets its summary as numbered steps and dot points, which also settles the layout you asked for earlier (no run-on lines).
- The summary text is taken from the uploaded three-page pages as words, laid out again in the app's style: purple opening wording, green key terms, crimson for positive and danger findings, no yellow. The uploaded pages themselves are not shown.
- Where a summary line disagrees with the full sheet below it (the uploads date from 30 December and some sheets have been corrected since), the sheet wins: that line is left out and listed for you.
- Lines in the uploads that only point elsewhere ("see full-source medication tables", "see companion source") are left out, in keeping with the rule that nothing cross-refers.
- Summaries print on their own as two to three pages.
- The eleven presentations with no sheet get their summary only after their sheet is built (part 3).

## 2. Step 11, using the populated files as information

- The populated tables are treated as drafts to check, not as content to load. For each still-empty cell the draft wording is compared with current Australian sources (labelled British sources allowed); what agrees is written into that cell alone, what does not is left empty and listed.
- Order: the 22 rows filled today (side effects and cautions), then sheet 3053, then the rest of Batch 05, not-to-be-missed rows first.
- Every row and column stays independent; masquerade rows get no treatment; no brand names; nothing existing is overwritten.

## 3. Presentations, emergencies, pathways and signs articles

- **Eleven listed presentations with no sheet** (vasectomy, care after female genital cutting, fitness to fly, dementia and driving, blood film, abnormal blood count, breathing tests, colostomy care, vaginal birth after caesarean, post-term pregnancy, abnormal newborn screening): each is built as a proper sheet in the app's standard layout, using the uploaded write-ups and the two recovered drafts as information, checked against Australian sources, with its Step 11 table filled row by row.
- **Telehealth (26 sheets):** the listed amendments are used to correct and extend the existing sheets after each Medicare and Medical Board statement is confirmed on the linked page as it reads today. Existing medicine detail stays.
- **Emergencies and pathways:** the emergencies volume is compared pathway by pathway with the app; only missing or corrected information is worked into the existing pathway, in the app's wording.
- **Signs articles:** the numbered sign lists are used to complete sign entries that lack an explanation or a picture match. Pictures follow the picture plan already approved (duplicates dropped, doubtful matches go to your owner and editor queue, never straight onto a sign).
- **Preventive Care short sheets and examination modules:** used the same way, as information for the existing sheets.

## Order of work
1. Summary panel and summaries for the physical examination chapters and AMC sheets (97 items), checked on desktop and phone.
2. Summaries for presentations, chapter by chapter, starting with Cardiovascular.
3. The eleven missing sheets.
4. Step 11 checked cells.
5. Telehealth, emergencies, signs, Preventive Care.

Each stage is saved and reported with exact counts. Parts 4 and 5 are not touched. Nothing is published.

## Limits to know now
- The three-page editions were made by an outside tool from the app on 30 December and state they were not independently audited. The summaries are a shorter view of the same content, not a clinical review.
- Checking draft cells against sources is slow, careful work; the bulk of Step 11 (about 16,800 rows without management) will not be finished by these uploads.

## Technical details
- `scripts/build-summaries.py`: reads Q0–Q6 and the AMC PDFs by the register's page numbers, splits each item into its three pages and numbered sections, drops running headers, footers and pointer-only lines, writes one small file per item under `public/summaries/` (presentations by catalogue number, examination modules by slug, AMC cards by card number) plus a tiny index. Deterministic, words unchanged, no AI at runtime; fetched over HTTP, never bundled.
- `src/components/SheetSummary.tsx` shown from `p.$num.tsx` and `/exam/$slug` (AMC cards inside `amc-physical-exam-cards`), using `src/lib/highlight.ts` and existing colour tokens; print stylesheet for a 2–3 page output.
- Conflict check: summary lines carrying a dose or number are compared with the sheet's current text; mismatches are withheld and written to `docs/audits/summary-conflicts-20261231.json`.
- Tests: every register item has a summary with three parts; no pointer-only lines; no brand names; panel absent when no summary file exists.
- Step 11 continues through `scripts/import-step11-upload.ts` with per-cell source records in `docs/audits/`.
