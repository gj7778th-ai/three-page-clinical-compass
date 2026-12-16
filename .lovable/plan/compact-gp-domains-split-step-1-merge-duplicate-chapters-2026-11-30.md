# Compact GP domains, split Step 1, merge duplicate chapters

## 1. Shorter, compact "GP Domains & Consultation Checklist" (page 5 of every presentation)
- Essential rows stay visible as a tight two-column list (domain name + one-line action), smaller row height, no table borders.
- Preferable domains collapse by default: show only the triggered ★ rows as small chips; a "Show all preferable (n)" button expands the rest.
- Health checks / care plan / immunisation / screening / GP aids lines merged into one wrapped line of labelled chips.
- The 10-point safety check becomes a single row of compact tick-boxes; the footnote shortened to one line.
- Same content, roughly half the vertical space.

## 2. Step 1 split into Step 1A and Step 1B (page 1)
```text
Step 1A  Patient looks well / stable  → Go to Step 2 (complete history)
Step 1B  Patient looks unwell / unstable → Start ABCDE
         compact A-B-C-D-E grid (letter + 1 short line each)
         "Call 000 / transfer if ANY" as one line of chips
```
- 1A shown first (one line), 1B below as a compact block; the tab buttons are removed.
- ABCDE rows truncated to one line each in a 2-column grid; full detail kept in print.
- Non-clinical / mental-health sheets unchanged (no ABCDE, per rules).

## 3. Merge duplicate Part 1 chapters
- Chapter 38 "Preventive Care: Health Checks, Care Plans, Immunisation & Screening" and chapter 70 "Health Assessments & Care Plans" cover the same ground; merge 70's items into 38 as a sub-group "Health assessments & care plans", and drop the separate chapter 70.
- All P and S numbers and links stay unchanged; only the chapter grouping changes.
- If you meant the Physical Examination chapter (2) with chapter 69 "Physical Signs", the same merge approach applies instead.

## Technical details
- `src/components/ConsultDomains.tsx`: compact layout, preferable collapsed by default.
- `src/components/Sheets.tsx` SheetOne: replace well/unwell tabs with Step 1A / 1B sections.
- `src/routes/book.tsx`: render CARE skill topics inside the Preventive Care chapter via GUIDE_HOME-style mapping in `src/lib/chapters.ts`; S numbers still computed from the full skills list.
- Update AGENTS.md book-parts rule; browser-check one presentation and /book.
