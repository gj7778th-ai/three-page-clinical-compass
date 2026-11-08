# Standard treatment for every differential (no filler text)

## What changes on page 4 of every sheet

1. **No more "Treat the cause per Therapeutic Guidelines; refer if confirmed."** Every differential gets a real standard-treatment row:
   - First-line medicine with adult dose (Australian, TG/AMH style)
   - Procedure if one is used (e.g. drainage, cardioversion, excision, reduction)
   - Home remedy / self-care
   - When to refer
   If a condition truly has no standard GP treatment (e.g. needs a specialist), the row says the specific referral and urgency instead of a generic line.

2. **One combined "Treatment Extras" box** replacing the three separate small boxes (Procedures, Home Remedies, Home Care), in a compact multi-column layout:
   - Procedures (name, indication, key steps)
   - Home remedies / self-care
   - Home care & monitoring
   - **Special actions** — ready-made bundles shown when relevant: sleep hygiene, voice hygiene, bladder training, bowel routine, back care, eye/ear hygiene, skin care/emollients, diet & fluids, activity pacing, breathing exercises, pelvic floor, foot care, sick-day rules.

3. **Space saving:** rows shrink to fit content, empty sections are hidden, no repeated filler.

## How it is done (credit-free)

- A built-in library of standard treatments for the common GP conditions (several hundred, e.g. URTI, otitis media, GORD, UTI, gout, migraine, AF, asthma, eczema, depression…), matched to each differential by name.
- A built-in library of the special-action bundles, triggered by keywords in the sheet (e.g. insomnia/fatigue → sleep hygiene; hoarseness/laryngitis → voice hygiene).
- No AI credits used. Rare conditions not in the library show a specific "refer to X, urgency Y" line; these can later be filled with AI if you want.

## Technical details

- New `src/lib/standardTx.ts`: `{ match: RegExp, drug, dose, procedure?, home?, refer? }[]` and `specialActions: { key, triggers: RegExp, items: string[] }[]`.
- `ddxRows()` in `Sheets.tsx` falls back to `standardTx` when no sheet drug/procedure matches; filler string removed.
- `SheetTwo`: replace the 3-box grid with one `TreatmentExtras` section (4 columns, hidden when empty).
- Small test for the matcher (e.g. "Gout" → colchicine row; "Hoarseness" → voice hygiene).
