# Make every drug name green

## Why some are still plain
Green currently only finds doses and the few medicines listed in the sheet's own medicines table. Drug names inside "Standard:", "All drug options:", "Medicines:" text in the extra differential rows, and medicines in home remedies or special-population advice are missed (e.g. furosemide, spironolactone, hydroxychloroquine, rituximab).

## Fix
1. Build one built-in Australian medicine name list (several thousand generics and common brands) from the medicine text already in the app, plus drug-name endings (-olol, -pril, -sartan, -statin, -mab, -nib, -azole, -cillin, -mycin, -prazole, -tidine, -gliptin, -gliflozin, -glutide, -parin, -xaban, -triptan, -setron, -oxetine, -azepam, -done, etc.).
2. Colour every match green, together with its dose, everywhere drugs are written: treatment table, extra differential rows (Standard / Medicines / All drug options), medicines page, home remedies, special populations, condition write-ups and admin sheets.
3. Keep drug classes (e.g. "SSRI", "beta-blocker", "ACEi") in blue; keep the rest of the text black.

## Technical details
- New `src/lib/drugNames.ts`: static name set + suffix regex; `GreenDrugs` moves to `src/components/GreenDrugs.tsx` and uses it (plus a blue pass for class words).
- Apply `GreenDrugs` to the Standard/All drug options/Medicines strings at Sheets.tsx line ~274 and other text cells listed above, and to condition pages.
- Add a test: "furosemide 20–40 mg", "Maltofer", "rituximab", "semaglutide" are detected; "patient", "monitor" are not.
- No AI calls, no credits.
