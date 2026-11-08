# Full, detailed history on every presentation sheet

## What changes
Section 3 "Focused History" becomes **"3. Complete History"**, laid out in the order a GP takes it. The discriminating questions move inside it, so they are part of the history rather than a separate box. Every row shows the exact question to ask and what a "yes" means.

1. **Presenting complaint / history of present illness**: the mnemonic (e.g. SOCRATES) questions, followed by the sheet's **discriminating questions** written out in full: question → if yes → points to (cause) → next question to ask.
2. **Past medical & surgical history**: previous episodes, related conditions, operations, admissions. Includes the sheet's own risk factors (e.g. diabetes, smoking for chest pain).
3. **Medicines & allergies**: prescribed, over-the-counter, complementary, recent changes, adherence, allergy and reaction type.
4. **Family history**: first-degree relatives, early heart disease or cancer, inherited conditions relevant to this presentation.
5. **Social history**: living situation, carer/support, smoking, alcohol (AUDIT-C), other drugs, driving, diet and activity.
6. **Occupational history**: job, exposures, shift work, injury at work, time off and fitness for work.
7. **Mental health**: mood, anxiety, sleep, stress, PHQ-2, suicide risk when relevant.
8. **Sensitive history** (drugs, sexual history) where relevant.
9. **Systems review**: short checklist of other body systems.
10. **ICE + closing questions**: ideas, concerns, expectations; "anything else?".

Admin and ethical sheets keep a short version (no clinical cascade).

## Content source and credits
- Sections 2–10 use a fixed set of standard GP questions plus each sheet's existing risk factors, drug/sexual history and discriminating questions. **No credits used.**
- The questions in sections 2–10 are the same standard set on every sheet. Sheet-specific wording (e.g. "family history of aortic dissection") would need AI writing later, which costs credits. That is not part of this plan.

## Layout
The history needs more space, so it gets a full-width block on page 1 (two columns) and the separate "Initial Discriminating Questions" box is removed. Pages stay at 3 (4 with ECG).

## Technical details
- New `HistoryFull` component in `src/components/HistoryFull.tsx`; static question sets in `src/lib/historyTemplate.ts`.
- `SheetOne` in `Sheets.tsx`: replace sections 3 and the opening-questions box with `HistoryFull`; keep the "If yes" matcher for mnemonic rows.
- `isNonClinical` sheets get the short version.
