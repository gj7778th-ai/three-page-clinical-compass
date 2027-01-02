# Step 11 pathophysiology placement and six radiology images

## Scope

Make the two owner-approved changes only: move Step 11 pathophysiology text underneath the condition, and include the six previously held-back radiology images in the app. Do not change Step 13, sheet source wording, medication details, other galleries, permissions or navigation.

## Current state

- Step 11 currently adds a separate **Pathophysiology** column whenever any row on a merged clinical sheet has mechanism text. Rows without text then receive a dash, and the other columns become narrower.
- The mechanism text already comes from `public/data/step11-pathophysiology.json` through whole-name matching and sheet-specific overrides. That data and matching behaviour can stay unchanged.
- The six images are listed as held in `scripts/radiology-sign-pictures.json`. Their original JPGs are present under `public/signs/recovered-20270101/images/`, but they have no hosted gallery pointers and no entries in `public/data/uploaded-clinical-plates.json`.
- The radiology view currently has 302 entries: 296 filed primarily under Radiology and ultrasound plus six cross-listed posters.

## 1. Step 11: pathophysiology under the condition

Change merged clinical Step 11 tables to five columns at all times:

```text
| Condition                    | Cardinal features | Investigations | Initial management | Disposition |
|------------------------------|-------------------|----------------|--------------------|-------------|
| CONDITION NAME               | and clues         | expected       | existing treatment | and         |
| mechanism text, small        |                   | findings       | and safety lines   | follow-up   |
| (only when available)        |                   |                |                    |             |
```

- Remove the conditional **Pathophysiology** header and its separate table cell.
- Render non-empty `row.pathophysiology` directly beneath the condition name in the Condition cell.
- Use smaller, regular-weight, muted text. Do not add a “Pathophysiology:” label.
- Show nothing extra when the row has no mechanism text: no dash, empty line or placeholder.
- Keep the condition name bold and its existing group colour. Preserve aliases, treatment-scenario notes, red flags, variant clues, investigations, all management and safety text, disposition, collapsible groups and print behaviour.
- Keep the existing pathophysiology index, whole-name matching and per-sheet overrides. Do not generate or rewrite clinical text in this change.
- Adjust the table widths and `.cp-patho` styling for the five-column layout, including phone cards and print.

## 2. Include the six held-back radiology images

Include these original images once each in the Radiology and ultrasound gallery:

| Image | Caption | Review note to preserve |
|---|---|---|
| GPA-IMG-0609 | Banana sign | Screenshot of a text page, not a diagnostic image of the sign |
| GPA-IMG-0610 | Double-bubble sign | Screenshot of a text flowchart, not a diagnostic image of the sign |
| GPA-IMG-0712 | Pneumonia | Same picture as GPA-IMG-0532 (Air bronchogram) under a second title |
| GPA-IMG-0714 | Pleural effusion | Same picture as GPA-IMG-0537 (Meniscus sign) under a second title |
| GPA-IMG-0715 | Pulmonary oedema | Same picture as GPA-IMG-0533 (Bat-wing sign) under a second title |
| GPA-IMG-0724 | Rings-and-arcs calcification | Drawing shows microscopy, not the named radiology sign |

- Upload the original bytes with `lovable-assets`; do not redraw, generate, recolour or replace them.
- Store only the returned `.asset.json` pointers in the project asset folder. Keep the existing recovered originals where they are.
- Add full gallery metadata and provenance. Keep each review reason visible beneath the caption so these images are not presented as validated patient scans or as six newly discovered distinct signs.
- Preserve the earlier exclusion reasons in the audit trail while marking the six as included by the owner’s 2 January 2027 instruction.
- Run the existing idempotent gallery append script. The expected radiology total is 308 entries, with all 302 existing entries retained and the six cross-listed posters unchanged.
- Do not move any other image, remove any existing caption or change owner/editor picture tools.

## Tests and checks

- Update `src/test/mergedManagement.test.tsx` so Step 11 always has five headers, never has a Pathophysiology header, and shows available mechanism text inside the Condition cell in a `.cp-patho` element.
- Test that rows without mechanism text have no pathophysiology element or dash, and that existing exact-name and no-cross-row matching rules still pass.
- Update `src/test/clinicalPlates.test.ts` for the six included IDs, their captions, review notes, hosted pointers and gallery entries. Expect 227 imported radiology-sign records and 308 visible radiology entries, while retaining all existing uniqueness and provenance checks.
- Run the targeted Step 11 and clinical-plate tests, then read the platform build/typecheck result after the edits.
- Check every new hosted image address returns an image.
- In the running app, signed out, check the chest-pain sheet and a sheet without mechanism text at desktop and phone widths: five columns, smaller text under the condition only where available, no empty placeholder and no sideways overflow.
- Check the Radiology and ultrasound gallery at desktop and phone widths: all six additions load, their captions and review notes are readable, enlarge-on-click still works, existing pictures remain and no owner tools appear for a visitor.
- Update the relevant audit and roadmap records, commit the changes, and do not publish automatically.

## Technical details

- `src/components/Step11Matrix.tsx`: remove `showPatho`, the extra header and cell; render the mechanism text in the Condition cell.
- `src/styles.css`: change `.cp-patho` from a table-cell style to a compact block under the condition; update the merged-table comment and width selectors.
- `scripts/radiology-sign-pictures.json`: convert the six held records into fully documented included records while retaining their original review reasons in an audit field or previous-hold list.
- `src/assets/clinical-plates/01_Radiology_and_Ultrasound/`: add the six CLI-generated pointer files only.
- `scripts/add-radiology-sign-pictures.py`: keep the existing SHA-based idempotent append behaviour; adjust documentation if the registry no longer has an active held list.
- `public/data/uploaded-clinical-plates.json`: regenerated through the existing append script, never by dropping or reordering existing entries.
- `src/components/AGENTS.md` and the project memory rules: record the five-column Step 11 layout and the owner-approved six-image exception.
