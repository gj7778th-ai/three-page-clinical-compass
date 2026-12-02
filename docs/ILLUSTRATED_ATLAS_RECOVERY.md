# Illustrated Medical Atlas recovery

Initial committed batch: 0272–0371 (100 reconstructed draft descriptions). Original numbering is provisional pending reconciliation. Other historical records and archive contents have not yet been imported. No original images or audio are present in this batch. Search terms are editorial aids, not verified image sources.

## Integration requirements
- Audit existing TanStack routes and diagnostic imaging feature branch before adding navigation or merging.
- Import remaining available records in batches of 100; preserve original IDs, detect duplicate topics and cross-link existing condition IDs.
- Use static JSON and locally hosted licensed media; no runtime LLM or paid AI API.
- Media metadata must include source URL, creator, licence, attribution, modality, verification status, and authentic versus synthetic designation.
- Never present unverified images as diagnostic evidence. Label AI illustrations explicitly. Obtain clinical review before publication.
- Include searchable specialty, age group and modality filters, medium thumbnails with enlargement, audio controls for licensed recordings, and references.
- Maintain missing-content register; do not count title-only records as completed entries.
- Build and test on feature branch before merge. Existing main application remains unchanged.

Reference starting points (not individually verified citations): https://dermnetnz.org/ ; https://radiopaedia.org/ ; https://webpath.med.utah.edu/ ; https://www.pathologyoutlines.com/ ; https://copdx.org.au/ ; https://www.cdc.gov/dpdx/ .
