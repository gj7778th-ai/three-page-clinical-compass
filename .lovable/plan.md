# Correct adaptive history question routing

## Confirmed problem

- The chapter rule `/sti|sexual/i` matches the letters inside **Digestive System** and **Bites & Stings**. At present, 52 digestive and 35 bites/stings presentations receive the sexual-health “Five Ps” opening questions.
- Unbounded `sti` matching in the fallback system questions sends “indigestion” and “gastrointestinal” to genitourinary/reproductive questions.
- The rash rule’s unbounded `itch` matches “high-pitched”, so the noisy-breathing/stridor example receives rash questions.
- Gastrointestinal symptom terms including wind, flatulence, bloating, reflux, heartburn and indigestion are missing from the primary gastrointestinal title rule.

## Changes

1. Correct short-word and acronym matching in both routing files. Use token boundaries that allow intended plurals and inflections while preventing matches inside longer words; review the other short tokens in the same rule sets rather than fixing only `sti` and `itch`.
2. Route digestive chapters and gastrointestinal symptom titles to gastrointestinal questions, bites/stings to exposure/toxin questions, and stridor/noisy high-pitched breathing to cardiorespiratory questions.
3. Preserve each sheet’s own topic-specific history and discriminating questions. Generic system questions remain a fallback only where the sheet lacks enough of its own discriminators.
4. Keep request, administrative, non-clinical, pain, mental-health and other existing archetype behaviour unchanged except where a test demonstrates the same substring fault.
5. Make no clinical-content rewrites, no generated question batches and no runtime AI changes. Do not change identifiers, navigation, access controls, subscriptions or unrelated files.

## Verification

- Add regression tests with negative controls for Digestive System, Bites & Stings, indigestion, gastrointestinal and high-pitched breathing; positive controls must still select sexual-health questions for STI titles, rash questions for itching, exposure questions for bites/stings and cardiorespiratory questions for stridor.
- Confirm the corrected digestive and bites/stings counts and ensure no presentation still reaches sexual-health questions solely because its chapter contains the letters `sti`.
- Run the focused history/GP Atlas tests and the broader relevant test suite; resolve any regression caused by this correction and report unrelated pre-existing failures separately.
- Read the build result and open representative digestive, bites/stings and stridor presentation history pages in the browser to confirm the visible questions fit the topic.
- Commit the correction for GitHub synchronization; do not publish the app.

## Technical details

- `src/lib/complaintQuestions.ts`: correct `RULES` and `CHAPTER_ARCH`, and add explicit cardiorespiratory wording for stridor.
- `src/lib/gpAtlas.ts`: correct `KEYQ_RULES` and `CHAPTER_KEYQ`, and complete the gastrointestinal symptom terms.
- `src/test/complaintQuestions.test.ts` and `src/lib/gpAtlas.test.ts`: add topic-routing and substring regression coverage.
- No presentation JSON, exam bank, database, stored user data or generated clinical text is changed.
