# Plan: tidy-up pass — pictures, plates, Step 2A questions, EBM and Statistics

Work is done in this order, each part checked on phone and desktop before the next starts. Nothing is published.

## 1. Add picture on History Taking and Physical Examination chapters

What I found: these two chapters open at a presentation-style address, so the picture tool treats them as presentation sheets and looks only for Step boxes. They have none, so no "+ Add picture" button appears anywhere on them.

What changes:
- Every numbered section of the History Taking and Physical Examination chapters gets its own "+ Add picture" button, plus one at the end of the chapter.
- Each picture keeps Edit, Replace, Hide and Delete, as elsewhere.
- Presentation sheets keep their current buttons and saved pictures unchanged.
- Readers see no buttons and no empty boxes.

## 2. Picture plates moved to the right chapters

What I found: of 385 uploaded plates, 71 sit in the catch-all "Anatomy and other clinical guides" group, and there is no History Taking group at all.

What changes:
- New group **History Taking**, shown in the History Taking chapter: the three history-taking guides (Three-Page Safety Guide, Reference Guide, Cheat Sheet) and "Cardiovascular System – History and Examination Findings" (also kept in examination).
- Radiology, CT, MRI, HRCT, angiography and X-ray posters in the catch-all group move to **Radiology and ultrasound**.
- ECG lead placement and myocardial infarction ECG posters move to **Cardiovascular and respiratory**.
- Airway, ventilation, CPAP, anaesthesia and cricothyrotomy guides move to a new **Airway, anaesthesia and ventilation** group shown with Emergencies.
- Telehealth plates in "Clinical examination and signs" move to **Mental health and telehealth** (Teleconsultation chapter).
- Facial signs, abdominal wall signs and similar sign atlases move to **Clinical examination and signs**.
- Cannabis posters stay with the cannabis guides only.
- The two plates named with random codes are opened, looked at and given a proper title and group.
- Exam Studio screenshots and dashboards ("Shingles MCQ", "CaseLens") are taken out of the clinical plates and listed for you, not deleted.
- All 385 plates are then checked one by one against their group; anything I cannot place with confidence is listed for you rather than guessed.
- No picture file is changed or removed; only where it is shown.

## 3. Step 2A opening questions

Step 1A is left exactly as it is.

Step 2A becomes:
1. What brings you in today?
2. Tell me more about it.
3. Agenda-defining question: "Is there anything else you would like to cover today, and what are you most hoping to sort out in this visit?"
4. Adaptive question for that presentation (what is question 3 today), then timing and tailored clarifiers, discriminating questions and systems review, unchanged.

The same order applies on the full history page. Request and administrative visits keep skipping the pain questions and discriminating block.

## 4. EBM and Medical Statistics uploads, in full with all pictures

What I found: the four converted parts and their 50 pictures exist but are not attached to the chapter, and 20 formulas in the full article still print as broken fragments.

What changes:
- The four parts appear inside the "Medical Statistics & Evidence-Based Medicine" chapter after the existing sections, each with a contents link at the top: definitions (Ebmmedstats, 30 pictures), EBM practical booklet, full statistics article (16 pictures), statistics practical booklet (4 pictures).
- Every picture sits where it sits in your document; add-picture works on the new parts.
- The 20 broken formulas are rebuilt and each one recalculated; any error in the source is shown with a note and listed for you, never changed silently.
- A–Z list of terms at the top of the chapter linking to each definition.
- Existing sections 1–49 stay word for word.
- Word count of each part is compared against your upload and reported.

## After this plan

Type A treatment entries for every differential and not-to-be-missed condition (masquerades skipped) start next, chapter by chapter, beginning with the two sheets that have none.

## Technical details

- Part 1: in `src/components/PictureSpaces.tsx`, treat `/p/` pages containing `[data-testid="reference-chapter"]` as articles (h2 sections) rather than sheets; keys `space:<slug>`.
- Part 2: reviewed override map (sha256 → group, optional title) applied in `scripts/build-uploaded-plate-index.py`; new group keys `14_History_Taking` and `15_Airway_Anaesthesia_Ventilation` in `src/lib/clinicalPlateGroups.ts` with homes; `signGroupsForExam("history")` returns the history group; exclusion list for non-clinical screenshots; update the plate test and `scripts/AGENTS.md`.
- Part 3: `ADAPTIVE_THIRD`/`adaptiveQuestion` in `src/lib/complaintQuestions.ts` become question 4; new `AGENDA_QUESTION` constant; `MasterSheet.tsx` and `HistoryFull.tsx` render four numbered items; update `src/lib/AGENTS.md` line on the third question and the history tests.
- Part 4: finish `scripts/build-ebm-uploads.py` (formula map `scripts/ebm_upload_formulas.json`), register four guides in `src/lib/chatGuides.ts` appended last with `partOf: "medical-statistics"`, A–Z component reading `public/chat-guides/ebm-term-index.json`, audit in `docs/audits/ebm-uploads-20261226.json`, tests, roadmap.
- Commit after each part.
