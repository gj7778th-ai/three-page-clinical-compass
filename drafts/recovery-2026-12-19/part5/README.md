# Part 5 recovery snapshot — 19 December 2026

**Status: staging and reconciliation only. Nothing in this directory is approved for import, clinical use, publication or examination scoring.** The material is preserved byte-for-byte from branch commits and remains outside `src/data` and the private sheet bundle. Do not import the directory as a batch. No catalogue numbers have been allocated or changed.

## Actual inventory

Base main commit: `c77f291480de275418389845859fc41990f8a47e`. These are structurally counted source files, not independently verified clinical content or live-deployment claims.

| Category | Count | Interpretation |
| --- | ---: | --- |
| Main condition catalogue IDs | 5,090 | Includes unbuilt entries, aliases and possible metadata; not 5,090 monographs |
| Native condition JSON source files / matching private manifest entries | 1,184 | File availability does not certify completeness or clinical approval |
| Existing numbered condition draft batch files | 48 | Covers catalogue labels up to C4647, but ranges are not authored counts |
| Distinct records across those 48 files | 2,672 | No repeated numerical IDs in these 48 files |
| Actual first-pass clinical drafts | 2,521 | Not complete native monographs |
| First-pass drafts whose ID already has native main file | 208 | Do not count or import twice |
| First-pass draft IDs lacking native main file | 2,313 | All 2,313 match current catalogue title exactly; 1,891 attached draft MCQs |
| Nonclinical metadata records | 12 | Hold for catalogue cleanup without allocating condition sheets |
| Proposed duplicate/cross-links | 139 | Review; not new authored monographs |
| Pending first-pass IDs with another catalogue title matching normalized text | 492 | Synonym/duplicate review before conversion; 54 match a built counterpart |
| Branch-only native-format files staged | 21 | 18 exact current ID/title matches; 2 title discrepancies and 1 absent ID; 193 draft MCQs across files |
| Branch-only unassigned review rows staged | 140 | 130 distinct normalized titles (10 repeat-name rows); 140 questions, not validated |
| "200-condition build" plan | 200 | 17 authored on branch, 183 queued; only 17 actual branch files with 185 questions |
| Total original branch-only files recovered into this staging directory | 31 | 21 native candidates, 9 unassigned draft batches, 1 work plan |

The 21 native branch candidates are separate from the pending first-pass queue only in format, not necessarily as content: 19 overlap an existing first-pass ID. Never add the two counts together as new conditions. The 140 unassigned rows have no current catalogue ID: 130 names do not exactly match the normalized catalogue title, but synonyms and broader categories still need clinical reconciliation. The three source branches' exact commits and respective blob SHAs are preserved in `recovery-register.json`.

This audit also found an existing native file (C0033, "Syndrome") containing a clarification request and empty clinical panels. Reported native count is therefore not a completeness count. This was an example, not an exhaustive clinical audit.

## Source branch scan

Inspected native `src/data/cond` tree for all 15 explicitly named `conditions/*` and `part5-*` branches visible in GitHub at the audit snapshot. Only these had unique native paths not present on main:

- `conditions/200-condition-build-20261218` — 17 native candidates and generation plan
- `conditions/specialty-native-20261216` — 4 native candidates
- `conditions/next500-review-20261218` — 9 draft batch source files (no unique native paths)

The other 12 branch trees yielded no missing native path relative to main; some same-name files differed in bytes, so this is no claim that all changes are merged. Two older recovered folders already exist under `drafts/recovery-2026-12-16`; their copies are not counted as additional conditions. Other branches, clinical text files, raw chats and private bucket contents are not exhaustively reconciled by this snapshot.

## Reconciliation and import sequence

1. Use `recovery-register.json` (zero-based source record indexes) and start with the 18 exact catalogue-matched native branch candidates. Check each for true duplicate concepts and all clinical content, required schema fields, provenance and independent references. The three catalogue discrepancies remain held.
2. Run the standard `scripts/import-conditions.mjs` on individual verified native files in dry-run mode first; do not bypass the whole-batch gate. Existing runtime sheets may not be overwritten. Unapproved text stays outside the app.
3. Resolve the 492 flagged normalized-title collisions in the pending first-pass queue; use clinical synonym checks for all remaining entries. Explicitly link covered concepts instead of renumbering or writing a second description.
4. Expand and verify the first-pass records into native format through the approved review/conversion/import workflow. No generic placeholder content, fabricated references, or unverified drug doses. Do not treat draft MCQ counts as an exam-ready bank.
5. Review the 130 normalized unassigned candidate titles, reconcile against broader catalogue concepts, allocate IDs only once approved, and avoid reusing catalogue numbers.
6. Only after successful import and clinical review, update the generated sheet manifest, independently validate, rebuild the app and re-pack/upload the private hidden-sheet bundle through the established owner-controlled process. The private bucket and live Lovable project were not modified in this PR.

Normalization is NFKC, lowercase, replacing punctuation/whitespace runs with a single space. A title match is a conservative duplicate flag, not a diagnosis-semantic equivalence test. This is a reproducible point-in-time inventory, not a claim of completeness for every branch or draft directory.
