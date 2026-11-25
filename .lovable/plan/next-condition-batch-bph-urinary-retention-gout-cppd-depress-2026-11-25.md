# Next condition batch: BPH/urinary retention, gout/CPPD, depression

## What you will get
Three full condition sheets, saved in the app under Conditions (not just in chat), in the same multi-page layout as the existing condition sheets:

1. Benign prostatic hyperplasia (BPH) and acute urinary retention
2. Gout, pseudogout and calcium pyrophosphate deposition (CPPD)
3. Major depressive disorder and treatment-resistant depression (follows the mental health format: MSE, risk assessment and psychosocial approach, with no ABCDE)

## Each sheet includes
- Every other name, synonym and historical eponym
- Australian diagnostic criteria, normal ranges and cut-offs (e.g. prostate volume, post-void residual, serum urate target, PHQ-9 bands), and key test or imaging findings
- All possible causes and differentials: common, uncommon, rare, masquerades and not-to-be-missed
- All medicines across every class, using generic names only, with adult, child, pregnancy and IV doses, adverse effects, interactions and monitoring
- GP domains: care plans (965/967), health checks, screening, immunisation and safety-netting
- GRADE A–D and NHMRC Level I–IV evidence grades in the distinct violet font
- Citations from RACGP, AJGP, Therapeutic Guidelines, AMH and other Australian sources, written in our own words

## Technical details
- Add 3 JSON files under src/data/cond/, matching the existing schema, and link them to their entries in the condition catalogue. Existing C# numbers stay the same.
- Grades get their colour from the existing evidence styling.
- Check that the sheets open in the preview and that the build passes.
