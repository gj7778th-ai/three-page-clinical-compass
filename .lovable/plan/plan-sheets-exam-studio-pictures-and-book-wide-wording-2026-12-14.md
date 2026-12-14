# Plan: sheets, Exam Studio, pictures and book-wide wording

## 1. Presentation sheets (uses writing credit — your "go" today)
- Resume the sheet run on the sheets still missing details: adaptive history questions per your uploaded consultation template, and Step 11 as the five-group × five-column table (Common, Uncommon, Rare, Must not miss, Masquerades; features, tests with expected results, management, disposition).
- Every differential and masquerade on the sheet gets its own row; sheet's existing words stay unchanged.
- Run in small held batches (about 25), each checked and added to the app before the next, so nothing is lost if credit runs out. Priority chapters first. Progress reported in the roadmap. 319 credits ≈ 850 sheets; I stop and report the count left when credit ends.
- Phone view: Step 11 table turns into stacked cards so all five columns are readable.

## 2. Picture spaces on sheets
- One hidden-when-empty picture space under History and one under Physical Examination, each taking one or more pictures (owner add/replace/delete tools kept). No other picture spaces on sheets.

## 3. MCQ and EMQ stems
- Find every MCQ/EMQ with a one-line stem (under 45 words) and count them.
- Lengthen them to 45–95 word named-patient cases with the existing lengthen step (writing credit, after the sheets batch share is agreed), keeping question IDs and answers. Without credit, short items are hidden from practice until lengthened.

## 4. Exam Studio look
- Redesign the opening page: dark-green/rust header band, format cards (MCQ, EMQ, KFP, CCE, OSCE, StAMPS, CBD, PESCI) with icons, item counts, short description and progress bar, a "Continue where you left off" strip and a Mock exam card. No yellow; red only for danger.

## 5. Diagnostic imaging pictures
- Fix pictures shown cut in half or overlapping: fixed aspect frames, whole image visible (contain, not crop), proper grid gaps; check on phone and desktop.

## 6. Abbreviations in full (new standing rule, saved)
- A shared glossary of medical abbreviations; on every reading page the first use of each abbreviation shows its full words, e.g. "ACS (acute coronary syndrome)", with a tap-for-meaning on later uses. No credit needed.

## 7. Syndromes chapter
- Add a "Cardinal features" column to the syndromes list, from existing genetics/condition content first; any syndrome without features is written in the credit run.

## 8. Coloured key words book-wide
- Extend the shared highlighter to all reading pages (guides, chapters, exam explanations): red danger words, green key terms, purple opening phrases, per your colour rules.

## Order
5 → 2 → 4 → 6 → 8 → 7 → 1 (runs alongside) → 3.

## Technical details
- Sheets: scripts/template-rewrite.mjs with TPL_OUT=/tmp/tpl/<batch>, TPL_NEW_ONLY, merged in foreground every ≤25 by merge-template-batch.mjs; Step11Matrix gets a responsive card layout below md.
- PictureSpaces: keys history, examination; investigations slot removed from sheets.
- Abbreviations: src/lib/abbreviations.ts map + expander applied in highlight.ts pipeline; unit test.
- Imaging: object-contain, aspect-ratio boxes, remove absolute positioning in the album grid.
- Exam stems: count via public/exam-studio; generate-exam-items.mjs --lengthen.
