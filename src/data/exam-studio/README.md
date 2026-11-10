# GP Atlas Exam Studio — blueprint governance

Version: `2026-11-10.1`. Verified against linked official college pages on 10 November 2026. Dataset: [blueprints.v1.json](./blueprints.v1.json).

## Source hierarchy and status
- **verified-core**: the linked college source directly confirms the key format and timing fields; this does **not** mean all exam domains, marking rubrics, or specialty percentages are known.
- **partial**: some details are verified but important assessment rules remain outstanding.
- **pending-official-format-confirmation**: counts/duration are provisional, even if secondary sites report them. Do not expose these as verified.
- **blocked-official-detail**: no current official format or blueprint detail verified.
- Each `null` percentage is **unspecified by the verified source**, not 0%. Do not fill with estimates. App-recommended practice allocations, when created, must live in a separate file, clearly labelled as not college weights.

## Required review before generation
1. Extract current **RACGP** official AKT/KFP candidate guide, CCE case/rubric guide and exam-specific clinical domain mapping. Record the KFP change from handwritten responses to independent multiple-selection items from 2025.2, then verify question counts, timings, selection and penalty rules directly.
2. Extract **AMC 2025 MCQ Examination Specifications** and 2026 amendments; verify published content blueprint percentages, if any, from the primary document. Do not conflate the 2026 pass-standard change with a format change.
3. Extract current **RNZCGP GPEP** written, clinical/OSCE and Fellowship visit specifications. Historical third-party exam descriptions are not a substitute.
4. Verify **GMC MLA** content map and PLAB 1/2 assessment domains; **RCGP SCA** marking and population map; **ACRRM** learning-area frequency guidance and workplace rubrics.
5. Store each source's publication date where available, date accessed, stable URL, and an excerpt or page number. Mark stale rules superseded rather than silently overwriting.
6. For any future question, require college exam ID, blueprint version, official format status, GP Atlas presentation/condition IDs, clinical reference URLs, examiner key, rationales for each option, safety flags, review state and generation cost. Never use paid external model calls without a user-approved budget/cap.

## Testable acceptance checks
- Every exam ID unique; source URLs are HTTPS and point to the relevant official college.
- Known percentages are numeric between 0 and 100; do not demand sum 100 when college publishes only partial domains.
- RCGP AKT = 160 questions / 160 minutes / 80:10:10.
- RACGP KFP is **multiple-selection**, not legacy free text.
- AMC MCQ = 150 questions / 210 minutes; no invented specialty percentages.
- ACRRM MCQ = 125 / 180; StAMPS = eight ten-minute scenarios with five-minute reading per scenario.
- No question generation or exam simulation enabled until the relevant college-specific blueprint is complete and approved.

## Current limitations
This commit is a **blueprint foundation**, not a completed official mapping of every specialty or a question generator. No Lovable upload was ingested during this run. The existing application and live deployment remain unchanged; the work is isolated in the draft PR branch.
