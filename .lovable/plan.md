# Plan: Next button, article chapters, cardiovascular ECGs, breathlessness plates, drawing a pedigree

## What I found

- **Next fails on presentation sheets.** Pressing Next from one presentation sheet to the following one (tested P chest pain to the sheet after it) shows "This sheet didn't load" with a "Try again" button. Next works on guides, reference chapters and textbook topics. The cause is the coloured highlighting of clinical words: it rewrites text on the page, and the page then cannot swap to the next sheet.
- **Missing Next.** The History examination sheet shows Next greyed out, and GP Aids, EBM and Pathway pages show no Next or Previous at all.
- **Communication Skills, Interviewing, and Interviewing and history taking** still open in the numbered-step presentation layout (Step 1A well/unwell, Step 3 examination, Step 5 bedside tests and so on). Only History Taking and Physical Examination were turned into articles.
- **Cardiovascular chapter:** 60 sheets; 22 show an ECG. Of the other 38, 32 already hold ECG findings that yesterday's "ECG only where indicated" rule hides. Six hold none (varicose veins, two Raynaud sheets, leg claudication, abdominal aortic aneurysm, statin muscle aches).
- **Breathlessness sheets:** under "Physical signs – what you are looking for" they show a general "GP approach and differential diagnosis" poster, not examination findings. Respiratory and cardiovascular examination-findings plates already exist in the project but are not attached to these sheets.
- **Genetic counselling:** the main article has only a short paragraph on the family tree. None of the 52 consultation articles explains how to draw one.

## What I will do, in this order

1. **Fix Next on every presentation sheet.** Each sheet will be loaded fresh when Next or Previous is pressed, so the highlighting can no longer break the change of page. Same fix for the mixed (assessment) sheets, which use the same highlighting.
2. **Next and Previous everywhere.** Add them to GP Aids, EBM and Pathway pages; make the last page of a chapter continue to the first page of the following chapter (and the first page go back to the previous chapter) instead of a greyed-out button, in the Book's order.
3. **Three chapters as articles.** Communication Skills, Interviewing, and Interviewing and history taking will read as articles with plain headings (for example: purpose, opening, building rapport, questioning styles, listening, explaining, difficult conversations, closing, key points) in the same style as History Taking. All existing text is kept and moved under the matching heading; nothing is deleted. No step numbers, no well/unwell triage, no examination, tests or differential tables. Their P numbers and links stay the same.
4. **ECG on every cardiovascular sheet, matched to the symptom.**
   - The 32 sheets that already hold ECG findings show them again, with the drawings that fit the symptom (for example breathlessness and swollen ankles: atrial fibrillation, left ventricular hypertrophy, old infarct; high blood pressure: left ventricular hypertrophy with strain; dizziness on standing and slow pulse: bradycardia and heart block; one swollen painful leg: sinus tachycardia and right heart strain when a lung clot is suspected).
   - The six sheets with none get a short ECG block written from Australian guidance: when an ECG is done for that problem and what it may show. I will only use the corrected ECG drawings from yesterday.
   - This replaces yesterday's rule for the Cardiovascular chapter only. Other chapters keep "ECG only where indicated".
5. **Breathlessness plates.** On every breathlessness sheet in the Cardiovascular and Respiratory chapters, the "Physical signs" block will show the respiratory examination-findings plate and the cardiovascular examination plate, followed by the sheet's own positive signs. The general approach poster moves to the diagnosis section of the same sheet. I will check each picture opens sharp.
6. **How to draw a pedigree.** A new section in the main genetic counselling article, linked from every genetic counselling consultation article:
   - step-by-step method: start with the person seeking advice (arrow), add partner and children, then siblings in birth order, parents, aunts and uncles, grandparents; generations numbered I, II, III and people numbered left to right; record name, age, diagnoses and age at diagnosis, cause and age of death, ethnicity and consanguinity; date and sign it;
   - a labelled picture of the standard symbols (male, female, sex not stated, affected, carrier, deceased, pregnancy, miscarriage, twins, adoption, partnership, consanguinity, separation, person seeking advice);
   - a picture series building one family tree in four stages, and a "read the pattern" strip (dominant, recessive, X-linked, mitochondrial);
   - common mistakes and what to ask when information is missing.
   Symbols follow the standard international pedigree nomenclature; I will open the source before writing and cite it.
7. **Check and save.** Press Next and Previous on desktop and phone across presentation sheets, guides, GP Aids, EBM and pathways; open the three article chapters, six cardiovascular sheets, three breathlessness sheets and the pedigree section; run the tests; save to the project history. Nothing is published.

## Still waiting from earlier lists

EBM definitions and calculations, on-screen check of the new Emergencies action plans module, the interview/questionnaire assessment layout, Step 2B, picture moves and eye bars, one home per article, and longer question stories. These follow after this plan unless you want one moved up.

## Technical details

- Next failure: `highlightClinical` (`src/lib/clinicalHighlight.ts`) replaces React-owned text nodes inside `MasterSheet`/`MixedSheet`; on `/p/$num` param change React throws `NotFoundError: insertBefore/removeChild`. Fix: key the sheet body on the sheet number in `src/routes/p.$num.tsx` so it remounts, and add a navigation test (Playwright) for P to P+1.
- Chapter-to-chapter continuation: extend `neighbours()` in `src/lib/readingNavigation.ts` and `ChapterNav` to fall through to the adjacent chapter in Book order; add `SheetNav` to `gp-aids.$slug.tsx` list gaps and `pathways.$slug.tsx` where missing.
- Articles: add 2008, 2013 and 2028 to `REFERENCE_CHAPTERS` in `src/lib/referenceChapters.ts` with their own section specs; `ReferenceChapter` already renders unassigned fields so no text is lost; extend its completeness test.
- ECG: add a Cardiovascular-chapter allowance to `ecgIndicated()` in `src/lib/investigationSplit.ts` (by chapter membership, not title words); author ECG rows for the six sheets in `src/data/pres/*.json`; update the ECG rule tests and the memory rule.
- Plates: map breathlessness sheet numbers to the existing `resp` and cardiovascular plates in `src/data/posters/extra.ts`.
- Pedigree: extend `scripts/add-genetics-diagrams.py` with a marked, idempotent "how to draw a pedigree" block (inline SVG) in `public/chat-guides/genetic-counselling.html` and a one-line link in the consultation articles.
