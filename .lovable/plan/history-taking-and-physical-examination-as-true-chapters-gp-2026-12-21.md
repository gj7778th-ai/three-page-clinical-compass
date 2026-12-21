# History Taking and Physical Examination as true chapters; GP Aids and Statistics tidy-up

## What the review found

GP Aids and Statistics
- The GP Aids list, the calculator pages (for example HEART score), the EBM cards (EBM 1 to the last) and the Medical Statistics chapter are all still in their earlier format. None of them picked up the clinical presentation layout.
- The only fault is duplicated return links: the GP Aids list shows "Back to chapter / Back to Book" and, just below, the older "← Book contents" link.

History Taking (P1745)
- It now reads as a chapter, but it still lists sections that belong to a symptom sheet: "Emergency considerations", "Assessment of an unstable patient", "Developing a differential diagnosis", "Condition-specific management", "Medicine considerations", "Electrocardiogram considerations", "Self-care", "Home care", "Masquerades", "Important diagnoses not to miss".
- Most of those hold placeholder lines such as "No medicine is indicated solely for history taking".

Physical Examination (P1752)
- Still shown as a patient complaint: the banner quotes "Doctor, physical Examination", "Patients may also say: Doctor, I have…", "Type A — Clinical", "First decision – well or unwell?", then Step 1A / Step 1B ABCDE and Step 2A SOCRATES.
- It also carries two rows of return links.

## What will change

1. Physical Examination opens in the same chapter reader as History Taking
   - Banner: GP ATLAS · THREE PAGE CLINICAL COMPASS · PHYSICAL EXAMINATION · P1752, title, "Reference chapter". No patient quote, no "Patients may also say", no Type A label, no well/unwell line, no numbered steps.
   - One row of Previous / Next / Back to chapter / Back to Book, top and bottom.

2. Both chapters get chapter headings in a teaching order, using only their own existing wording

   History Taking
   - Consultation structure (Calgary-Cambridge)
   - Opening the consultation
   - Exploring the presenting concern
   - Discriminating questions
   - Systems review
   - Medicines, substances and sensitive history
   - Background and risk factors
   - Patient groups
   - Closing the consultation
   - When the patient is unstable (one short section, renamed from the emergency block)
   - From history to examination and tests
   - Follow-up, referral and safety-netting
   - GP domains
   - Key points
   - References

   Physical Examination
   - Principles: consent, chaperone, dignity, hand hygiene
   - Preparation and sequence of examination
   - Observations and their interpretation
   - Interpreting findings and their limits
   - Patient groups
   - When the patient is unstable
   - Procedures linked to examination
   - Explaining findings, follow-up and referral
   - GP domains
   - Key points
   - References

3. Symptom-style wording removed from what the reader sees
   - Headings such as "Differential diagnosis", "Medicine considerations", "Electrocardiogram considerations", "Masquerades" and "Home remedies" are not shown as chapter headings.
   - Lines whose only content is "not applicable to history taking / examination" are not shown.
   - Any line in those sections that carries real teaching (for example the adrenaline dose for anaphylaxis during an examination, or "a normal examination does not exclude disease") is kept and moved under the matching chapter heading.
   - The stray asterisks around sub-headings ("*Chaperone Policy: *") become bold sub-headings.

4. GP Aids list: remove the duplicate "← Book contents" link so there is one row of return links.

## What will not change
- No sheet file is rewritten; numbers P1745 and P1752, links and Book position stay the same.
- GP Aids calculators, EBM cards and the Statistics chapter keep their current format.
- The other clinical and mixed sheets are untouched.
- Nothing is published.

## Checks before reporting done
- A test that every teaching line of both source sheets appears on the chapter page, and that only the listed placeholder lines are left out (the test prints them).
- A test that neither page shows "Doctor,", "Patients may also say", "Step 1A", "Step 1B", "Type A" or "SOCRATES first".
- Desktop and phone screen checks of both chapters, the GP Aids list, one calculator, one EBM card and the Statistics chapter.

## Technical details
- Generalise `src/components/HistoryChapter.tsx` into a `ReferenceChapter` driven by a per-sheet section map (`src/lib/referenceChapters.ts`: number → ordered `{ heading, keys[] }`), replacing the current "every key" loop; `p.$num.tsx` routes 1957 and 2014 to it and skips `PresentationNavigator`, `StepControls` and the Type label.
- Placeholder filter: a small explicit pattern list (`/not applicable|no (specific )?(medicine|remedy|test panel) is (indicated|routinely required)/i`) applied per line, never per section, so mixed sections keep their real content.
- `gp-aids.index.tsx`: drop the legacy "← Book contents" link (the shared `BookPageReturns` already covers it).
- Extend `src/test/readingNavigation.test.tsx`; update `memory/features/reading-navigation.md` to name Physical Examination as a chapter too.
