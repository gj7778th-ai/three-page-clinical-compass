# Fix flagged errors and check the Medicare items

## 1. P1485 flood-water wounds
- Replace the single regimen with Therapeutic Guidelines' split by water type.
- Fresh water (Aeromonas): ciprofloxacin 500 mg bd orally. Add doxycycline if there is soil contamination.
- Sea or brackish water (Vibrio): doxycycline 100 mg bd orally, plus ceftriaxone 1–2 g IV if severe.
- Severe or spreading infection: same-day hospital care.
- Children and pregnancy: alternatives such as trimethoprim–sulfamethoxazole.
- Keep the tetanus advice. Add tetanus immunoglobulin when vaccination is incomplete.

## 2. C222 bromocriptine
- Schedule: 2.5 mg orally twice daily for 2 weeks, then 2.5 mg once daily for 6 weeks.
- Give it with prophylactic-dose anticoagulation (enoxaparin).
- This is a specialist decision; it stops lactation.
- Note that the sheet's topic is peripartum cardiomyopathy. Its title stays as it is.

## 3. Medicare item numbers (P1833, P1800, P1113, P1843)
- Check each item against the current MBS Online schedule before changing it:
  - GPCCMP 965/967
  - Better Access mental health plans (2700–2717) and sessions per year
  - paediatric autism items 135/139
  - case conferences 735–758
  - carrier screening 73451–73453
  - health assessments 701–707 and 715
- Correct any number or rule that is out of date. Mark anything I can't confirm as "check MBS Online".

## 4. Afterwards
- Update the review list to show what was fixed and how each item was checked.
- Open each changed sheet in the app to confirm it shows correctly.

## Technical details
- The P1485 sheet is src/data/pres/1583.json. P1113 is 1293.json. P1833, P1800 and P1843 use the same file numbers.
- Edit only the affected fields. The "AI-drafted, unreviewed" label stays.
- C222 is src/data/cond/0222.json. Add a review note, because a recovered draft is being corrected.
