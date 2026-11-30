# Sheet fixes: differentials, GP domains, page 5 clipping

## 1. Differentials grouped by likelihood
- Page 1 "What It Can Mean – Differentials by Variant": each variant's causes are currently split on commas into one plain dot list. Instead, sort each variant's causes under three coloured sub-headings — **Common causes** (green), **Less common causes** (orange), **Rare / must not miss** (red) — by matching each cause against the sheet's own common / less common / rare lists. Causes not found in any list go under "Other causes" (grey).
- Only the causes are bulleted; headings, labels and the "clue" column stay plain text.
- Page 3 "Differential Diagnosis" keeps its three coloured columns; the red ✚ marker is replaced with a small dot in each column's own colour so it reads as a clean bullet list.

## 2. Essential and Preferable GP domains, both collapsible
- Essential domains get the same detail table as Preferable (Ask / Assess-act / Document columns).
- Both sections start collapsed showing a one-line summary, each with its own "Show all essential (n)" / "Show all preferable (n)" button.

## 3. Take-home points and references no longer hidden
- Cause: page 5 resizes its text only when first drawn; opening the domains tables later makes the page overflow and the bottom (take-home points, references) is cut off.
- Fix: the page re-fits whenever its contents change size, growing taller if needed so nothing is clipped.
- References get a slightly larger, readable size.

## Technical details
- `src/components/Sheets.tsx`: variantDdx renderer grouping via a helper `groupByLikelihood(causes, p.differentials)` (word-overlap match); FitSheet adds a ResizeObserver/MutationObserver to rerun `fit()`.
- `src/components/ConsultDomains.tsx`: `showEssential` state + `DomainTable` for essential rows.
- `src/styles.css`: `.ddx-group` heading colours; bullets coloured per column.
- Check in the browser on /p/1 and a long sheet: groups render, both toggles open, take-home and references visible after expanding.
