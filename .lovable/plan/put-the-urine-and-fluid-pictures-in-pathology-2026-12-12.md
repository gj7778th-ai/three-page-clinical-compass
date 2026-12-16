# Put the urine and fluid pictures in Pathology

## Where they go
| Picture | Goes into |
| --- | --- |
| Abnormal urine findings | Illustrated Pathology Atlas (urine section), plus the urinalysis part of the Pathology Test Selection & Interpretation Guide |
| Clinical fluid analysis reference | Illustrated Pathology Atlas (body fluids section), plus the fluid analysis part of the Pathology Test Selection guide (pleural, ascitic, CSF, synovial fluid) |

Both are shown full width, kept exactly as uploaded, and can be clicked to enlarge.

The third picture (pedigree examples for common genetic conditions) is already on the genetics pedigree page, so it isn't added to Pathology.

## Technical details
- Upload both once as CDN assets into src/assets/uploaded-teaching.
- Add four entries to the PLACE list in scripts/add-teaching-pictures.py, anchored under the matching urine / fluid heading (or at the end of the page if there's no such heading), then rerun it.
- Check both guide pages in the app.
