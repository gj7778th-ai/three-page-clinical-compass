# Complete medicine lists for every condition

## Goal
Every treatment on every sheet lists all medicines used in Australia for that condition (generic + common brands, adult dose, children/pregnancy options, IV/injectable where relevant), not just first line. This becomes a permanent rule for all future building.

## Current state
Only about 30 conditions have a full "All drug options" list (migraine, iron deficiency, B12, hypertension, diabetes, asthma, etc.). Everything else shows only the first-line medicine.

## What I will do
1. **Save the rule** to project memory: "Always list every medicine used for a condition (all classes, generics + AU brands, doses, paediatric/pregnancy/IV options)". Applied to all future sheets.
2. **Expand the free (no-credit) medicine library** from ~30 to ~250 conditions, chapter by chapter in the book's order: cardiovascular, respiratory, digestive, nervous system, urogenital, men's, women's, musculoskeletal, endocrine, eyes, ENT, skin, STIs/infections/parasites, psychiatry, paediatrics, obstetrics, blood/oncology, pain/palliative, travel/tropical. Each entry grouped by drug class with doses and key notes.
3. **Update the sheet writer** so every new presentation and condition sheet must list all medicine options per treatment (with classes, brands, doses, monitoring and interactions). Applies to the remaining ~990 presentations and all condition sheets.
4. **Show the full list on condition pages too**, not only presentation sheets.
5. Add a test that checks a few named conditions (e.g. iron deficiency includes Maltofer and ferrous sulfate; migraine includes all triptans) so these never disappear.

## Notes
- Steps 1, 2, 4, 5 use no AI credits. Step 3 only changes instructions for sheets still to be written.
- Doses are written to Australian TG/AMH style from general knowledge; please check against current TG/AMH.

## Technical details
- Extend the `ALL` array in `src/lib/standardTx.ts`; render via `findAllDrugs()` in condition page as well as `Sheets.tsx`.
- Add "drugs must be exhaustive" instruction + `allDrugs` field to writer template.
- Tests in `src/lib/standardTx.test.ts`.
