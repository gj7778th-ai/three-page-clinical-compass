# Exam Studio and CCFP first

## Priority and cost limits
Prioritise the requested exam changes and CCFP materials. Hold condition expansion and unrelated presentation work. Reuse existing cases and local scripts; make no paid model calls, add no runtime AI and do not bulk-generate 600 SOOs or 500 SAMPs. Development chat consumes credits, so this is not a promise of zero-cost work.

## 1. Correct EMQ loading
The packaged EMQ index lists 671 sets; the original bank has 214 sets. The reader currently gives originals priority for matching identifiers.
- Audit the effective merged bank using its real identifiers and vignette fields, including saved owner edits.
- For a short original, use a suitable existing 8–12-vignette counterpart only after checking options, answer keys and identity. Preserve original source files and all established links.
- Keep longer sound sets unchanged. Do not pad short sets with repeated cases or invented clinical material. Report unmatched sets needing authored content.
- Check practice and mock loading; keep displayed effective counts consistent without rewriting unrelated banks.

## 2. Complete station materials and prompts
The shared station player already has task-level Prompt and conditional Exam Material tabs; CBD currently uses separate show/hide buttons.
- Add consistent clickable Scenario, Patient Health Summary and Student Material views to CCE, OSCE, StAMPS and CBD, using existing authored fields.
- Keep Prompt and Exam Material available under every task, including an explicit no-material notice when appropriate.
- Display an examiner narrative and two or three progressive prompts where source content supports them. Derive organisational cues locally, but do not manufacture missing clinical facts, results or marking keys. Record missing authored content.
- Preserve original task wording, task counts, timers, answer saving, dictation, single-press Next task and submission.
- Separate candidate material from examiner-only narrative, rubrics and decisive disclosures. Preserve existing staged disclosure and post-submission concealment.
- Verify original and generated stations in practice and mock flows; do not launch an unrelated station-normalisation redesign.

## 3. Add a first CCFP practice batch
The guide currently contains 12 paired-problem study drills, not complete SOO/SAMP stations. CCFP profiles currently point to shared MCQ, CCE and KFP formats.
- Read the supplied Ann Brown SOO and Sample SAMP documents, and verify current CFPC format requirements from official sources before changing exam labels or timings.
- Inventory existing CCE, OSCE, StAMPS, CBD and KFP cases for Canadian suitability and complete source material.
- Aim for up to 50 source-supported practice items across SOO and SAMP; import only those that pass checks. Report the actual split and count rather than claiming a promised total.
- SOO-style items need a coherent patient scenario, two supported related concerns, patient summary, role-player/student material, examiner narrative, progressive prompts and clearly labelled practice feedback.
- SAMP-style items need a complete case, bounded questions, explicit answer-count limits and source-supported answer keys. Do not relabel generic Australian KFPs as validated Canadian SAMPs.
- Retain clinical source wording and provenance. Exclude unsupported Canadian prescribing, screening or legal claims until verified; do not fill gaps with boilerplate.
- Add the accepted items to a dedicated CCFP selection in Exam Studio with stable derived identifiers and links back to their sources. Keep original banks unchanged and prevent double counting.
- Treat college samples as format models, not material to copy into new questions. Label adaptations as original GP Atlas practice, not official CFPC questions.

## Technical scope
Inspect the existing examStudio/originalStudio merge, examBanks/examProfiles membership, StationPlayer, OriginalStation, CbdPlayer, station material helpers and mock reader before editing. Use the existing static HTTP-loading architecture. Add an idempotent local CCFP conversion/import script with validation, an audit register and tests; preserve owner edits and subscription access. Update roadmap priorities in build mode.

## Verification and completion
- Test EMQ identity merging, option/key validity, saved edits and effective counts.
- Test candidate/examiner concealment, empty material tabs, task progression and prompt availability.
- Validate CCFP item structure, unique IDs, source links, bounded answers, answer keys and repeat-run deduplication.
- Browser-check original/generated stations, CBD, EMQs and CCFP selection on desktop/mobile; exercise practice and mock submission where affected.
- Read the final build check, commit the finished changes and do not publish automatically.
- Report exact added SOO/SAMP counts, repaired EMQ sets, files, checks and missing source material. Do not claim complete Canadian clinical verification or delivery of 1,100 stations.
