# Finish the signs repair, add plain explanations to Medical Statistics

## What I found today (checked just now)

- The three signs chapters readers open were replaced overnight (29 Dec, 08:17 Melbourne time) by a direct push from the outside ChatGPT/GitHub account. They now hold pictures only under one repeated caption, "Illustrated signs source · View full size": 573 physical, 499 radiology, 288 pathology pictures, with only 233, 133 and 50 table rows of text.
- My repair is built and tested in preview mode but not yet saved. It keeps all 230 original illustrated sections, 1,079 pictures and 598 captions, and adds your three new uploads in full: 1,291 pictures and 2,173 rows for physical, 508 and 651 for radiology, 321 and 742 for pathology.
- The same outside account also pushed "Revert Step 11/13 outside edits (restore 30 original sheets)" at 16:51 today, which changed the 30 presentation sheets P27–P52, P63, P64, P67, P68 again and deleted audit records.
- Medical Statistics already has the indications section (when to calculate each ratio, when to test a hypothesis, which test to use) and a "plain meaning" table for the ratios. It does not yet say in plain words what each statistical test is.

## Steps

1. Signs chapters
   - Save the repaired Physical, Radiology and Pathology signs chapters over the overnight picture-only versions: every sign with its own heading, table, pictures and caption together, original order and numbers kept.
   - Your three uploads (Clinical and Physical Signs, Illustrated Signs 2, Paediatric Signs) included in full with their pictures.
   - Signs with text but no picture stay in their section marked "Text only — picture needed", with the upload button.
   - The few table fragments that could not be placed with certainty are shown in a marked row, never guessed.
   - The Master Catalogue becomes a short index to the three chapters; its earlier text stays available in an expandable block.
   - Hide, Delete, Caption and Replace picture buttons stay on every picture for you only.
   - No guide numbers change. No AI writing credits are used.

2. Medical Statistics
   - Add a "What it is" explanation, in one or two plain sentences, for every ratio, for hypothesis testing (null and alternative hypothesis, p-value, confidence interval, type I and II error, power) and for each of the 19 statistical tests, placed beside its indication.
   - Nothing existing is removed.

3. The 30 presentation sheets
   - Compare the sheets as they stand now with your originals and with yesterday's repaired version, cell by cell.
   - Confirm no original cell was lost by the revert; restore any that was.
   - Report to you whether the 1,906 added cells kept yesterday are still present, before putting anything back.
   - Re-run the Part 1–3 checks and fix what the revert broke.

4. Checks
   - Count sections, rows, pictures and captions before and after; the save is refused if any original is missing.
   - Open all three signs chapters, the Master Catalogue and Medical Statistics on desktop and phone width.
   - Nothing is published.

## Still open afterwards (not part of this step)

- Step 11 empty columns: the earlier background drafts were never applied and the temporary draft folder is now empty, so that writing must be run again; it needs credits.
- Medication Reference enrichment.
- Individual names for grouped radiology pictures.

## Request to you

- Please stop the outside ChatGPT/GitHub tool from pushing to the signs chapters and presentation sheets while I work, otherwise each side overwrites the other.

## Technical details

- `python3 scripts/rebuild-signs-chapters.py --write` (parity gate inside), audit to `docs/audits/signs-rebuild-20261229.json`; inputs `scripts/signs-section-map.json` and `drafts/chapter-sources/signs-dec29/`.
- Outside commits: a15a48ed, 14264c93, 6cdeb64c (signs), 1fadd3fb (sheets, audit files, `scripts/audit-step13-columns.py`).
- Statistics: extend `scripts/add-stats-indications.py` with a definitions column/table; update `src/test/signCaptionsAndStats.test.ts`.
- Sheets: reuse `scripts/repair-outside-edits-20261228.ts` comparison against baseline `3f7f8d94`; then `syncSheetAssets()`.
- Update `roadmap.md`; commit; no publish.
