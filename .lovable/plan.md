# Remaining mixed sheets and safeguarding sheets in the three-part layout

## Goal
Finish the mixed clinical and administrative group, and show the physical and mental health examination on the 34 domestic violence and safeguarding sheets, using each sheet's own wording. No AI writing, no sheet files rewritten, no numbers or links changed, nothing published.

## What is in place now (checked)
- 119 mixed sheets already open in the three-part layout.
- Safeguarding sheets are deliberately held on the previous layout, which hides their examination steps.
- All 34 safeguarding sheets already contain examination content (for example P1219 has neck and throat, head and eyes, musculoskeletal, neurological and mental state, and forensic photo documentation).

## Step 1 — Confirm the lists
- Re-check the 11 remaining report and clearance sheets (1004, 1014, 1403, 1420, 1412, 1417, 1419, 2593, 2755, 1423, 1424) and the 34 safeguarding sheets against their titles and content before moving any of them.
- Any sheet that turns out to be a pure ethical dilemma stays where it is and is listed with the reason.

## Step 2 — Add the 11 remaining mixed sheets
- Place each into its matching existing group (fitness for work, insurance and compensation, Centrelink and disability, certificates).
- Same three parts as the other mixed sheets.

## Step 3 — Safeguarding sheets: three-part layout with full examination
New group "Domestic, family violence and safeguarding assessment":

```text
Part 1  Safety, authority and duties
        immediate safety, who is present, confidentiality limits,
        reporting duties, emergency features
Part 2  Targeted clinical assessment
        focused history (the sheet's own safety questions)
        physical examination and positive findings
        mental state examination and risk of self-harm
        tests and conditions to consider
Part 3  Decision, documentation and referral
        safe record wording, safety planning, referrals,
        follow-up and safety-netting
```

- Emergency features stay at the top of Part 1, in red.
- Mental state items found inside a sheet's examination are shown under their own "Mental state examination" heading; nothing is invented where a sheet has none.
- No SOCRATES and no generic disease template. Emergency ABCDE appears only where the sheet itself already has it (for example strangulation on P1219).
- Ethical dilemma sheets stay on their own format.

## Step 4 — Complete assessment pathway on every mixed sheet
- Where a sheet has no written decision pathway, build the Part 3 pathway from that sheet's own duties, criteria, actions and follow-up, in order.
- Where a sheet genuinely lacks content for a section, leave the section out and list the gap in the audit report for owner writing. No borrowed or generic text.

## Step 5 — Checks
- Preservation check: everything the previous layout showed must still be shown, for every moved sheet.
- Confirm clinical, non-clinical, mental health and keep-original sheets are unchanged.
- Open on desktop and phone: P1219, P1221, P1316, P1668, P1676, P2607, plus three of the 11 added sheets; show screenshots.
- Run the focused tests and the build check; read and act on the three outstanding minor review findings.

## Step 6 — Report
- Audit report with every sheet moved, its group, sheets left alone with reasons, and content gaps.
- Update the roadmap, the saved project rule (safeguarding sheets now show examination) and save the work to project history.

## Technical details
- `src/lib/mixedSheets.ts`: extend `MIXED_GROUPS`; replace `NOT_MIXED`/safeguarding exclusion with a `SAFEGUARDING_GROUP` returned by `mixedGroup`.
- `src/components/MixedSheet.tsx`: safeguarding part titles, emergency block from `triage.call000`, split of examination rows whose `area` matches a whole-term mental-state pattern, fallback pathway assembled from `template.duties`, `template.actions`, `followUp`.
- `src/routes/p.$num.tsx`: routing already follows `isMixedSheet`; verify only.
- `src/test/mixedSheets.test.tsx`: extend the preservation comparison and add group membership tests.
- `src/components/AGENTS.md`: one-line rule update. Memory: `rules/non-clinical.md` note.
