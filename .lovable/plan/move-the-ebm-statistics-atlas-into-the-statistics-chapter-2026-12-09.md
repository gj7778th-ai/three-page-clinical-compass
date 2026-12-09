# Move the EBM & Statistics Atlas into the Statistics chapter

## What changes for readers
- **GP Aids page:** the "EBM & Statistics Atlas" app tile is removed from the Goodies panel there, along with the line saying "EBM 1–12 now sit in…".
- **Book → Medical Statistics & Evidence-Based Medicine chapter:** a second link sits under the full chapter link: "🧮 EBM & Statistics Atlas – calculators and practice (2×2 tables, likelihood ratios, NNT/NNH, pre/post-test probability)". It opens in a new tab.
- **Statistics chapter page:** the same Atlas button sits at the top of the chapter, so the calculators are one tap from the text.
- **EBM 1–12 cards:** they already sit in the Statistics chapter. Their "back" link and heading label will point to the Statistics chapter instead of GP Aids. Their web addresses stay the same so old links still work.
- **Front page Goodies panel:** the Atlas stays there with the other apps (say if you want it removed there too).

## Technical details
- `src/lib/goodies.ts`: add an optional `hideOnGpAids` flag on the EBM Atlas entry, and give `GoodiesGrid` an `exclude` prop used by `gp-aids.index.tsx`.
- `src/routes/book.tsx`: add the Atlas `<a href="/tools/ebm-atlas.html" target="_blank">` under the medical-statistics link in the `ebm` section.
- Statistics guide page: add the button through the guide header for slug `medical-statistics` (route-level, so the static chapter file stays unchanged).
- `gp-aids.$slug.tsx`: for `ebm-*` slugs, the breadcrumb goes to `/book#chapter-evidence-based-medicine`, labelled "Medical Statistics & EBM".
- Check in the browser: GP Aids (no Atlas), the Book chapter (Atlas link opens), the chapter page button, and an EBM card's back link.
