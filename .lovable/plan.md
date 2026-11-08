# Make "Looks unwell / Looks well" real clickable tabs

## Where it is now
Step 1 sits at the top-left of page 1 of each presentation sheet, as two coloured labels (red "Looks unwell / unstable", grey "Looks well / stable"). They are not clickable, and on a small phone screen the page shrinks so they are easy to miss.

## What will change
1. Step 1 becomes two large tabs at the very top of page 1:
   - **Looks unwell / unstable** (red) opens Step 2: ABCDE checklist, call 000 / get help, first actions for this presentation, transfer criteria. It lists the presentation's own red flags.
   - **Looks well / stable** (green, open by default) shows Step 3: discriminating questions, then focused history, exam and selective tests (the current sheet content).
2. When printing, both are shown so the paper sheet stays complete.
3. Admin, ethical and work/insurance sheets still hide Step 1.

## Technical details
- `SheetOne` in `src/components/Sheets.tsx`: replace the pills with a small tab control (local state); Step 2 panel built from `p.redFlags`/emergency fields plus a fixed ABCDE list.
- `print:` styles show both panels.

---

# Merge the two GP domains panels into one

## Where it is now
The end of each sheet has two separate panels that overlap:
- **13. GP Domains**: sheet-specific health checks, care plan, immunisation, screening, population health, depression screening, GP aids.
- **Complete GP Consultation – Domains Checklist**: a 7-step cascade, groups A–F and a 10-point safety check.
Prevention, screening and immunisation appear in both.

## What will change
One panel, **"13. GP Domains & Consultation Checklist"**, following the order of a consultation:
1. Top row: the 7-step cascade (Safety → Assessment → ICE → Background → Prevention → Management → Safety-net).
2. A. Clinical assessment
3. B. Patient-centred care (ICE, shared decisions, psychosocial, cultural safety)
4. C. Prevention & long-term care: the sheet's own health checks, care plan, immunisations, screening, population health, depression screening (replaces the generic lines)
5. D. Safety, ethics & legal
6. E. Coordination & continuity (referral, follow-up, safety-net from the sheet)
7. F. Closure, plus GP aids (calculators and scores) and the 10-point safety check on the right
Generic text is used only when the sheet has nothing of its own. Admin and ethical sheets still hide clinical groups.

## Technical details
- `ConsultDomains` takes over `p.gpDomains` content; delete the separate section 13 block in `Sheets.tsx` and render the merged panel in its place.
- Add the task to `roadmap.md`.
