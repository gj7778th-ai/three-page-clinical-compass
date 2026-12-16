# Add the finished patient-group variant rows

## Steps
1. Add the 689 finished sheets with patient-group rows (age, sex, pregnancy, ethnicity, migrant or traveller, work or activity) to the app. Add rows only where they apply.
2. Rebuild the sheet files and check for build errors.
3. Open a sample of sheets on desktop and phone width (for example black stools, chest pain and a children's sheet) and check that the variant table shows the new rows correctly.
4. Save the changes.
5. Carry on adding rows to the remaining clinical sheets as the sheet-writing run finishes them, then add, check and save each batch.

## Technical details
- Merge with `bun scripts/merge-template-batch.mjs` from the variants output folder, then run syncSheetAssets and commit.
- The sheet run (`template-rewrite.mjs`, run under bun) is still going. Its batches merge the same way.
