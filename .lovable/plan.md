# Refinement instructions, then the P1 layout on every clinical presentation

## What you will get

1. The five refinements in your uploaded instructions, applied across the atlas.
2. The chest pain (P1) layout on every clinical presentation in one pass, each sheet using its own existing wording, with its P number and web address unchanged.

No AI writing is used anywhere in this work. No sheet text is rewritten, and nothing is published.

## Which sheets change

Counted today from the 2,377 presentation sheets:

| Group | Sheets | What happens |
|---|---|---|
| Clinical (Type A) | 1,992 | Move to the P1 layout (chest pain and asthma already there) |
| Semi-clinical (Type B) | 125 | Unchanged, keep their adapted layout |
| Non-clinical, administrative, ethical (Type C) | 233 | Unchanged, no triage or ABCDE |
| Mental health assessment sheets | 15 | Unchanged, keep the mental state and risk layout |
| Keep-original sheets you listed on 15 Dec | 12 | Unchanged |

Six clinical sheets have no detailed history question list. They still move to the P1 layout, with their existing history shown in the History step; none is left empty or padded with generic questions.

## Part 1 — Refinements from your instructions

1. **Step 1A / 1B arrows.** Replace the fixed arrow offsets with positions that follow the cards, so the red arrow always sits beside the Step 1B heading and the green arrow leads to Step 2A, whatever the text length, screen width or open dropdowns. Checked on short, long and expanded Step 1A cards, desktop and phone.
2. **Device and proprietary names.** Keep recognised names for inhaler devices, implants, injection devices, glucose meters and named test platforms wherever the sheet already has them (generic first, brand in brackets). Ordinary medicines stay generic. No brand name is added that is not already in the sheet's own text.
3. **Positive examination findings in crimson.** The whole finding wording is coloured, in examination steps, the signs table, dropdowns and summaries on every P1-layout sheet. Normal and negative findings stay in standard text.
4. **Whole clinical names highlighted.** Highlighting takes the complete name (for example Guillain–Barré syndrome, polycystic ovary syndrome, carpal tunnel syndrome, Horner syndrome) rather than a fragment.
5. **Exact term matching.** Every place where content is attached to a sheet by matching words is audited and moved to whole-word, whole-term matching: the differential table builder, evidence grades, examination sign accuracy rows, automatic picture links, the specific GP domain rules, the medicine cross-check and Book search. Short fragments (BIN vs binocular, tension vs hypertension, optic vs optic neuritis, renal vs renal calculi) can no longer pull in another condition's questions, tests or treatment. Ambiguous short terms attach nothing.
6. **Quality check.** A scan across all sheets lists any place where the old and new matching give different results, so every changed attachment is visible and reviewed, not silently altered.

## Part 2 — P1 layout on all clinical sheets

Each clinical sheet is laid out from the content it already holds:

```text
Top banner, key objectives, opening orientation
Step 1A  Well / unwell triage  + red / amber / green action card   (sheet's own safety-net lists)
Step 1B  ABCDE, compact and closed by default                     (sheet's own ABCDE)
Step 2A  Opening two questions, then grouped history with cues     (sheet's own questions)
         "Additional questions" dropdown for any remaining ones
Step 2B  Risk factors
Steps 3–4   Examination, positive findings in crimson, signs table
Steps 5–9   Bedside tests, risk, investigations, pathology, imaging
Step 10  Decision pathway
Step 11  Differential table (5 groups × 5 columns)
Step 12  Management table       (sheet's own medicines, doses and cautions)
Steps 13–19 Procedures and home care, medicine reference, special groups,
            prevention, education, follow-up, referral, safety-netting
GP domains, checklist, take-home points, references
```

Rules that hold for every sheet:

- Wording, doses, tables and references come only from that sheet. Nothing is borrowed from chest pain or asthma.
- SOCRATES appears only on pain presentations; other sheets use their own history grouping.
- A step with no content on a sheet is left out, not filled.
- The ECG note appears only where the sheet already has ECG content.
- Chest pain and asthma keep their hand-built versions exactly as they are now.
- Your saved edits on any sheet continue to show.
- Owner Edit, Hide/Show and picture tools stay; readers get no editing tools.

## Checks before I report it done

1. Preservation: for every one of the 1,992 sheets, an automatic check confirms every history question, examination item, investigation, differential, medicine, dose, referral, safety-net line and reference in the source appears on the laid-out sheet. Any sheet that fails stays on its current layout and is listed for you by P number.
2. Source files: the presentation files are not modified; a check confirms they are byte-for-byte the same as before.
3. Numbers: P numbers, links, Prev/Next and Book listings compared before and after.
4. Running app, desktop and phone: a sample from every chapter (at least 40 sheets, including a pain, a non-pain, a paediatric, a skin and an emergency presentation), plus one sheet from each unchanged group to confirm it did not move.
5. Arrows, crimson findings, device names and whole-name highlighting checked on the sample.
6. Existing tests plus new ones for the matching rules and the layout rules.

## Technical details

- Layout is derived when the sheet opens (`deriveRedesign` in `src/lib/masterTemplate.ts`) from existing fields: `template.safetyNet` → action card, `triage.abcde` → Step 1B, `template.historyQuestions` + `openingQuestions`/`discriminators` → Step 2A, `conditionMgmt` + `drugs` → Steps 12 and 14, `template.ddxRows` → Step 11. A hand-written `redesign` block (catalogue 26, 62) takes precedence. No JSON in `src/data/pres` or `public/data` is rewritten.
- `usesMasterTemplate` changes from a fixed set to: Type A by `classifyPresentation`, not in `KEEP_ORIGINAL`, no `mentalHealthAssessment`, and passing the preservation check; `p.$num.tsx` routes on that.
- `MasterSheet.tsx`: chest-pain and asthma-only branches become data-driven (present field → render), with the two hand-built sheets guarded as now.
- Arrows: CSS grid/anchor alignment in `src/styles.css` replacing the fixed `margin-top: 27px`.
- Matching: shared whole-term matcher in `src/lib/` used by `highlight.ts`, `evidence.ts`, `diagnosticAccuracy.ts`, `gpAtlas.ts`, `masterTemplate.ts` (`missingFromReference`), `scripts/match-plates.mjs` and the Book search; multiword condition names matched longest-first.
- First step of the build: read saved owner edits on presentations from the backend to confirm they overlay correctly on the derived layout (not yet confirmed).
- Audit report in `docs/audits/`, `AGENTS.md` master-template rule updated, roadmap updated.
