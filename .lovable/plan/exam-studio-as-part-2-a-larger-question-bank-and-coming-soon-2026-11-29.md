# Exam Studio as Part 2, a larger question bank, and "Coming soon" parts

## Where things stand
- The app's Exam Bank holds 81 MCQs, 283 EMQ items, 18 KFPs, 13 CCEs, and no StAMPS or OSCE yet.
- The newest uploaded Exam Studio file (Batch 048) lists 2,000 MCQs, 1,000 KFPs, 500 StAMPS, 500 CCEs, 500 OSCEs and 203 EMQ sets. Many are repeats: only about 640 MCQs, 600 KFPs, 450 CCEs and 500 OSCEs are distinct. The EMQ sets have about 6 cases each, below your 8–10 rule.
- Smaller sources (Quiz Buddy, the Advanced MCQ/EMQ pack, Check Units, the CCE/OSCE exam reports, Clinical Cases for GP Exams, AMC recalls) add a few hundred more once rewritten.

## Targets
| Format | Target | From uploads (approx., after removing repeats) | Still to write |
|---|---|---|---|
| MCQ | 5,000 | ~800 | ~4,200 |
| EMQ (single cases, in sets of 8–10) | 4,000 | ~1,300 | ~2,700 |
| KFP | 1,500 | ~620 | ~880 |
| StAMPS | 1,000 | ~500 | ~500 |
| CCE | 600 | ~470 | ~130 |
| OSCE | 600 | ~500 | ~100 |

The uploads cannot reach these numbers alone, so the gap is written with AI during development (as you approved for sheets). Every question is rewritten with new names and wording, shuffled, and marked "AI-drafted, unreviewed". The published app still makes no AI calls.

## Difficulty
- Every question gets one level: Moderate, Difficult or Very difficult.
- The bank as a whole, and each format, is balanced to 40% Moderate, 40% Difficult and 20% Very difficult. New questions are written to fill whichever level is short.
- Practice mode lets users filter by level.

## Steps
1. **Book layout:** Part 1 Presentations, then Part 2 Exam Studio, then Part 3 Conditions and Part 4 Procedures & Skin Surgery. Parts 3 and 4 get a "Coming soon" banner. Their existing sheets stay reachable and their numbers stay the same.
2. **Exam Studio (Part 2):** one page with tabs for MCQ, EMQ, KFP, StAMPS, CCE and OSCE. It includes practice and timed mode, filters by topic, level and source, scoring, and model answers. Questions load on demand.
3. **Global note** on the home page and in Exam Studio: "Suitable for postgraduate primary-care and family-medicine exams worldwide — RACGP (AKT, KFP, CCE), ACRRM (MCQ, StAMPS), AMC, MRCGP (AKT, SCA), CCFP, ABFM, RNZCGP, MCPS/FCPS, ICFP/MRCGP International and similar." Australian guidelines remain the reference standard.
4. **Load the uploads:** extract Batch 048 and the smaller sources. Remove repeats and rewrite names and wording. Fix the EMQ sets to 8–10 cases each and tag every item with a level.
5. **Write the gap** in batches, saved as each batch passes the checks. The checks require one correct answer per MCQ, valid KFP keys, EMQ sets of 8–10 cases and no duplicate stems. Order: MCQ, then EMQ, then KFP, then StAMPS, then CCE and OSCE.
6. After each batch, show counts and the difficulty split on the Exam Studio page.

## Technical details
- Static JSON per format and topic under public/exam-studio/, plus an index with counts. It is fetched on demand and never bundled.
- Build scripts: scripts/import-exam-studio.mjs (deterministic extraction, de-duplication and seeded shuffle) and scripts/generate-exam-items.mjs (development-time only, openai/gpt-6.1-terra). Both use whole-batch validation and keep existing exam IDs unchanged.
- Writing about 8,500 new questions uses a lot of credits and many hours of batches. It continues across turns and may pause if credits run out.
