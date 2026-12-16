# Age and sex variants on clinical sheets, where they matter

Many sheets already have a "What It Can Mean – Differentials by Variant" table (variant, likely causes, key clue). Most variants describe the symptom pattern (e.g. "Irregular", "Exertional"). This adds age- and sex-specific rows only where they change the likely causes.

## What gets added (adaptive)
- Rows are chosen per topic, never a fixed set: e.g. infant/child, adolescent, adult woman, adult man, pregnancy or postpartum, older adult (65+), and where relevant post-menopause, Aboriginal and Torres Strait Islander people, or rural patients.
- A row is added only when the causes, red flags or first test genuinely differ for that group; topics where age/sex make no difference get none.
- Each row: group, the causes that become more or less likely (named from the sheet's own differentials where possible), and the clue or first action.
- Existing variant rows stay unchanged; new rows are appended after them, marked by a small "Age / sex" label.
- Not added to non-clinical, administrative or ethical sheets; mental health sheets use age-specific risk and capacity notes instead of causes.

## Order
1. Sheets now being rewritten: the running sheet writer adds the rows as it goes (no extra writing call).
2. Sheets already rewritten and older sheets: a separate pass, priority chapters first, sharing the same writing credit and stopping cleanly when it runs out.
3. Each batch is checked (rows must match the topic, no cross-topic causes, generic medicine names only) and saved when it finishes.
4. Check a sample in the app on desktop and phone width.

## Technical details
- Data: append to `variantDdx[]` with `kind: "age-sex"`; Sheets.tsx shows the label; same table, no new page.
- Writer: add the instruction and a validator in scripts/template-rewrite.mjs (rows only for groups that alter ddx; ddx names must appear in or relate to the sheet's differentials); new `--variants-only` mode for already-done sheets writing to drafts, merged by merge-template-batch.mjs with exclusive append.
- Test: a small test that merging keeps existing variant rows unchanged and skips non-clinical sheets.
