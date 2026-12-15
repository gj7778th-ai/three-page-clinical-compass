# Exam Studio quality upgrade — next batch

## Scope
Continue the existing Exam Studio upgrade only. Preserve item IDs, original source files, saved edits, attempts, navigation and every other GP Atlas module. No publishing, runtime AI, paid content-writing run or destructive database change.

## 1. Finish the official-source checks
- Re-read the RACGP examinations guide and RCGP AKT page.
- Update `src/lib/examProfiles.ts` only with figures actually visible in those official sources, including the source title, URL and date read.
- Leave any unread figure explicitly unverified; do not infer it from another college or a third-party page.

## 2. Work through the 234 structurally broken items
The saved quality report currently lists 83 MCQs, 79 KFPs, 24 EMQs, 46 StAMPS stations and 2 CCE stations.

- Inspect each flagged item and group it by the exact failed check.
- Extend `scripts/exam_quality_repairs.py` only for demonstrable faults with unambiguous evidence inside the item or its preserved original: key/choice disagreement, contradictory per-choice notes, stated-select-count mismatch, leftover internal index wording, duplicate cases and missing candidate tasks.
- Preserve IDs, order, difficulty labels and sound clinical wording. Do not guess a key, invent a missing station task or silently rewrite a whole case.
- Leave items needing clinical judgement or new authoring flagged for the owner/editor rather than marking them fixed.
- Record every applied change with item ID, before/after values, reason, evidence and `pending expert review` status in the existing change log. Regenerate the quality summary and report the exact inspected, changed and still-flagged counts.

## 3. Make station marking follow the selected exam
- Carry the chosen exam profile into the station player instead of always using the default format clock and generic presentation.
- For RACGP CCE, distinguish **case discussion** from **clinical encounter** using the station's existing mode; do not label a CCE discussion as ACRRM Case Based Discussion.
- For MRCGP SCA, use the three official domains already recorded in the profile: Data gathering and diagnosis; Clinical management and medical complexity; Relating to others.
- For StAMPS, retain the verified 5-minute reading plus 10-minute viva clock and the six recorded scoring areas.
- Keep each original station's own task-specific marking anchors. The 500 CCE and 500 OSCE originals with four generic domains must not be wholesale rewritten or replaced by unvalidated generated twins; generic overall domains remain clearly secondary to case-specific steps.
- Keep all scores and pass/fail wording explicitly labelled as GP Atlas practice self-assessment, never official college marking.

## 4. Tests and on-screen checks
- Add deterministic tests for profile-specific clocks, CCE discussion versus encounter labels, SCA's three domains, StAMPS timing, KFP count/key agreement, EMQ independent keys, answer leaks and similar-but-distinct cases remaining visible.
- Run the focused Exam Studio tests and then the relevant existing bank tests.
- Check `/exam-review`, `/exam-studio`, a CCE discussion, a CCE encounter, an SCA station and a StAMPS station in the browser as the owner.
- Confirm saved owner edits still appear, original IDs and navigation remain unchanged, and no marking material is visible before submission in candidate mode.

## 5. Save and report
- Update the Exam Studio section of `roadmap.md` and the relevant project rules with only the decisions and checks actually completed.
- Commit the completed batch without publishing.
- Report exact before/after counts, the item IDs changed, tests run, screens checked and every remaining blocker. Do not describe automated checks as clinical verification or claim the whole bank has been audited.

## Technical details
- Main code: `src/lib/examProfiles.ts`, `src/lib/examReviewFlags.ts`, `src/components/studio/OriginalStation.tsx`, `src/components/studio/StationPlayer.tsx` and `src/routes/exam-review.tsx`.
- Repairs and reporting: `scripts/exam_quality_repairs.py`, `scripts/exam-quality-report.ts`, `public/exam-studio/quality/summary.json` and `drafts/exam-studio-src/quality-repairs/changelog.json`.
- Rebuild check: use the importer's scratch-output option first; apply packaged-bank changes only after the rebuilt records match the intended repairs and preserve existing IDs.
