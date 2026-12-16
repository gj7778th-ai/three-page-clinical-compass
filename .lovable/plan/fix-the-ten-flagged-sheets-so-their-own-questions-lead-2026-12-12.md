# Fix the ten flagged sheets so their own questions lead

## What changes for the reader
On these ten sheets the opening block will show the sheet's own written questions (e.g. ALTITUDE, WOUNDS, BITES, SCRATUM, pregnancy-itch history) instead of the general set picked from a title word (pain, rash, toxin, review, request). The open question "What brings you in to see us today?" and the "When did it start?" / "How long have you had it?" line stay. Discriminating questions, red flags and everything else stay as they are.

Sheets: P687 altitude headache, P860 diabetic foot ulcer, P870 animal-bite wound, P875 wound dressing review, P900 confirmed skin cancer plan, P2766 scrotal lumps and spots, P2806 vulval itch/soreness, P2901 penile rash, P2929 vulval discomfort, P3081 itch in pregnancy.

Where a sheet's own list is thin (fewer than 5 questions), add topic-specific questions to that sheet so the block is complete (e.g. bite: animal, provocation, time since bite, tetanus/rabies/lyssavirus status; pregnancy itch: gestation, palms/soles, worse at night, dark urine, pale stools, previous pregnancy).

## Technical details
- History items already exist in src/data/pres/<n>.json for all ten (5–8 items each, own mnemonic). HistoryFull currently still prefers the archetype set for these because the audit archetype disagrees.
- Add a per-sheet override in src/lib/complaintQuestions.ts: `OWN_HISTORY_FIRST = new Set([687,860,870,875,900,2766,2806,2901,2929,3081])`; HistoryFull uses the sheet's items as the clarifiers when the number is in the set (or, more generally, whenever the sheet has 5+ own items with a non-SOCRATES mnemonic matching the topic).
- Fix archetype rules so the same mistakes don't recur: altitude → general/environmental not pain-only; bite wound → wound not toxin; skin-cancer plan → chronicReview not request; genital itch/rash/lumps → sexual/genital set; pregnancy itch → obstetric.
- Top up any sheet with <5 items directly in its JSON (bytes otherwise unchanged; check no saved owner body overrides it first).
- Re-run scripts/audit-history-fit.ts expecting 0 flags; extend src/test/complaintQuestions.test.ts with these cases; browser-check P870, P2901 and P3081.
