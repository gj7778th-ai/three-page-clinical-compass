# Expand the EBM and Medical Statistics chapter from the uploaded material

## What I found
- The chapter "Medical Statistics & Evidence-Based Medicine" already has 49+ numbered sections, the formulas and worked calculations, two calculators and diagrams.
- Your uploads are all still available, but none of their text is in the chapter yet:
  - Ebmmedstats (89 pages) – definitions, terms, tests, hypothesis testing and values
  - EBM Booklet Preparation (53 pages; "embm2" is the same booklet)
  - Medical Statistics Booklet (48 pages) and Medical Statistics Practical Booklet (21 pages)
  - EBM terminology, methodology and clinical applications (pasted text)
  - "Write a chapter on medical statistics" (pasted text)
  - EBMcalc Medical Calculator (2 pages), Open EBM Atlas page, and the two GP Atlas Medical Statistics chapter folders
  - Medical Statistics at a Glance Workbook (122 pages) – a published textbook
- Second copies ("-2", "-3", "embm2") are exact duplicates and will be used once.

## What will be built
1. **All of your own uploaded chapters go into the chapter in full.** Each becomes a headed part inside the existing chapter page, after the current sections, with its own entry in the chapter contents at the top. Every definition, explanation, table, formula, example and reference is kept in its original order; only your typed requests to the writer and print headers/footers are left out.
2. **Existing sections stay exactly as they are** – same numbers, same wording, calculators, diagrams, pictures and worked calculations.
3. **A–Z list of terms** at the top of the chapter: every defined term (for example p-value, confidence interval, odds ratio, likelihood ratio, power, heterogeneity) with links to each place it is defined and explained, so the fuller explanation is one tap away.
4. **"Fuller explanation" links** under each existing section, pointing to the matching expanded definition in the new parts.
5. **Published textbook (Sabin & Petrie workbook):** not copied. Used only to cross-check definitions, following your standing rule for textbooks.
6. **Pictures and graphs** in the uploads are placed where they sit in the source; add-picture buttons continue to work on the new parts.

## Source accuracy
- Text is transferred by a fixed script, not rewritten, so wording matches your uploads.
- A word count per upload is compared before and after; any difference is reported.
- Every formula and worked number in the new parts is recalculated. Where an upload contains an arithmetic or definition error, or two uploads disagree, I do not silently change it: the corrected value is shown with a short note, and each one is listed for you in the final report.
- Overlap between uploads is kept (nothing is merged away); the A–Z list is what ties repeated terms together.

## Checks before reporting
- Chapter opens on phone and desktop; contents, A–Z links, calculators and Previous/Next work.
- Existing sections 1–49 unchanged word for word.
- Readers see no owner tools; your Edit and add-picture tools still work on the new parts.
- Nothing published.

## Then
The Part 1 treatment entries for every differential and not-to-be-missed condition follow as the next job.

## Technical details
- Extend `scripts/build-educational-supplements.py` (`--prepare` then `--build`) for the EBM/statistics documents: add Medical_Statistics_Booklet.pdf, Medical_Statistics_Practical_Booklet_3.pdf, EBMcalc and the zip chapter contents (after inspecting for overlap with the existing chapter source in `scripts/ebm`); records in `drafts/chapter-sources/educational`, pages in `public/chat-guides/<slug>.html`, audit in `docs/audits/educational-uploads-20261226.json`.
- Register each in `src/lib/chatGuides.ts` appended last with `partOf: "medical-statistics"` so G numbers stay stable and `GuideParts` renders them inside the chapter by HTTP (no bundle growth).
- New deterministic `scripts/build-ebm-term-index.py`: collects defined terms from headings/definition rows of the chapter and its parts, writes `public/chat-guides/ebm-term-index.json`; a small component renders the A–Z list and the "Fuller explanation" links (anchor ids added at build time).
- Checked corrections go in a FIXES list in the build script (source text + corrected text + reason), as used for the exam modules.
- Tests: extend `test_ebm_calculations.py` for recomputed values; a vitest check that every part is listed, every index link resolves and sections 1–49 hash is unchanged.
- Update `scripts/AGENTS.md` and `roadmap.md`.
