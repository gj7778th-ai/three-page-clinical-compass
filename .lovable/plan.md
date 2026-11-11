# Free improvements (no AI writer)

The AI sheet writer stays paused until credits are added. Everything below is written by hand and uses no AI credits.

## 1. Guide links on the new presentations
- Link each of the 34 new "Doctor, I..." presentations to the guide that covers it, so its page opens useful content now instead of a blank sheet. For example, the Ramadan presentation opens the Ramadan diabetes guide, and the sleep presentations open Sleep Medicine.

## 2. Brand-name cleanup across all sheets
- Scan every written sheet for trade names and swap each one for its generic name. Vaccines keep their brand names.

## 3. Fill empty history rows
- Where an older sheet has no opening questions, show the standard history questions for its body system, so no history row is left blank.

## 4. More free guides
- Add hand-written guides for the remaining specialty chapters: military, diving, wilderness and altitude, aviation, marine, BBV/HIV, regenerative, functional, metabolic, dietetics, sports, and allergy and immunology.

## Technical details
- Add a topic-to-guide map in src/lib/chapters.ts. The p.$num page shows a "Read the guide" panel when a sheet is missing.
- One-off script using src/data/refs/drug-names.json to replace brand names with generic names in src/data/pres/*.json and src/data/cardio/*.json. Add a test that fails if a known brand name appears outside vaccine fields.
- Fallback in HistoryFull.tsx to historyTemplate system sets when a sheet has no openingQuestions or history items.
- Static HTML guides in src/data/refs, registered like the existing ones.
