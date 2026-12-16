# Save the drafted psychiatry condition sheets into the app

## What you will get
- 13 psychiatry condition sheets drafted in chat become real pages you can open (C# numbers unchanged):
  C3496 Bipolar, C3562 Schizophrenia, C866 Acute psychosis with agitation, C3491 Generalised anxiety, C3605 PTSD, C3492 Panic disorder, C3543 OCD, C3511 Anorexia nervosa, C3514 Bulimia nervosa, C3513 Binge-eating disorder, C3512 ARFID, C3515 Pica, C3516 Conduct disorder.
- Each sheet uses the same layout as the existing condition sheets. They use mental health frameworks (MSE, risk, psychosocial), not ABCDE.
- Every medicine is listed by generic name only, with doses, adverse effects, interactions and monitoring.
- Evidence grades (GRADE A–D, NHMRC Levels I–IV, Practice Points) show in a distinct violet font on every condition sheet.

## Steps
1. Rebuild each sheet from its chat draft, shaped to the existing condition sheet format.
2. Save each sheet as its own file in the conditions data folder, so it is copied over and loaded on its own like the others.
3. Check that each sheet opens at /c/<number> and shows in the book and catalogue.
4. Add violet styling for evidence grade labels on condition and presentation sheets.
5. Add a small test that all 13 sheets exist and load, and that grade labels get the violet style.
6. Save the changes to project history.

## Technical details
- Files: src/data/cond/<n>.json, matching the src/data/cond/0001.json format. No imports or globs; the existing sheet-assets plugin builds the manifest.
- Grade styling: a semantic `--evidence` colour token in src/styles.css, applied where grades render (evidence badge or text in Sheets/conditionSheets).
- Clinical content stays as drafted. It still needs clinical review before you rely on it.
