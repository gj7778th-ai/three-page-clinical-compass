# Part 4 consolidation — 18 December 2026

The existing 369 main atlas records remain unchanged. All 700 original numbered compendium drafts were extracted from the 14 recovered markdown files, with original IDs and text retained. The Part 4 procedure index includes a searchable private owner/editor review library. Overlaps require manual clinical reconciliation. No draft is declared clinically verified.

The separate Aussie Procedure Atlas (Lovable project 28c43b96-337c-4cb3-a7bb-b0d9739e6a55) has 61 written chapters in draft_pending_review. The file drafts/procedure-atlas-src/aussie-merge-plan.json records preliminary destinations for all 61, subject to review. The later export succeeded: all 61 chapter bodies and 234 original checklist entries are preserved under drafts/procedure-atlas-src/aussie-source, and the private review library links related existing main sheets. The original draft text has not undergone independent clinical verification. No chapter_images were attached in the source database; recovery archive illustrations need separate matching and review.

Rebuild using scripts/build-procedure-atlas.py; it invokes scripts/build-procedure-recovery.py. Refresh the private procedure-atlas.json storage bundle with scripts/upload-hidden-sheets.py and the existing private upload process before verifying the app. Public access flags unchanged.

## Procedure authoring standard

Every new or revised clinical sheet must include distinct **Common pitfalls** (avoidable mistakes, consequences and prevention) and **Practical tips** (procedure-specific technique, preparation and aftercare improvements). Use short actionable bullets, not generic boilerplate. Preserve source material and existing illustrations. Notes remain unreviewed until clinical sign-off; do not infer missing drug doses, or count notes as completion of an outline. Apply this standard to Aussie Atlas imports and the 700 recovered procedures during reconciliation. The first nine completed core sheets receive authored sections via pitfalls-tips.json.

## Batch 16

39 existing outline records developed (8 reconstructive/injection, 31 aesthetic). Includes 39 original conceptual visual aids, 29 labelled concept panels and 10 simplified schematics. No clinical photographs are claimed. The 61 source chapter imports are separate source-review records and overlap with main sheets. They are not 61 new unique procedures. Independent clinical review, full app build testing and private bundle upload remain outstanding.

## Batch 17 — remaining outlines resolved

Ten outstanding distinct aesthetic procedure outlines developed; FPM 096 foreign-body removal rewritten to replace extraction artefacts. Eleven original schematic visual aids. Sixteen duplicate outline records are now aliases to existing fuller sheets, rather than new clinical chapters. All 369 existing record identifiers retained: 353 substantive records and 16 aliases, no unresolved outline flags. This is not a count of clinically verified or semantically unique procedures. All recovered compendium and Aussie source drafts remain private pending reconciliation. Live bundle refresh and clinical/illustration review remain outstanding.
