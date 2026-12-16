# Upgrade P241 "I have a new rash"

## Goal
Make the new-rash sheet a proper dermatology work-up: lesion description by PMSPETAL plus other rash mnemonics, and the differential split into red scaly and red non-scaly rashes, keeping the usual sheet layout and P241 number.

## Changes to the sheet
1. History (Step 2), kept in the usual order: SOCRATES adapted to skin (onset, itch/pain, spread, triggers, timing), then discriminating questions, then systems review.
2. Describe the rash - PMSPETAL (Primary lesion, Morphology/colour, Size and shape, Pattern/arrangement, Extent/distribution, Texture/surface (scale, crust), Associated secondary changes, Lesion border/edge), shown as a lettered table like other mnemonics.
3. Other mnemonics in a compact box: SCALDA (Size, Colour, Arrangement, Lesion type, Distribution, Additional features), DCM (Distribution, Configuration, Morphology), drug-rash timing, "fever + rash" checklist (meningococcal, measles, varicella, Kawasaki, toxic shock, SJS/TEN, DRESS), primary/secondary lesion glossary.
4. Differentials rebuilt as two tables, each with common / uncommon / rare / masquerades / not-to-be-missed:
   - Red scaly: psoriasis, eczema (atopic, contact, seborrhoeic, discoid), tinea corporis/cruris/capitis, pityriasis rosea, pityriasis versicolor, secondary syphilis, lichen planus, cutaneous lupus, actinic keratosis, Bowen disease, mycosis fungoides, pityriasis rubra pilaris, crusted scabies, drug eruptions (lichenoid).
   - Red non-scaly: urticaria, viral exanthems, drug exanthem, cellulitis/erysipelas, erythema multiforme, erythema nodosum, vasculitis/HSP, insect bites, rosacea, intertrigo/candida, fixed drug eruption, meningococcaemia, SJS/TEN, DRESS, Kawasaki, toxic shock, necrotising fasciitis.
   - Plus a short "other morphologies" row (vesicular/bullous, purpuric, pustular, nodular) pointing to their own sheets.
5. Investigations, management and all medicines per condition (every class, generic names, doses, child/pregnancy), GP domains, safety-net and references kept and expanded; flagged "AI-drafted, unreviewed".
6. One-page summary picks up the new questions-first order and both differential tables.

## Technical details
- Edit src/data/pres/0241.json only (history.mnemonic + new fields such as rashDescribe / variantDdx groups "Red scaly" and "Red non-scaly"); reuse existing renderers in the presentation sheet, adding a small mnemonic-box renderer if variantDdx groups cannot carry the two tables.
- Run checkSheet / import validator; browser-check /p/241 sheet and one-page summary.
- No catalogue or number changes.
