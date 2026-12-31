# Plan: use the 31 December uploads (Step 11 files and sign pictures)

## What the uploads contain (checked)

Many files were sent two to five times. After removing identical copies there are two groups.

### Step 11 files
| Upload | What it really is | New clinical text |
|---|---|---|
| Batches 01–04 (500 sheets each) | Copies of the app's own sheets laid out as tables, with a list of empty cells. Their own notes say "not a completed batch". | None |
| Batch 05, passes 06–09 (172 sheets) | Same layout plus 553 added cells | 110 cells lifted from wording already on the same row; 114 general side-effect and caution cells marked "verification pending"; 329 cells marked "clinical knowledge drafts, no independent verification" |
| P2304 filled draft (sheet 3053, thickened heart muscle) | 22 rows, 87 added cells, every column filled | Yes, marked "not independently clinician-reviewed" |
| P11 sample, Work Package 1, P2304 draft | Format samples and instructions | None |
| Nine "reconstructions" in Batch 05 | Rebuilt drafts for sheets the outside tool could not read | Not original sheet text |

So these uploads do not fill Step 11. They add about 640 draft cells on 173 sheets; roughly 400,000 listed gaps remain (their count splits medicine, dose, side effects and cautions into separate columns).

### Pictures
- 1,000-picture set: 530 clinical, 220 radiology, 250 pathology. 900 were cut from the three sign documents already imported on 29 December; 100 are computer-made illustrations.
- Additional 500 set: 90 with a sign name, 124 with a caption guessed by text recognition, 246 with only a topic and no identified finding, 40 computer-made (the 40-cell teaching grid cut into single pictures).
- No picture in either register is linked to an existing sign entry, and each register says to confirm the picture matches before use.

### History and Physical Examination PDF (F0)
- 418 pages, 66 modules (PE-01 All Types of Clinical Histories to PE-66 Cardiac Devices), 198 pictures. Its cover says it is a "source-preserving" compilation that has not been independently audited.
- Its module list matches the examination sheets the app already has, including the AMC short cards (PE-44).

