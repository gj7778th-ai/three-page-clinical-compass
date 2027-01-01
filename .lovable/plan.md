# Steps 11 and 13 – fewer columns, mechanism added, safety details stacked

Applies to Part 1 clinical presentation sheets (the chest pain layout). Administrative, mixed and mental health sheets, Part 4 and Part 5 stay as they are. No dose, medicine, diagnosis or original wording is changed or removed – only where it is shown.

## Step 11 – Differential diagnoses, investigations and management

Now: 9 columns (Condition · Features · Investigations · Initial management · Medication · Adult dose · Common side effects · Contraindications and cautions · Disposition).

After: 6 columns.

```text
| Condition | Pathophysiology | Cardinal features | Investigations → | Initial management            | Disposition |
|           |                 | and clues         | expected findings|                               | follow-up   |
|           |                 |                   |                  | First steps (existing text)   |             |
|           |                 |                   |                  | MEDICINE  – dose (prominent)  |             |
|           |                 |                   |                  |  Side effects: ...   (small)  |             |
|           |                 |                   |                  |  Contraindications: ... (small)|            |
|           |                 |                   |                  |  Monitor: ...        (small)  |             |
```

- New Pathophysiology column beside each condition: a short mechanism line (1–2 sentences).
- The four separate columns (Medication, Adult dose, Common side effects, Contraindications and cautions) are removed as columns. Everything in them moves into Initial management: each medicine with its dose on the main line, then its side effects and contraindications/cautions underneath in smaller type.
- Labels are colour coded: medicine names green (existing), dose bold, "Side effects" rust, "Contraindications" crimson, "Monitor" blue. No yellow.
- Groups A–F, the red-flag marking, closed-by-default Rare and Masquerades, and the phone card layout stay.

### Where the pathophysiology text comes from
- Only 3 presentation sheets carry a pathophysiology field today, so most rows have none yet.
- Stage 1 (this build): chest pain (P1) rows written and source-checked by hand as the model; other sheets filled where a condition in the book has the exact same name and already has a pathophysiology section (whole-name match only, first sentences, no loose matching).
- Stage 2 (later, chapter by chapter): remaining rows written at development time with the existing Step 11 filling script and checks. This joins the "Bulk Step 11 writing" task already waiting on credits.
- Until a sheet has at least one mechanism line the column is not shown on it, so no sheet gets an empty column. Masquerade rows get mechanism text but still no new treatment.

## Step 13 – Drug reference

Now: 7 columns (Drug and class · Indication · Dose · Contraindications · Side effects · Interactions · Monitoring).

After: 3 columns.

```text
| Drug and class | Indication | Dose and safety                          |
|                |            | DOSE (large, prominent)                  |
|                |            |  Contraindications: ...  (small, crimson label)
|                |            |  Side effects: ...       (small, rust label)
|                |            |  Serious: ...            (small, crimson)
|                |            |  Interactions: ...       (small, crimson label)
|                |            |  Monitoring: ...         (small, blue label)
```

- All existing text is kept; empty items are simply not listed.
- High-risk interactions panel, special populations and the prescribing note under the table are unchanged.
- Section title updated to match.

## Checks before reporting done
- Test: for chest pain, asthma and a derived sheet, every medicine, dose, side effect, contraindication, interaction and monitoring phrase shown before is still shown after (extends the existing rollout and merged-management tests).
- Test: Step 11 has no Medication/Adult dose/side-effect/contraindication header cells; Step 13 has three.
- Test: pathophysiology fills only exact-name matches and never crosses rows.
- Browser check at desktop and phone width signed out: both tables readable, no sideways overflow, no owner tools shown.
- Nothing published automatically.

## Technical details
- `src/components/Step11Matrix.tsx`: add optional `pathophysiology` to `Row`; in `merged` mode drop the four `<td>`s and render treatments as a stacked block inside the Initial management cell; column rendered only when any row has text.
- `src/lib/mergedManagement.ts` / `presentations.ts`: carry `pathophysiology` through `DiagnosticRow` and `DdxSupplement` (rowKey-addressed, first same-name row only, per src/lib/AGENTS.md).
- New build-time script producing a small per-sheet supplement from `src/data/cond` exact-name matches (deterministic, audit JSON in docs/audits); sheet JSON bytes untouched for keep-original sheets.
- `src/components/MasterSheet.tsx` Step 13: merge five cells into one "Dose and safety" cell for `p.drugs`, `r.drugRef` and `named` rows (colSpan adjusted).
- `src/styles.css`: `.cp-safety` small lines with coloured labels; widths for 6-column `cp-merged-management`; print and ≤640 px rules.
- Update memory rule "Step 11 decision matrix" and the Step 11 AGENTS line to the new column set.
- Other layouts' Step 12/14 tables (Sheets.tsx, MixedSheet.tsx) are not touched.

## Optional ideas
- Apply the same stacked "dose and safety" cell to the older layout's drug table.
