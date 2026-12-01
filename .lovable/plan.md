# Finish the remaining presentation sheets

## Goal
Load every remaining unwritten presentation into the atlas, each marked "AI-drafted, unreviewed", keeping all P numbers unchanged.

## Steps
1. Re-run the worklist to confirm exactly which presentations are still missing and which drafts are waiting.
2. Import drafts that already pass validation (expected: 1582, 1820, 1821, 1822, 1823, 2882).
3. Fix schema-only issues in held drafts (expected: 1727 triage key; 1932, 2640, 2642, 2722, 2730, 2739, 2795, 2810 history rows needing a `question` field), re-validate, then import. No clinical wording changes.
4. Re-generate sheets that failed (expected: 1436, 1790, 2612, 2657, 2892) one at a time with `--only <n>`, using the non-clinical/mental-health frameworks where they apply (safeguarding, bereavement, VAD, self-harm).
5. Re-run the worklist until it reports 0 missing; browser-open a sample of new sheets to confirm they display without "Coming soon".

## Technical details
- Import via scripts/import-presentations.mjs (dry-run first, exclusive create, whole-batch validation).
- Generation via scripts/generate-presentations.mjs with openai/gpt-6.1-terra, output in drafts/ai-generated/pres.
- Coverage counts come from packaged manifest paths only.
