# Part 4 — full procedure inventory and source crosswalk

**Date:** 19 December 2026  
**Repository:** `gj7778th-ai/three-page-clinical-compass`  
**Purpose:** inventory all Part 4 procedure collections and triage overlaps before clinical text review. This is an inventory, not clinical approval.

## Inventory

| Collection | Count | Meaning |
|---|---:|---|
| Main atlas index | 369 | 353 substantive records and 16 aliases |
| Original recovered compendium | 700 | 700 numbered historical drafts, preserved in 14 recovered markdown chunks |
| Aussie Procedure Atlas | 61 | Separate source chapters; overlaps with main sheets |
| Base source catalogue | 228 | One upstream catalogue only; not the total app count |
| Earlier PR topics | Not yet enumerated | Legacy topics are assembled from chapter configuration; raw catalogue totals include non-procedure topics and are not a valid procedure count |

Do not sum these counts as unique procedures. The 700 compendium records are historical drafts; 61 Aussie chapters are a separate source collection; 16 main-atlas records are aliases; and PR topics can overlap with all of them.

## Automated overlap triage — 700 compendium records

Title-token similarity against the 353 substantive main-atlas titles produced:

- Probable title overlap (score ≥0.55): **89**
- Manual review (0.30–0.549): **146**
- No close title match (<0.30): **465**

These are candidate matches only. Different procedures can share words; the same procedure can use very different titles. Every match requires source-body comparison before merge, aliasing or cross-linking.

## Aussie source reconciliation

- 41 of 61 chapters already point to a main-atlas slug.
- 20 have no canonical main-atlas link yet.
- Existing links are provisional and still require full text/checklist comparison.

## Preservation and safety rules

1. Preserve original numbers, IDs, slugs, source text and checklist items.
2. Do not delete overlapping source drafts. Link or alias only after manual content comparison.
3. Keep historical AI drafts marked as unverified; never present them as approved patient-care protocols.
4. Prioritise high-risk invasive procedures for text audit and escalation/scope-of-practice labelling.
5. Do not generate final illustrations until the associated text is audited; then create two distinct procedure-specific images with explanatory captions.

## Detailed machine-readable crosswalk

The companion `part4-full-catalogue-crosswalk.json` retains every compendium record and Aussie chapter with its original number, source chunk, candidate canonical slug and triage score. Automated scores are not a substitute for clinical review.
