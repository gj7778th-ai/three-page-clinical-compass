# Build the pending chapters and fixes

All work is static (no AI credits), using the existing sheet format, generic drug names (brand names only for vaccines), and Australian sources.

## 1. Fixes to existing sheets
- Fill the empty rows in focused and complete histories (read both the old and new question fields so no row is blank).
- Remove aggressive font shrinking so pages 1, 3 and 4 read like page 2.
- Rename the "18 GP Domains" label to "GP Domains".
- Strip trade names from drug lists (except vaccines).
- Add "Is the patient trying to tell me something?" as the fourth ICE question.

## 2. Reorganise Chapter 24
- Move substance-use items to Addiction Medicine, sleep items to Sleep Medicine, and other misfiled items to their specialty chapters; keep core psychiatry in Psychiatry. No duplicates.

## 3. New Part 3 reference chapters (each its own page, linked from the home page)
- Immunisations by age group (indications, side effects, contraindications, AU brand names)
- Therapeutics (how drugs work, classes, system-wise uses, doses, side effects, contraindications, interactions)
- Polypharmacy and medication review (tools, worked examples, review template)
- Aboriginal and Torres Strait Islander health
- Health assessments and care plans, incl. mental health plans and FPS worked examples
- Rural and remote medicine (resource limits, retrieval, "Doctor, I have..." presentations)
- Trauma and initial management
- Domestic violence, child and elder abuse
- Sleep medicine (snoring, OSA, insomnia, microsleeps, narcolepsy, parasomnias, paediatric sleep)
- Older adults: geriatric presentations, memory testing, capacity, advance directives, DNR, palliative care, driving over 70
- Latest drug releases and new procedures/protocols
- Expanded occupational medicine: zoonoses, high-pressure injection, road burns, construction falls, chemical skin/eye burns, whiplash, workplace abuse/stress, work-relatedness decisions

## 4. New chapters in the catalogue
- Add chapter entries and topic lists for: Sleep Medicine, Abuse and Violence, Older Adults and Palliative Care, Rural Medicine, Trauma, Aboriginal Health, plus the specialty chapters listed earlier (military, diving, wilderness/altitude, aviation, marine, addiction, BBV/HIV, regenerative, functional, metabolic, dietetics, sports, allergy/immunology).
- The six high-risk "Doctor, I..." presentations (weight loss with high sugar, night sweats with negative FOBT, breathlessness after knee replacement on warfarin, depressed daughter refusing hospital, long ED wait, person on bridge, painful hands with palpitations).

## Technical details
- Reference pages as static HTML in src/data/refs/*.html served by the existing /ref/$slug route; topics registered in src/lib/chapters.ts and catalogue.json.
- History fallback in HistoryFull.tsx (question ?? detail); FitSheet minimum scale raised.
- Trade-name cleanup via a one-off script over standardTx.ts and sheet JSON.
- Writing full sheets for the 773 remaining presentations needs AI credits; that stays paused until credits are available.
