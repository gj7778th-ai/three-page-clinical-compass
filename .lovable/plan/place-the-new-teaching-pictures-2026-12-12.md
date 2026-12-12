# Place the new teaching pictures

## Where each picture goes
| Picture | Goes into |
| --- | --- |
| Plate 1 Inheritance patterns + Plate 2 Pedigree symbols and worked example | Genetics: "Drawing and reading a genetic pedigree" page and the genetics chapter contents page |
| Pedigree examples for common genetic conditions | Genetics: "How to draw a pedigree, with pedigrees of common inherited diseases" page |
| Erythemas – key clinical patterns | Dermatology pictures in the Atlas, and the "I have red patches, rings or flushing on my skin (erythemas)" sheet |
| General vision tests | Physical Examination – eye examination sheet, and the vision / eye presentation sheets |
| Semen analysis | Fertility, infertility and preconception medicine: the male infertility and couple-can't-conceive sheets, and the semen analysis entry in pathology |
| How people above 60 should dress | Older persons' health / healthy ageing chapter (comfort, falls-safe footwear) |

Each picture is shown full width with click-to-enlarge, kept exactly as uploaded.

## Left out
- The two semen analysis pictures are identical, so only one is used.
- "20 sports coat & trouser combinations" and the two Pakistan government/military posters aren't clinical, so they aren't placed anywhere. Tell me where you want them if you do.

## Technical details
- Upload each kept picture once as a CDN asset (src/assets/uploaded-teaching/*.asset.json). Nothing goes into the repo or bundle.
- Guide pages: insert an image block under the matching heading in the guide HTML using the idempotent marker approach (as with add-derm-posters.py), via a new scripts/add-teaching-pictures.py, so rebuilds keep them.
- Presentation sheets: add entries to src/lib/presentationPictures.ts by catalogue number (erythemas sheet, eye/vision sheets, fertility sheets); eye examination sheet via PLATES in src/data/posters/extra.ts.
- Find exact sheet numbers by searching the catalogue at build time; check each in the browser.
