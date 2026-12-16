# Plan: Current Medicare items + resume presentation writing

## 1. Medicare item update (health assessments, care plans, mental health plans)
- Check current MBS Online item numbers (face-to-face, video, phone) before editing anything.
- Update the Care Plans guide, the GP Atlas domain data and any sheets/worked examples that quote items.
- Cover: Health Assessments (701-707, 715 First Nations, 75+), GP Chronic Condition Management Plan (965/967 and telehealth equivalents) and the plan/team-care items they replaced, Mental Health Treatment Plans (2700-2717 and newer items), review items, and allied-health referral items.
- Retired items stay visible but marked "Retired - replaced by X (from date)", never shown as current.
- Each item cites MBS Online and lists its date checked.
- Add a small test that fails if a retired item appears labelled as current.

## 2. Resume presentation writing (cheapest option)
- Continue the existing generator with the low-cost ChatGPT mini model, no Astra.
- About 709 presentations still pending; write in resumable batches, check each one, register it as done.
- Keep the same sheet format: triage step, history, exam, causes coloured, all medicines by generic name with doses, GP Domains, pitfalls.
- Fix the earlier audit issues: missing internal numbers, empty medicine list (1283), duplicate titles.
- Report counts written, failed and remaining. Generation spends credits and stops if the workspace goes idle.

## Technical details
- Files: src/data/refs/care-plans.html, src/data/refs/gpatlas.json, other refs quoting items; new test next to existing tests.
- Generator: scripts/atlas/generate.py + validate.py + registry.json; output src/data/pres/NNNN.json.
