# Repair the outside edits, fix the failing checks, and finish Steps 11 and 13

## What I found

Between 14:40 and 22:21 (Melbourne time) on 28 December, twelve changes were pushed straight to the project from your GitHub account (gj7778th-ai), outside this chat. They touched 30 presentation sheets: P27–P52, P63, P64, P67 and P68.

| Finding | Count |
|---|---|
| New cells added (Step 11 clues, tests, findings, treatment; Step 13 medicines) | 9,236 |
| Existing filled cells overwritten with different wording | 432 on 22 sheets |
| ...of those, medicine or dose cells | 106 (61 treatment regimens, 45 Step 13 doses) |
| ...replacements much shorter than the original | 54 |
| ...replacements that dropped child or pregnancy dosing | 26 |
| Cells or rows deleted outright | 0 |
| New cells citing Crash Course or South African manuals as their source | 1,077 |

Examples of overwritten cells: fludrocortisone and propranolol regimens with child doses replaced by "specialist-selected" wording (P34, P35); the four heart-failure medicine groups with doses replaced by a one-line summary (P39, P42); adenosine third dose changed from "12–18 mg" to "12 mg" (P30).

Other problems from the same edits:
- 23 sheet files were re-saved in a different file layout, which breaks the check that sheets are never rewritten wholesale.
- A brand name was introduced on P42, against your generic-names rule.
- The reader copies were edited by hand instead of being rebuilt.
- Treatment sources for Australian doses now name a UK student textbook and South African manuals.

12 checks fail today. Five come from these outside edits. Seven are older and unrelated (three on Part 5 specialty sheets, one Part 4 procedure count of 443 against 444, one hidden-picture check, one step-number check still expecting Step 19 after the renumbering, one import check on sheet 1293).

Step 13 on screen shows only Drug, Indication, Side effects, Interactions and Monitoring. Dose, class, contraindications and PBS are stored on the sheets but not displayed.

## Plan

### 1. Repair the 30 sheets (nothing deleted)
- Restore the original wording in all 432 overwritten cells, so every dose, child dose and pregnancy note you had comes back.
- Keep the outside replacement text beside it in a review file, `docs/audits/outside-edits-overwrites-20261228.json`, with old and new wording side by side. Where the two differ in a number (such as the adenosine dose), list it at the top for your decision; I will not pick one silently.
- Keep the 9,236 added cells, but run each through the existing gate: wrong-topic guard, dose sanity, generic names only, no masquerade treatment. Cells that fail are moved to the review file, not shown.
- Relabel sources on the kept cells: Crash Course and South African manuals shown as "teaching comparison, not an Australian medicines source — check against Therapeutic Guidelines or the Australian Medicines Handbook".
- Remove the brand name on P42.
- Save the 23 reformatted sheets back in the standard layout and rebuild the reader copies with the project's own tool.

### 2. Fix the 12 failing checks at their cause
- The five from the outside edits clear once step 1 is done; the two treatment checks are updated only to recognise the new, labelled additions.
- Step-number check: update it to the current numbering (take-home points is Step 18).
- Part 5 specialty (3), Part 4 procedure count, hidden-picture and sheet 1293 import checks: find what changed in the content, fix the content where it is wrong, and report each one. No check is loosened just to pass. Parts 4 and 5 stay on hold; only what the checks point to is touched.

### 3. Step 11
- Table layout stays as built today: one table, Common, Uncommon and Not to be missed open; Rare and Masquerades closed until tapped.
- Refresh the gap audit after the repair and report counts per column and per chapter.
- Continue filling empty cells chapter by chapter with the project's own tool (append-only, each row filled separately, "no medicine indicated" stated with a reason, doses only from the Medication Reference or a checked Australian source, otherwise "Dose: see current Australian Medicines Handbook"). Cardiovascular and respiratory first, since those sheets were just touched.

### 4. Step 13
- Show the columns already stored: Drug and class, Indication, Dose, Contraindications, Side effects (serious ones in a crimson warning line), Interactions, Monitoring, PBS. Doses made prominent; phone layout keeps labelled stacked rows.
- List every medicine named in that sheet's Step 11 treatment cells in Step 13 too, so the two steps agree. Missing ones are added from the Medication Reference where a record exists; otherwise the row shows the medicine with "details: see current Australian Medicines Handbook" rather than invented text.
- Same gate and audit record as Step 11.

### 5. Checks before I report
- All project checks pass.
- P30, P34, P39, P42 and P49 opened on desktop and phone: restored doses visible, Step 11 groups behave, Step 13 columns readable, no sideways overflow from the tables.
- Report: cells restored, cells kept, cells withheld, remaining gaps per column, anything left for your decision.
- Nothing published.

## Possible blocker
Filling the remaining empty cells needs the writing tool, which stopped earlier today for lack of credits. Steps 1, 2, 4 (display) and 5 need no credits and will be done regardless; if writing is refused again I stop the filling and report the remaining counts.

## To prevent a repeat
The outside tool is writing directly into sheet files and bypassing the project's import and safety rules. I will add a check that fails when a sheet is saved in the wrong layout or an existing filled cell is changed without an audit record, so this is caught the next time.

## Technical details
- Baseline for restoring: commit 3f7f8d94 (last state before the outside edits); comparison is cell by cell, not a file revert, so later valid additions survive.
- New script `scripts/repair-outside-edits-20261228.ts`: dry-run default, restores changed non-empty leaves, re-serialises compact, writes the audit file; then `syncSheetAssets()`.
- Gate reused from `scripts/fill-step11.ts`; `applySupplement` already renders `ddxSupplement`.
- Step 13 columns in `src/components/MasterSheet.tsx` (Sec n="13"); MixedSheet Step 13 left as is.
- New guard test `src/test/sheetIntegrity.test.ts`.
- Rule added to root AGENTS.md: sheet JSON is changed only through project scripts with an audit record.
