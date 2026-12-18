# Bring the chest pain (P1) layout to every clinical presentation

## What is wrong now
- Only chest pain (catalogue 26) uses the new layout. Every other clinical sheet still uses the old one.
- On the other sheets, only the order and titles of Steps 5–9 changed. Steps 1–4 and Steps 10–19 look as before.
- Coloured symbols, colouring of findings/signs/symptoms and the risk card were described in chat but never built.

## Goal
Every clinical (Type A) presentation opens in the same layout as P1, using the words already written on each sheet. No sheet content is rewritten, removed or renumbered, and no paid writing model is used.

## Steps
1. Make the P1 layout the reader for all clinical sheets
   - Where a sheet has no hand-written P1-style block, build one automatically from the sheet's existing fields.
   - Chest pain keeps its own hand-written block unchanged.
   - Sheets on the keep-original list, mental health, mixed and non-clinical sheets keep their present readers and only share the top banner.
2. Steps 1A and 1B on every clinical sheet
   - Well / unwell / emergency with symbols, the long arrow from 1A to 2A.
   - Emergency actions and transfer red flags visible; full ABCDE in the compact closed dropdown.
3. Steps 2A and 2B
   - Two opening questions with the patient's reply, then the sheet's own numbered questions with positive, negative and alternative cues.
   - SOCRATES shown for pain sheets only; other sheets keep their own grouping.
   - Background, risk-factor and medicine questions under 2B.
4. Steps 3 and 4
   - What to examine, the positive finding, what it suggests, limits.
   - Original accuracy table kept; no figures invented.
5. Steps 5–9
   - Same order as now, drawn in the P1 card style with taller numbered banners and symbols, so the change is visible.
6. Steps 10–19 and GP Domains
   - Decision pathway, five-group differential table, treatment table, procedures/home care, drug reference, then Steps 15–19 as separate cards, Domains without a number.
   - Where a sheet lacks a column (for example side effects or monitoring), show the existing text and leave the column out. Nothing is made up.
7. Colour and symbols everywhere
   - Coloured system and test symbols.
   - Colour and bold for conditions, symptoms, signs, abnormal results, medicines, doses, red flags, using each sheet's own terms. No yellow.
8. Risk card (Step 6)
   - Chest pain: add the 2025 Australian acute coronary syndrome pathway card only after checking each line against the published guideline; anything not confirmed is marked for your review.
   - Other sheets: show the sheet's own scoring tool; where none exists, show a three-level red / amber / green action card built from the sheet's own red flags, not-to-miss list and safety-net advice.
9. Checks before reporting
   - Automated check across all 2,377 sheets: every original step, table, medicine and reference still appears; original files byte-identical.
   - Open ten varied sheets on desktop and phone as owner and as a signed-out reader (pain, non-pain, child, women's health, skin, mental health, administrative, a keep-original sheet, a sheet with saved owner edits, chest pain).
   - Report exact counts: sheets on the new layout, sheets left on their own reader and why, any sheet that falls back.
10. Not published automatically; I tell you when it is ready to publish.

## Limits you should know
- This changes how sheets look and are organised. It does not add new clinical content to thin sheets; gaps stay visible as gaps.
- The detailed side-effect, interaction and funding tables on P1 were hand-written for chest pain. Other sheets show what they already hold.
- Two presentations have edits you saved on the site; those saved versions will be shown in the new layout and checked individually.

## Technical details
- `src/lib/masterTemplate.ts`: replace the fixed `MASTER_TEMPLATE_SHEETS` set with a rule (Type A and not in `keepOriginal.ts`), and add `deriveRedesign(p)` that maps `history.items`/`template.historyQuestions`, `conditionMgmt`, `drugs`, `findings`, `template.ddxRows` into the `Redesign` shape with optional fields.
- `src/components/MasterSheet.tsx`: accept derived blocks, make every `redesign` field optional, hide empty columns, keep chest-pain-only notes guarded by number.
- `src/routes/p.$num.tsx`: route Type A sheets to `MasterSheet` inside `SafeTop`, falling back to the present `SheetOne…SheetFour` on error.
- `src/lib/clinicalHighlight.ts`, `src/lib/clinicalIcons.ts`, `src/styles.css`: symptom/sign tokens and per-system symbol colours.
- New `RiskCard` in `MasterSheet.tsx` using existing `RiskAssessment` data, with the three-level fallback.
- Tests: extend `src/lib/chestPainFormatting.test.ts` pattern to a whole-catalogue preservation test and a derive test on five sheets; update `docs/templates/presentation-master-template.md` and the components guide rule.