### Book volume PDFs (F0–F6, Q0–Q6, E1, A1, Master Index and register)
- All 16 volumes have now arrived. They are printed copies of the app's own sheets: pages are stamped "Source export, 30 Dec 2026" and every cover says the content has not been independently audited. F1 alone is 6,112 pages; the Q volumes are the three-page editions of the same sheets.
- The register lists 2,716 items: 2,388 presentations (the app's catalogue also has 2,388), 66 examination modules, 255 emergency pathways and 7 sign and guide sections (A1, 490 pages).
- They hold no new clinical text for Step 11; cells that are empty in the app are empty on these pages too.

## Step 11 work

1. Build one importer for these table files that writes only into cells that are still empty in the app, one row at a time by row position and full condition name, never across rows or columns, and never over existing or owner-saved wording.
2. Load first the 110 cells taken from wording already on the same row (medicine and adult dose separated out of existing management text).
3. Check the remaining draft cells (Batch 05 passes 07–09 and the 87 on sheet 3053) against current Australian sources, with labelled British sources allowed. Load those that agree; hold back and list any that disagree, name a brand, carry a dose that cannot be confirmed, or put treatment on a masquerade row.
4. On sheet 3053 keep the Fabry, Pompe and cardiac amyloidosis cells added on 30–31 December; the upload fills only what is still empty.
5. Do not load Batches 01–04 or the nine reconstructions as content. Keep their gap lists only as a cross-check against the app's own audit.
6. Add any newly named medicines to the Step 13 medicine list of the same sheet.
7. Rerun the Step 11 audit and report exact cells added, cells held back with the reason, and what is still empty.

## Picture work

1. Compare every uploaded picture with those already in the three sign chapters and drop the ones already present (the files were re-saved, so this is done by picture comparison, not file fingerprint).
2. Add the genuinely new pictures that carry a sign name to the matching sign entry as an extra picture, never replacing one. Where no entry of that name exists, list the picture under its chapter with its register name as the caption.
3. Guessed captions (124): show to owner and editors only, with the guessed caption ready to accept, edit, hide or delete.
4. Topic-only pictures (246): same owner and editor queue under their topic, no caption shown to readers until one is given.
5. Computer-made pictures (140): owner and editor queue only, labelled as illustrations, not shown to readers as patient findings until accepted. The 40-cell grid itself is not added as a poster.
6. Pathology pictures follow the existing rule (main Atlas page). Existing Edit, Replace, Hide, Delete and Caption tools apply to every added picture.
7. Pictures are stored as hosted picture links, not inside the app's code.

## History and Physical Examination PDF work

1. Compare each of the 66 modules with the matching examination sheet in the app, text and pictures.
2. Where the PDF holds a module, section or picture the app lacks, add it to that sheet in full; where the app already has it, change nothing. No sheet is replaced or shortened.
3. Report module by module: identical, added to, or differing (with what differs) so you can decide on any conflicting wording.
4. Rewrite the AMC physical examination cards as numbered steps and dot points in the same pass, since PE-44 is that sheet.

## Book volume PDF work

1. Do not import the volumes back into the app, because that would copy the app onto itself and could undo corrections made since 30 December.
2. Use the register as a checklist: confirm each of the 2,716 listed items opens in the app, and report any that are listed but missing or that the app has and the book lacks.
3. Compare the A1 signs volume section by section with the three sign chapters and add only pictures or sections the app lacks, alongside the picture work above.
4. Optional, only if you say so: keep the volumes as an owner-only download shelf (not public, not for subscribers). They total about 500 MB, so they would be stored once as hosted files, with no duplicate copies.

## Not touched
Parts 4 and 5, existing sheet numbers and links, existing wording, publishing.

## Still open after this
The bulk of Step 11 (about 16,800 rows without management) and the Medication Reference still need writing credits, which were at zero at the last check. The AMC card layout, the caption-saving fault and the two "TEST sign 29 Dec" entries are done after the picture import, since the caption fault affects the new queue.

## Technical details
- New `scripts/import-step11-upload.ts`: reads `Source_Data/*.json` and pass logs, maps to `rowKey` via `keyDiagnosticRows()`, appends through `recordedAppends` to `ddxSupplement`/`conditionMgmt` with pre-change hashes, runs the `gate()` and `crossReferenceText()` checks, dry-run by default, audit in `docs/audits/`.
- Raw uploads staged under `drafts/step11-uploads/` (registers and change logs only, not the 2,172 sheet copies).
- Pictures: perceptual-hash dedupe against `src/assets/signs*`, `signs-dec29` and uploaded-plate pointers; `lovable-assets create --batch`; pointers under `src/assets/signs-dec31/`; register merged into the sign-picture manifest; queue rendered through the existing withheld-picture list and `PictureTools`.
- Tests: importer never overwrites, row independence, no brand names, masquerade rows diagnostic-only; picture register parity (every non-duplicate picture placed exactly once).
- Checks: focused tests, build log, desktop and phone view of sheet 3053, one Batch 05 sheet and the three sign chapters.

## Later uploads (added 31 Dec, 21:05)

### What they contain (checked)
- Picture archives named "1000 Images", "50 Sign Illustrations" and "100 Individual Sign Illustrations" arrived many times; identical copies are counted once. The 100-illustration set (numbered from 1201, with its own picture-to-sign list) starts with the same pictures as the 50 set.
- The two Word documents (Paediatric Signs, Clinical and Physical Signs) are byte-for-byte the files already imported on 29 December. They are not imported again.
- Signs volumes 01–04, Histopathology, Musculoskeletal and Paediatric image collection: "source reconstruction" pages with original sign numbers kept (25 paediatric, 150 radiology, 50 pathology entries). They state that pictures were carried over by position and that the match to each sign needs checking. Two still contain pasted chat remarks.
- Signs page archives: only Part 09 (pages 254–282) and Part 10 (pages 283–319) arrived; Parts 01–08 did not.
- Reference Book (1,187 pages): the same six sign sections plus Preventive Care and Fitness to Fly; its cover calls it a partial compilation, not validated.
- Final Full, Final Three Page, Final AMC and Physical Examinations Revised archives: one PDF per examination module (PE-01 to PE-66) and 31 AMC cards, made from a snapshot of the app. Full part 04 (PE-45 to PE-60 apart from Part 06) did not arrive.
- Preventive Care: 61 existing sheets (P1458 onwards) as full and three-page PDFs made from the app, plus a 30-page "Revised" file of new short sheets (PC01 onwards) marked "educational draft, eligibility and intervals require verification".
- Fitness to Fly: full and three-page PDFs for sheet P2272, one of the nine sheets the outside tool rebuilt because it could not read the original.

### Work
1. Signs: use the numbered sign lists (1201 onwards paediatric, 1501 onwards pathology and optical, 2301 onwards bone, joint and vascular) to attach each numbered picture to the sign entry of the same number or name. Entries the app lacks are added whole, with heading, finding, interpretation and picture kept together. Pasted chat remarks are left out. Pictures whose match is doubtful go to the owner and editor queue rather than onto a sign.
2. Examination modules: compare the module PDFs and 31 AMC cards with the app's examination sheets; add missing sections, special tests and pictures in full, replace nothing. The AMC cards supply the layout for the numbered-step rewrite.
3. Preventive Care: the 61 sheets already exist in the app, so they are compared, not re-imported. The new PC short sheets are checked against the RACGP Red Book, Australian Immunisation Handbook and the NACCHO–RACGP National Guide before any wording is added to the matching sheet.
4. Fitness to Fly: compare with the app's own sheet P2272 and add only checked material that is missing; the rebuilt version does not replace the original.
5. Reference Book: cross-check only, since it repeats the files above.

## Order of work
1. Step 11 importer and the 110 same-row cells, then the checked draft cells.
2. Picture and sign import with the owner and editor queue, including the caption-saving fix.
3. Examination modules and AMC card layout.
4. Preventive Care and Fitness to Fly comparison.
5. Register check and report.

Each stage is saved and reported separately with exact counts. Nothing is published.

## Uploads at 21:09 (missing presentations, telehealth, examination parts)

### What they contain (checked)
- Eleven presentations in the app's list have no sheet behind them: vasectomy, care after female genital cutting, fitness to fly, dementia and driving, blood film abnormalities, abnormal blood count, breathing test results, colostomy care, vaginal birth after caesarean, post-term pregnancy and induction, abnormal newborn screening. The "Missing 10" archive plus Fitness to Fly cover exactly these eleven.
- Of the ten, two (breathing test results, vaginal birth after caesarean) are the app's own earlier drafts recovered in full (10–11 pages each). The other eight, and Fitness to Fly, are new three-page write-ups by the outside tool, described in its own note as "newly authored reconstructions, not original restorations", with no unverified doses or billing claims inserted.
- Telehealth: 26 existing sheets (P1635–P1659 and P2372) revised, with a per-sheet list of amendments and source links (Medical Board telehealth guidance, Medicare item notes, Department of Health, Australian Digital Health Agency). Its note says old dose tables were deliberately left out and that it is not a full clinical, legal or billing review.
- Physical examination archives: full and short editions per module, many sent several times; identical copies counted once. With these, modules PE-01 to PE-66 are all present in at least one edition.

### Work
1. Missing eleven sheets, first priority after the Step 11 importer because readers currently reach an empty page:
   - Load the two recovered originals through the standard presentation importer, unchanged.
   - For the other nine, load the supplied write-ups through the same importer after checking each against current Australian sources; any statement that cannot be confirmed is left out and listed. They keep their existing numbers and places in their chapters.
   - Step 11 for these sheets is filled row by row under the same independent-cell rule.
2. Telehealth: apply the listed amendments to the 26 existing sheets as additions and corrections with their source links, after confirming each Medicare and Medical Board statement against the linked page as it reads today. Existing wording is kept unless an amendment corrects it, and each such correction is reported with before and after. The "old dose tables not imported" choice of the outside tool is not followed: existing medicine details in the app stay.
3. Physical examination modules: as already planned, compare and add only what the app lacks.
