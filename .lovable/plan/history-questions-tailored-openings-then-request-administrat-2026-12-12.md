# History questions: tailored openings, then request/administrative sheets

## Part 1 — Tailored opening questions (all clinical presentations)
- Follows your uploaded "SOCRATES does not work for every presentation" document as the source of the frameworks and where each applies.
- Every history starts with "What brings you in to see us today?"
- Then the chronology anchor: acute problems "When did it start?", chronic problems "How long have you had it?"
- Then 3–5 sharp clarifiers chosen for the type of presentation (pain, rash, lump, dizziness, palpitations, bleeding, discharge, fever, collapse, eye, foreign body, neuro deficit, child, mental health, etc.), using the right mnemonic for that type (SOCRATES for pain only; OBJECT, VISION, RASHES, LUMPS, BLEEDS, TiTrATE, BEFORE–DURING–AFTER, MENTAL and others from your document).
- The sheet's own written history questions stay and are shown first where they exist; discriminating questions, red flags, past history, medicines, ICE and systems review stay as they are.

## Part 2 — Request, administrative, legal and past-history assessments
For test requests, letters, referrals for a known condition, Centrelink/WorkCover/insurance forms, legal reports and assessments based on past history:
- No SOCRATES and no generic discriminating-questions block.
- Instead: reason for the request, who it is for and the deadline, ICE, the existing condition and its stability, anything new, function, safety checks before tests, and a short relevant background.
- Examination shown only when the form needs it; differentials only if applicable; no medicines table; management = order tests / complete paperwork and book follow-up.

## Checks
- Open a pain sheet, a rash sheet, a child sheet, a chronic review and a certificate/referral sheet in the app and confirm each shows the right questions.
- Small test that request/administrative topics never get SOCRATES and clinical topics always get the opening and chronology questions.

## Technical details
- New `src/lib/complaintQuestions.ts`: archetype detection from title/chapter, acute vs chronic flag, clarifier sets.
- `src/components/HistoryFull.tsx`: replace fixed SOCRATES group with the engine; branch for request/admin kind.
- `src/lib/nonClinical.ts`: add `isRequestPresentation()` (test request, letter, referral, certificate, legal report, past-history assessment).
- Suppress medicines table for that kind in `Sheets.tsx` / `ModifiedPresentation.tsx`.
- Note: your saved rule says SOCRATES first for almost all presentations; this plan replaces it with "SOCRATES for pain only" per your newer instruction, and the memory will be updated.

## Part 3 — Testicular lump/pain showing in the skin chapter
- The catalogue tags "I have testicular pain, swelling or a lump" (and the other scrotal topics) as Men's Health, so the skin listing likely comes from a "lump" keyword match. First step: open the skin chapter in the app and confirm which rule pulls it in.
- Fix so testicular and scrotal topics show only under Men's Health (and the teenage one under Paediatrics), keeping every P number and link unchanged.
