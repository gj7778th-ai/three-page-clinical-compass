# Wire the new Step 5–9 sequence into the shared presentation template

## Scope
Change the existing clinical rendering paths, not regenerate the 2,377 presentation JSON files. Inspection confirmed that chest pain (P1, catalogue 26) uses `MasterSheet.tsx`, while other clinical sheets use `SheetExam` in `Sheets.tsx`. Both currently display the old order; `investigationSplit.ts` exists but is not wired into either reader.

Apply the new sequence wherever clinical investigation sections are rendered, including the clinical portion of mixed presentations. Leave administrative/non-clinical layouts and category-specific omissions intact. Preserve presentation IDs, saved edits, permissions, images, medication content, all other steps and Step 10's decision pathway.

## Required sequence
| Step | Heading | Existing content to show |
| --- | --- | --- |
| 5 | Immediate & Bedside Office Tests | Office/bedside investigation rows; existing indicated ECG findings, patterns, reference and tracings |
| 6 | Clinical Risk Stratification & Scoring Tools | Existing presentation-specific risk tool and its actions, with its setting limitations |
| 7 | Further Investigations & Outpatient Workup | Further laboratory, formal imaging, specialist and hospital investigation rows; retain urgency and setting in the original wording |
| 8 | Pathology – Positive Results & Diagnostic Cutoffs | Existing positive pathology results, units, interpretation and sourced cutoffs |
| 9 | Imaging – Positive Signs & Radiological Findings | Existing positive imaging findings, interpretation and diagnostic-accuracy provenance |

Step 7 includes hospital investigations, not only outpatient tests. The heading must never imply that suspected acute coronary syndrome or another emergency can wait for outpatient testing. Risk assessment at Step 6 must not imply that a score can be completed before the ECG/troponin information it requires is available.

## Implementation
1. Record a before-change checklist of the numbered sections, investigation rows, risk tools, ECG content and images in both readers. Inspect category-specific rendering and the effective chest-pain content, including the saved-override mechanism.
2. Adapt `investigationSplit.ts` to the new Step 5/7 destinations and shared Step 5–9 headings. Preserve row objects and their original wording. Review obvious classification exceptions: bedside ultrasound versus formal ultrasound, combined office/laboratory rows, and scales/questionnaires versus physical tests. Flag ambiguous rows rather than silently rewriting clinical content or dropping them.
3. Wire the same partition into both clinical readers. Move the existing ECG block inside Step 5 when indicated; move risk tool plus actions to Step 6; show further investigation rows in Step 7; move pathology and imaging interpretation to Steps 8 and 9. Keep interpretation tables separate from the test-ordering rows. Keep every source row available without creating duplicate investigation cards.
4. Keep numbered headings present for applicable clinical sections with no supplied content, using a brief source-content notice rather than fabricated tests or scores. Do not impose clinical sections on advisory/request layouts that intentionally omit them. Flag missing or potentially mismatched risk tools for owner review; do not replace them with invented validated scores.
5. Update step symbols, master navigation and any existing step-number references affected by this move. Preserve compact styling, tall banners, colours, expandable controls and owner picture tools. Attach existing investigation pictures to the appropriate investigation/imaging section without deleting assets.
6. Update template documentation and the structural audit script to describe Steps 5–9 accurately. Report structural coverage separately from individual clinical review; do not carry forward unsupported claims of clinical verification.

## Checks
- Add tests for shared headings, office/further partitioning, row preservation, ambiguous classifications, selective ECG rendering and the new order in both readers.
- Retain and run chest-pain preservation tests and relevant category tests using the existing test command with no more than two workers.
- Browser-check chest pain, abdominal pain, another cardiovascular presentation and a routine noncardiac presentation on desktop and mobile. Check headings in order, the actual rows inside each card, Step 10 and Steps 15–19, navigation, collapse controls and retained images. Verify an administrative/mixed example stays appropriate.
- Read the build check after the final edits; resolve errors before reporting completion.
- Commit the targeted changes. Do not publish automatically.

## Completion report
Give exact changed files, structurally covered presentation count, individually checked presentation IDs, test/browser results and unresolved content-classification or clinical-review flags. This is shared-template wiring, not a rewrite or clinical validation of every presentation. No AI content-generation calls or mass JSON regeneration are needed; development credit consumption cannot be guaranteed in advance.
