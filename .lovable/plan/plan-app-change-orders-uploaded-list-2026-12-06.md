# Plan: App Change Orders (uploaded list)

This is the same change list as before. The colour scheme is already done. The rest is built in this order, checking each step in the app on desktop and phone.

## 1. Look and formatting (whole app)
- All headings and subheadings bold and coloured from the new palette.
- Lists numbered and indented properly.
- No highlight pills on acronyms or words; bold coloured text only.
- Small boxes on presentation sheets wrap to fill the space; wide tables (Chapter 55 and others) scroll or stack on phones.
- Tidier tab colours and text in the Consultation chapter at the start, and in Chapters 64 and 66.

## 2. Navigation
- "Back to Chapter" at the top and bottom of every sheet and guide, returning to that chapter on the contents page.
- Previous / Next buttons that stay inside the same chapter.
- A breadcrumb trail (Book → Chapter → page).
- Remove the claim about BP Premier autofill.

## 3. Chapter moves and merges
- Chapter 50: move P1728, P1729, P1730, P1744, P1749, P1765, P1770, P1773 to their proper chapters.
- Chapter 2: reword P1752, P1756–P1763 as "Doctor, I have pain in…" and move each to its body-system chapter.
- Merge Chapters 54 and 55: pathology topics first, radiology second.
- Chapter 58 merged into Clinical Guides, split into General guides and Specialty guides.
- Chapter 61 moved after the Physical Examination chapter; Chapters 61 and 62 shown as presentations.
- Chapter 65: merge the atlases into one Grand Illustrated Atlas.
- Chapter 66: move its chapter 8 into Cannabis Medicine, chapter 9 into GP Aids, and place chapter 17 where the list says.
- GP Aids chapter 3: move EBM 1–12 into the EBM chapter.
- All guides gathered into one guides area; sub-folders inside chapters merged and organised.
- Numbers (P, S, C) never change; old links keep working.

## 4. Pictures
- Fix split, overlapping, missing or misplaced imaging pictures in the GP Atlas.
- Picture spaces on atlas topics without one, plus an owner/editor "Upload or create picture" button.

## 5. Content additions (AI-drafted, marked unreviewed)
- EBM cards expanded with plain explanations of terms.
- Focused Psychological Strategies (C26) and PCCM manual (C45) reformatted.
- Anaesthesia guides useful for GPs (C31).
- Cannabis medicine (C40): suitability consultation plus 10 common conditions with product types and doses.
- More trauma presentations (C46).
- Telehealth guide finished and moved to the Telehealth chapter.
- Aviation physiology and diving physiology guides.

## 6. Exam Studio
- Order: MCQ → EMQ → KFP → MSQ → SAQ → CCE → OSCE → CBD → PESCI → StAMPS.
- KFP quiz moved inside KFP; exam guide reformatted.

## Technical details
- Typography in src/styles.css and the shared Sec/heading components; highlight pills removed in src/lib/highlight.ts styling.
- Chapter navigation: a shared ChapterNav component using chapters.ts order, added to /p/$num, /guide, /pathways, /care-plan and skill pages.
- Moves through chapters.ts overrides (textbook tags, GUIDE_HOME, MERGED_INTO), with presentation-numbers.json unchanged; chapters.test.ts updated per move, and the three tests that are already failing get fixed first.
- Picture upload reuses the existing PictureEditor with stable IDs for new slots.
- Content drafted at dev time through the existing generate-guides/enrich scripts, never at runtime.
