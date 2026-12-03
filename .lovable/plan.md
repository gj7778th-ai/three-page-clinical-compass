# Pre-launch audit and fixes

## Audit findings (checked today)
| Area | Status | Evidence |
|---|---|---|
| Runtime AI cost | Pass | No AI calls in app code; AI only in development scripts |
| Basic security scan | Pass | No issues found (deep scan not yet run) |
| Backups | Pass | 1,421 saved versions, synced to the code repository |
| Exam Studio size | Mostly met | 9,610 items; StAMPS 670 of 1,000 |
| Automatic tests | 4 failing of 253 | Brand names on sheets, outdated KFP count, sheet delivery error message, station task grouping |
| Payments | Blocker | Stripe is still a test account; live checkout will not work. The test account is deleted 1 Feb 2027 unless claimed |
| Privacy policy and terms | Blocker | Refund policy page exists; no privacy policy or terms of use page |
| Content quality | Not at standard | Quality scan: short MCQ stems, uneven options, short KFPs and EMQ cases; 14 CBD doses flagged |
| Clinical review | Not done | Most sheets, guides and exam items are marked "AI-drafted, unreviewed" |
| Open tasks list | Out of date | 67 open lines, many already finished or duplicated |
| Unfinished parts | Intentional | Procedures and Conditions show "Coming soon" to the public |

## Launch readiness: about 70%
The app works and costs nothing in AI to run, but it cannot take payments, lacks privacy and terms pages, and the content is unreviewed.

## Fix plan, in order
1. Fix the 4 failing tests (remove brand names from sheets, update counts, station task grouping, sheet error message).
2. Add Privacy Policy and Terms of Use pages, linked in the footer and on the subscribe page.
3. Run the deep security scan and fix anything found; check that paid content and Parts 4–5 stay locked for public and free users.
4. Walk through sign-up, sign-in, password reset, subscribe and cancel in the browser, on desktop and mobile.
5. Check every Book link and guide page for broken links and empty pages.
6. Tidy the open tasks list: close finished items, merge duplicates.
7. Rewrite below-standard exam items and fix the flagged CBD doses and brand names.
8. You claim the Stripe account and finish the go-live steps (only you can do this).
9. You do the clinical review of the content before you launch it commercially.


## Exam Studio growth (your request)
- StAMPS: write 330 new stations to reach 1,000, each with 3 tasks, in the existing staged format.
- CCE and OSCE: raise each to 670 (about 65 new CCE and 64 new OSCE). Each new station is adapted from a CBD, StAMPS or KFP case on a topic not already covered. Ages, names and numbers are changed, and the CCE/OSCE format stays the same (4 or 5 tasks, patient information, prompts, exam material, marking). Original stations stay unchanged.
- MCQs: write 1,000 new single-best-answer (SBA) items. Each has a 3–5 line stem with results, one best answer and four plausible options of similar length, and avoids "all/none of the above". All must pass the existing quality gate.
- Same-topic CCE, OSCE and StAMPS stations share no more than 20%.
- All new items are marked "AI-drafted, unreviewed". Totals are recounted after the import.

## Technical details (exam growth)
- New writer mode in scripts/generate-exam-items.mjs: --from-cases cce|osce reads CBD/StAMPS/KFP source cases, skips topics already in that format, and writes drafts/ai-generated/exam/cce-adapt-*.json and osce-adapt-*.json; overlap check against same-topic stations.
- StAMPS and SBA MCQs use the existing writer loop (scripts/run-exam-batches.sh) with new targets (StAMPS 1,000; MCQ +1,000 tagged sba); rebuild with scripts/import-exam-studio.py using the uploads pool.
- Update the Exam Studio count test to the new totals.

## Running costs after launch
Hosting and database only; reading, searching and exam scoring use no AI and no development credits.

## Technical details
- Tests: src/lib/brandNames.test.ts, examStudio.test.ts, sheetAssets.test.ts, src/test/stationWorkingPad.test.ts.
- New routes privacy.tsx and terms.tsx; copyright Vita Clinical Education.
- Link checker script over chatGuides, chapters and the packaged manifest; browser checks with Playwright.
